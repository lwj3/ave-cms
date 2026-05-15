const express = require('express')
const pool = require('../db')

const router = express.Router()

function tryParseJSON(value, fallback) {
  try { return JSON.parse(value) }
  catch (e) { return fallback }
}

function decodeRow(row) {
  if (row.value_type === 'json')
    return tryParseJSON(row.value, null)
  return row.value
}

// 公开聚合接口：返回当前 lang 下生效的所有配置
// 合并规则：优先取 locale = lang 的记录，其次回落到 locale = '*'
router.get('/config', async (req, res) => {
  try {
    const lang = (req.query.lang || 'zh-cn').toString()
    const activity = (req.query.activity || 'default').toString()
    const [rows] = await pool.query(
      'SELECT cfg_key, locale, value_type, value FROM app_config WHERE activity_id = ? AND locale IN (?, ?)',
      [activity, '*', lang],
    )
    // 按 key 合并
    const merged = {}
    for (const r of rows) {
      const decoded = decodeRow(r)
      if (!(r.cfg_key in merged) || r.locale === lang)
        merged[r.cfg_key] = decoded
    }
    // 转成嵌套结构：theme.primary -> theme.primary
    const out = {}
    Object.keys(merged).forEach((k) => {
      const parts = k.split('.')
      let cur = out
      for (let i = 0; i < parts.length - 1; i++) {
        cur[parts[i]] = cur[parts[i]] || {}
        cur = cur[parts[i]]
      }
      cur[parts[parts.length - 1]] = merged[k]
    })
    res.json({ status: 1, data: out })
  }
  catch (e) {
    res.status(500).json({ status: 0, msg: e.message })
  }
})

module.exports = router
