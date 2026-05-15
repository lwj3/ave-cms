const express = require('express')
const axios = require('axios')
const pool = require('../db')

const router = express.Router()

function pickBy(obj, picker) {
  if (!picker) return obj
  const parts = String(picker).split('.').filter(Boolean)
  let cur = obj
  for (const p of parts) {
    if (cur == null) return cur
    cur = cur[p]
  }
  return cur
}

// 公开排行榜接口：读取 ranking.source 配置后代理转发
router.get('/ranking', async (req, res) => {
  try {
    const activity = (req.query.activity || 'default').toString()
    const [rows] = await pool.query(
      "SELECT value, value_type FROM app_config WHERE activity_id = ? AND cfg_key = 'ranking.source' AND locale = '*' LIMIT 1",
      [activity],
    )
    if (!rows.length)
      return res.json({ status: 0, msg: '排行榜未配置' })

    let source
    try { source = JSON.parse(rows[0].value) }
    catch (e) { return res.json({ status: 0, msg: '排行榜配置格式错误' }) }

    const { url, method = 'GET', params = {}, headers = {}, picker = '' } = source || {}
    if (!url)
      return res.json({ status: 0, msg: '排行榜 URL 未配置' })

    // 转发参数时去掉本服务自用的 activity
    const fwdQuery = { ...req.query }
    delete fwdQuery.activity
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
