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

// 顶层配置项 = 表中的 8 个独立列
const CONFIG_COLS = ['theme', 'site', 'banner', 'share', 'cta', 'meta', 'ranking', 'modules']

// mysql2 JSON 列读出来已经是对象，但保险起见做一次 parse
function parseJsonCol(v) {
  if (v == null)
    return undefined
  if (typeof v === 'object')
    return v
  try {
    return JSON.parse(v)
  }
  catch (e) {
    return undefined
  }
}

// 把 row 的 7 列组装成 { theme, site, ... } 对象（undefined 值省略）
function rowToConfig(row) {
  const out = {}
  for (const c of CONFIG_COLS) {
    const v = parseJsonCol(row[c])
    if (v !== undefined)
      out[c] = v
  }
  return out
}

// 把表名加反引号，避免 share/ranking 等可能与关键字冲突
function bt(name) {
  return `\`${name}\``
}

// 活动列表
router.get('/activities', authRequired, async (req, res) => {
  try {
    const [rows] = await pool.query(
      'SELECT id, name, created_at, updated_at FROM activity_config ORDER BY created_at ASC',
    )
    res.json({ status: 1, data: rows })
  }
  catch (e) {
    res.status(500).json({ status: 0, msg: e.message })
  }
})

// 新建活动（可选从已有活动复制配置）
// body: { id, name?, copyFrom? }
// 语义：
//   - copyFrom 未传（undefined / null）→ 用 'default' 作为默认复制源（兼容老调用方）
//   - copyFrom 为空字符串 → 明确不复制，空白配置
//   - copyFrom 为其它活动 id → 从该活动复制
router.post('/activity', authRequired, async (req, res) => {
  const id = String(req.body?.id || '').trim()
  const name = String(req.body?.name || id || '').trim()
  const rawCopyFrom = req.body?.copyFrom
  const copyFrom = (rawCopyFrom === undefined || rawCopyFrom === null)
    ? 'default'
    : String(rawCopyFrom).trim()
  if (!/^[a-zA-Z0-9_-]{1,64}$/.test(id))
    return res.json({ status: 0, msg: '活动 id 仅允许字母数字下划线和短横线，长度 1~64' })

  const conn = await pool.getConnection()
  try {
    await conn.beginTransaction()
    const [exist] = await conn.query('SELECT id FROM activity_config WHERE id = ?', [id])
    if (exist.length)
      throw new Error('活动 id 已存在')

    let srcConfig = {}
    if (copyFrom) {
      const cols = CONFIG_COLS.map(bt).join(', ')
      const [src] = await conn.query(
        `SELECT ${cols} FROM activity_config WHERE id = ?`,
        [copyFrom],
      )
      if (src.length)
        srcConfig = rowToConfig(src[0])
    }
    const placeholders = CONFIG_COLS.map(() => 'CAST(? AS JSON)').join(', ')
    const colNames = CONFIG_COLS.map(bt).join(', ')
    const colVals = CONFIG_COLS.map(c => (srcConfig[c] !== undefined ? JSON.stringify(srcConfig[c]) : null))
    await conn.query(
      `INSERT INTO activity_config (id, name, ${colNames}) VALUES (?, ?, ${placeholders})`,
      [id, name, ...colVals],
    )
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

// 删除活动
router.delete('/activity/:id', authRequired, async (req, res) => {
  const id = String(req.params.id || '').trim()
  if (!id || id === 'default')
    return res.json({ status: 0, msg: '不能删除默认活动' })
  try {
    await pool.query('DELETE FROM activity_config WHERE id = ?', [id])
    res.json({ status: 1, data: { id } })
  }
  catch (e) {
    res.status(500).json({ status: 0, msg: e.message })
  }
})

// 读取指定活动完整配置（对外仍以 { id, name, config: {...} } 形态返回）
router.get('/config', authRequired, async (req, res) => {
  try {
    const activity = (req.query.activity || 'default').toString()
    const cols = CONFIG_COLS.map(bt).join(', ')
    const [rows] = await pool.query(
      `SELECT id, name, ${cols}, updated_at FROM activity_config WHERE id = ? LIMIT 1`,
      [activity],
    )
    if (!rows.length)
      return res.json({ status: 0, msg: `活动 ${activity} 不存在` })
    const r = rows[0]
    res.json({
      status: 1,
      data: { id: r.id, name: r.name, config: rowToConfig(r), updated_at: r.updated_at },
    })
  }
  catch (e) {
    res.status(500).json({ status: 0, msg: e.message })
  }
})

// 全量保存：query: ?activity=xxx ；body: { name?: string, config: { theme?, site?, ... } }
// 仅更新 body.config 里出现的列（缺失列保持原值不变）
router.put('/config', authRequired, async (req, res) => {
  const activity = (req.query.activity || 'default').toString()
  const body = req.body || {}
  if (!body.config || typeof body.config !== 'object' || Array.isArray(body.config))
    return res.json({ status: 0, msg: '缺少 config 对象' })

  try {
    const sets = []
    const params = []
    if (typeof body.name === 'string') {
      sets.push('name = ?')
      params.push(body.name)
    }
    for (const c of CONFIG_COLS) {
      if (Object.prototype.hasOwnProperty.call(body.config, c)) {
        sets.push(`${bt(c)} = CAST(? AS JSON)`)
        params.push(JSON.stringify(body.config[c]))
      }
    }
    if (!sets.length)
      return res.json({ status: 0, msg: '无可更新字段' })
    params.push(activity)
    const [r] = await pool.query(
      `UPDATE activity_config SET ${sets.join(', ')} WHERE id = ?`,
      params,
    )
    if (!r.affectedRows)
      return res.json({ status: 0, msg: `活动 ${activity} 不存在` })
    res.json({ status: 1, data: { activity, updated: 1 } })
  }
  catch (e) {
    res.status(500).json({ status: 0, msg: e.message })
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
