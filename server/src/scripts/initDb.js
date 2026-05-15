// 启动时自检：建表 + 初始化默认管理员
require('dotenv').config()
const fs = require('fs')
const path = require('path')
const bcrypt = require('bcryptjs')
const pool = require('../db')

async function ensureSchema() {
  const sqlPath = path.resolve(__dirname, '../sql/init.sql')
  const raw = fs.readFileSync(sqlPath, 'utf8')
  // 简单切分多语句（注意：SQL 内的字符串中不要包含 ';' 行尾，否则需要更智能切分）
  const stmts = raw
    .split(/;\s*\n/)
    .map(s => s.trim())
    .filter(s => s && !s.startsWith('--'))
  const conn = await pool.getConnection()
  try {
    for (const s of stmts) {
      try { await conn.query(s) }
      catch (e) {
        console.warn('[init.sql] 执行失败（可忽略已存在的表/记录）:', e.message)
      }
    }
  }
  finally {
    conn.release()
  }
}

async function ensureDefaultAdmin() {
  const username = process.env.ADMIN_DEFAULT_USERNAME || 'admin'
  const password = process.env.ADMIN_DEFAULT_PASSWORD || 'admin123'
  const [rows] = await pool.query('SELECT id FROM admin_user WHERE username = ? LIMIT 1', [username])
  const hash = await bcrypt.hash(password, 10)
  if (!rows.length) {
    await pool.query('INSERT INTO admin_user (username, password) VALUES (?, ?)', [username, hash])
    console.log(`[admin] 已创建默认管理员: ${username}`)
  }
  else {
    console.log(`[admin] 默认管理员已存在: ${username}`)
  }
}

// 把旧表 app_config + activity 的数据合并搬到 activity_config（一行一个活动，配置塞进 JSON）
// 迁移成功后删除旧表，幂等：旧表不存在则跳过
async function migrateLegacyToWideTable() {
  const [tbls] = await pool.query(
    `SELECT TABLE_NAME FROM INFORMATION_SCHEMA.TABLES
     WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME IN ('app_config','activity')`,
  )
  const names = new Set(tbls.map(r => r.TABLE_NAME))
  if (!names.has('app_config')) {
    console.log('[migrate] 旧表 app_config 不存在，跳过迁移')
    return
  }

  const [actRows] = names.has('activity')
    ? await pool.query('SELECT id, name FROM activity')
    : [[{ id: 'default', name: '默认活动' }]]

  const [cfgRows] = await pool.query(
    'SELECT activity_id, cfg_key, locale, value_type, value FROM app_config',
  )
  if (!cfgRows.length) {
    console.log('[migrate] 旧表无数据，直接清理')
    await pool.query('DROP TABLE IF EXISTS app_config')
    if (names.has('activity')) await pool.query('DROP TABLE IF EXISTS activity')
    return
  }

  // activity_id -> config 对象
  const bag = new Map()
  function setPath(obj, pathParts, locale, value) {
    let cur = obj
    for (let i = 0; i < pathParts.length - 1; i++) {
      const k = pathParts[i]
      if (typeof cur[k] !== 'object' || cur[k] === null || Array.isArray(cur[k]))
        cur[k] = {}
      cur = cur[k]
    }
    const last = pathParts[pathParts.length - 1]
    if (locale === '*') {
      cur[last] = value
    }
    else {
      if (typeof cur[last] !== 'object' || cur[last] === null || Array.isArray(cur[last]))
        cur[last] = {}
      cur[last][locale] = value
    }
  }

  for (const r of cfgRows) {
    const aid = r.activity_id || 'default'
    if (!bag.has(aid)) bag.set(aid, {})
    let v = r.value
    if (r.value_type === 'json') {
      try { v = JSON.parse(r.value) }
      catch (e) { v = r.value }
    }
    setPath(bag.get(aid), String(r.cfg_key).split('.'), r.locale, v)
  }

  const nameMap = new Map(actRows.map(a => [a.id, a.name || a.id]))
  const COLS = ['theme', 'site', 'banner', 'share', 'cta', 'ranking', 'modules']
  for (const [aid, cfg] of bag.entries()) {
    const name = nameMap.get(aid) || aid
    const cols = COLS.map(c => (cfg[c] !== undefined ? JSON.stringify(cfg[c]) : null))
    await pool.query(
      `INSERT INTO activity_config
         (id, name, theme, site, banner, \`share\`, cta, ranking, modules)
       VALUES
         (?, ?, CAST(? AS JSON), CAST(? AS JSON), CAST(? AS JSON), CAST(? AS JSON), CAST(? AS JSON), CAST(? AS JSON), CAST(? AS JSON))
       ON DUPLICATE KEY UPDATE
         name = VALUES(name),
         theme = VALUES(theme), site = VALUES(site), banner = VALUES(banner),
         \`share\` = VALUES(\`share\`), cta = VALUES(cta),
         ranking = VALUES(ranking), modules = VALUES(modules)`,
      [aid, name, ...cols],
    )
    console.log(`[migrate] 已迁移活动 ${aid} (${COLS.filter(c => cfg[c] !== undefined).length} 列有值)`)
  }

  // 校验：每个旧活动都已写进新表
  const [check] = await pool.query('SELECT id FROM activity_config')
  const got = new Set(check.map(r => r.id))
  const missing = [...bag.keys()].filter(id => !got.has(id))
  if (missing.length) {
    console.error('[migrate] 迁移校验失败，缺少活动:', missing.join(','))
    return
  }
  await pool.query('DROP TABLE IF EXISTS app_config')
  if (names.has('activity')) await pool.query('DROP TABLE IF EXISTS activity')
  console.log('[migrate] 旧表 app_config / activity 已删除')
}

async function main() {
  try {
    await ensureSchema()
    await migrateLegacyToWideTable()
    await ensureDefaultAdmin()
    console.log('[initDb] 完成')
  }
  catch (e) {
    console.error('[initDb] 失败:', e)
    process.exitCode = 1
  }
  finally {
    await pool.end()
  }
}

if (require.main === module) main()

module.exports = { ensureSchema, ensureDefaultAdmin, migrateLegacyToWideTable }
