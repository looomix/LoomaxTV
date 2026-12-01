/**
 * LoomaxTV · Cloudflare Pages Function
 *
 * 将会暴露 /api/storage 端点，使用 Cloudflare D1 持久化 zustand store。
 * 需要在 Cloudflare Pages 项目 -> 设置 -> 绑定 中添加 D1 数据库绑定，变量名为 DB。
 *
 * 端点：
 *   GET  /api/storage?health=1       健康检查
 *   GET  /api/storage?all=1          读取全部键值
 *   GET  /api/storage?key=<name>     读取单个键
 *   PUT  /api/storage  {key, value}  写入键值
 *   DELETE /api/storage?key=<name>   删除键值
 */

/** 只声明用到的 D1 能力，避免依赖 Cloudflare 全局类型注入。 */
interface D1PreparedStatementLike {
  bind(...values: unknown[]): D1PreparedStatementLike
  run(): Promise<{ success: boolean }>
  first<T = unknown>(): Promise<T | null>
  all<T = unknown>(): Promise<{ results: T[] | null }>
}

interface D1DatabaseLike {
  prepare(query: string): D1PreparedStatementLike
}

interface Env {
  DB?: D1DatabaseLike
}

interface PagesContext {
  request: Request
  env: Env
}

interface KvRow {
  key: string
  value: string
  updated_at: number
}

const MAX_KEY_LENGTH = 200
const MAX_VALUE_BYTES = 512 * 1024

const baseHeaders: Record<string, string> = {
  'Content-Type': 'application/json; charset=utf-8',
  'Cache-Control': 'no-store',
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET,PUT,DELETE,OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
}

function json(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), { status, headers: baseHeaders })
}

function isHealthy(env: Env): boolean {
  return Boolean(env && env.DB && typeof env.DB.prepare === 'function')
}

export const onRequest = async (context: PagesContext): Promise<Response> => {
  const { request, env } = context
  const url = new URL(request.url)

  if (request.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: baseHeaders })
  }

  if (!isHealthy(env)) {
    return json(
      { ok: false, driver: 'local', error: 'D1 binding DB is not configured' },
      200,
    )
  }

  const db = env.DB as D1DatabaseLike

  try {
    if (url.searchParams.has('health')) {
      await db.prepare('SELECT 1 AS ok').first()
      return json({ ok: true, driver: 'd1' })
    }

    if (url.searchParams.has('all')) {
      const result = await db
        .prepare('SELECT key, value FROM loomax_tv_kv')
        .all<KvRow>()
      const items: Record<string, string> = {}
      for (const row of result.results ?? []) {
        items[row.key] = row.value
      }
      return json({ ok: true, driver: 'd1', items })
    }

    const key = url.searchParams.get('key')

    if (request.method === 'GET') {
      if (!key) {
        return json({ ok: false, error: 'Missing key parameter' }, 400)
      }
      const row = await db
        .prepare('SELECT key, value, updated_at FROM loomax_tv_kv WHERE key = ?')
        .bind(key)
        .first<KvRow>()
      if (!row) {
        return json({ ok: false, error: 'Key not found' }, 404)
      }
      return json({ ok: true, driver: 'd1', key: row.key, value: row.value, updatedAt: row.updated_at })
    }

    if (request.method === 'PUT') {
      const body = (await request.json()) as { key?: unknown; value?: unknown }
      if (typeof body.key !== 'string' || typeof body.value !== 'string') {
        return json({ ok: false, error: 'key and value must be strings' }, 400)
      }
      if (!body.key || body.key.length > MAX_KEY_LENGTH) {
        return json({ ok: false, error: `key must be 1-${MAX_KEY_LENGTH} characters` }, 400)
      }
      if (new TextEncoder().encode(body.value).byteLength > MAX_VALUE_BYTES) {
        return json({ ok: false, error: 'value exceeds 512 KB limit' }, 413)
      }
      const now = Math.floor(Date.now() / 1000)
      await db
        .prepare(
          `INSERT INTO loomax_tv_kv (key, value, updated_at) VALUES (?, ?, ?)
           ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at`,
        )
        .bind(body.key, body.value, now)
        .run()
      return json({ ok: true, driver: 'd1', key: body.key, updatedAt: now })
    }

    if (request.method === 'DELETE') {
      if (!key) {
        return json({ ok: false, error: 'Missing key parameter' }, 400)
      }
      await db.prepare('DELETE FROM loomax_tv_kv WHERE key = ?').bind(key).run()
      return json({ ok: true, driver: 'd1', key })
    }

    return json({ ok: false, error: 'Method not allowed' }, 405)
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error'
    return json(
      { ok: false, driver: 'd1', error: 'D1 request failed', message, hint: '请确认已执行 db/schema.sql 并正确绑定 DB' },
      500,
    )
  }
}
