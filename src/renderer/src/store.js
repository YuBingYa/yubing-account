import { reactive } from 'vue'

// 全局数据（分类 + 账单），供各页面共享
const state = reactive({
  categories: { expense: [], income: [] },
  records: [],
  customIcons: [],
  loaded: false
})

// 把账单按日期倒序排（最新的在最上面），同一天内按创建时间倒序
function sortRecords(records) {
  return records.slice().sort((a, b) => {
    if (a.date !== b.date) return a.date < b.date ? 1 : -1
    return (b.createdAt || 0) - (a.createdAt || 0)
  })
}

// 从本地读入账本数据，并按日期排好序
async function loadData() {
  const data = await window.api.loadData()
  state.categories = data.categories
  state.records = sortRecords(data.records)
  state.customIcons = Array.isArray(data.customIcons) ? data.customIcons : []
  state.loaded = true
}

// 把当前内存里的数据写回本地文件保存
async function persist() {
  await window.api.saveData({
    categories: state.categories,
    records: state.records,
    customIcons: state.customIcons
  })
}

// 新增一笔账，并按日期重新排好序后保存到本地
async function addRecord(record) {
  state.records = sortRecords([record, ...state.records])
  await persist()
}

// 按 id 删除一笔账并保存
async function deleteRecord(id) {
  state.records = state.records.filter((r) => r.id !== id)
  await persist()
}

// 用恢复的备份整体替换数据
async function replaceData(data) {
  state.categories = data.categories || { expense: [], income: [] }
  state.records = sortRecords(Array.isArray(data.records) ? data.records : [])
  state.customIcons = Array.isArray(data.customIcons) ? data.customIcons : []
  await persist()
}

// 收藏自定义 emoji 进「我的图库」（去重后保存）
async function addCustomIcon(icon) {
  if (!icon) return
  if (!state.customIcons.includes(icon)) {
    state.customIcons.push(icon)
    await persist()
  }
}

// —— 分类管理 ——

// 新增一个大类并保存
async function addCategory(type, cat) {
  state.categories[type].push(cat)
  await persist()
}

// 修改大类（名字/图标），并把已有账单里的旧大类名一并改掉
async function updateCategory(type, oldName, cat) {
  const list = state.categories[type]
  const i = list.findIndex((c) => c.name === oldName)
  if (i === -1) return
  list[i].name = cat.name
  list[i].icon = cat.icon || list[i].icon
  // 同步更新已有账单里的大类名
  for (const r of state.records) {
    if (r.type === type && r.category1 === oldName) r.category1 = cat.name
  }
  await persist()
}

// 删除一个大类并保存
async function deleteCategory(type, name) {
  state.categories[type] = state.categories[type].filter((c) => c.name !== name)
  await persist()
}

// 给某个大类新增一个小类并保存
async function addSub(type, catName, sub) {
  const cat = state.categories[type].find((c) => c.name === catName)
  if (!cat) return
  cat.subs.push(sub)
  await persist()
}

// 修改小类（名字/图标），并把已有账单里的旧小类名一并改掉
async function updateSub(type, catName, oldSubName, sub) {
  const cat = state.categories[type].find((c) => c.name === catName)
  if (!cat) return
  const i = cat.subs.findIndex((s) => s.name === oldSubName)
  if (i === -1) return
  cat.subs[i].name = sub.name
  cat.subs[i].icon = sub.icon || cat.subs[i].icon
  // 同步更新已有账单里的小类名
  for (const r of state.records) {
    if (r.type === type && r.category1 === catName && r.category2 === oldSubName) {
      r.category2 = sub.name
    }
  }
  await persist()
}

// 删除某个小类并保存
async function deleteSub(type, catName, subName) {
  const cat = state.categories[type].find((c) => c.name === catName)
  if (!cat) return
  cat.subs = cat.subs.filter((s) => s.name !== subName)
  await persist()
}

export function useStore() {
  return {
    state,
    loadData,
    addRecord,
    deleteRecord,
    persist,
    replaceData,
    addCategory,
    updateCategory,
    deleteCategory,
    addSub,
    updateSub,
    deleteSub,
    addCustomIcon
  }
}
