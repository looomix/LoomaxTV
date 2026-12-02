import { describe, expect, it } from 'vitest'
import { buildPlaylistMatches } from './playlistMatcher'
import type { DetailSeason } from './types'
import type { VideoItem } from '@loomax/cms-core'

const createItem = (overrides: Partial<VideoItem> = {}): VideoItem => ({
  vod_id: '1',
  vod_name: '测试影片',
  source_code: 'source-a',
  source_name: '源A',
  ...overrides,
})

const createSeason = (seasonNumber: number): DetailSeason => ({
  id: seasonNumber,
  season_number: seasonNumber,
  name: `第 ${seasonNumber} 季`,
  episode_count: 10,
})

const seasons = [createSeason(1), createSeason(2)]

describe('buildPlaylistMatches', () => {
  it('同一源同一影片只保留最高分条目', () => {
    const result = buildPlaylistMatches({
      mediaType: 'movie',
      items: [
        createItem({ vod_id: '100', vod_name: '流浪地球2', vod_year: '2023' }),
        createItem({ vod_id: '100', vod_name: '流浪地球2 高清', vod_remarks: '预告' }),
      ],
      title: '流浪地球2',
      releaseYear: '2023',
      seasons: [],
      sources: [{ id: 'source-a', name: '源A' }],
    })

    expect(result.candidates).toHaveLength(1)
    expect(result.movieSourceMatches[0].bestMatch?.item.vod_id).toBe('100')
  })

  it('短标题不会因为包含关系被当作高度匹配', () => {
    const result = buildPlaylistMatches({
      mediaType: 'movie',
      items: [createItem({ vod_id: '200', vod_name: '爱情公寓' })],
      title: '爱情',
      seasons: [],
      sources: [{ id: 'source-a', name: '源A' }],
    })

    // 40 分左右（Dice 相似度），而不是 93 分
    expect(result.movieSourceMatches[0].bestMatch?.score).toBeLessThan(60)
  })

  it('电视剧按季过滤：第 2 季资源不会出现在第 1 季', () => {
    const result = buildPlaylistMatches({
      mediaType: 'tv',
      items: [
        createItem({ vod_id: '301', vod_name: '庆余年 第二季' }),
        createItem({ vod_id: '302', vod_name: '庆余年', source_code: 'source-b' }),
      ],
      title: '庆余年',
      seasons,
      sources: [
        { id: 'source-a', name: '源A' },
        { id: 'source-b', name: '源B' },
      ],
    })

    const season1 = result.seasonSourceMatches.find(item => item.season.season_number === 1)
    const season2 = result.seasonSourceMatches.find(item => item.season.season_number === 2)

    const season1SourceA = season1?.sourceMatches.find(match => match.sourceCode === 'source-a')
    const season2SourceA = season2?.sourceMatches.find(match => match.sourceCode === 'source-a')

    expect(season1SourceA?.bestMatch).toBeNull()
    expect(season2SourceA?.bestMatch?.item.vod_id).toBe('301')
  })

  it('完全没有季信息的资源可以匹配任意一季', () => {
    const result = buildPlaylistMatches({
      mediaType: 'tv',
      items: [createItem({ vod_id: '303', vod_name: '庆余年' })],
      title: '庆余年',
      seasons,
      sources: [{ id: 'source-a', name: '源A' }],
    })

    for (const seasonMatch of result.seasonSourceMatches) {
      expect(seasonMatch.sourceMatches[0].bestMatch?.item.vod_id).toBe('303')
    }
  })

  it('无关标题不会产生匹配', () => {
    const result = buildPlaylistMatches({
      mediaType: 'movie',
      items: [createItem({ vod_id: '400', vod_name: '狂飙' })],
      title: '流浪地球',
      seasons: [],
      sources: [{ id: 'source-a', name: '源A' }],
    })

    expect(result.movieSourceMatches[0].bestMatch).toBeNull()
  })
})
