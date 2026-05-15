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

async function main() {
  try {
    await ensureSchema()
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

module.exports = { ensureSchema, ensureDefaultAdmin }
