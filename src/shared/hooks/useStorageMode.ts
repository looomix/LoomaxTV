import { useEffect, useState } from 'react'
import { resolveStorageMode, type StorageMode } from '@/shared/lib/d1Storage'

/** 返回当前生效的存储模式；null 表示仍在探测中。 */
export function useStorageMode(): StorageMode | null {
  const [mode, setMode] = useState<StorageMode | null>(null)

  useEffect(() => {
    let active = true
    resolveStorageMode().then(result => {
      if (active) setMode(result)
    })
    return () => {
      active = false
    }
  }, [])

  return mode
}
