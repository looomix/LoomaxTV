import type { StateStorage } from 'zustand/middleware'
import { getPublicEnv } from '@/shared/config/runtimeEnv'

/**
 * LoomaxTV 混合存储层
 *
 * - 默认（local）：所有 zustand store 仍使用浏览器 localStorage，行为与原版一致。
 * - Cloudflare D1（d1）：通过 /api/storage 读写 D1，同时保留本地副本作为离线缓存。
 *
 * 模式判定优先级：
 *   1. LMAX_STORAGE_TYPE=local  -> 强制本地
 *   2. LMAX_STORAGE_TYPE=d1     -> 强制 D1
 *   3. 自动探测 /api/storage?health=1，由 Pages Function 判断 DB 绑定是否可用
 */

export type StorageMode = 'local' | 'd1'

const STORAGE_ENDPOINT = '/api/storage'
const WRITE_DELAY_MS = 350

let modePromise: Promise<StorageMode> | null = null
let snapshotPromise: Promise<Record<string, string>> | null = null
let snapshotLoaded = false
const pendingWrites = new Map<string, { timer: ReturnType<typeof setTimeout>; value: string | null }>()

function safeLocalGet(key: string): string | null {
  try {
    return typeof localStorage === 'undefined' ? null : localStorage.getItem(key)
  } catch {
    return null
  }
}

function safeLocalSet(key: string, value: string): void {
  try {
    if (typeof localStorage !== 'undefined') localStorage.setItem(key, value)
  } catch {
    // 隐私模式或配额不足时静默降级
  }
}

function safeLocalRemove(key: string): void {
  try {
    if (typeof localStorage !== 'undefined') localStorage.removeItem(key)
  } catch {
    // ignore
  }
}

/** 探测当前部署是否具备 D1 能力；结果在页面生命周期内缓存。 */
export function resolveStorageMode(): Promise<StorageMode> {
  if (modePromise) return modePromise

  modePromise = (async () => {
    const forced = getPublicEnv('LMAX_STORAGE_TYPE')?.trim().toLowerCase()
    if (forced === 'local') return 'local'
    if (forced === 'd1') return 'd1'

    // 本地 vite dev server 没有 Pages Functions，探测只会得到 404，直接使用本地存储
    if (import.meta.env.DEV) return 'local'

    if (typeof fetch !== 'function') return 'local'

    try {
      const response = await fetch(`${STORAGE_ENDPOINT}?health=1`, {
        headers: { Accept: 'application/json' },
      })
      if (!response.ok) return 'local'
      const data = (await response.json()) as { ok?: boolean; driver?: string }
      return data.ok === true && data.driver === 'd1' ? 'd1' : 'local'
    } catch {
      return 'local'
    }
  })()

  return modePromise
}

/** 一次性拉取全部键值，避免每个 store 初始化时各发一次请求。 */
function loadSnapshot(): Promise<Record<string, string>> {
  if (snapshotPromise) return snapshotPromise

  snapshotPromise = (async () => {
    try {
      const response = await fetch(`${STORAGE_ENDPOINT}?all=1`, {
        headers: { Accept: 'application/json' },
      })
      if (!response.ok) return {}
      const data = (await response.json()) as {
        ok?: boolean
        driver?: string
        items?: Record<string, string>
      }
      if (data.ok !== true || data.driver !== 'd1') return {}
      snapshotLoaded = true
      return data.items ?? {}
    } catch {
      return {}
    }
  })()

  return snapshotPromise
}

async function writeNow(key: string, value: string | null): Promise<void> {
  try {
    if (value === null) {
      await fetch(`${STORAGE_ENDPOINT}?key=${encodeURIComponent(key)}`, {
        method: 'DELETE',
        keepalive: true,
      })
      return
    }
    await fetch(STORAGE_ENDPOINT, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ key, value }),
      keepalive: true,
    })
  } catch {
    // 网络失败时保留本地副本，下次写入会重新同步
  }
}

function scheduleWrite(key: string, value: string | null): void {
  const existing = pendingWrites.get(key)
  if (existing) clearTimeout(existing.timer)

  const timer = setTimeout(() => {
    pendingWrites.delete(key)
    void writeNow(key, value)
  }, WRITE_DELAY_MS)

  pendingWrites.set(key, { timer, value })
}

/** 页面隐藏/关闭前尽快把尚未落库的写入同步出去。 */
export function flushPendingWrites(): Promise<void> {
  const jobs: Promise<void>[] = []
  for (const [key, entry] of pendingWrites) {
    clearTimeout(entry.timer)
    jobs.push(writeNow(key, entry.value))
  }
  pendingWrites.clear()
  return Promise.all(jobs).then(() => undefined)
}

if (typeof window !== 'undefined') {
  window.addEventListener('pagehide', () => {
    void flushPendingWrites()
  })
  if (typeof document !== 'undefined') {
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden') void flushPendingWrites()
    })
  }
}

export const cloudStorage: StateStorage = {
  getItem: async name => {
    const mode = await resolveStorageMode()
    const localValue = safeLocalGet(name)

    if (mode !== 'd1') return localValue

    const snapshot = await loadSnapshot()
    const remoteValue = snapshot[name]

    if (remoteValue !== undefined) {
      if (localValue !== remoteValue) safeLocalSet(name, remoteValue)
      return remoteValue
    }

    // D1 中还没有该键：把本地已有数据作为种子同步上去，实现从 localStorage 平滑迁移
    if (snapshotLoaded && localValue !== null) scheduleWrite(name, localValue)
    return localValue
  },

  setItem: (name, value) => {
    safeLocalSet(name, value)
    void resolveStorageMode().then(mode => {
      if (mode === 'd1') scheduleWrite(name, value)
    })
  },

  removeItem: name => {
    safeLocalRemove(name)
    void resolveStorageMode().then(mode => {
      if (mode === 'd1') scheduleWrite(name, null)
    })
  },
}
