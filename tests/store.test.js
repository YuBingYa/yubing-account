import { describe, it, expect, beforeEach, vi } from 'vitest'
import { useStore } from '../src/renderer/src/store'

const store = useStore()

function reset() {
  store.state.categories = { expense: [], income: [] }
  store.state.records = []
  store.state.customIcons = []
}

beforeEach(() => {
  // store 里的 persist 会调用 window.api.saveData，测试环境里没有 window，用假的顶替
  globalThis.window = { api: { saveData: vi.fn(async () => {}) } }
  reset()
})

describe('分类管理', () => {
  it('能添加一个大类', async () => {
    await store.addCategory('expense', { name: '宠物', icon: '🐱', subs: [] })
    expect(store.state.categories.expense).toHaveLength(1)
    expect(store.state.categories.expense[0].name).toBe('宠物')
  })

  it('能添加一个小类', async () => {
    store.state.categories.expense = [{ name: '餐饮', icon: '🍜', subs: [] }]
    await store.addSub('expense', '餐饮', { name: '夜宵', icon: '🌙' })
    expect(store.state.categories.expense[0].subs).toEqual([{ name: '夜宵', icon: '🌙' }])
  })

  it('能删除一个大类', async () => {
    store.state.categories.expense = [
      { name: '餐饮', icon: '🍜', subs: [] },
      { name: '交通', icon: '🚌', subs: [] }
    ]
    await store.deleteCategory('expense', '餐饮')
    expect(store.state.categories.expense.map((c) => c.name)).toEqual(['交通'])
  })

  it('能删除一个小类', async () => {
    store.state.categories.expense = [
      {
        name: '餐饮',
        icon: '🍜',
        subs: [
          { name: '早餐', icon: '🍳' },
          { name: '午餐', icon: '🍱' }
        ]
      }
    ]
    await store.deleteSub('expense', '餐饮', '早餐')
    expect(store.state.categories.expense[0].subs.map((s) => s.name)).toEqual(['午餐'])
  })

  it('重命名大类时，已有账单里的大类名也跟着改', async () => {
    store.state.categories.expense = [
      { name: '餐饮', icon: '🍜', subs: [{ name: '早餐', icon: '🍳' }] }
    ]
    store.state.records = [
      { id: '1', type: 'expense', category1: '餐饮', category2: '早餐', amount: 10 }
    ]
    await store.updateCategory('expense', '餐饮', { name: '吃喝', icon: '🍔' })
    expect(store.state.categories.expense[0].name).toBe('吃喝')
    expect(store.state.records[0].category1).toBe('吃喝')
  })

  it('重命名小类时，已有账单里的小类名也跟着改', async () => {
    store.state.categories.expense = [
      { name: '餐饮', icon: '🍜', subs: [{ name: '早餐', icon: '🍳' }] }
    ]
    store.state.records = [
      { id: '1', type: 'expense', category1: '餐饮', category2: '早餐', amount: 10 }
    ]
    await store.updateSub('expense', '餐饮', '早餐', { name: '早午餐', icon: '🥪' })
    expect(store.state.categories.expense[0].subs[0].name).toBe('早午餐')
    expect(store.state.records[0].category2).toBe('早午餐')
  })
})

describe('账单管理', () => {
  it('添加账单后，按日期倒序排列（最新在前）', async () => {
    await store.addRecord({
      id: '1',
      type: 'expense',
      category1: '餐饮',
      category2: '早餐',
      amount: 10,
      date: '2026-01-01',
      createdAt: 1
    })
    await store.addRecord({
      id: '2',
      type: 'expense',
      category1: '交通',
      category2: '打车',
      amount: 20,
      date: '2026-02-01',
      createdAt: 2
    })
    expect(store.state.records.map((r) => r.id)).toEqual(['2', '1'])
  })

  it('能删除指定账单', async () => {
    store.state.records = [
      { id: '1', amount: 10 },
      { id: '2', amount: 20 }
    ]
    await store.deleteRecord('1')
    expect(store.state.records.map((r) => r.id)).toEqual(['2'])
  })
})

describe('自定义图标', () => {
  it('收藏时，重复的图标自动去重', async () => {
    await store.addCustomIcon('🐸')
    await store.addCustomIcon('🐸')
    await store.addCustomIcon('🦄')
    expect(store.state.customIcons).toEqual(['🐸', '🦄'])
  })
})

describe('整体替换（备份恢复）', () => {
  it('replaceData 会整体替换分类、账单、自定义图标', async () => {
    await store.replaceData({
      categories: { expense: [{ name: '宠物', icon: '🐱', subs: [] }], income: [] },
      records: [{ id: '9', amount: 99, date: '2026-03-01', createdAt: 3 }],
      customIcons: ['🦄']
    })
    expect(store.state.categories.expense[0].name).toBe('宠物')
    expect(store.state.records.map((r) => r.id)).toEqual(['9'])
    expect(store.state.customIcons).toEqual(['🦄'])
  })
})
