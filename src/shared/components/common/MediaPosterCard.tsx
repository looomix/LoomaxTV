import { Play } from 'lucide-react'
import { NavLink } from 'react-router'
import { AspectRatio } from '@/shared/components/ui/aspect-ratio'
import type { SourceColorScheme } from '@/shared/lib/source-colors'

interface MediaPosterCardProps {
  /** 链接地址 */
  to: string
  /** 海报图片 URL */
  posterUrl?: string | null
  /** 标题 */
  title: string
  /** 海报比例，默认 2/3 */
  aspectRatio?: number
  /** 是否显示标题，默认 true */
  showTitle?: boolean
  /** 年份 - 显示在左上角 */
  year?: string | number
  /** 右上角标签 */
  topRightLabel?: string
  /** 右上角标签配色方案（不传则使用默认黄色） */
  topRightLabelColorScheme?: SourceColorScheme
  /** 评分 (0-10) - 显示在右下角 */
  rating?: number
}

/**
 * MediaPosterCard - 媒体海报卡片组件
 * 通用的海报卡片，支持海报显示、hover 效果、播放按钮遮罩
 */
export function MediaPosterCard({
  to,
  posterUrl,
  title,
  aspectRatio = 2 / 3,
  showTitle = true,
  year,
  topRightLabel,
  topRightLabelColorScheme,
  rating,
}: MediaPosterCardProps) {
  // 使用自定义配色或默认配色
  const labelColor = topRightLabelColorScheme || { bg: '250, 204, 21', text: '120, 53, 15' } // yellow-400 和 amber-950 的 RGB 值

  // 计算样式
  const labelStyle = {
    backgroundColor: `rgb(${labelColor.bg})`,
    color: `rgb(${labelColor.text})`,
  }
  return (
    <NavLink to={to} className="group block rounded-2xl focus-visible:outline-none">
      {/* 海报卡片 */}
      <div className="bg-muted relative overflow-hidden rounded-2xl border border-white/60 shadow-[var(--elevation-card)] ring-1 ring-black/[0.03] transition-all duration-300 ease-out group-hover:-translate-y-1.5 group-hover:shadow-[var(--elevation-float)] dark:border-white/10 dark:ring-white/[0.04]">
        <AspectRatio ratio={aspectRatio}>
          {posterUrl ? (
            <img
              className="h-full w-full object-cover transition-transform duration-[600ms] ease-out group-hover:scale-[1.06]"
              src={posterUrl}
              alt={title}
              loading="lazy"
            />
          ) : (
            <div className="bg-muted flex h-full w-full items-center justify-center">
              <span className="text-muted-foreground text-sm">No Image</span>
            </div>
          )}

          {/* 统一暗角，保证徽标可读 */}
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/55 via-black/0 to-black/15" />

          {/* 年份 */}
          {year && (
            <div className="absolute top-2 left-2 rounded-full border border-white/15 bg-black/35 px-2 py-0.5 text-[10px] font-medium text-white/90 backdrop-blur-md">
              {year}
            </div>
          )}

          {/* 右上角标签 */}
          {topRightLabel && (
            <div
              className="absolute top-2 right-2 rounded-full px-2 py-0.5 text-[10px] font-semibold shadow-sm backdrop-blur-md"
              style={labelStyle}
            >
              {topRightLabel}
            </div>
          )}

          {/* 评分 */}
          {rating !== undefined && rating > 0 && (
            <div className="absolute right-2 bottom-2 flex items-center gap-1 rounded-full border border-white/15 bg-black/45 px-2 py-0.5 text-[10px] font-semibold text-white backdrop-blur-md">
              <span className="text-amber-300">★</span>
              <span>{rating.toFixed(1)}</span>
            </div>
          )}

          {/* Hover 播放按钮 */}
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-black/25 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
            <div className="flex size-12 scale-90 items-center justify-center rounded-full bg-white/95 text-black shadow-[0_12px_30px_-8px_rgba(0,0,0,0.6)] transition-transform duration-300 group-hover:scale-100">
              <Play className="ml-0.5 size-5 fill-current" />
            </div>
          </div>
        </AspectRatio>
      </div>

      {/* 标题 */}
      {showTitle && (
        <div className="mt-2.5 px-0.5">
          <p className="text-foreground line-clamp-1 text-[13px] font-semibold tracking-tight transition-colors duration-200 group-hover:text-primary">
            {title}
          </p>
        </div>
      )}
    </NavLink>
  )
}
