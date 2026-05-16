/**
 * PM2 进程管理配置
 * 启动：pm2 start ecosystem.config.js --env production
 * 日志：pm2 logs ave-server
 * 重载：pm2 reload ave-server   （零停机，适合代码更新）
 * 重启：pm2 restart ave-server  （非零停机）
 * 停止：pm2 stop ave-server
 * 状态：pm2 status
 *
 * 开机自启：pm2 save && pm2 startup
 */
const process = require('node:process')

module.exports = {
  apps: [
    {
      name: 'ave-server',
      script: 'src/index.js',
      cwd: __dirname,

      // 多实例 + 负载均衡（cluster 模式）。
      // 单核机器可设 1；多核机器用 'max' 占满所有核。
      instances: process.env.PM2_INSTANCES || 1,
      exec_mode: 'cluster',

      // 监控与重启策略
      watch: false, // 生产关闭文件监听
      autorestart: true,
      max_restarts: 10, // 1 分钟内最多重启 10 次，超过则停止避免反复崩溃
      min_uptime: '30s', // 启动后存活 30s 才算成功，否则计入失败重启次数
      restart_delay: 3000, // 重启间隔 3s，避免雪崩
      kill_timeout: 8000, // SIGTERM 后等待 8s 让进程优雅退出，再 SIGKILL
      wait_ready: false, // 如需 process.send('ready') 通知 PM2 已就绪，可置 true
      listen_timeout: 10000,

      // 内存超限自动重启（防泄漏）
      max_memory_restart: '512M',

      // 日志
      merge_logs: true,
      log_date_format: 'YYYY-MM-DD HH:mm:ss Z',
      out_file: './logs/out.log',
      error_file: './logs/error.log',

      env: {
        NODE_ENV: 'development',
      },
      env_production: {
        NODE_ENV: 'production',
      },
    },
  ],
}
