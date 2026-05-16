require('dotenv').config()
const path = require('node:path')
const process = require('node:process')
const express = require('express')
const cors = require('cors')

const pool = require('./db')
const authRouter = require('./routes/auth')
const configRouter = require('./routes/config')
const adminRouter = require('./routes/admin')
const rankingRouter = require('./routes/ranking')
const { ensureSchema, ensureDefaultAdmin } = require('./scripts/initDb')

const app = express()
const PORT = Number(process.env.PORT || 4000)

// 信任反向代理（nginx/cloudflare 等），保证 req.ip/req.protocol 准确
app.set('trust proxy', 1)

app.use(cors())
app.use(express.json({ limit: '5mb' }))
app.use(express.urlencoded({ extended: true, limit: '5mb' }))

// 请求级超时保护：避免后端被慢上游/僵死请求拖垮
app.use((req, res, next) => {
  req.setTimeout(30000) // 30s
  res.setTimeout(35000)
  next()
})

// 静态托管上传目录
const UPLOAD_DIR = path.resolve(process.cwd(), process.env.UPLOAD_DIR || 'uploads')
app.use('/uploads', express.static(UPLOAD_DIR))

// 路由
app.use('/api/admin', authRouter) // POST /api/admin/login
app.use('/api', configRouter) // GET  /api/config
app.use('/api/admin', adminRouter) // GET/PUT /api/admin/config, POST /api/admin/upload
app.use('/api', rankingRouter) // GET  /api/ranking

// 健康检查：附带 DB ping，方便外部健康探针/PM2 监控判定服务是否真正可用
app.get('/api/health', async (req, res) => {
  let dbOk = false
  try {
    await pool.query('SELECT 1')
    dbOk = true
  }
  catch (e) {
    console.warn('[health] db ping failed:', e.message)
  }
  res.status(dbOk ? 200 : 503).json({
    status: dbOk ? 1 : 0,
    data: {
      ok: dbOk,
      uptime: Math.floor(process.uptime()),
      pid: process.pid,
      ts: Date.now(),
    },
  })
})

// 兜底错误
app.use((err, req, res, _next) => {
  console.error('[server error]', err)
  if (res.headersSent)
    return
  res.status(500).json({ status: 0, msg: err.message || 'Internal error' })
})

let server = null
let shuttingDown = false

async function start() {
  try {
    await ensureSchema()
    await ensureDefaultAdmin()
  }
  catch (e) {
    console.warn('[startup] 数据库初始化警告:', e.message)
  }

  server = app.listen(PORT, () => {
    console.log(`[server] pid=${process.pid} listening on http://localhost:${PORT}`)
    // PM2 wait_ready=true 时通知 PM2 进程已就绪
    if (typeof process.send === 'function')
      process.send('ready')
  })

  // 连接级超时（防 keep-alive 长连接堆积）
  server.keepAliveTimeout = 65000
  server.headersTimeout = 66000
}

// 优雅关闭：停止接收新请求 → 等待 in-flight 完成 → 关闭 DB 连接池 → 退出
async function gracefulShutdown(signal) {
  if (shuttingDown)
    return
  shuttingDown = true
  console.log(`[shutdown] received ${signal}, closing gracefully...`)

  // 强制兜底：8s 内未完成则强退（与 pm2 kill_timeout 对齐）
  const forceExit = setTimeout(() => {
    console.error('[shutdown] forced exit after timeout')
    process.exit(1)
  }, 8000)
  forceExit.unref()

  try {
    if (server) {
      await new Promise((resolve) => {
        server.close(err => err ? console.error('[shutdown] server close err:', err.message) : null)
        resolve()
      })
    }
    try {
      await pool.end()
      console.log('[shutdown] db pool closed')
    }
    catch (e) {
      console.warn('[shutdown] db pool close warn:', e.message)
    }
    console.log('[shutdown] done')
    process.exit(0)
  }
  catch (e) {
    console.error('[shutdown] error:', e)
    process.exit(1)
  }
}

// 进程级容错：避免单次异常导致整个进程崩溃
process.on('uncaughtException', (err) => {
  console.error('[uncaughtException]', err)
  // 严重错误时由 PM2 拉起新实例：发起优雅关闭
  gracefulShutdown('uncaughtException')
})
process.on('unhandledRejection', (reason) => {
  console.error('[unhandledRejection]', reason)
  // 未处理的 Promise rejection 仅记录，不立刻关进程（避免误伤）
})

// 信号处理（pm2 stop / docker stop / kill 默认发送 SIGTERM；Ctrl-C 是 SIGINT）
process.on('SIGTERM', () => gracefulShutdown('SIGTERM'))
process.on('SIGINT', () => gracefulShutdown('SIGINT'))

start()
