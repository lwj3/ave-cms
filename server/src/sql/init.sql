-- 配置中心初始化脚本（宽表版本：每个活动一行，每个顶层配置项一列）
-- 执行方式： mysql -u root -p ave_520metya < src/sql/init.sql

-- 活动配置宽表：一行一个活动
-- 每个顶层配置项独立一列；列内 JSON 仅承载该项自身的子结构（含 i18n）
CREATE TABLE IF NOT EXISTS activity_config (
  id          VARCHAR(64) PRIMARY KEY,
  name        VARCHAR(128) NOT NULL DEFAULT '',
  theme       JSON NULL,   -- { primary, bg, cardBg, thirdColor, borderColor, mainColor }
  site        JSON NULL,   -- { title: { 'zh-cn': '...', 'en': '...' } }
  banner      JSON NULL,   -- { image: { 'zh-cn': '...', 'en': '...' } }
  share       JSON NULL,   -- { text:  { 'zh-cn': '...', 'en': '...' } }
  cta         JSON NULL,   -- { join: { token, chain, name, fallback } }
  meta        JSON NULL,   -- { html: '<meta name="..." content="..." />...' } 注入到页面 <head>
  ranking     JSON NULL,   -- { source: { url, method, params, picker } }
  modules     JSON NULL,   -- { list:  [ { id, type, badge?, links?, i18n: {...} }, ... ] }
  created_at  TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at  TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS admin_user (
  id         BIGINT PRIMARY KEY AUTO_INCREMENT,
  username   VARCHAR(64) UNIQUE NOT NULL,
  password   VARCHAR(128) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 默认活动种子数据：每列独立 JSON
INSERT INTO activity_config (id, name, theme, site, banner, share, cta, ranking, modules) VALUES (
  'default',
  '默认活动',
  CAST('{"primary":"#F49308","bg":"#111111","cardBg":"#1a1d23","thirdColor":"#818e9d","borderColor":"#383e46","mainColor":"#FFFFFF"}' AS JSON),
  CAST('{"title":{"zh-cn":"AVE x 元宇宙狗 交易冲榜赛","en":"AVE x MetaverseDog Trading Competition"}}' AS JSON),
  CAST('{"image":{"zh-cn":"/src/assets/images/v8/top-cn.jpg","en":"/src/assets/images/v8/top-en.jpg"}}' AS JSON),
  CAST('{"text":{"zh-cn":"[ 活动名称 ]\\nAVE X {name} 交易冲榜赛\\n\\n[ 活动链接 ]\\n{url}","en":"[ Event Name ]\\nAVE x {name} Trading Competition\\n\\n[ Event Link ]\\n{url}"}}' AS JSON),
  CAST('{"join":{"token":"0x9012f779bf967355435bd2b29b0fb0e3235a7777","chain":"bsc","name":"元宇宙狗","fallback":"https://pro.ave.ai/token/0x9012f779bf967355435bd2b29b0fb0e3235a7777-bsc"}}' AS JSON),
  CAST('{"source":{"url":"https://api.agacve.com/campaign/v1/ranking/dog_rank","method":"GET","params":{},"picker":"data"}}' AS JSON),
  CAST('{"list":[{"id":"pool","type":"rich","i18n":{"zh-cn":{"title":"总奖池","content_html":"<div style=\\"color:#F49308;font-size:24px;font-weight:600;\\">10000 USDT</div><span style=\\"color:#818e9d;font-size:12px;\\">等值代币</span>"},"en":{"title":"Total Pool","content_html":"<div style=\\"color:#F49308;font-size:24px;font-weight:600;\\">10000 USDT</div><span style=\\"color:#818e9d;font-size:12px;\\">equivalent tokens</span>"}}},{"id":"tiered","type":"rich","badge":"瓜分200U","i18n":{"zh-cn":{"title":"阶梯交易赛","content_html":"<p>这是阶梯交易内容从接口获取，支持富文本</p>"},"en":{"title":"Tiered Trading","content_html":"<p>Tiered trading content (rich text supported)</p>"}}},{"id":"ranking","type":"ranking","i18n":{"zh-cn":{"title":"实时排行"},"en":{"title":"Live Ranking"}}},{"id":"contact","type":"contact","links":{"x_official":"https://x.com/aveai_info","tg_official":"https://t.me/+XO3EZu8UnSczMmQ1"},"i18n":{"zh-cn":{"title":"联系我们"},"en":{"title":"Contact Us"}}},{"id":"notice","type":"rich","i18n":{"zh-cn":{"title":"注意事项","content_html":"<p>这是注意事项内容从接口获取，支持富文本</p>"},"en":{"title":"Notice","content_html":"<p>Notice content (rich text supported)</p>"}}}]}' AS JSON)
)
ON DUPLICATE KEY UPDATE name = VALUES(name);
