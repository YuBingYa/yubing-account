# 🐟 鱼饼记账

一个跨平台（Windows / Mac）的本地记账桌面应用。支出、收入都能记，数据只保存在你自己的电脑上，不联网、不上传、无账号。

## ✨ 功能特性

- **快速记一笔**：记录类型（支出/收入）、金额（人民币）、一级/二级分类、日期、备注
- **分类管理**：预置常见收支分类，支持自定义增、删、改（一级和二级分类均可）
- **账单列表**：按时间倒序展示，支持按日期/类型/分类筛选和关键词搜索
- **统计报表**：月度/年度收支汇总、分类占比饼图、收支趋势折线图、结余金额
- **数据管理**：导出账单 CSV、数据备份与恢复
- **本地存储**：数据保存在本地 JSON 文件，隐私安全

## 🛠 技术栈

| 项目 | 技术 |
|------|------|
| 桌面框架 | Electron |
| 界面 | Vue 3（JavaScript） |
| 组件库 | Element Plus |
| 图表 | ECharts |
| 路由 | vue-router |
| 构建 | electron-vite |
| 打包 | electron-builder（Windows 生成 .exe / Mac 生成 .dmg） |
| 测试 | Vitest |

## 📁 项目结构

```
├── src/
│   ├── main/               # Electron 主进程（窗口、数据读写、导出/备份/恢复）
│   ├── preload/            # 预加载脚本（安全地把能力暴露给界面）
│   └── renderer/           # 界面（Vue 3）
│       └── src/
│           ├── views/      # 页面：首页 / 账单 / 统计 / 分类 / 设置
│           ├── components/ # 组件：图表、图标选择器
│           ├── constants/  # 常量：图标图库
│           ├── router/     # 路由
│           └── store.js    # 全局状态（分类、账单）
├── tests/                  # 单元测试
├── .claude/                # Claude Code 的技能与 agent（开发辅助）
├── electron.vite.config.mjs  # 构建配置
├── electron-builder.yml      # 打包配置
└── package.json
```

## 🚀 快速开始

### 环境要求

- [Node.js](https://nodejs.org/)（建议 18 及以上）

### 安装依赖

```bash
npm install
```

> 说明：npm 依赖走官方源；Electron 本体（约 100MB）走国内镜像加速下载。

### 本地开发

```bash
npm run dev
```

启动应用并实时预览改动。

### 构建生产代码

```bash
npm run build
```

### 打包安装包

```bash
# Windows（生成 .exe 安装包）
npm run build:win

# Mac（生成 .dmg，需在 Mac 上执行）
npm run build:mac
```

产物在 `dist/` 目录下。

## 🧪 单元测试

```bash
npm test            # 跑一次全部测试
npm run test:watch  # 边改边自动重跑
```

## 💾 数据存储

- 位置：`我的文档（Documents）/ 鱼饼记账 / data.json`
- 数据为本地 JSON 文件，仅保存在你自己的电脑上，不会上传到任何地方。

## 📄 License

[MIT](https://opensource.org/license/mit)
