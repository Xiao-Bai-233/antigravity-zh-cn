# Antigravity 中文界面（运行时汉化）

给 [Google Antigravity](https://antigravity.google) 桌面端加上简体中文界面。

**不改程序文件、不打包安装包、不碰你的账号数据。**
启动时通过调试接口把中文注入界面，随时可以一行命令还原英文。

> 非官方项目，与 Google 无关。仅做界面文字替换。

---

## 效果

- 主界面：菜单栏、左侧栏、欢迎语、输入框提示、模型选择
- **设置页七个标签全中文**：通用 / 应用 / 外观 / 快捷键 / 通知 / 模型 / 浏览器
- 工作区菜单、自动化页、插件页框架
- 权限下拉菜单

词典约 170 条，覆盖日常会看到的所有界面文字。

---

## 原理

Antigravity 的界面本质上是一个网页（Electron + WebContentsView）。本工具做三件事：

1. 带 `--remote-debugging-port` 启动应用
2. 通过 CDP（Chrome DevTools Protocol）连上页面
3. 注入一段脚本，扫描页面上英文文本节点并按词典替换；用 `MutationObserver` 处理动态渲染的内容

**没有修改 `app.asar` 或任何安装目录里的文件。** 关掉应用，一切恢复原样。

---

## 环境要求

- Windows 10 / 11
- 已安装 Antigravity 桌面端
- PowerShell 5.1（系统自带，无需额外安装）
- **不需要** Node.js、Python、git

---

## 使用

### 1. 下载

`Code → Download ZIP`，解压到任意目录（路径尽量不要有特殊符号）。

### 2. 启动中文版

双击 **`start-zh.cmd`**

脚本会自动：
1. 从注册表 / 常见路径 / 开始菜单快捷方式里定位 Antigravity
2. 用调试端口启动
3. 等界面就绪后注入中文

看到 `完成 ✅ 界面已汉化` 即成功。

### 3. 还原英文

双击 **`restore-en.cmd`** —— 就是原版启动，没有任何注入。

> 同一时间只能运行一个 Antigravity。若应用已在运行，脚本会提示你先关掉。

---

## 已翻译 / 未翻译

| 已翻译 | 故意不翻 |
|---|---|
| 菜单、按钮、标签、设置项、提示语、说明段落 | 品牌名 Antigravity / Gemini |
| 权限下拉、自动化页、插件页框架 | 模型名 Gemini 4 Neon / Hydrogen |
| 带用户名的欢迎语（正则处理） | 按键名 Enter / Ctrl+Enter |
| | 文件路径、邮箱、版本号 |
| | 插件市场里第三方插件的介绍文字 |

插件市场里每个插件（Stripe、Linear、Google Workspace…）的介绍属于**第三方上架内容**，不是界面框架，而且持续新增，因此保留原文。

---

## 自己加词

1. 打开 `translate.js`，找到 `const DICT = {`
2. 按格式加一行：

```js
'Some English Text': '某段中文',
```

3. 把第一行的 `const VERSION = 'v13';` 改成 `'v14'`（版本号变化才会重新应用，任意加一即可）
4. 保存后运行：

```powershell
powershell -ExecutionPolicy Bypass -File .\inject.ps1
```

**不需要重启应用**，界面立刻刷新。

### 关于拆分文本

有些界面文字在 DOM 里被拆成多个文本节点（例如 `"No " + "automations" + " yet"`）。
脚本已内置两层兜底：

1. 长句（>18 字符）做整句包含匹配
2. 叶子元素级兜底：元素内文字拼接后匹配，直接替换整个元素

---

## 常见问题

**Q: 提示「连不上调试端口 9222」**
应用不是用 `start-zh.cmd` 启动的。先完全退出应用，再用启动器启动。

**Q: 提示「Antigravity 正在运行」**
先关掉它（托盘图标右键退出 / 关闭窗口），再启动。

**Q: 界面还是英文**
界面可能还没加载完。等几秒后手动跑一次 `inject.ps1`。

**Q: 提示「没有找到 Antigravity」**
启动器会按七层顺序查找（见上一节）。都失败时会弹出文件选择框，选一次 `Antigravity.exe` 即可，路径会记到 `antigravity-path.txt`。
如果弹窗也没出现（极少数环境），手动创建 `antigravity-path.txt`，里面只写一行完整路径。

**Q: 应用更新后失效了**
正常现象。把新出现的英文加进 `translate.js` 并升版本号即可。

**Q: 有安全风险吗**
启动器会开一个 `127.0.0.1:9222` 的调试端口，仅本机可访问。任何能连上这个端口的本地程序理论上可以控制该窗口——这是所有基于 CDP 的工具的共同特性。介意的话用 `restore-en.cmd` 启动。
本工具不联网、不读取、不上传任何数据，全部逻辑都在 `translate.js` 和两个 ps1 脚本里，可以直接审阅。

---

## 目录结构

```
antigravity-zh-cn/
├── start-zh.cmd          启动器（双击这个）
├── start-zh.ps1          启动逻辑（关闭旧环境变量 → 开调试端口 → 调用注入）
├── common.ps1            定位 Antigravity 安装路径（七层兜底）
├── inject.ps1            连接 CDP 并注入翻译脚本
├── translate.js          词典与替换逻辑（想加词改这里）
├── restore-en.cmd        还原英文
├── restore-en.ps1
├── antigravity-path.txt  找不到程序时记录你手动选择的路径（自动生成）
├── LICENSE
└── README.md
```

## 安装位置怎么定位

不同人的 Antigravity 可能装在**任意目录**（安装时允许自定义路径），所以启动器按这个顺序查找：

1. `antigravity-path.txt` 里记录过的路径
2. 正在运行的 Antigravity 进程路径
3. 注册表卸载项的 `InstallLocation` / `DisplayIcon`
4. 常见目录：`%LOCALAPPDATA%\Programs\antigravity`、`Program Files\Antigravity` 等
5. 开始菜单 / 桌面快捷方式的目标路径
6. 上述目录内浅层搜索 `Antigravity.exe`
7. 全都失败 → **弹出文件选择框**，你选一次就记住了，以后不再问

也可以手动打开 `antigravity-path.txt`，写一行完整路径（例如 `D:\Apps\Antigravity\Antigravity.exe`）。

---

## 免责声明

- 本项目为个人用途的界面本地化工具，**不包含、不分发任何 Google 的代码或安装包**。
- 使用时请自行遵守 Google Antigravity 的服务条款。
- 因使用本工具造成的任何问题（界面异常、更新冲突等），作者不承担责任。
- 与 Google LLC 无任何关联。

## License

MIT
