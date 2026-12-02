/**
 * 播放地址解析结果
 */
export interface ParsedEpisodes {
  /** 播放地址列表 */
  urls: string[]
  /** 集数名称列表 */
  names: string[]
}

/**
 * 解析播放URL字符串
 * @param vodPlayUrl CMS返回的vod_play_url字符串
 * @param vodPlayFrom CMS返回的vod_play_from字符串
 */
export function parsePlayUrl(vodPlayUrl: string, vodPlayFrom?: string): ParsedEpisodes {
  if (!vodPlayUrl) {
    return { urls: [], names: [] }
  }

  const playSources = vodPlayUrl.split('$$$').filter(source => source.trim() !== '')
  const playFroms = (vodPlayFrom || '').split('$$$')

  if (playSources.length === 0) {
    return { urls: [], names: [] }
  }

  // 优先选择标注为 m3u8 的播放线路；没有标注时回退到最后一条线路
  let sourceIndex = playFroms.findIndex(from => from.toLowerCase().includes('m3u8'))
  if (sourceIndex === -1 || sourceIndex >= playSources.length) {
    sourceIndex = playSources.length - 1
  }

  const mainSource = playSources[sourceIndex] ?? ''
  const episodes = mainSource.split('#')

  // 名称与地址必须成对解析，过滤掉无效地址时同步丢弃对应名称，
  // 否则选集名称会和实际播放地址错位。
  const parsed = episodes
    .map((episode, index) => {
      const parts = episode.split('$')
      const name = parts.length > 1 ? parts[0].trim() : ''
      const url = parts.length > 1 ? parts.slice(1).join('$').trim() : ''
      return {
        name: name || `第${index + 1}集`,
        url,
      }
    })
    .filter(episode => episode.url.startsWith('http://') || episode.url.startsWith('https://'))

  return {
    urls: parsed.map(episode => episode.url),
    names: parsed.map(episode => episode.name),
  }
}

/**
 * 从视频内容中提取M3U8链接
 * @param vodContent 视频内容字符串
 * @param pattern M3U8匹配正则
 */
export function extractM3u8FromContent(
  vodContent: string,
  pattern: RegExp = /\$https?:\/\/[^"'\s]+?\.m3u8/g,
): string[] {
  if (!vodContent) {
    return []
  }

  const matches = vodContent.match(pattern) || []
  return matches.map(link => link.replace(/^\$/, ''))
}
