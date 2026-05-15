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
