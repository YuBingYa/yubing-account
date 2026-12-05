<script setup>
import { ref, onMounted, onBeforeUnmount, watch } from 'vue'
import * as echarts from 'echarts'

const props = defineProps({
  option: { type: Object, required: true }
})

const el = ref(null)
let chart = null

// 画出图表：第一次先初始化，之后每次把最新的配置设进去重画
function render() {
  if (!el.value) return
  if (!chart) {
    chart = echarts.init(el.value)
  }
  chart.setOption(props.option, true)
}

// 窗口大小变化时，让图表跟着一起调整大小
function resize() {
  if (chart) chart.resize()
}

// 组件挂载后：画图，并监听窗口大小变化
onMounted(() => {
  render()
  window.addEventListener('resize', resize)
})

// 组件销毁前：移除监听、销毁图表释放内存，避免切页面后残留
onBeforeUnmount(() => {
  window.removeEventListener('resize', resize)
  if (chart) {
    chart.dispose()
    chart = null
  }
})

// 数据一变就重新画（deep 表示对象内部变化也算）
watch(() => props.option, render, { deep: true })
</script>

<template>
  <div ref="el" class="base-chart"></div>
</template>

<style scoped>
.base-chart {
  width: 100%;
  height: 100%;
}
</style>
