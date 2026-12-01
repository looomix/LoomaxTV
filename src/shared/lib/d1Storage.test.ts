import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

type StorageModule = typeof import('./d1Storage')

function setMode(mode: 'local' | 'd1') {
  ;(globalThis as unknown as { __LMAX_RUNTIME_CONFIG__?: Record<string, string> }).__LMAX_RUNTIME_CONFIG__ =
    { LMAX_STORAGE_TYPE: mode }
}

async function loadStorage(): Promise<StorageModule> {
  vi.resetModules()
  return import('./d1Storage')
}

describe('cloudStorage', () => {
  beforeEach(() => {
    localStorage.clear()
    vi.useFakeTimers()
    vi.stubGlobal(
      'fetch',
      vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
        const url = String(input)
        if (url.includes('health=1')) {
          return new Response(JSON.stringify({ ok: true, driver: 'd1' }), { status: 200 })
        }
        if (url.includes('all=1')) {
          return new Response(
            JSON.stringify({ ok: true, driver: 'd1', items: { 'remote-key': '{"state":1}' } }),
            { status: 200 },
          )
        }
        if (init?.method === 'PUT') {
          return new Response(JSON.stringify({ ok: true }), { status: 200 })
        }
        return new Response(JSON.stringify({ ok: true }), { status: 200 })
      }),
    )
  })

  afterEach(() => {
    vi.useRealTimers()
    vi.unstubAllGlobals()
  })

  it('在 local 模式下只使用 localStorage，不发网络请求', async () => {
    setMode('local')
    const { cloudStorage } = await loadStorage()

    await cloudStorage.setItem('local-key', 'hello')
    expect(localStorage.getItem('local-key')).toBe('hello')
    expect(await cloudStorage.getItem('local-key')).toBe('hello')
    expect(fetch).not.toHaveBeenCalled()
  })

  it('在 d1 模式下读取远端快照并写入本地缓存', async () => {
    setMode('d1')
    const { cloudStorage } = await loadStorage()

    const value = await cloudStorage.getItem('remote-key')
    expect(value).toBe('{"state":1}')
    expect(localStorage.getItem('remote-key')).toBe('{"state":1}')
  })

  it('在 d1 模式下异步同步写入，且对同一键做防抖', async () => {
    setMode('d1')
    const { cloudStorage, resolveStorageMode } = await loadStorage()
    await resolveStorageMode()

    await cloudStorage.setItem('new-key', '{"state":2}')
    await cloudStorage.setItem('new-key', '{"state":3}')

    expect(fetch).not.toHaveBeenCalledWith('/api/storage', expect.objectContaining({ method: 'PUT' }))

    await vi.advanceTimersByTimeAsync(400)

    const putCalls = vi
      .mocked(fetch)
      .mock.calls.filter(([, init]) => init?.method === 'PUT')
    expect(putCalls).toHaveLength(1)
    expect(JSON.parse(putCalls[0][1]?.body as string)).toEqual({
      key: 'new-key',
      value: '{"state":3}',
    })
  })
})
