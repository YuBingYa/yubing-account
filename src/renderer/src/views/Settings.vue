<script setup>
import { ref, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { useStore } from '../store'

const store = useStore()
const dataPath = ref('')

onMounted(async () => {
  dataPath.value = await window.api.getDataPath()
})

async function openDataFolder() {
  const ok = await window.api.openDataFolder()
  if (!ok) ElMessage.error('打开文件夹失败')
}

// 把账本数据拼成 CSV 文本：每格用双引号包起来，格子里的双引号要写成两个，否则内容会错位
function buildCsv() {
  const rows = [['类型', '金额', '一级分类', '二级分类', '日期', '备注']]
  for (const r of store.state.records) {
    rows.push([
      r.type === 'expense' ? '支出' : '收入',
      r.amount.toFixed(2),
      r.category1,
      r.category2,
      r.date,
      r.note || ''
    ])
  }
  return rows
    .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(','))
    .join('\r\n')
}

async function exportCsv() {
  const path = await window.api.exportCsv(buildCsv())
  if (path) ElMessage.success(`已导出到：${path}`)
}

async function backup() {
  const path = await window.api.backupData()
  if (path) ElMessage.success(`已备份到：${path}`)
}

async function restore() {
  try {
    await ElMessageBox.confirm('恢复会覆盖当前全部数据，确定继续吗？', '提示', {
      type: 'warning',
      confirmButtonText: '继续',
      cancelButtonText: '取消'
    })
  } catch {
    return
  }
  try {
    const data = await window.api.restoreData()
    if (!data) return
    await store.replaceData(data)
    ElMessage.success('恢复成功')
  } catch (e) {
    ElMessage.error('恢复失败：' + (e.message || '文件格式不正确'))
  }
}
</script>

<template>
  <div class="settings">
    <h2 class="page-title">⚙️ 设置</h2>

    <el-card shadow="never" class="section">
      <div class="section-title">数据位置</div>
      <p class="desc">你的账本数据保存在这里（本地，不会上传）：</p>
      <div class="path">{{ dataPath || '加载中…' }}</div>
      <el-button @click="openDataFolder">打开数据文件夹</el-button>
    </el-card>

    <el-card shadow="never" class="section">
      <div class="section-title">数据管理</div>
      <div class="actions">
        <el-button type="primary" @click="exportCsv">导出账单（CSV）</el-button>
        <el-button @click="backup">备份数据</el-button>
        <el-button type="danger" plain @click="restore">恢复数据</el-button>
      </div>
      <p class="hint">CSV 可用 Excel / WPS 打开查看；备份会生成一个 .json 文件，恢复时选择它即可。</p>
    </el-card>

    <el-card shadow="never" class="section">
      <div class="section-title">关于</div>
      <p class="desc">🐟 鱼饼记账 · 本地记账应用</p>
      <p class="desc">数据只保存在你自己的电脑上，不会上传到任何地方。</p>
    </el-card>
  </div>
</template>

<style scoped>
.settings {
  max-width: 720px;
  margin: 0 auto;
}
.page-title {
  margin: 0 0 16px;
  font-size: 22px;
  color: #2f3542;
}
.section {
  border-radius: 12px;
  margin-bottom: 16px;
}
.section-title {
  font-size: 16px;
  font-weight: 600;
  color: #2f3542;
  margin-bottom: 12px;
}
.desc {
  font-size: 13px;
  color: #57606f;
  margin: 0 0 8px;
}
.path {
  font-size: 13px;
  color: #1ba382;
  background: #eafaf6;
  border-radius: 6px;
  padding: 8px 10px;
  margin-bottom: 12px;
  word-break: break-all;
}
.actions {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-bottom: 12px;
}
.hint {
  font-size: 12px;
  color: #a4b0be;
  margin: 0;
}
</style>
