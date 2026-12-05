---
name: rebuild-app
description: 重新打包「鱼饼记账」应用，生成安装包（Windows .exe / Mac .dmg）。当用户说"重新打包""打个包""生成安装包""rebuild"时使用。
---

# rebuild-app —— 重新打包「鱼饼记账」

把当前代码重新构建并打包成可安装的安装包。

## 打包步骤

1. **确认依赖已安装**：如果 `node_modules` 目录不存在，先执行 `npm install`。
   - 说明：`.npmrc` 里 npm 依赖走官方源，Electron 本体走国内镜像，不要改源。

2. **按平台执行对应命令**：
   - **Windows（当前开发机）**：执行 `npm run build:win`
   - **Mac**：必须在苹果电脑上执行 `npm run build:mac`

   这两条命令都会先跑 `electron-vite build` 构建生产代码，再交给 electron-builder 打包。

3. **确认打包成功**：命令执行到结束、没有报错即可。产物位置：
   - Windows：`dist/鱼饼记账 Setup 0.1.0.exe`（版本号随 package.json 里的 `version` 变化）
   - Mac：`dist/*.dmg`

4. **向用户报告**：告诉用户安装包生成成功，并给出 `dist` 目录下产物的**完整文件名和路径**（可用 `ls dist/` 实际列出确认）。

## 注意事项

- **跨平台限制**：Windows 上只能打 `.exe`，`.dmg` 必须在 Mac 上执行 `npm run build:mac` 才能生成。如果用户在 Windows 上要求打 Mac 包，要说明这个限制。
- **签名配置**：`electron-builder.yml` 里设置了 `signAndEditExecutable: false`。原因是 Windows 未开启「开发者模式」时无法创建符号链接（winCodeSign 解压失败）。打包时不要擅自去掉这项配置；如果用户之后想自定义图标或签名，需要先开启 Windows「开发者模式」再改配置。
- **打包耗时**：Electron 打包较慢（尤其首次），属正常现象，耐心等命令结束，不要在没报错时中断。
