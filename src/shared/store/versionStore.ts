import { create } from 'zustand'
import { createJSONStorage, devtools, persist } from 'zustand/middleware'
import { cloudStorage } from '@/shared/lib/d1Storage'
import { immer } from 'zustand/middleware/immer'

export interface VersionLink {
  label: string
  href: string
}

export interface VersionUpdate {
  version: string
  title: string
  date: string
  features: string[]
  fixes?: string[]
  breaking?: string[]
  links?: VersionLink[]
}

interface VersionState {
  // 当前版本
  currentVersion: string
  // 最后查看的版本
  lastViewedVersion: string
  // 是否显示更新弹窗
  showUpdateModal: boolean
  // 更新历史
  updateHistory: VersionUpdate[]
}

interface VersionActions {
  // 设置当前版本
  setCurrentVersion: (version: string) => void
  // 标记版本已查看
  markVersionAsViewed: (version: string) => void
  // 显示/隐藏更新弹窗
  setShowUpdateModal: (show: boolean) => void
  // 检查是否有新版本
  hasNewVersion: () => boolean
  // 获取最新的更新信息
  getLatestUpdate: () => VersionUpdate | null
}

type VersionStore = VersionState & VersionActions

// 格式化日期
const formatDate = (dateStr: string) => {
  const date = new Date(dateStr)
  const options: Intl.DateTimeFormatOptions = {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }
  return date.toLocaleDateString('zh-CN', options)
}

// 版本更新历史
const VERSION_UPDATES: VersionUpdate[] = [
  {
    version: '1.0.0',
    title: 'LoomaxTV 初代版本',
    date: formatDate('2026-12-01'),
    features: [
      '完成品牌独立：LoomaxTV 专属 Logo、天蓝色主题与全新项目文档。',
      '视频聚合搜索、TMDB 智能匹配、收藏管理与观看历史等核心能力就绪。',
      '支持 Cloudflare Pages + D1 云端存储，浏览器本地数据可自动迁移上云。',
      '正式上线：https://loomax-tv.pages.dev',
    ],
    links: [
      { label: '访问线上站点', href: 'https://loomax-tv.pages.dev' },
      {
        label: '查看部署指南',
        href: 'https://github.com/looomix/LoomaxTV/blob/main/docs/deployment.md',
      },
    ],
  },
]

// 获取最新版本号
const LATEST_VERSION = VERSION_UPDATES[0]?.version || '1.0.0'

export const useVersionStore = create<VersionStore>()(
  devtools(
    persist(
      immer<VersionStore>((set, get) => ({
        // 初始状态
        currentVersion: LATEST_VERSION,
        lastViewedVersion: '1.0.0',
        showUpdateModal: false,
        updateHistory: VERSION_UPDATES,

        // Actions
        setCurrentVersion: (version: string) => {
          set(state => {
            state.currentVersion = version
          })
        },

        markVersionAsViewed: (version: string) => {
          set(state => {
            state.lastViewedVersion = version
            state.showUpdateModal = false
          })
        },

        setShowUpdateModal: (show: boolean) => {
          set(state => {
            state.showUpdateModal = show
          })
        },

        hasNewVersion: () => {
          const state = get()
          return state.currentVersion !== state.lastViewedVersion
        },

        getLatestUpdate: () => {
          const state = get()
          // 找到当前版本对应的更新信息
          return state.updateHistory.find(update => update.version === state.currentVersion) || null
        },
      })),
      {
        storage: createJSONStorage(() => cloudStorage),
        name: 'loomax-tv-version-store',
        version: 1,
        partialize: state => ({
          lastViewedVersion: state.lastViewedVersion,
        }),
      },
    ),
    {
      name: 'VersionStore',
    },
  ),
)
