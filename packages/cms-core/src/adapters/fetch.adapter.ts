import type { RequestAdapter, RequestConfig } from '../types'

/**
 * 默认Fetch请求适配器
 */
export function createFetchAdapter(): RequestAdapter {
  return {
    async fetch(url: string, config?: RequestConfig): Promise<Response> {
      const { timeout = 10000, retry = 3, headers, signal } = config || {}

      return fetchWithTimeout(url, { headers, signal }, timeout, retry)
    },
  }
}

/**
 * 带超时和重试的fetch实现
 */
async function fetchWithTimeout(
  url: string,
  options: RequestInit = {},
  timeout: number,
  retry: number
): Promise<Response> {
  const originalSignal = options.signal

  // 外部已经取消时不再发起请求，避免无意义的重试
  if (originalSignal?.aborted) {
    throw new DOMException('Aborted', 'AbortError')
  }

  const controller = new AbortController()
  const handleExternalAbort = () => controller.abort(originalSignal?.reason)
  originalSignal?.addEventListener('abort', handleExternalAbort, { once: true })

  const timeoutId = setTimeout(() => {
    controller.abort('request timeout')
  }, timeout)

  try {
    return await fetch(url, {
      ...options,
      signal: controller.signal,
    })
  } catch (error) {
    const isAborted = Boolean(originalSignal?.aborted)
    if (retry > 0 && !isAborted) {
      console.warn(`请求失败，正在重试 (剩余${retry}次):`, error)
      return fetchWithTimeout(url, options, timeout, retry - 1)
    }
    throw error
  } finally {
    clearTimeout(timeoutId)
    originalSignal?.removeEventListener('abort', handleExternalAbort)
  }
}
