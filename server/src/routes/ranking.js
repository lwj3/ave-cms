const express = require('express')
const axios = require('axios')
const pool = require('../db')

const router = express.Router()

// 解析 JSON 列：mysql 驱动有时返回字符串，有时返回对象
function parseJsonCol(v) {
  if (v == null)
    return null
  if (typeof v === 'object')
    return v
  try {
    return JSON.parse(v)
  }
  catch (e) {
    return null
  }
}

function pickBy(obj, picker) {
  if (!picker)
    return obj
  const parts = String(picker).split('.').filter(Boolean)
  let cur = obj
  for (const p of parts) {
    if (cur == null)
      return cur
    cur = cur[p]
  }
  return cur
}

// 公开排行榜接口
// 数据来源优先级：
//   1) activity_config.modules.list 中 type=ranking 的模块的 api_url（新方案：admin 端按模块配置 URL）
//      - 可通过 query.module=<id> 指定具体模块；未指定则取第一个 type=ranking 模块
//      - method 固定为 GET，无 picker（接口直接返回最终数据结构）
//   2) activity_config.ranking.source（老方案，兼容字段：url/method/params/headers/picker）
router.get('/ranking', async (req, res) => {
  try {
    const activity = (req.query.activity || 'default').toString()
    const moduleId = (req.query.module || '').toString().trim()

    const [rows] = await pool.query(
      'SELECT modules, ranking FROM activity_config WHERE id = ? LIMIT 1',
      [activity],
    )
    if (!rows.length)
      return res.json({ status: 0, msg: '活动不存在' })

    const modulesCol = parseJsonCol(rows[0].modules) || {}
    const rankingCol = parseJsonCol(rows[0].ranking) || {}
    const list = Array.isArray(modulesCol.list) ? modulesCol.list : []

    // 1) 新方案：从 modules.list 找排行模块的 api_url
    let target = null
    if (moduleId)
      target = list.find(m => m && m.type === 'ranking' && m.id === moduleId)
    if (!target)
      target = list.find(m => m && m.type === 'ranking' && m.api_url)

    if (target && target.api_url) {
      const fwdQuery = { ...req.query }
      delete fwdQuery.activity
      delete fwdQuery.module
      const upstream = await axios({
        url: String(target.api_url).trim(),
        method: 'GET',
        params: fwdQuery,
        headers: { lang: req.headers.lang || 'cn' },
        timeout: 15000,
      })
      // 上游若包裹在 { data: ... } 里，按常见约定剥一层
      const data = upstream.data && Object.prototype.hasOwnProperty.call(upstream.data, 'data')
        ? upstream.data.data
        : upstream.data
      return res.json({ status: 1, data })
    }

    // 2) 老方案：ranking.source（保留兼容）
    const source = rankingCol.source
    if (!source || !source.url)
      return res.json({ status: 0, msg: '排行榜未配置' })

    const { url, method = 'GET', params = {}, headers = {}, picker = '' } = source
    const fwdQuery = { ...req.query }
    delete fwdQuery.activity
    delete fwdQuery.module
    const upstream = await axios({
      url,
      method,
      params: method.toUpperCase() === 'GET' ? { ...params, ...fwdQuery } : params,
      data: method.toUpperCase() === 'GET' ? undefined : params,
      headers: { lang: req.headers.lang || 'cn', ...headers },
      timeout: 15000,
    })

    const data = pickBy(upstream.data, picker)
    res.json({ status: 1, data })
  }
  catch (e) {
    res.status(200).json({ status: 0, msg: e.message })
  }
})

module.exports = router
