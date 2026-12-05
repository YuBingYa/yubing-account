<script setup>
import { ref, reactive, computed } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { useStore } from '../store'
import IconPicker from '../components/IconPicker.vue'

const store = useStore()

const activeType = ref('expense')

const cats = computed(() => store.state.categories[activeType.value] || [])

// 大类弹窗
const catDialog = reactive({ visible: false, mode: 'add', name: '', icon: '' })
const editingCatName = ref('')

// 小类弹窗
const subDialog = reactive({ visible: false, mode: 'add', name: '', icon: '' })
const editingCat = ref('')
const editingSubName = ref('')

// 打开"添加大类"弹窗，并清空表单
function openAddCat() {
  catDialog.mode = 'add'
  catDialog.name = ''
  catDialog.icon = ''
  catDialog.visible = true
}

// 打开"编辑大类"弹窗，并把该大类当前的名字/图标填进表单
function openEditCat(cat) {
  catDialog.mode = 'edit'
  editingCatName.value = cat.name
  catDialog.name = cat.name
  catDialog.icon = cat.icon
  catDialog.visible = true
}

// 保存大类：新增或修改，然后写回本地
async function saveCat() {
  if (!catDialog.name.trim()) {
    ElMessage.warning('请输入分类名称')
    return
  }
  const name = catDialog.name.trim()
  const icon = catDialog.icon.trim() || '🏷️'
  if (catDialog.mode === 'add') {
    await store.addCategory(activeType.value, { name, icon, subs: [] })
    ElMessage.success('已添加')
  } else {
    await store.updateCategory(activeType.value, editingCatName.value, { name, icon })
    ElMessage.success('已保存')
  }
  catDialog.visible = false
}

// 删除一个大类（先弹窗确认，其下小类会一并删除）
async function deleteCat(cat) {
  try {
    await ElMessageBox.confirm(
      `确定删除分类「${cat.name}」吗？其下的小类也会一并删除。`,
      '提示',
      { type: 'warning', confirmButtonText: '删除', cancelButtonText: '取消' }
    )
  } catch {
    return
  }
  await store.deleteCategory(activeType.value, cat.name)
  ElMessage.success('已删除')
}

// 打开"添加小类"弹窗，并记下它属于哪个大类
function openAddSub(cat) {
  subDialog.mode = 'add'
  editingCat.value = cat.name
  subDialog.name = ''
  subDialog.icon = ''
  subDialog.visible = true
}

// 打开"编辑小类"弹窗，并把该小类当前的名字/图标填进表单
function openEditSub(cat, sub) {
  subDialog.mode = 'edit'
  editingCat.value = cat.name
  editingSubName.value = sub.name
  subDialog.name = sub.name
  subDialog.icon = sub.icon
  subDialog.visible = true
}

// 保存小类：新增或修改，然后写回本地
async function saveSub() {
  if (!subDialog.name.trim()) {
    ElMessage.warning('请输入小类名称')
    return
  }
  const name = subDialog.name.trim()
  const icon = subDialog.icon.trim() || '🏷️'
  if (subDialog.mode === 'add') {
    await store.addSub(activeType.value, editingCat.value, { name, icon })
    ElMessage.success('已添加')
  } else {
    await store.updateSub(activeType.value, editingCat.value, editingSubName.value, { name, icon })
    ElMessage.success('已保存')
  }
  subDialog.visible = false
}

// 删除一个小类（先弹窗确认）
async function deleteSub(cat, sub) {
  try {
    await ElMessageBox.confirm(`确定删除小类「${sub.name}」吗？`, '提示', {
      type: 'warning',
      confirmButtonText: '删除',
      cancelButtonText: '取消'
    })
  } catch {
    return
  }
  await store.deleteSub(activeType.value, cat.name, sub.name)
  ElMessage.success('已删除')
}
</script>

<template>
  <div class="categories">
    <h2 class="page-title">🏷️ 分类管理</h2>

    <div class="toolbar">
      <el-radio-group v-model="activeType">
        <el-radio-button value="expense">支出分类</el-radio-button>
        <el-radio-button value="income">收入分类</el-radio-button>
      </el-radio-group>
      <el-button type="primary" @click="openAddCat">＋ 添加大类</el-button>
    </div>

    <div v-for="cat in cats" :key="cat.name" class="cat-card">
      <div class="cat-head">
        <span class="cat-icon">{{ cat.icon }}</span>
        <span class="cat-name">{{ cat.name }}</span>
        <span class="cat-count">{{ cat.subs.length }} 个小类</span>
        <div class="cat-actions">
          <el-button link type="primary" size="small" @click="openAddSub(cat)">＋小类</el-button>
          <el-button link type="primary" size="small" @click="openEditCat(cat)">编辑</el-button>
          <el-button link type="danger" size="small" @click="deleteCat(cat)">删除</el-button>
        </div>
      </div>
      <div class="sub-list">
        <div v-for="sub in cat.subs" :key="sub.name" class="sub-row">
          <span class="sub-icon">{{ sub.icon }}</span>
          <span class="sub-name">{{ sub.name }}</span>
          <div class="sub-actions">
            <el-button link type="primary" size="small" @click="openEditSub(cat, sub)">编辑</el-button>
            <el-button link type="danger" size="small" @click="deleteSub(cat, sub)">删除</el-button>
          </div>
        </div>
      </div>
    </div>

    <!-- 大类弹窗 -->
    <el-dialog
      v-model="catDialog.visible"
      :title="catDialog.mode === 'add' ? '添加大类' : '编辑大类'"
      width="460px"
    >
      <el-form label-position="top">
        <el-form-item label="名称">
          <el-input v-model="catDialog.name" placeholder="例如：宠物" />
        </el-form-item>
        <el-form-item label="图标">
          <IconPicker v-model="catDialog.icon" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="catDialog.visible = false">取消</el-button>
        <el-button type="primary" @click="saveCat">保存</el-button>
      </template>
    </el-dialog>

    <!-- 小类弹窗 -->
    <el-dialog
      v-model="subDialog.visible"
      :title="subDialog.mode === 'add' ? '添加小类' : '编辑小类'"
      width="460px"
    >
      <el-form label-position="top">
        <el-form-item label="名称">
          <el-input v-model="subDialog.name" placeholder="例如：猫粮" />
        </el-form-item>
        <el-form-item label="图标">
          <IconPicker v-model="subDialog.icon" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="subDialog.visible = false">取消</el-button>
        <el-button type="primary" @click="saveSub">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.categories {
  max-width: 720px;
  margin: 0 auto;
}
.page-title {
  margin: 0 0 16px;
  font-size: 22px;
  color: #2f3542;
}
.toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 16px;
}
.cat-card {
  background: #fff;
  border-radius: 12px;
  padding: 14px 16px;
  margin-bottom: 12px;
}
.cat-head {
  display: flex;
  align-items: center;
  gap: 10px;
}
.cat-icon {
  font-size: 22px;
}
.cat-name {
  font-size: 16px;
  font-weight: 600;
  color: #2f3542;
}
.cat-count {
  font-size: 12px;
  color: #a4b0be;
}
.cat-actions {
  margin-left: auto;
  display: flex;
  align-items: center;
}
.sub-list {
  margin-top: 12px;
  padding-left: 32px;
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}
.sub-row {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  border-radius: 16px;
  background: #eafaf6;
  color: #2f3542;
  font-size: 13px;
}
.sub-icon {
  font-size: 15px;
}
.sub-name {
  color: #2f3542;
}
.sub-actions {
  margin-left: 4px;
  display: flex;
  align-items: center;
}
</style>
