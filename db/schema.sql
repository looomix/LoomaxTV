-- LoomaxTV · Cloudflare D1 初始化脚本
-- 用法：在 Cloudflare Dashboard -> 存储和数据库 -> D1 -> 你的数据库 -> Explore Data
--       粘贴以下 SQL 并 Run All；或使用 wrangler d1 execute loomax-tv --file=db/schema.sql

CREATE TABLE IF NOT EXISTS loomax_tv_kv (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL,
  updated_at INTEGER NOT NULL DEFAULT (strftime('%s', 'now'))
);

CREATE INDEX IF NOT EXISTS idx_loomax_tv_kv_updated_at
  ON loomax_tv_kv (updated_at DESC);
