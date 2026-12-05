import { describe, it, expect } from 'vitest'
import { DEFAULT_CATEGORIES, mergeIcons } from '../src/main/categories'

describe('预置分类数据', () => {
  it('支出和收入都各自有分类', () => {
    expect(DEFAULT_CATEGORIES.expense.length).toBeGreaterThan(0)
    expect(DEFAULT_CATEGORIES.income.length).toBeGreaterThan(0)
  })

  it('每个大类和它的小类，都有名称和图标', () => {
    for (const type of ['expense', 'income']) {
      for (const cat of DEFAULT_CATEGORIES[type]) {
        expect(cat.name).toBeTruthy()
        expect(cat.icon).toBeTruthy()
        for (const sub of cat.subs) {
          expect(sub.name).toBeTruthy()
          expect(sub.icon).toBeTruthy()
        }
      }
    }
  })
})

describe('mergeIcons 兼容旧数据', () => {
  it('给没写图标的大类，按名称补上默认图标', () => {
    const result = mergeIcons({ expense: [{ name: '餐饮', subs: [] }], income: [] })
    expect(result.expense[0].icon).toBe('🍜')
  })

  it('把旧的「字符串小类」转成带图标的对象', () => {
    const result = mergeIcons({
      expense: [{ name: '餐饮', subs: ['早餐', '午餐'] }],
      income: []
    })
    expect(result.expense[0].subs[0]).toEqual({ name: '早餐', icon: '🍳' })
    expect(result.expense[0].subs[1]).toEqual({ name: '午餐', icon: '🍱' })
  })

  it('找不到默认图标时，兜底用 🏷️', () => {
    const result = mergeIcons({
      expense: [{ name: '奇怪分类', subs: ['未知小类'] }],
      income: []
    })
    expect(result.expense[0].icon).toBe('🏷️')
    expect(result.expense[0].subs[0].icon).toBe('🏷️')
  })

  it('已有的自定义图标不会被默认值覆盖', () => {
    const result = mergeIcons({
      expense: [{ name: '餐饮', icon: '🍕', subs: [{ name: '早餐', icon: '🥞' }] }],
      income: []
    })
    expect(result.expense[0].icon).toBe('🍕')
    expect(result.expense[0].subs[0].icon).toBe('🥞')
  })
})
