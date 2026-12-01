import {
  useTmdbNowPlaying,
  useTmdbMovieLists,
  useTmdbTvLists,
  useTmdbRecommendations,
} from '@/shared/hooks/useTmdb'
import { useFavoritesStore } from '@/features/favorites/store/favoritesStore'
import { useViewingHistoryStore } from '@/shared/store'
import { isTmdbHistoryItem } from '@/shared/lib/viewingHistory'
import { useTmdbEnabled } from '@/shared/hooks/useTmdbMode'
import type { TmdbFavoriteItem } from '@/features/favorites/types/favorites'
import type { TmdbMediaType } from '@/shared/types/tmdb'
import { FeaturedCarousel } from '../components/FeaturedCarousel'
import { ContinueWatching } from '../components/ContinueWatching'
import { MediaCarousel } from '../components/MediaCarousel'
import { CmsHomeContent } from '../components/CmsHomeContent'
import { useMemo } from 'react'
import { Sparkles } from 'lucide-react'

function getGreeting() {
  const hour = new Date().getHours()
  if (hour < 6) return '夜深了'
  if (hour < 12) return '早上好'
  if (hour < 18) return '下午好'
  return '晚上好'
}

function HomeGreeting() {
  return (
    <section className="flex flex-col gap-4 px-1 pt-1 sm:flex-row sm:items-end sm:justify-between">
      <div className="space-y-2">
        <span className="border-primary/15 bg-primary/10 text-primary inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-semibold tracking-[0.18em] uppercase">
          <Sparkles className="size-3" />
          LoomaxTV Daily
        </span>
        <h1 className="text-2xl font-extrabold tracking-tight sm:text-[28px]">
          {getGreeting()}，<span className="text-aurora">想看点什么？</span>
        </h1>
        <p className="text-muted-foreground text-sm">精选高分影视与热播剧集，每天为你更新。</p>
      </div>
      <div className="text-muted-foreground/60 hidden items-center gap-2 text-[11px] sm:flex">
        <span className="size-1.5 animate-pulse rounded-full bg-emerald-500" />
        片单已更新
      </div>
    </section>
  )
}

/**
 * TmdbHomeContent - TMDB 模式首页内容
 */
function TmdbHomeContent() {
  const favorites = useFavoritesStore(state => state.favorites)
  const viewingHistory = useViewingHistoryStore(state => state.viewingHistory)
  const { trending, loading } = useTmdbNowPlaying()
  const {
    nowPlaying,
    popular: popularMovies,
    topRated: topRatedMovies,
    upcoming,
    loading: movieLoading,
  } = useTmdbMovieLists()
  const {
    airingToday,
    popular: popularTv,
    topRated: topRatedTv,
    loading: tvLoading,
  } = useTmdbTvLists()
  const tmdbRecommendationCandidates = useMemo(() => {
    const tmdbFavorites = favorites.filter(
      (item): item is TmdbFavoriteItem => item.sourceType === 'tmdb',
    )

    const favoriteSources = tmdbFavorites.map(item => ({
      id: item.media.id,
      mediaType: item.media.mediaType,
    }))

    const historySources = viewingHistory
      .filter(isTmdbHistoryItem)
      .map(item => ({
        id: item.tmdbId,
        mediaType: item.tmdbMediaType,
      }))

    const sourceMap = new Map<string, { id: number; mediaType: TmdbMediaType }>()
    ;[...favoriteSources, ...historySources].forEach(source => {
      sourceMap.set(`${source.mediaType}-${source.id}`, source)
    })

    return Array.from(sourceMap.values())
  }, [favorites, viewingHistory])
  const { recommendations, loading: recommendationsLoading } =
    useTmdbRecommendations(tmdbRecommendationCandidates)

  return (
    <div className="flex flex-col gap-6">
      {/* 首页趋势轮播 */}
      <FeaturedCarousel items={trending} loading={loading.trending} />
      {/* 继续观看 */}
      <ContinueWatching />
      {/* 猜你喜欢 */}
      <MediaCarousel title="猜你喜欢" items={recommendations} loading={recommendationsLoading} />
      {/* 正在热映 */}
      <MediaCarousel title="正在热映" items={nowPlaying} loading={movieLoading.nowPlaying} />
      {/* 最受欢迎的电影 */}
      <MediaCarousel
        title="最受欢迎的电影"
        items={popularMovies}
        loading={movieLoading.popularMovies}
      />
      {/* 口碑最佳的电影 */}
      <MediaCarousel
        title="口碑最佳的电影"
        items={topRatedMovies}
        loading={movieLoading.topRatedMovies}
      />
      {/* 即将上映 */}
      <MediaCarousel title="即将上映" items={upcoming} loading={movieLoading.upcomingMovies} />
      {/* 今日播出 */}
      <MediaCarousel title="今日播出" items={airingToday} loading={tvLoading.airingTodayTv} />
      {/* 最受欢迎的剧集 */}
      <MediaCarousel title="最受欢迎的剧集" items={popularTv} loading={tvLoading.popularTv} />
      {/* 口碑最佳的剧集 */}
      <MediaCarousel title="口碑最佳的剧集" items={topRatedTv} loading={tvLoading.topRatedTv} />
    </div>
  )
}

/**
 * HomeView - 首页视图
 * 根据 TMDB 模式状态条件渲染不同的首页内容
 */
export default function HomeView() {
  const tmdbEnabled = useTmdbEnabled()

  return (
    <div className="flex flex-col gap-7 pb-3">
      <HomeGreeting />
      {tmdbEnabled ? <TmdbHomeContent /> : <CmsHomeContent />}
    </div>
  )
}
