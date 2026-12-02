import { describe, expect, it } from 'vitest'
import { parsePlayUrl } from './parser'

describe('parsePlayUrl', () => {
  it('选集名称与地址一一对应', () => {
    const result = parsePlayUrl('第01集$https://cdn.example.com/1.m3u8#第02集$https://cdn.example.com/2.m3u8')

    expect(result.urls).toEqual([
      'https://cdn.example.com/1.m3u8',
      'https://cdn.example.com/2.m3u8',
    ])
    expect(result.names).toEqual(['第01集', '第02集'])
  })

  it('过滤无效地址时同步丢弃对应名称，不会错位', () => {
    const result = parsePlayUrl(
      '第01集$https://cdn.example.com/1.m3u8#第02集$#第03集$https://cdn.example.com/3.m3u8',
    )

    expect(result.urls).toEqual([
      'https://cdn.example.com/1.m3u8',
      'https://cdn.example.com/3.m3u8',
    ])
    expect(result.names).toEqual(['第01集', '第03集'])
  })

  it('优先选择标记为 m3u8 的线路', () => {
    const result = parsePlayUrl(
      '第01集$https://cdn.example.com/a.mp4$$$第01集$https://cdn.example.com/a.m3u8',
      'mp4$$$m3u8',
    )

    expect(result.urls).toEqual(['https://cdn.example.com/a.m3u8'])
  })

  it('没有线路标记时回退到最后一个播放源', () => {
    const result = parsePlayUrl(
      '第01集$https://cdn.example.com/a.mp4$$$第01集$https://cdn.example.com/a.m3u8',
    )

    expect(result.urls).toEqual(['https://cdn.example.com/a.m3u8'])
  })

  it('空地址返回空结果', () => {
    expect(parsePlayUrl('')).toEqual({ urls: [], names: [] })
    expect(parsePlayUrl('$$$')).toEqual({ urls: [], names: [] })
  })
})
