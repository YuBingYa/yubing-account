import { describe, it, expect } from 'vitest'
import { ICON_GROUPS } from '../src/renderer/src/constants/icons'

describe('图标图库 ICON_GROUPS', () => {
  it('有多个分组，且每个分组都有标题和图标', () => {
    expect(ICON_GROUPS.length).toBeGreaterThan(0)
    for (const g of ICON_GROUPS) {
      expect(g.title).toBeTruthy()
      expect(Array.isArray(g.icons)).toBe(true)
      expect(g.icons.length).toBeGreaterThan(0)
    }
  })

  it('每个图标都是非空字符串，且同一分组内不重复', () => {
    for (const g of ICON_GROUPS) {
      const seen = new Set()
      for (const icon of g.icons) {
        expect(typeof icon).toBe('string')
        expect(icon.length).toBeGreaterThan(0)
        expect(seen.has(icon)).toBe(false)
        seen.add(icon)
      }
    }
  })
})
