const express = require('express')
const pool = require('../db')

const router = express.Router()

const CONFIG_COLS = ['theme', 'site', 'banner', 'share', 'cta', 'meta', 'ranking', 'modules']
const LOCALES = ['zh-cn', 'en', 'zh-tw', 'ko', 'vi', 'id', 'fr']

function isI18nNode(v) {
  if (!v || typeof v !== 'object' || Array.isArray(v))
    return false
  const keys = Object.keys(v)
  if (!keys.length)
    return false
  return keys.every(k => LOCALES.includes(k))
}

// 递归折叠 i18n 节点：键集合属于 LOCALES 的对象按 lang 取值，缺失回落 zh-cn
// 数组保留原样（modules.list 的 i18n 由前端运行时按 lang 取）
function reduceI18n(node, lang) {
  if (Array.isArray(node))
    return node
  if (node && typeof node === 'object') {
    if (isI18nNode(node))
      return node[lang] != null ? node[lang] : (node['zh-cn'] != null ? node['zh-cn'] : Object.values(node)[0])
    const out = {}
    for (const k of Object.keys(node))
      out[k] = reduceI18n(node[k], lang)
    return out
  }
  return node
}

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

function bt(name) {
  return `\`${name}\``
}

// 公开聚合接口：返回当前 lang 下生效的所有配置
router.get('/config', async (req, res) => {
  try {
    const lang = (req.query.lang || 'zh-cn').toString()
    const activity = (req.query.activity || 'default').toString()
    const cols = CONFIG_COLS.map(bt).join(', ')
    const [rows] = await pool.query(
      `SELECT ${cols} FROM activity_config WHERE id = ? LIMIT 1`,
      [activity],
    )
    if (!rows.length)
      return res.json({ status: 1, data: {} })
    const out = {}
    for (const c of CONFIG_COLS) {
      const v = parseJsonCol(rows[0][c])
      if (v !== undefined)
        out[c] = reduceI18n(v, lang)
    }
    res.json({ status: 1, data: out })
  }
  catch (e) {
    res.status(500).json({ status: 0, msg: e.message })
  }
})

module.exports = router
