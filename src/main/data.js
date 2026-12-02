import { app } from 'electron'
import { join } from 'path'
import { promises as fs } from 'fs'

// 默认二级分类（与 CLAUDE.md 第五部分一致），一级和二级都带可爱小图标
const DEFAULT_CATEGORIES = {
  expense: [
    {
      name: '餐饮',
      icon: '🍜',
      subs: [
        { name: '早餐', icon: '🍳' },
        { name: '午餐', icon: '🍱' },
        { name: '晚餐', icon: '🥘' },
        { name: '外卖', icon: '🥡' },
        { name: '零食', icon: '🍪' },
        { name: '饮料咖啡', icon: '🧋' },
        { name: '聚餐', icon: '🍻' }
      ]
    },
    {
      name: '交通',
      icon: '🚌',
      subs: [
        { name: '公交地铁', icon: '🚇' },
        { name: '打车', icon: '🚕' },
        { name: '火车高铁', icon: '🚄' },
        { name: '飞机', icon: '✈️' },
        { name: '加油', icon: '⛽' },
        { name: '停车', icon: '🅿️' },
        { name: '共享单车', icon: '🚲' }
      ]
    },
    {
      name: '购物',
      icon: '🛍️',
      subs: [
        { name: '日用百货', icon: '🧻' },
        { name: '服饰鞋包', icon: '👗' },
        { name: '数码家电', icon: '📱' },
        { name: '美妆护肤', icon: '💄' },
        { name: '母婴', icon: '🍼' }
      ]
    },
    {
      name: '居住',
      icon: '🏠',
      subs: [
        { name: '房租', icon: '🏠' },
        { name: '水电燃气', icon: '💡' },
        { name: '物业费', icon: '🧹' },
        { name: '家具家电', icon: '🛋️' },
        { name: '维修', icon: '🔧' }
      ]
    },
    {
      name: '娱乐',
      icon: '🎮',
      subs: [
        { name: '电影演出', icon: '🎬' },
        { name: '游戏', icon: '🎮' },
        { name: '运动健身', icon: '🏃' },
        { name: '旅行', icon: '🧳' },
        { name: 'KTV酒吧', icon: '🎤' }
      ]
    },
    {
      name: '医疗健康',
      icon: '💊',
      subs: [
        { name: '药品', icon: '💊' },
        { name: '门诊', icon: '🏥' },
        { name: '体检', icon: '🩺' },
        { name: '住院', icon: '🛏️' }
      ]
    },
    {
      name: '教育学习',
      icon: '📚',
      subs: [
        { name: '学费', icon: '🎓' },
        { name: '书籍', icon: '📚' },
        { name: '培训课程', icon: '✏️' },
        { name: '考试报名', icon: '📝' }
      ]
    },
    {
      name: '人情往来',
      icon: '🎁',
      subs: [
        { name: '红包', icon: '🧧' },
        { name: '礼物', icon: '🎁' },
        { name: '请客', icon: '🍽️' },
        { name: '随礼', icon: '💝' }
      ]
    },
    {
      name: '其他',
      icon: '🎈',
      subs: [{ name: '其他支出', icon: '📦' }]
    }
  ],
  income: [
    {
      name: '工资',
      icon: '💰',
      subs: [
        { name: '基本工资', icon: '💵' },
        { name: '奖金', icon: '🏆' },
        { name: '加班费', icon: '⏰' },
        { name: '补贴', icon: '📄' }
      ]
    },
    {
      name: '兼职',
      icon: '💼',
      subs: [{ name: '兼职收入', icon: '🧑‍💻' }]
    },
    {
      name: '投资理财',
      icon: '📈',
      subs: [
        { name: '利息', icon: '💹' },
        { name: '股息', icon: '📊' },
        { name: '基金理财', icon: '📈' }
      ]
    },
    {
      name: '红包礼金',
      icon: '🧧',
      subs: [
        { name: '红包', icon: '🧧' },
        { name: '礼金', icon: '💝' }
      ]
    },
    {
      name: '退款',
      icon: '💸',
      subs: [{ name: '退款', icon: '↩️' }]
    },
    {
      name: '其他',
      icon: '🌟',
      subs: [{ name: '其他收入', icon: '✨' }]
    }
  ]
}

function dataDir() {
  // 数据存在「我的文档 / 鱼饼记账」目录
  return join(app.getPath('documents'), '鱼饼记账')
}

function dataFile() {
  return join(dataDir(), 'data.json')
}

// 给已保存的分类按名称补上默认图标（兼容旧数据，包括旧的字符串二级分类）
function mergeIcons(categories) {
  const merged = { expense: [], income: [] }
  for (const type of ['expense', 'income']) {
    const defaults = DEFAULT_CATEGORIES[type] || []
    for (const cat of categories[type] || []) {
      const def = defaults.find((c) => c.name === cat.name)
      const icon = cat.icon || (def && def.icon) || '🏷️'
      const subs = (cat.subs || []).map((sub) => {
        if (typeof sub === 'string') {
          const defSub = ((def && def.subs) || []).find((s) => s.name === sub)
          return { name: sub, icon: (defSub && defSub.icon) || '🏷️' }
        }
        return { name: sub.name, icon: sub.icon || '🏷️' }
      })
      merged[type].push({ ...cat, icon, subs })
    }
  }
  return merged
}

export async function loadData() {
  try {
    const raw = await fs.readFile(dataFile(), 'utf-8')
    const data = JSON.parse(raw)
    return {
      categories: mergeIcons(data.categories || DEFAULT_CATEGORIES),
      records: Array.isArray(data.records) ? data.records : []
    }
  } catch {
    // 文件不存在或损坏：返回默认分类 + 空账单
    return { categories: DEFAULT_CATEGORIES, records: [] }
  }
}

export async function saveData(data) {
  await fs.mkdir(dataDir(), { recursive: true })
  const payload = {
    categories: data.categories || DEFAULT_CATEGORIES,
    records: Array.isArray(data.records) ? data.records : []
  }
  await fs.writeFile(dataFile(), JSON.stringify(payload, null, 2), 'utf-8')
}

export function getDataFilePath() {
  return dataFile()
}

export function getDataDir() {
  return dataDir()
}
