---
name: security-audit
description: 检查「鱼饼记账」代码的安全隐患：敏感信息泄露、注入漏洞、配置文件明文、Electron 安全配置等。当用户说"安全检查""安全审计""有没有安全漏洞""security"时使用。
---

# security-audit —— 安全检查

只做一件事：扫描代码里的安全隐患，然后**用大白话出一份检查报告**。**不改动任何代码**。

## 一、检查什么（四类 + 加分项）

### 1. 敏感信息是否泄露在代码里

找代码里**写死**的密码、密钥、令牌等。重点搜索这些词：

`password`、`passwd`、`pwd`、`secret`、`apiKey` / `api_key`、`token`、`accessKey`、`privateKey`、`BEGIN PRIVATE KEY`、`Bearer`、`authorization`、`credential` 等。

判定：真密码/真密钥写进源码或提交进 git，算 🔴；变量名叫 `password` 但只是占位、或测试用的假值，算 🟡 说明一下即可。

### 2. 注入类漏洞

- **SQL 注入**：把用户输入直接拼进 SQL 字符串（如 `"SELECT ... WHERE x = '" + input + "'"`）。注意：本项目用本地 JSON 存数据、**没有 SQL**，所以这条通常查不到；但技能保留这个检查，防止以后引入数据库。
- **命令注入**：`child_process` 的 `exec` / `execSync` / `spawn` 直接拼用户输入。
- **代码注入 / 危险执行**：`eval(`、`new Function(`。
- **HTML 注入（XSS）**：`.innerHTML`、`v-html`、`dangerouslySetInnerHTML`、`document.write` 塞未经处理的内容。

### 3. 配置文件里的明文敏感信息

逐个看这些配置文件（存在才看）：`.env`、`.env.*`、`.npmrc`、`electron-builder.yml`、`package.json`、以及其它 `*.config.*` / `config.js`。找明文密钥、明文密码、私钥等。

> 注意：`.npmrc` 里的 npm 源、`package.json` 里的依赖版本这些**不是**敏感信息，不要误报。

### 4. Electron 安全配置（本项目特有，很重要）

逐个核对主进程窗口配置（`src/main/index.js`）：

- `contextIsolation`：应该是 `true`（本项目是 ✅）。
- `nodeIntegration`：应该是 `false`（本项目是 ✅）。
- `sandbox`：`false` 会让渲染进程失去 Chromium 沙箱保护，是常见但真实的风险点（本项目是 `false`，值得标 🟡）。
- `webSecurity`：应为默认 `true`。
- `shell.openExternal(url)`：打开外部链接前**应该校验只允许 http/https**，否则可能被诱导打开 `file://` 等危险协议。
- `loadURL` / `loadFile` 加载的地址是否可信。

### 5. 其它常见隐患（加分项）

- 用 `Math.random()` 生成令牌/ID（若用于安全用途则不够随机，应换加密随机数）。
- 明文 `http://` 传输敏感数据。
- `console.log` 打印敏感数据。
- 恢复/导入数据时缺少校验（本项目 `restore` 已校验分类和账单结构 ✅，可作为正面例子）。

## 二、检查哪些文件

- 业务代码：`src/` 下的 `.js`、`.vue`。
- 配置文件：项目根目录的 `.env*`、`.npmrc`、`electron-builder.yml`、`package.json`、`vitest.config.mjs`、`electron.vite.config.mjs` 等。
- **不查**：`node_modules/`、`dist/`、`package-lock.json`（依赖锁定文件本身不判敏感）。
- 用户指定了文件/目录就只查那个；没指定就查上面全部。

## 三、检查步骤

1. 确定范围（默认查 `src/` 业务代码 + 根目录配置文件）。
2. 用 Grep 搜第一、二、四类的关键词（上面的英文词），逐个看命中处是不是真问题。
3. Read 配置文件，找明文敏感信息（区分真密钥 vs 普通配置）。
4. Read 主进程窗口配置，核对 Electron 安全项。
5. 把问题按严重程度分三档记下来。

## 四、怎么出报告（大白话）

按严重程度从高到低：

- 🔴 **高危（建议尽快处理）**：明文密码/密钥写进代码或提交 git；用户输入直接拼进命令/SQL/HTML；`nodeIntegration: true` 且 `contextIsolation: false`；`openExternal` 不校验协议等。
- 🟡 **中低风险（了解并考虑）**：`sandbox: false`；`Math.random` 用于令牌；`http://` 明文等。
- 🟢 **没问题**：把做得对的点也列出来（比如本项目 `contextIsolation: true`、`nodeIntegration: false`、restore 有校验），让用户放心。

每一条问题写清四件事：

1. **哪个文件**、哪几行；
2. **问题是什么**；
3. **为什么有风险**（一句大白话，结合"本地记账应用"的场景判断风险大小）；
4. **建议怎么改**（给方向即可，不直接改）。

最后总结：一共查了几个文件、发现几处问题、整体安全状况如何。

## 五、注意事项

- **只检查、只出报告，不改动任何代码**。用户明确要修时，再逐条说明后动手。
- 结合项目实际判断风险：这是**本地单机记账应用**，有些风险（如 `sandbox: false`）在本场景优先级没那么高，要如实说明，不要吓唬人。
- 不把普通配置（npm 源、依赖版本、图标的 emoji 字符串等）误报成敏感信息。
- 报告用大白话，用户是编程小白。
- 本项目没有 SQL / 数据库，SQL 注入这条通常无命中，如实说"未发现"即可。
