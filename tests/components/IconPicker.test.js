// @vitest-environment jsdom
import { describe, it, expect, beforeEach, vi } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import ElementPlus from 'element-plus'
import IconPicker from '../../src/renderer/src/components/IconPicker.vue'
import { useStore } from '../../src/renderer/src/store'

const store = useStore()

beforeEach(() => {
  // jsdom 环境里 window 已存在，只往上面补 api，不要整个替换 window
  window.api = { saveData: vi.fn(async () => {}) }
  store.state.customIcons = ['🐸']
  store.state.categories = { expense: [], income: [] }
  store.state.records = []
})

function mountPicker(props = {}) {
  return mount(IconPicker, {
    props: { modelValue: '', ...props },
    global: { plugins: [ElementPlus] }
  })
}

describe('IconPicker 图标选择器', () => {
  it('渲染「我的图库」和预设分组', () => {
    const wrapper = mountPicker()
    expect(wrapper.text()).toContain('我的图库')
    expect(wrapper.text()).toContain('🐸') // 自定义图标
    expect(wrapper.text()).toContain('食物饮品') // 预设分组标题
  })

  it('点击一个图标会选中它（发出 update:modelValue）', async () => {
    const wrapper = mountPicker()
    const btn = wrapper.findAll('button.icon-btn').find((b) => b.text() === '🍜')
    await btn.trigger('click')
    expect(wrapper.emitted('update:modelValue')[0]).toEqual(['🍜'])
  })

  it('收藏新图标：会加入图库并选中', async () => {
    const wrapper = mountPicker()
    await wrapper.find('input').setValue('🦄')
    const collectBtn = wrapper.findAll('button').find((b) => b.text().includes('收藏'))
    await collectBtn.trigger('click')
    await flushPromises()

    expect(store.state.customIcons).toContain('🦄')
    const emits = wrapper.emitted('update:modelValue')
    expect(emits[emits.length - 1]).toEqual(['🦄'])
  })
})
