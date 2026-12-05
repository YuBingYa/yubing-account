import { app } from 'electron'
import { join } from 'path'
import { promises as fs } from 'fs'
import { DEFAULT_CATEGORIES, mergeIcons } from './categories'

function dataDir() {
  // 数据存在「我的文档 / 鱼饼记账」目录
  return join(app.getPath('documents'), '鱼饼记账')
}

// 账本文件的完整路径
function dataFile() {
  return join(dataDir(), 'data.json')
}

// 从 data.json 读取账本数据（含分类、账单、自定义图标），并给旧数据补默认图标
export async function loadData() {
  try {
    const raw = await fs.readFile(dataFile(), 'utf-8')
    const data = JSON.parse(raw)
    return {
      categories: mergeIcons(data.categories || DEFAULT_CATEGORIES),
      records: Array.isArray(data.records) ? data.records : [],
      customIcons: Array.isArray(data.customIcons) ? data.customIcons : []
    }
  } catch {
    // 文件不存在或损坏：返回默认分类 + 空账单
    return { categories: DEFAULT_CATEGORIES, records: [], customIcons: [] }
  }
}

// 把账本数据写入 data.json（目录不存在会自动创建）
export async function saveData(data) {
  await fs.mkdir(dataDir(), { recursive: true })
  const payload = {
    categories: data.categories || DEFAULT_CATEGORIES,
    records: Array.isArray(data.records) ? data.records : [],
    customIcons: Array.isArray(data.customIcons) ? data.customIcons : []
  }
  await fs.writeFile(dataFile(), JSON.stringify(payload, null, 2), 'utf-8')
}

// 供界面显示：账本文件的完整路径
export function getDataFilePath() {
  return dataFile()
}

// 供界面"打开数据文件夹"用：数据所在目录
export function getDataDir() {
  return dataDir()
}
