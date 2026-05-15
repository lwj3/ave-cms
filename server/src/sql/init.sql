-- 配置中心初始化脚本
-- 执行方式： mysql -u root -p ave_520metya < src/sql/init.sql

CREATE TABLE IF NOT EXISTS app_config (
  id            BIGINT PRIMARY KEY AUTO_INCREMENT,
  activity_id   VARCHAR(64)  NOT NULL DEFAULT 'default',
  cfg_key       VARCHAR(64)  NOT NULL,
  locale        VARCHAR(16)  NOT NULL DEFAULT '*',
  value_type    ENUM('text','html','json','image') NOT NULL,
  value         MEDIUMTEXT   NOT NULL,
  updated_at    TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uk_act_key_locale (activity_id, cfg_key, locale)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 升级老表（幂等）：先用 INFORMATION_SCHEMA 判断列/索引是否存在，再决定是否执行真正的 ALTER
-- 这样手动整段执行也不会报 #1060 / #1061 / #1091

-- 1) 补充 activity_id 列（仅当不存在时）
SET @has_col := (SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS
  WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'app_config' AND COLUMN_NAME = 'activity_id');
SET @sql := IF(@has_col = 0,
  'ALTER TABLE app_config ADD COLUMN activity_id VARCHAR(64) NOT NULL DEFAULT ''default'' AFTER id',
  'SELECT 1');
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- 2) 删除旧的单列唯一键 uk_key_locale（仅当存在时）
SET @has_old_idx := (SELECT COUNT(*) FROM INFORMATION_SCHEMA.STATISTICS
  WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'app_config' AND INDEX_NAME = 'uk_key_locale');
SET @sql := IF(@has_old_idx > 0,
  'ALTER TABLE app_config DROP INDEX uk_key_locale',
  'SELECT 1');
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- 3) 添加新的联合唯一键 uk_act_key_locale（仅当不存在时）
SET @has_new_idx := (SELECT COUNT(*) FROM INFORMATION_SCHEMA.STATISTICS
  WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'app_config' AND INDEX_NAME = 'uk_act_key_locale');
SET @sql := IF(@has_new_idx = 0,
  'ALTER TABLE app_config ADD UNIQUE KEY uk_act_key_locale (activity_id, cfg_key, locale)',
  'SELECT 1');
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

CREATE TABLE IF NOT EXISTS admin_user (
  id         BIGINT PRIMARY KEY AUTO_INCREMENT,
  username   VARCHAR(64) UNIQUE NOT NULL,
  password   VARCHAR(128) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 活动元数据表
CREATE TABLE IF NOT EXISTS activity (
  id         VARCHAR(64) PRIMARY KEY,
  name       VARCHAR(128) NOT NULL DEFAULT '',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO activity (id, name) VALUES ('default', '默认活动') ON DUPLICATE KEY UPDATE name = VALUES(name);

-- 主题色（语言无关）
INSERT INTO app_config (activity_id, cfg_key, locale, value_type, value) VALUES
  ('default', 'theme.primary',     '*', 'text', '#F49308'),
  ('default', 'theme.bg',          '*', 'text', '#111111'),
  ('default', 'theme.thirdColor',  '*', 'text', '#818e9d'),
  ('default', 'theme.borderColor', '*', 'text', '#383e46'),
  ('default', 'theme.mainColor',   '*', 'text', '#FFFFFF')
ON DUPLICATE KEY UPDATE value = VALUES(value);

-- 活动标题（按语言），同步 document.title
INSERT INTO app_config (activity_id, cfg_key, locale, value_type, value) VALUES
  ('default', 'site.title', 'zh-cn', 'text', 'AVE x 元宇宙狗 交易冲榜赛'),
  ('default', 'site.title', 'en',    'text', 'AVE x MetaverseDog Trading Competition')
ON DUPLICATE KEY UPDATE value = VALUES(value);

-- 头图（按语言）
INSERT INTO app_config (activity_id, cfg_key, locale, value_type, value) VALUES
  ('default', 'banner.image', 'zh-cn', 'image', '/src/assets/images/v8/top-cn.jpg'),
  ('default', 'banner.image', 'en',    'image', '/src/assets/images/v8/top-en.jpg')
ON DUPLICATE KEY UPDATE value = VALUES(value);

-- 排行接口配置（语言无关）
INSERT INTO app_config (activity_id, cfg_key, locale, value_type, value) VALUES
  ('default', 'ranking.source', '*', 'json', '{"url":"https://api.agacve.com/campaign/v1/ranking/dog_rank","method":"GET","params":{},"picker":"data"}')
ON DUPLICATE KEY UPDATE value = VALUES(value);

-- CTA 跳转配置（语言无关）
INSERT INTO app_config (activity_id, cfg_key, locale, value_type, value) VALUES
  ('default', 'cta.join', '*', 'json', '{"token":"0x9012f779bf967355435bd2b29b0fb0e3235a7777","chain":"bsc","name":"元宇宙狗","fallback":"https://pro.ave.ai/token/0x9012f779bf967355435bd2b29b0fb0e3235a7777-bsc"}')
ON DUPLICATE KEY UPDATE value = VALUES(value);

-- 分享文案（按语言），支持占位符：{name} = 项目名，{url} = 活动链接
INSERT INTO app_config (activity_id, cfg_key, locale, value_type, value) VALUES
  ('default', 'share.text', 'zh-cn', 'text', '[ 活动名称 ]\nAVE X {name} 交易冲榜赛\n\n[ 活动链接 ]\n{url}'),
  ('default', 'share.text', 'en',    'text', '[ Event Name ]\nAVE x {name} Trading Competition\n\n[ Event Link ]\n{url}')
ON DUPLICATE KEY UPDATE value = VALUES(value);

-- 动态模块列表（语言无关，内嵌 i18n 多语言）
-- 每项结构：{ id, type: 'rich'|'ranking'|'contact', badge?, links?, i18n: { 'zh-cn': {title, content_html}, 'en': {title, content_html} } }
-- 顺序即数组顺序
INSERT INTO app_config (activity_id, cfg_key, locale, value_type, value) VALUES
  ('default', 'modules.list', '*', 'json', '[{"id":"pool","type":"rich","i18n":{"zh-cn":{"title":"总奖池","content_html":"<div style=\\"color:#F49308;font-size:24px;font-weight:600;\\">10000 USDT</div><span style=\\"color:#818e9d;font-size:12px;\\">等值代币</span>"},"en":{"title":"Total Pool","content_html":"<div style=\\"color:#F49308;font-size:24px;font-weight:600;\\">10000 USDT</div><span style=\\"color:#818e9d;font-size:12px;\\">equivalent tokens</span>"}}},{"id":"tiered","type":"rich","badge":"瓜分200U","i18n":{"zh-cn":{"title":"阶梯交易赛","content_html":"<p>这是阶梯交易内容从接口获取，支持富文本</p>"},"en":{"title":"Tiered Trading","content_html":"<p>Tiered trading content (rich text supported)</p>"}}},{"id":"ranking","type":"ranking","i18n":{"zh-cn":{"title":"实时排行"},"en":{"title":"Live Ranking"}}},{"id":"contact","type":"contact","links":{"x_official":"https://x.com/aveai_info","tg_official":"https://t.me/+XO3EZu8UnSczMmQ1"},"i18n":{"zh-cn":{"title":"联系我们"},"en":{"title":"Contact Us"}}},{"id":"notice","type":"rich","i18n":{"zh-cn":{"title":"注意事项","content_html":"<p>这是注意事项内容从接口获取，支持富文本</p>"},"en":{"title":"Notice","content_html":"<p>Notice content (rich text supported)</p>"}}}]')
ON DUPLICATE KEY UPDATE value = VALUES(value);
