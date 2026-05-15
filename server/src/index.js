require('dotenv').config()
const path = require('path')
const express = require('express')
const cors = require('cors')

const authRouter = require('./routes/auth')
const configRouter = require('./routes/config')
const adminRouter = require('./routes/admin')
const rankingRouter = require('./routes/ranking')
const { ensureSchema, ensureDefaultAdmin } = require('./scripts/initDb')

const app = express()
const PORT = Number(process.env.PORT || 4000)

app.use(cors())
app.use(express.json({ limit: '5mb' }))
app.use(express.urlencoded({ extended: true, limit: '5mb' }))

// 静态托管上传目录
const UPLOAD_DIR = path.resolve(process.cwd(), process.env.UPLOAD_DIR || 'uploads')
app.use('/uploads', express.static(UPLOAD_DIR))

// 路由
app.use('/api/admin', authRouter) // POST /api/admin/login
app.use('/api', configRouter) // GET  /api/config
app.use('/api/admin', adminRouter) // GET/PUT /api/admin/config, POST /api/admin/upload
app.use('/api', rankingRouter) // GET  /api/ranking

app.get('/api/health', (req, res) => res.json({ status: 1, data: { ok: true } }))

// 兜底错误
app.use((err, req, res, next) => {
  console.error('[server error]', err)
  res.status(500).json({ status: 0, msg: err.message || 'Internal error' })
})

async function start() {
  try {
    await ensureSchema()
    await ensureDefaultAdmin()
  }
  catch (e) {
    console.warn('[startup] 数据库初始化警告:', e.message)
  }
  app.listen(PORT, () => {
    console.log(`[server] listening on http://localhost:${PORT}`)
  })
}

start()
