<script setup>
import { computed } from 'vue'
import { ElMessageBox, ElMessage } from 'element-plus'
import { useStore } from '../store'

const store = useStore()

// 按日期分组（账单已在 store 中按日期倒序排好）
const grouped = computed(() => {
  const groups = []
  const map = new Map()
  for (const r of store.state.records) {
    if (!map.has(r.date)) {
      const g = { date: r.date, items: [] }
      map.set(r.date, g)
      groups.push(g)
    }
    map.get(r.date).items.push(r)
  }
  return groups
})

// 本月汇总（按当前自然月）
const monthSummary = computed(() => {
  const now = new Date()
  const prefix = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
  let expense = 0
  let income = 0
  for (const r of store.state.records) {
    if (!r.date.startsWith(prefix)) continue
    if (r.type === 'expense') expense += r.amount
    else income += r.amount
  }
  return { expense, income, balance: income - expense }
})

// 根据账单的一级分类名，找回对应的图标（找不到用默认图标）
function iconOf(r) {
  const cats = store.state.categories[r.type] || []
  const c = cats.find((x) => x.name === r.category1)
  return c?.icon || '🏷️'
}

// 把金额格式化成保留两位小数的字符串
function fmt(n) {
  return n.toFixed(2)
}

async function onDelete(record) {
  try {
    await ElMessageBox.confirm('确定删除这笔账吗？', '提示', {
      confirmButtonText: '删除',
      cancelButtonText: '取消',
      type: 'warning'
    })
  } catch {
    return
  }
  await store.deleteRecord(record.id)
  ElMessage.success('已删除')
}
</script>

<template>
  <div class="records">
    <h2 class="page-title">账单</h2>

    <div class="summary">
      <div class="summary-item">
        <span class="label">本月支出</span>
        <span class="value expense">¥ {{ fmt(monthSummary.expense) }}</span>
      </div>
      <div class="summary-item">
        <span class="label">本月收入</span>
        <span class="value income">¥ {{ fmt(monthSummary.income) }}</span>
      </div>
      <div class="summary-item">
        <span class="label">本月结余</span>
        <span class="value">{{ fmt(monthSummary.balance) }}</span>
      </div>
    </div>

    <div v-if="store.state.records.length === 0" class="empty">
      还没有账目，去「记账」页记一笔吧～
    </div>

    <div v-for="group in grouped" :key="group.date" class="group">
      <div class="date-header">{{ group.date }}</div>
      <div v-for="r in group.items" :key="r.id" class="record">
        <div class="record-left">
          <div class="record-main">
            <span class="record-icon">{{ iconOf(r) }}</span>
            <span class="record-cat">{{ r.category1 }} · {{ r.category2 }}</span>
          </div>
          <div v-if="r.note" class="record-note">{{ r.note }}</div>
        </div>
        <div class="record-right">
          <div class="record-amount" :class="r.type">
            {{ r.type === 'expense' ? '-' : '+' }}{{ fmt(r.amount) }}
          </div>
          <el-button link type="danger" size="small" @click="onDelete(r)">删除</el-button>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.records {
  max-width: 720px;
  margin: 0 auto;
}
.page-title {
  margin: 0 0 16px;
  font-size: 22px;
  color: #2f3542;
}
.summary {
  display: flex;
  gap: 12px;
  margin-bottom: 24px;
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
.empty {
  text-align: center;
  color: #a4b0be;
  padding: 40px 0;
}
.group {
  margin-bottom: 20px;
}
.date-header {
  font-size: 13px;
  color: #747d8c;
  padding: 8px 4px;
}
.record {
  background: #fff;
  border-radius: 12px;
  padding: 14px 16px;
  margin-bottom: 8px;
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.record-left {
  min-width: 0;
}
.record-main {
  display: flex;
  align-items: center;
  gap: 8px;
}
.record-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 30px;
  height: 30px;
  border-radius: 50%;
  background: #eafaf6;
  font-size: 16px;
  flex-shrink: 0;
}
.record-cat {
  font-size: 15px;
  color: #2f3542;
}
.record-note {
  font-size: 12px;
  color: #a4b0be;
  margin-top: 4px;
  padding-left: 38px;
}
.record-right {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-shrink: 0;
}
.record-amount {
  font-size: 16px;
  font-weight: 600;
}
.record-amount.expense {
  color: #e8590c;
}
.record-amount.income {
  color: #2f9e44;
}
</style>
