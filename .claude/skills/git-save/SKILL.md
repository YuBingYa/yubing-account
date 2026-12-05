---
name: git-save
description: 把「鱼饼记账」项目保存并上传到 Gitee（同时同步 GitHub）。当用户说"保存到 gitee""上传""备份到 gitee""git save""提交代码""push"时使用。
---

# git-save —— 保存并上传到 Gitee

把当前项目提交并推送到 Gitee（同时同步 GitHub）。用户是编程小白，操作要稳妥、有提示。

## 一、远程仓库约定

- `origin` = GitHub（`git@github.com:YuBingYa/yubing-account.git`）
- `gitee` = Gitee（`git@gitee.com:Yubing0v0/accounting-app.git`）
- 每次保存：**两边都推**。

## 二、一次性准备（第一次跑时做，之后跳过）

1. 用 `git remote -v` 检查有没有 `gitee` 远程；没有就执行：
   `git remote add gitee git@gitee.com:Yubing0v0/accounting-app.git`
2. 用 `git ls-files rag-venv` 检查 rag-venv 是否还在 git 跟踪；若有输出，执行
   `git rm -r --cached rag-venv`（只取消跟踪，本地文件保留不动）。
3. 确认 `.gitignore` 里已有 `rag-venv/` 和 `.claude/settings.local.json`；没有就补上。
4. 确认提交拦截 hook 已启用：执行 `git config core.hooksPath .githooks`（这样 `git commit` 才会走 `.githooks/pre-commit`）。

## 三、每次保存

1. `git add -A`（`.gitignore` 会自动排除 node_modules / dist / out / rag-venv / settings.local.json 等）。
2. 提交：
   `git commit -m "<提交说明>" -m "Co-Authored-By: Claude Code <noreply@anthropic.com>"`
   - 提交说明：用户给了就用用户的；没给就用默认 `更新记账 App 代码`。
3. 推送到 Gitee：`git push -u gitee master`
4. 同步 GitHub：`git push origin master`

## 四、遇到问题

- **`Permission denied (publickey)`**：SSH 没配上。让用户把 `~/.ssh/id_rsa.pub` 内容加到 Gitee「设置 → SSH 公钥」，再重试。
- **推送被拒（远端已有内容 / 历史不同）**：先 `git pull --rebase gitee master`（历史完全无关时加 `--allow-unrelated-histories`），再推。
- **别把敏感文件传上去**：`.env`、密钥、`.claude/settings.local.json` 等不能提交。提交前用 `git status` 扫一眼有没有可疑文件。
- **`git commit` 被 pre-commit hook 拦下**（输出里有「提交被拦截 / 缺少通过标记 / 已过期」）：说明单元测试或质量检查没过、或代码又变动了。此时**不要 push**，告诉用户先调用 gitcommit-agent（说「提交」）重新检查。

## 五、完成后告诉用户（大白话）

- 提交了几个文件、提交说明是什么、Gitee 和 GitHub 各推成功没有。
- 别堆 git 术语。
