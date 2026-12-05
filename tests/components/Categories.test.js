// @vitest-environment jsdom
import { describe, it, expect, beforeEach, vi } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import ElementPlus from 'element-plus'
import Categories from '../../src/renderer/src/views/Categories.vue'
import { useStore } from '../../src/renderer/src/store'

const store = useStore()

beforeEach(() => {
  window.api = { saveData: vi.fn(async () => {}) }
  store.state.categories = {
    expense: [{ name: '餐饮', icon: '🍜', subs: [{ name: '早餐', icon: '🍳' }] }],
    income: []
  }
  store.state.records = []
  store.state.customIcons = []
})

function mountPage() {
  return mount(Categories, { attachTo: document.body, global: { plugins: [ElementPlus] } })
}

describe('分类管理页', () => {
  it('渲染大类和小类', () => {
    const wrapper = mountPage()
    expect(wrapper.text()).toContain('餐饮')
    expect(wrapper.text()).toContain('早餐')
    wrapper.unmount()
  })

  it('点击「添加大类」会打开弹窗', async () => {
    const wrapper = mountPage()
    const addBtn = wrapper.findAll('button').find((b) => b.text().includes('添加大类'))
    await addBtn.trigger('click')
    await flushPromises()

    expect(document.querySelector('.el-dialog')).toBeTruthy()
    wrapper.unmount()
  })
})
