import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { loadData, saveData } from '../src/main/data.js'

// 用一个可变容器存放临时目录，供下面 mock 的 getPath 使用（vi.hoisted 避免变量提升问题）
const h = vi.hoisted(() => ({ tmpDir: '' }))

// 把 electron 的 app.getPath 假扮成返回临时目录，这样读写都落到临时目录里，不碰真实数据
vi.mock('electron', () => ({
  app: { getPath: () => h.tmpDir }
}))

beforeEach(() => {
  h.tmpDir = mkdtempSync(join(tmpdir(), 'yubing-test-'))
})

afterEach(() => {
  rmSync(h.tmpDir, { recursive: true, force: true })
})

describe('saveData / loadData（数据文件读写往返）', () => {
  it('存进去再读出来，分类、账单、自定义图标都一致', async () => {
    await saveData({
      categories: {
        expense: [{ name: '宠物', icon: '🐱', subs: [{ name: '猫粮', icon: '🥣' }] }],
        income: []
      },
      records: [{ id: '1', type: 'expense', category1: '宠物', category2: '猫粮', amount: 12 }],
      customIcons: ['🐸']
    })

    const data = await loadData()
    expect(data.categories.expense[0].name).toBe('宠物')
    expect(data.categories.expense[0].subs[0].name).toBe('猫粮')
    expect(data.records).toHaveLength(1)
    expect(data.customIcons).toEqual(['🐸'])
  })

  it('文件不存在时，返回默认分类 + 空账单', async () => {
    const data = await loadData()
    expect(data.records).toEqual([])
    expect(data.customIcons).toEqual([])
    expect(data.categories.expense.length).toBeGreaterThan(0)
    expect(data.categories.income.length).toBeGreaterThan(0)
  })

  it('读旧数据时自动补图标（走 mergeIcons）', async () => {
    await saveData({
      categories: { expense: [{ name: '餐饮', subs: ['早餐'] }], income: [] },
      records: [],
      customIcons: []
    })

    const data = await loadData()
    expect(data.categories.expense[0].icon).toBe('🍜')
    expect(data.categories.expense[0].subs[0]).toEqual({ name: '早餐', icon: '🍳' })
  })
})
