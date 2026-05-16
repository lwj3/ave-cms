# ave_520metya server

Node + Express + MySQL 配置中心后端，为 `index.vue` 用户页与 `config.vue` 管理页提供配置读写、图片上传、排行榜代理。

## 启动

```bash
cd server
cp .env.example .env   # 修改 DB 与 JWT
pnpm install           # 或 npm install / yarn
pnpm start             # 启动后默认监听 4000
```

启动时会自动建表并 upsert 默认管理员（`.env` 中的 `ADMIN_DEFAULT_*`）。

## 接口

- `POST /api/admin/login` 登录，返回 JWT
- `GET  /api/config?lang=zh-cn` 公开配置聚合（已合并 `*` 兜底与当前语言覆盖）
- `GET  /api/admin/config` 全量原始配置（鉴权）
- `PUT  /api/admin/config` 批量 upsert，body 为 `[{ cfg_key, locale, value_type, value }]`（鉴权）
- `POST /api/admin/upload` 图片上传，multipart 字段名 `file`（鉴权），返回 `{ url }`
- `GET  /api/ranking` 读取 `ranking.source` 配置代理上游
- `GET  /api/health` 健康检查（含 DB ping），DB 不通时返回 503

## 生产部署（PM2）

推荐使用 PM2 托管，自动重启 + 多实例 + 内存超限保护 + 日志切割。

```bash
# 1. 安装依赖（pm2 已写入 devDependencies）
pnpm install

# 2. 启动（cluster 模式，按 ecosystem.config.js）
pnpm pm2:start

# 3. 常用命令
pnpm pm2:status     # 查看进程状态
pnpm pm2:logs       # 实时日志
pnpm pm2:reload     # 0 停机重载（代码更新后）
pnpm pm2:restart    # 普通重启
pnpm pm2:stop       # 停止

# 4. 开机自启（首次需 root）
pnpm pm2:save
pm2 startup         # 按提示复制执行 systemd 注册命令
```

`ecosystem.config.js` 默认值：
- `instances=1`（环境变量 `PM2_INSTANCES=max` 可占满所有核）
- `max_memory_restart=512M`，超出自动重启防泄漏
- `max_restarts=10` + `min_uptime=30s`，避免崩溃循环
- `kill_timeout=8000`，给进程 8s 优雅退出

## 稳定性机制（已内置）

1. **进程级容错**：`uncaughtException` 触发优雅关闭并由 PM2 拉起新实例；`unhandledRejection` 仅记录不退出。
2. **优雅退出**：SIGTERM/SIGINT 时停止接收新请求 → 等 in-flight 完成 → 关 DB 连接池 → 退出，8s 兜底强退。
3. **请求/连接超时**：`req.setTimeout=30s`、`res.setTimeout=35s`、`keepAliveTimeout=65s`，防慢请求堆积。
4. **健康检查带 DB ping**：`/api/health` DB 不通返回 503，供负载均衡/PM2 探针使用。
5. **trust proxy**：反向代理后正确获取客户端 IP。

## 反向代理建议（nginx）

```nginx
location /api/ {
  proxy_pass http://127.0.0.1:4000;
  proxy_http_version 1.1;
  proxy_set_header Host $host;
  proxy_set_header X-Real-IP $remote_addr;
  proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
  proxy_read_timeout 60s;
}
```

