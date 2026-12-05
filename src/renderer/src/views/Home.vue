<script setup>
import { reactive, computed } from 'vue'
import { ElMessage } from 'element-plus'
import { useStore } from '../store'

const store = useStore()

// 今天的日期字符串，格式 "2025-12-05"（作为记账默认日期）
function todayStr() {
  const d = new Date()
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

const form = reactive({
  type: 'expense',
  amount: null,
  category1: '',
  category2: '',
  date: todayStr(),
  note: ''
})

// 当前类型（支出/收入）下的一级分类
const level1 = computed(() => store.state.categories[form.type] || [])

// 当前选中的一级分类对象
const selectedCat = computed(() => level1.value.find((c) => c.name === form.category1))

// 选中一级分类后，清空已选的小类（因为小类跟着大类走）
function pickLevel1(cat) {
  form.category1 = cat.name
  form.category2 = ''
}

function save() {
  const amount = Number(form.amount)
  if (!amount || amount <= 0) {
    ElMessage.warning('请输入正确的金额')
    return
  }
  if (!form.category1 || !form.category2) {
    ElMessage.warning('请选择分类（先选大类，再选小类）')
    return
  }

  const record = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    type: form.type,
    // 金额保留两位小数（避免出现 12.3000000001 这种误差）
    amount: Math.round(amount * 100) / 100,
    category1: form.category1,
    category2: form.category2,
    date: form.date,
    note: form.note.trim(),
    createdAt: Date.now()
  }

  store.addRecord(record)

  // 保存后清空金额/分类/备注，保留类型和日期，方便连续记账
  form.amount = null
  form.category1 = ''
  form.category2 = ''
  form.note = ''
  ElMessage.success('已保存')
}
</script>

<template>
  <div class="home">
    <h2 class="page-title">🐾 记一笔</h2>

    <el-card shadow="never" class="form-card">
      <!-- 类型切换 -->
      <el-radio-group v-model="form.type" class="type-switch">
        <el-radio-button value="expense">支出</el-radio-button>
        <el-radio-button value="income">收入</el-radio-button>
      </el-radio-group>

      <!-- 金额 -->
      <div class="amount-row">
        <span class="currency">¥</span>
        <el-input-number
          v-model="form.amount"
          :controls="false"
          :precision="2"
          :min="0"
          :max="99999999"
          placeholder="0.00"
          class="amount-input"
        />
      </div>

      <!-- 一级分类 -->
      <div class="cat-group">
        <div class="group-label">选个分类 🐱</div>
        <div class="cat-grid">
          <div
            v-for="cat in level1"
            :key="cat.name"
            class="cat-item"
            :class="{ active: form.category1 === cat.name }"
            @click="pickLevel1(cat)"
          >
            <span class="cat-icon">{{ cat.icon }}</span>
            <span class="cat-name">{{ cat.name }}</span>
          </div>
        </div>
      </div>

      <!-- 二级分类 -->
      <div v-if="selectedCat" class="cat-group">
        <div class="group-label">小类 ✨</div>
        <div class="sub-grid">
          <div
            v-for="sub in selectedCat.subs"
            :key="sub.name"
            class="sub-item"
            :class="{ active: form.category2 === sub.name }"
            @click="form.category2 = sub.name"
          >
            <span class="sub-icon">{{ sub.icon }}</span>
            <span>{{ sub.name }}</span>
          </div>
        </div>
      </div>

      <!-- 日期和备注 -->
      <div class="row">
        <el-date-picker
          v-model="form.date"
          type="date"
          value-format="YYYY-MM-DD"
          placeholder="选择日期"
          class="date-picker"
        />
        <el-input v-model="form.note" placeholder="备注（可选）" class="note-input" />
      </div>

      <el-button type="primary" size="large" class="save-btn" @click="save">
        保存 🎉
      </el-button>
    </el-card>
  </div>
</template>

<style scoped>
.home {
  max-width: 720px;
  margin: 0 auto;
}
.page-title {
  margin: 0 0 16px;
  font-size: 22px;
  color: #2f3542;
}
.form-card {
  padding: 8px;
  border-radius: 16px;
}
.type-switch {
  margin-bottom: 20px;
}
.amount-row {
  display: flex;
  align-items: center;
  margin-bottom: 24px;
}
.currency {
  font-size: 32px;
  font-weight: 600;
  color: #26c6a0;
  margin-right: 8px;
}
.amount-input {
  flex: 1;
}
.amount-input :deep(.el-input__inner) {
  font-size: 32px;
  font-weight: 600;
  text-align: left;
  height: 56px;
}
.cat-group {
  margin-bottom: 20px;
}
.group-label {
  font-size: 14px;
  color: #57606f;
  margin-bottom: 10px;
}
.cat-grid {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 10px;
}
.cat-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 5px;
  padding: 12px 4px;
  border-radius: 14px;
  background: #fff;
  border: 1px solid #d7f2ea;
  cursor: pointer;
  transition: all 0.15s;
}
.cat-icon {
  font-size: 24px;
  line-height: 1;
}
.cat-name {
  font-size: 13px;
  color: #57606f;
}
.cat-item:hover {
  transform: translateY(-2px);
  border-color: #a9e8d8;
  box-shadow: 0 4px 12px rgba(38, 198, 160, 0.15);
}
.cat-item.active {
  background: #26c6a0;
  border-color: #26c6a0;
  box-shadow: 0 4px 12px rgba(38, 198, 160, 0.3);
}
.cat-item.active .cat-name {
  color: #fff;
}
.sub-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}
.sub-item {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 8px 14px;
  border-radius: 20px;
  background: #fff;
  border: 1px solid #d7f2ea;
  color: #57606f;
  font-size: 13px;
  cursor: pointer;
  transition: all 0.15s;
}
.sub-icon {
  font-size: 15px;
}
.sub-item:hover {
  border-color: #7fdcc6;
  color: #1ba382;
}
.sub-item.active {
  background: #26c6a0;
  border-color: #26c6a0;
  color: #fff;
}
.row {
  display: flex;
  gap: 12px;
  margin-bottom: 24px;
}
.date-picker {
  width: 180px;
}
.note-input {
  flex: 1;
}
.save-btn {
  width: 100%;
  height: 48px;
  font-size: 16px;
}
</style>
