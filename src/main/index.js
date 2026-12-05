import { app, BrowserWindow, shell, ipcMain, dialog } from 'electron'
import { join } from 'path'
import { promises as fs } from 'fs'
import { loadData, saveData, getDataFilePath, getDataDir } from './data'

// 今天的日期字符串，格式 "20251205"（用于导出文件名）
function todayStr() {
  const d = new Date()
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}${m}${day}`
}

// 创建主窗口：设置大小、标题，并加载界面
function createWindow() {
  const mainWindow = new BrowserWindow({
    width: 1080,
    height: 720,
    minWidth: 900,
    minHeight: 600,
    show: false,
    autoHideMenuBar: true,
    title: '鱼饼记账',
    webPreferences: {
      preload: join(__dirname, '../preload/index.js'),
      contextIsolation: true,
      nodeIntegration: false,
      // 开启渲染进程沙箱，多一层隔离保护（preload 只用 contextBridge/ipcRenderer，不受影响）
      sandbox: true
    }
  })

  // 等界面渲染好再显示，避免白屏闪烁
  mainWindow.on('ready-to-show', () => {
    mainWindow.show()
  })

  // 外部链接一律用系统默认浏览器打开，不在应用内打开；只放行 http/https，避免打开 file:// 等危险协议
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith('http://') || url.startsWith('https://')) {
      shell.openExternal(url)
    }
    return { action: 'deny' }
  })

  // 开发模式用 electron-vite 提供的本地地址，生产模式加载打包后的页面
  if (process.env['ELECTRON_RENDERER_URL']) {
    mainWindow.loadURL(process.env['ELECTRON_RENDERER_URL'])
  } else {
    mainWindow.loadFile(join(__dirname, '../renderer/index.html'))
  }
}

// 注册给界面调用的接口
function registerIpc() {
  ipcMain.handle('data:load', () => loadData())
  ipcMain.handle('data:save', (_event, data) => saveData(data))
  ipcMain.handle('data:path', () => getDataFilePath())

  // 打开数据文件夹
  ipcMain.handle('data:open-folder', async () => {
    const dir = getDataDir()
    await fs.mkdir(dir, { recursive: true })
    const err = await shell.openPath(dir)
    return err === ''
  })

  // 导出账单为 CSV
  ipcMain.handle('export:csv', async (_event, csvContent) => {
    const { canceled, filePath } = await dialog.showSaveDialog({
      title: '导出账单',
      defaultPath: `鱼饼记账账单-${todayStr()}.csv`,
      filters: [{ name: 'CSV 文件', extensions: ['csv'] }]
    })
    if (canceled || !filePath) return null
    // 加 BOM 让 Excel/WPS 正确识别中文
    await fs.writeFile(filePath, '﻿' + csvContent, 'utf-8')
    return filePath
  })

  // 备份数据
  ipcMain.handle('data:backup', async () => {
    const { canceled, filePath } = await dialog.showSaveDialog({
      title: '备份数据',
      defaultPath: `鱼饼记账备份-${todayStr()}.json`,
      filters: [{ name: 'JSON 文件', extensions: ['json'] }]
    })
    if (canceled || !filePath) return null
    const data = await loadData()
    await fs.writeFile(filePath, JSON.stringify(data, null, 2), 'utf-8')
    return filePath
  })

  // 恢复数据
  ipcMain.handle('data:restore', async () => {
    const { canceled, filePaths } = await dialog.showOpenDialog({
      title: '选择备份文件',
      filters: [{ name: 'JSON 文件', extensions: ['json'] }],
      properties: ['openFile']
    })
    if (canceled || !filePaths || !filePaths[0]) return null
    const raw = await fs.readFile(filePaths[0], 'utf-8')
    const data = JSON.parse(raw)
    if (!data || !data.categories || !Array.isArray(data.records)) {
      throw new Error('备份文件格式不正确')
    }
    return data
  })
}

app.whenReady().then(() => {
  registerIpc()
  createWindow()

  // Mac 上点击 Dock 图标且没有窗口时，重新创建窗口
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
})

// 除 Mac 外，关闭所有窗口即退出应用
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit()
})
