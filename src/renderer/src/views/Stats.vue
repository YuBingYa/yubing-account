<script setup>
import { ref, computed } from 'vue'
import { useStore } from '../store'
import BaseChart from '../components/BaseChart.vue'

const store = useStore()

// 饼图配色：一组颜色按顺序循环使用
const PALETTE = [
  '#26c6a0', '#5cd6ba', '#ffb74d', '#f06292', '#4db6ac',
  '#7986cb', '#ff8a65', '#4fc3f7', '#ba68c8', '#aed581', '#ffd54f', '#e57373'
]

// 把数字补成两位数，例如 3 → "03"（用于拼月份）
function pad(n) {
  return String(n).padStart(2, '0')
}

// 返回当前月份，格式 "2025-12"
function currentMonth() {
  const d = new Date()
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}`
}

// 返回当前年份，格式 "2025"
function currentYear() {
  return String(new Date().getFullYear())
}

const mode = ref('month')
const month = ref(currentMonth())
const year = ref(currentYear())
const pieType = ref('expense')

// 选中时间段内过滤后的记录
const periodRecords = computed(() => {
  const prefix = mode.value === 'month' ? month.value : year.value
  return store.state.records.filter((r) => r.date.startsWith(prefix))
})

// 汇总选中时间段内的支出、收入，并算出结余（收入 - 支出）
const summary = computed(() => {
  let expense = 0
  let income = 0
  for (const r of periodRecords.value) {
    if (r.type === 'expense') expense += r.amount
    else income += r.amount
  }
  return { expense, income, balance: income - expense }
})

// 显示用的时间段文字，如 "2025-12 月" 或 "2025 年"
const periodLabel = computed(() => {
  return mode.value === 'month' ? `${month.value} 月` : `${year.value} 年`
})

// 分类占比饼图
const pieOption = computed(() => {
  // 按一级分类把金额累加到一起
  const map = new Map()
  for (const r of periodRecords.value) {
    if (r.type !== pieType.value) continue
    map.set(r.category1, (map.get(r.category1) || 0) + r.amount)
  }
  const data = [...map.entries()].map(([name, value]) => ({
    name,
    value: Math.round(value * 100) / 100
  }))
  return {
    tooltip: { trigger: 'item', formatter: '{b}<br/>¥{c}（{d}%）' },
    legend: { bottom: 0, icon: 'circle', itemWidth: 10, itemHeight: 10 },
    color: PALETTE,
    series: [
      {
        name: pieType.value === 'expense' ? '支出' : '收入',
        type: 'pie',
        radius: ['42%', '66%'],
        center: ['50%', '44%'],
        itemStyle: { borderRadius: 6, borderColor: '#fff', borderWidth: 2 },
        label: { formatter: '{b} {d}%', fontSize: 12 },
        data
      }
    ]
  }
})

// 生成"最近的 n 个月"列表，例如 endMonth="2025-12"、n=3 → ["2025-10","2025-11","2025-12"]
function lastNMonths(endMonth, n) {
  const [y, m] = endMonth.split('-').map(Number)
  const res = []
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date(y, m - 1 - i, 1)
    res.push(`${d.getFullYear()}-${pad(d.getMonth() + 1)}`)
  }
  return res
}

// 生成"最近的 n 个年份"列表，例如 endYear="2025"、n=2 → ["2024","2025"]
function lastNYears(endYear, n) {
  const y = Number(endYear)
  const res = []
  for (let i = n - 1; i >= 0; i--) res.push(String(y - i))
  return res
}

// 统计某段时间（如 "2025-12" 或 "2025"）里某类（支出/收入）的总金额，保留两位小数
function sumByPrefix(prefix, type) {
  let s = 0
  for (const r of store.state.records) {
    if (r.date.startsWith(prefix) && r.type === type) s += r.amount
  }
  return Math.round(s * 100) / 100
}

// 收支趋势图：按月看近 12 个月，按年看近 5 年
const trendOption = computed(() => {
  if (mode.value === 'month') {
    const months = lastNMonths(month.value, 12)
    const labels = months.map((m) => `${Number(m.slice(5))}月`)
    return buildTrend(labels, months)
  } else {
    const years = lastNYears(year.value, 5)
    const labels = years.map((y) => `${y}年`)
    return buildTrend(labels, years)
  }
})

// 把每个时间段的支出、收入分别算出来，拼成柱状图需要的配置
function buildTrend(labels, prefixes) {
  const expense = prefixes.map((p) => sumByPrefix(p, 'expense'))
  const income = prefixes.map((p) => sumByPrefix(p, 'income'))
  return {
    tooltip: { trigger: 'axis' },
    legend: { bottom: 0, icon: 'circle' },
    grid: { left: 8, right: 8, top: 24, bottom: 44, containLabel: true },
    xAxis: {
      type: 'category',
      data: labels,
      axisLine: { lineStyle: { color: '#d0d5dd' } },
      axisLabel: { color: '#747d8c' }
    },
    yAxis: {
      type: 'value',
      splitLine: { lineStyle: { color: '#f0f2f5' } },
      axisLabel: { color: '#747d8c' }
    },
    series: [
      {
        name: '支出',
        type: 'bar',
        data: expense,
        barMaxWidth: 16,
        itemStyle: { color: '#e8590c', borderRadius: [4, 4, 0, 0] }
      },
      {
        name: '收入',
        type: 'bar',
        data: income,
        barMaxWidth: 16,
        itemStyle: { color: '#2f9e44', borderRadius: [4, 4, 0, 0] }
      }
    ]
  }
}

// 把金额格式化成保留两位小数的字符串
function fmt(n) {
  return n.toFixed(2)
}
</script>

<template>
  <div class="stats">
    <h2 class="page-title">📊 统计</h2>

    <div class="controls">
      <el-radio-group v-model="mode" size="small">
        <el-radio-button value="month">按月</el-radio-button>
        <el-radio-button value="year">按年</el-radio-button>
      </el-radio-group>

      <el-date-picker
        v-if="mode === 'month'"
        v-model="month"
        type="month"
        value-format="YYYY-MM"
        format="YYYY 年 MM 月"
        :clearable="false"
      />
      <el-date-picker
        v-else
        v-model="year"
        type="year"
        value-format="YYYY"
        format="YYYY 年"
        :clearable="false"
      />

      <el-radio-group v-model="pieType" size="small">
        <el-radio-button value="expense">支出</el-radio-button>
        <el-radio-button value="income">收入</el-radio-button>
      </el-radio-group>
    </div>

    <div class="summary">
      <div class="summary-item">
        <span class="label">{{ periodLabel }} 支出</span>
        <span class="value expense">¥ {{ fmt(summary.expense) }}</span>
      </div>
      <div class="summary-item">
        <span class="label">{{ periodLabel }} 收入</span>
        <span class="value income">¥ {{ fmt(summary.income) }}</span>
      </div>
      <div class="summary-item">
        <span class="label">{{ periodLabel }} 结余</span>
        <span class="value">{{ fmt(summary.balance) }}</span>
      </div>
    </div>

    <div class="charts">
      <el-card shadow="never" class="chart-card">
        <div class="chart-title">{{ pieType === 'expense' ? '支出' : '收入' }}分类占比</div>
        <div class="chart-box"><BaseChart :option="pieOption" /></div>
      </el-card>
      <el-card shadow="never" class="chart-card">
        <div class="chart-title">收支趋势</div>
        <div class="chart-box"><BaseChart :option="trendOption" /></div>
      </el-card>
    </div>
  </div>
</template>

<style scoped>
.stats {
  max-width: 1000px;
  margin: 0 auto;
}
.page-title {
  margin: 0 0 16px;
  font-size: 22px;
  color: #2f3542;
}
.controls {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 16px;
  flex-wrap: wrap;
}
.summary {
  display: flex;
  gap: 12px;
  margin-bottom: 16px;
}
.summary-item {
  flex: 1;
  background: #fff;
  border-radius: 12px;
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.label {
  font-size: 13px;
  color: #747d8c;
}
.value {
  font-size: 20px;
  font-weight: 600;
  color: #2f3542;
}
.value.expense {
  color: #e8590c;
}
.value.income {
  color: #2f9e44;
}
.charts {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
}
.chart-card {
  border-radius: 12px;
}
.chart-title {
  font-size: 15px;
  font-weight: 600;
  color: #2f3542;
  margin-bottom: 12px;
}
.chart-box {
  height: 340px;
}
</style>
