---
name: unit-test
description: 为「鱼饼记账」代码编写单元测试、运行测试并给出测试报告。当用户说"写单元测试""跑测试""测试报告""测一下""有没有 bug""test"时使用。
---

# unit-test —— 单元测试

用 Vitest 为项目代码编写并运行单元测试，最后给出一份「测试报告」。

## 一、工具与位置

- 测试工具：**Vitest**（已安装并配置好，版本 2.x）。
- 配置文件：`vitest.config.mjs`（已加 `@vitejs/plugin-vue`，用来跑 `.vue` 组件测试）。
- 测试文件统一放在 `tests/` 目录，文件名以 `.test.js` 结尾。
- 界面组件测试用 `@vue/test-utils` + `jsdom`（已装好），放在 `tests/components/`，文件**顶部第一行**写 `// @vitest-environment jsdom`。
- 优先测**纯逻辑**：输入 → 输出、不依赖界面/文件/网络的代码，例如 `src/main/categories.js` 里的 `mergeIcons` 和 `DEFAULT_CATEGORIES`。

## 二、运行测试

- **跑一次并出报告**：`npm test`（等价于 `vitest run`）
- **边改边自动重跑**（开发时用）：`npm run test:watch`

## 三、编写测试

在 `tests/` 下新建 `xxx.test.js`，用 `describe` 分组、`it` 写单个用例、`expect` 做断言：

```js
import { describe, it, expect } from 'vitest'

describe('功能名', () => {
  it('描述这个用例在测什么', () => {
    expect(实际结果).toBe(预期结果)
  })
})
```

给代码写测试前，先看这段代码「依赖什么」，分四种情况：

1. **纯函数**（如 `mergeIcons`、`DEFAULT_CATEGORIES`）——直接调、直接断言，最简单。

2. **store 逻辑**（`src/renderer/src/store.js`，会调 `window.api`）——node 环境里用假的顶替：
   ```js
   beforeEach(() => {
     globalThis.window = { api: { saveData: vi.fn(async () => {}) } }
     // 再重置 store.state.categories / records / customIcons，避免用例之间互相污染
   })
   ```

3. **数据文件读写**（`data.js` 的 `loadData/saveData`）——用 `vi.mock('electron')` 把 `app.getPath` 指到临时目录，配合 `vi.hoisted`，读写都落在临时目录、不碰真实数据（参考 `tests/data.test.js`）。

4. **Vue 界面组件**（`src/renderer/src/views/*.vue`、`src/renderer/src/components/*.vue`）——用 `@vue/test-utils` 的 `mount`，挂 Element Plus 插件；文件顶部加 `// @vitest-environment jsdom`。jsdom 里 `window` 已存在，用 `window.api = { saveData: vi.fn() }`（**不要**整个替换 `window`）：
   ```js
   import { mount } from '@vue/test-utils'
   import ElementPlus from 'element-plus'
   const wrapper = mount(组件, { global: { plugins: [ElementPlus] } })
   // 带弹窗的组件用 attachTo: document.body，弹窗内容用 document.querySelector('.el-dialog') 找
   ```

**还没测、且不建议测的**：Electron 主进程 `src/main/index.js` 和预加载 `src/preload/index.js`（只是创建窗口、暴露接口的薄薄一层接线，几乎没有自己的逻辑）。

## 四、测试报告怎么看

`npm test` 结束会打印报告，包含：

- 每个文件一行：`✓` 表示通过、`✗` 表示失败（失败会显示「预期 vs 实际」和出错位置）。
- 结尾汇总：`Test Files x passed` / `Tests x passed`，即「几个文件、几个用例、通过几个」。

## 五、如何向用户报告（用大白话）

跑完 `npm test` 后，告诉用户：

1. 一共测了几个功能点、通过几个、失败几个。
2. 若有失败：指出**哪个文件、哪个用例、预期是什么、实际是什么**，并说明可能原因和修法。
3. 若全通过：明确说「全部通过 ✅」，并简单解释这些测试在保护哪些功能（比如「重命名分类后，历史账单会跟着改」）。

## 六、注意事项

- 不要改动 `.npmrc` 的源。
- 不要为了测试去改业务逻辑；发现 bug 先向用户说明，再问要不要修。
- 测试文件命名、放 `tests/` 目录即可，不要散落到源码目录里。
- 如果用户想要「覆盖率报告」（测了多少代码的百分比），需要先额外安装 `@vitest/coverage-v8` 并在 `vitest.config.mjs` 里加 `coverage` 配置——先问用户再动手。
