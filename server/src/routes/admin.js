const express = require('express')
const path = require('path')
const fs = require('fs')
const multer = require('multer')
const pool = require('../db')
const { authRequired } = require('../middleware/auth')

const router = express.Router()

// 上传目录
const UPLOAD_DIR = path.resolve(process.cwd(), process.env.UPLOAD_DIR || 'uploads')
if (!fs.existsSync(UPLOAD_DIR))
  fs.mkdirSync(UPLOAD_DIR, { recursive: true })

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, UPLOAD_DIR),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname || '').toLowerCase()
    const base = `${Date.now()}_${Math.random().toString(36).slice(2, 8)}`
    cb(null, base + (ext || '.bin'))
  },
})
const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (/^image\//.test(file.mimetype)) return cb(null, true)
    cb(new Error('仅支持图片上传'))
  },
})

// 活动列表
router.get('/activities', authRequired, async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT id, name, created_at FROM activity ORDER BY created_at ASC')
    res.json({ status: 1, data: rows })
  }
  catch (e) {
    res.status(500).json({ status: 0, msg: e.message })
  }
})

// 新建活动（可选从已有活动复制配置）
// body: { id, name?, copyFrom?='default' }
router.post('/activity', authRequired, async (req, res) => {
  const id = String(req.body?.id || '').trim()
  const name = String(req.body?.name || id || '').trim()
  const copyFrom = String(req.body?.copyFrom || 'default').trim()
  if (!/^[a-zA-Z0-9_-]{1,64}$/.test(id))
    return res.json({ status: 0, msg: '活动 id 仅允许字母数字下划线和短横线，长度 1~64' })

  const conn = await pool.getConnection()
  try {
    await conn.beginTransaction()
    const [exist] = await conn.query('SELECT id FROM activity WHERE id = ?', [id])
    if (exist.length)
      throw new Error('活动 id 已存在')
    await conn.query('INSERT INTO activity (id, name) VALUES (?, ?)', [id, name])
    if (copyFrom) {
      await conn.query(
        `INSERT INTO app_config (activity_id, cfg_key, locale, value_type, value)
         SELECT ?, cfg_key, locale, value_type, value FROM app_config WHERE activity_id = ?`,
        [id, copyFrom],
      )
    }
    await conn.commit()
    res.json({ status: 1, data: { id, name } })
  }
  catch (e) {
    await conn.rollback()
    res.status(500).json({ status: 0, msg: e.message })
  }
  finally {
    conn.release()
  }
})

// 删除活动（连同配置）
router.delete('/activity/:id', authRequired, async (req, res) => {
  const id = String(req.params.id || '').trim()
  if (!id || id === 'default')
    return res.json({ status: 0, msg: '不能删除默认活动' })
  const conn = await pool.getConnection()
  try {
    await conn.beginTransaction()
    await conn.query('DELETE FROM app_config WHERE activity_id = ?', [id])
    await conn.query('DELETE FROM activity WHERE id = ?', [id])
    await conn.commit()
    res.json({ status: 1, data: { id } })
  }
  catch (e) {
    await conn.rollback()
    res.status(500).json({ status: 0, msg: e.message })
  }
  finally {
    conn.release()
  }
})

// 全量读取指定活动的所有配置（含所有 locale 的原始记录）
router.get('/config', authRequired, async (req, res) => {
  try {
    const activity = (req.query.activity || 'default').toString()
    const [rows] = await pool.query(
      'SELECT id, activity_id, cfg_key, locale, value_type, value, updated_at FROM app_config WHERE activity_id = ? ORDER BY cfg_key, locale',
      [activity],
    )
    res.json({ status: 1, data: rows })
  }
  catch (e) {
    res.status(500).json({ status: 0, msg: e.message })
  }
})

// 批量 upsert 配置
// query: ?activity=xxx ；body: [{ cfg_key, locale, value_type, value, activity_id? }, ...]
router.put('/config', authRequired, async (req, res) => {
  const list = Array.isArray(req.body) ? req.body : []
  if (!list.length)
    return res.json({ status: 0, msg: '空载荷' })
  const defaultActivity = (req.query.activity || 'default').toString()

  const conn = await pool.getConnection()
  try {
    await conn.beginTransaction()
    for (const item of list) {
      const { cfg_key, locale = '*', value_type, value } = item || {}
      const activity_id = (item && item.activity_id) ? String(item.activity_id) : defaultActivity
      if (!cfg_key || !value_type)
        throw new Error(`非法配置项: ${JSON.stringify(item)}`)
      const v = (value_type === 'json' && typeof value !== 'string')
        ? JSON.stringify(value)
        : String(value ?? '')
      await conn.query(
        `INSERT INTO app_config (activity_id, cfg_key, locale, value_type, value)
         VALUES (?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE value_type = VALUES(value_type), value = VALUES(value)`,
        [activity_id, cfg_key, locale, value_type, v],
      )
    }
    await conn.commit()
    res.json({ status: 1, data: { updated: list.length } })
  }
  catch (e) {
    await conn.rollback()
    res.status(500).json({ status: 0, msg: e.message })
  }
  finally {
    conn.release()
  }
})

// 上传图片
router.post('/upload', authRequired, upload.single('file'), (req, res) => {
  if (!req.file)
    return res.json({ status: 0, msg: '未收到文件' })
  const url = `/uploads/${req.file.filename}`
  res.json({ status: 1, data: { url, name: req.file.originalname, size: req.file.size } })
})

module.exports = router
