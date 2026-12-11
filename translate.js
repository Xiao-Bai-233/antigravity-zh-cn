/* Antigravity 中文界面注入脚本（运行时替换，不改程序文件） */
(() => {
  const VERSION = 'v19';
  if (window.__agyZhVersion === VERSION) {
    if (window.__agyZhScan) window.__agyZhScan();
    return 'already';
  }
  // 旧版本先下线，避免两套规则打架
  if (window.__agyZhObserver) { try { window.__agyZhObserver.disconnect(); } catch (e) {} }
  window.__agyZhVersion = VERSION;
  window.__agyZhInstalled = true;

  /* ---------- 词典：左边是界面上出现的英文，右边是中文 ---------- */
  const DICT = {
    // 菜单栏
    'Workspace': '工作区', 'View': '视图', 'Window': '窗口', 'Help': '帮助',
    'File': '文件', 'Edit': '编辑', 'Help ': '帮助',
    // 左侧栏
    'New Conversation': '新建对话', 'Automations': '自动化', 'Plugins': '插件',
    'Conversations': '对话', 'Settings': '设置', 'Projects': '项目',
    'New Project': '新建项目', 'Open Folder': '打开文件夹', 'Recent': '最近',
    // 主区
    'Build me a web app': '帮我做一个网页应用',
    'Add a Gemini feature to my app': '给我的应用加个 Gemini 功能',
    'Bring over my setup from other Agentic Developer Tools': '导入我其他 AI 工具里的配置',
    'Hide snow': '关闭飘雪', 'Show snow': '开启飘雪',
    'This Computer': '本机', 'No Project': '未选择项目',
    'Ask anything, @ to mention, / for actions': '随便输入，@ 引用文件，/ 查看操作',
    'Auto': '自动', 'Selected': '已选',
    // 窗口按钮
    'Minimize': '最小化', 'Maximize': '最大化', 'Restore': '还原', 'Close': '关闭',
    // 通用
    'Send': '发送', 'Stop': '停止', 'Copy': '复制', 'Paste': '粘贴',
    'Undo': '撤销', 'Redo': '重做', 'Search': '搜索', 'Files': '文件',
    'Terminal': '终端', 'Extensions': '扩展', 'Agent': '智能体', 'Model': '模型',
    'Cancel': '取消', 'Confirm': '确认', 'Save': '保存', 'Delete': '删除',
    'Retry': '重试', 'Loading...': '加载中...', 'Loading': '加载中',
    'Sign in': '登录', 'Sign out': '退出登录', 'Account': '账号',
    'Workspace Settings': '工作区设置', 'Appearance': '外观', 'Language': '语言',
    'Theme': '主题', 'General': '通用', 'Network': '网络', 'About': '关于',

    /* ============ 设置页 ============ */
    // 左侧标签
    'Search settings': '搜索设置',
    'Application': '应用', 'Shortcuts': '快捷键', 'Notifications': '通知',
    'Models': '模型', 'Browser': '浏览器', 'Give Feedback': '意见反馈',
    'Not in Project': '未归属项目', 'Project': '项目',
    // 通用
    'Configure agent execution, queued message delivery, and permissions.': '配置智能体执行、消息排队投递和权限。',
    'Interface Layout': '界面布局',
    'Knowledge Work': '知识工作',
    'Simplified interface for research, writing, and everyday tasks.': '面向研究、写作和日常任务的精简界面。',
    'Software Engineering': '软件工程',
    'Full interface for coding, developer tools, and managing agents.': '面向编码、开发者工具和智能体管理的完整界面。',
    // 权限
    'Global Permissions': '全局权限',
    'Configure global allowed and denied resource permissions.': '配置全局允许和禁止的资源权限。',
    'Learn more.': '了解更多。', 'Learn more': '了解更多',
    'Permission preset': '权限预设',
    'Controls the actions the agent can take.': '控制智能体可以执行的操作。',
    'Tool permissions': '工具权限',
    'Modify permissions for file, terminal, and MCP tools.': '修改文件、终端和 MCP 工具的权限。',
    'Open': '打开',
    'Network access rules': '网络访问规则',
    'Configure allowed and denied URLs for reading.': '配置允许和禁止读取的网址。',
    // 输入框
    'Input Box': '输入框',
    'Queued messages': '排队消息',
    'Configure when follow-up messages are sent.': '配置后续消息的发送时机。',
    'Queue': '排队', 'Send Immediately': '立即发送',
    'Keyboard shortcuts': '键盘快捷键',
    'Send message': '发送消息',
    'Choose which key sends a message in the chat composer.': '选择在对话框中用哪个键发送消息。',
    // 语音
    'Voice mode': '语音模式', 'Voice': '声音',
    'The voice used in Voice mode. Powered by Gemini Live.': '语音模式使用的声音，由 Gemini Live 提供。',
    'Not set': '未设置', 'Change': '更改', 'Microphone': '麦克风',
    'Input device for voice mode and dictation.': '语音模式和听写使用的输入设备。',
    'System default': '系统默认', 'Volume': '音量',
    "How loud Antigravity's voice is.": 'Antigravity 声音的音量。',
    'Show more': '展开更多', 'Show less': '收起',
    'Advanced': '高级', 'Reset': '重置', 'Apply': '应用', 'Done': '完成',

    /* ============ 权限下拉 ============ */
    'Local Permissions': '本地权限',
    'Request Review': '逐次确认',
    'Every command requires approval.': '每条命令都需要批准。',
    'Default': '默认',
    'Ask before sensitive operations.': '敏感操作前询问。',
    'From settings': '跟随设置',
    'Automatically decide if commands run.': '自动决定命令是否执行。',
    'Turbo': '极速',
    'Run all commands without restrictions.': '无限制执行所有命令。',

    /* ============ 设置 · 应用 ============ */
    'Manage Antigravity app settings.': '管理 Antigravity 应用设置。',
    'Prevent sleep': '阻止休眠',
    'Prevent the computer from sleeping while the app is running.': '应用运行时防止电脑进入休眠。',
    'Keep in menu bar': '保留在菜单栏',
    'Keep the app accessible from the menu bar and running in the background when all windows are closed.': '关闭所有窗口后，应用仍保留在菜单栏并在后台运行。',
    'Remote Control': '远程控制',
    'Enable Remote Control': '启用远程控制',
    'Work with local agents from another device.': '从其他设备操作本地智能体。',
    'Notification settings': '通知设置',
    "To modify notification settings, open your operating system's system preferences.": '如需修改通知设置，请打开操作系统设置。',
    'Open System Preferences': '打开系统设置',
    'Version': '版本',
    'App version': '应用版本',
    'Advanced Settings': '高级设置',

    /* ============ 设置 · 外观 ============ */
    "Configure the agent's visual theme and display preferences.": '配置智能体的视觉主题和显示偏好。',
    'Chat': '对话',
    'Conversation steps': '对话步骤',
    'Choose how much detail is shown during a conversation.': '选择对话中显示多少细节。',
    'Verbose': '详细',
    'Contrast': '对比度',
    'Strong': '强烈',
    'Font': '字体',
    'Font size': '字号',
    'Seasonal touches': '节日装饰',
    'Small holiday details through Jan 1': '1 月 1 日前的小节日细节',
    'Dark Theme': '深色主题',
    'Preset': '预设',
    'Default Dark': '默认深色',
    'Background': '背景',
    'Foreground': '前景',
    'Accent': '强调色',
    'Code Preview': '代码预览',

    /* ============ 设置 · 快捷键 ============ */
    'Keyboard shortcuts for quick navigation and control.': '用于快速导航和控制的键盘快捷键。',
    'Navigation': '导航',
    'Open Conversation Picker': '打开对话选择器',
    'Open File Search': '打开文件搜索',
    'Open Command Palette': '打开命令面板',
    'Close Tab': '关闭标签页',
    'Go Back': '后退',
    'Go Forward': '前进',
    'New Tab': '新建标签页',
    'Reopen Closed Tab': '重新打开已关闭的标签页',
    'Select Previous Conversation': '选择上一个对话',
    'Select Next Conversation': '选择下一个对话',
    'Move Conversation Up': '上移对话',
    'Move Conversation Down': '下移对话',
    'Previous Side Panel Tab': '上一个侧边栏标签',
    'Next Side Panel Tab': '下一个侧边栏标签',
    'Open Keyboard Shortcuts': '打开键盘快捷键',
    'Open Settings': '打开设置',
    'Conversation': '对话',
    'Focus Input': '聚焦输入框',
    'Submit Prompt (Alternate to Enter)': '提交提示（Enter 的替代键）',
    'Enter always submits. This adds a second shortcut.': 'Enter 始终提交，这里额外增加一个快捷键。',
    'Jump to Previous Prompt': '跳到上一条提示',
    'Jump to Next Prompt': '跳到下一条提示',
    'Cancel Generation': '取消生成',
    'Toggle Model Selector': '切换模型选择器',
    'Toggle Project Selector': '切换项目选择器',
    'Toggle Environment Selector': '切换环境选择器',
    'Toggle Voice Recording': '切换语音录制',
    'Mute Voice Mic': '麦克风静音',
    'Mute Voice Speaker': '扬声器静音',
    'Find in Conversation': '在对话中查找',
    'Find in Pane': '在面板中查找',
    'Add to Chat/Quote': '加入对话 / 引用',
    'Comment on Selection': '对选中内容评论',
    'Side Question Selection': '对选中内容提问',
    'Split Conversation Horizontally': '水平拆分对话',
    'Split Conversation Vertically': '垂直拆分对话',
    'Pin / Unpin Conversation': '固定 / 取消固定对话',
    'Archive This Conversation': '归档此对话',
    'Layout Controls': '布局控制',
    'Toggle Sidebar': '切换侧边栏',
    'Toggle Side Panel': '切换侧面板',
    'Toggle Maximize Side Panel': '切换最大化侧面板',
    'Toggle Overview Panel': '切换概览面板',
    'Toggle Terminal': '切换终端',
    'Split Terminal': '拆分终端',
    'New Terminal Tab': '新建终端标签页',
    'Terminal: Add to Chat': '终端：加入对话',
    'Terminal: Select All': '终端：全选',
    'Zoom In': '放大',
    'Zoom Out': '缩小',
    'Reset Zoom': '重置缩放',

    /* ============ 设置 · 通知 ============ */
    'Manage your notification preferences.': '管理你的通知偏好。',
    'Enable notifications for agent': '为智能体启用通知',
    'Show system notifications when your action is needed or the agent finishes.': '当需要你操作或智能体完成时，显示系统通知。',
    'Sound': '声音',
    'Enable sounds for agent': '为智能体启用提示音',
    'Play a sound when your action is needed or the agent finishes.': '当需要你操作或智能体完成时播放提示音。',
    'Set the volume of agent sounds.': '设置智能体提示音的音量。',

    /* ============ 设置 · 模型 ============ */
    'Models & Usage': '模型与用量',
    'Manage your model quota and credits.': '管理你的模型配额和积分。',
    'Plan': '方案',
    'Your plan: Google AI Pro': '你的方案：Google AI Pro',
    'You can upgrade to a Google AI Ultra plan to receive higher rate limits.': '升级到 Google AI Ultra 方案可获得更高的速率限制。',
    'Upgrade to AI Ultra': '升级到 AI Ultra',
    'Model Credits': '模型积分',
    'Enable AI credit overages': '启用 AI 积分超额使用',
    "When toggled on, Antigravity will use your AI credits to fulfill model requests once you're out of model quota. Antigravity will always use your model quota first before using AI credits.": '开启后，模型配额用尽时 Antigravity 会使用你的 AI 积分来完成请求。它始终优先使用模型配额，再使用 AI 积分。',
    'Orchestrator Settings': '编排器设置',
    'Choose the models Orchestrator uses. A larger, smarter orchestrator model with a faster, cheaper executor gives high quality for fewer tokens.': '选择编排器使用的模型。更强大的编排模型搭配更快、更便宜的执行模型，能用更少的 token 得到高质量结果。',
    'Orchestrator Model': '编排器模型',
    'Plans the work, makes design decisions, and reviews the result. Pick a top-tier model. You can also pick one per conversation from the Orchestrator row in the model menu.': '负责规划任务、做设计决策并检查结果，建议选择顶级模型。也可以在模型菜单的「编排器」一行中为每个对话单独选择。',
    'High': '高',
    'Executor Model': '执行器模型',
    'Carries out the plan: searches, edits, builds, and tests. Pick a faster, cheaper model.': '执行计划：搜索、编辑、构建和测试，建议选择更快、更便宜的模型。',
    'API Keys': 'API 密钥',
    'Add your Google AI Studio key to use Gemini models at API pricing for chats on this computer.': '添加你的 Google AI Studio 密钥，按 API 价格在本机对话中使用 Gemini 模型。',
    'Gemini API Key': 'Gemini API 密钥',
    'Model Quota': '模型配额',
    'Idle': '空闲',
    'Extra High': '超高',
    'Extra Low': '超低',
    'Manage your plan, credentials, and general preferences.': '管理你的方案、凭据和通用偏好。',
    'Enable telemetry': '启用遥测',
    'When toggled on, Antigravity collects usage data to help Google enhance performance and features.': '开启后，Antigravity 会收集使用数据，帮助 Google 改进性能和功能。',
    'Marketing emails': '营销邮件',
    'Receive product updates, tips, and promotions from Google Antigravity via email.': '通过邮件接收 Google Antigravity 的产品更新、使用技巧和推广信息。',
    'Hide name and email': '隐藏姓名和邮箱',
    'Hide your name, email, and profile photo from the greeting, settings, and feedback screens.': '在欢迎页、设置页和反馈页隐藏你的姓名、邮箱和头像。',
    'Email': '邮箱',
    'Sign Out': '退出登录',
    'By using this app, you agree to its': '使用本应用即表示你同意其',
    'Terms of Service': '服务条款',
    'Configure default behaviors, skills, and MCP servers.': '配置默认行为、技能和 MCP 服务器。',
    'Token Usage': 'Token 用量',
    'Skills': '技能',
    'Mcp Tools': 'MCP 工具',
    'Global': '全局',
    'Build With Google plugins': 'Build With Google 插件',
    'Browse and enable plugins from the Build With Google catalog.': '浏览并启用 Build With Google 目录中的插件。',
    'Customize': '自定义',
    'Feedback Type': '反馈类型',
    'Bug Report': '问题反馈',
    'Feature Request': '功能建议',
    'Auth and Billing': '账号与账单',
    'Remote Control Issue': '远程控制问题',
    'General Feedback': '一般反馈',
    'Description': '描述',
    'Please describe the issue in detail. The more actionable your feedback, the quicker our team can address your': '请详细描述问题。信息越具体，我们处理得越快。',
    'Steps to reproduce the issue': '复现步骤',
    'Steps to Reproduce': '复现步骤',
    'Expected behavior': '预期行为',
    'Actual behavior': '实际行为',
    'Any error messages': '错误信息',
    'Any relevant information': '其他相关信息',
    'Attach a screenshot (optional)': '附上截图（可选）',
    'Attach Antigravity server logs': '附上 Antigravity 服务器日志',
    'Submit': '提交',
    'Visit': '访问',
    'Legal Help': '法律帮助',
    'to ask for content changes for legal reasons.': '以法律理由申请内容变更。',
    'Search Settings': '搜索设置',
    'Developer': '开发者',
    'Developer-only tools. These settings do not affect other users.': '仅开发者可用的工具，不影响其他用户。',
    'Voice Mode': '语音模式',
    'Voice engine': '语音引擎',
    'Whatever the voice-engine-addr flag serves you.': '由 voice-engine-addr 启动参数决定。',
    'Default (Mendel)': '默认（Mendel）',
    'Claude and GPT models': 'Claude 和 GPT 模型',
    'Controls permissions for remote conversations.': '控制远程对话的权限。',
    'Delete All Data': '删除全部数据',
    'Delete all Remote Agents data': '删除所有远程智能体数据',
    'Remote Agents Data': '远程智能体数据',
    'Permanently delete your remote conversations, projects, scheduled tasks, connect': '永久删除你的远程对话、项目、定时任务和连接',
    'Environment': '环境',
    'Permissions': '权限',
    'Remote': '远程',
    'Show 1 More': '展开更多',
    'This computer': '本机',
    'Configure what the agent can do in local and remote conversations.': '配置智能体在本地和远程对话中可以执行的操作。',
    'Local': '本地',
    'Local conversations': '本地对话',
    'Remote conversations': '远程对话',
    'your Google AI Studio key': '你的 Google AI Studio 密钥',
    'to use Gemini models at API pricing for chats on this computer.': '即可按 API 价格在本机对话中使用 Gemini 模型。',
    'Good to see you,': '又见面了，',
    'Create Project': '新建项目', 'Command Palette': '命令面板',
    'New': '新建', 'Create with Prompt': '用提示创建',
    'Connect': '连接', 'Set up in chat': '在对话中设置',
    'Set up or change a remote automation in chat': '在对话中设置或修改远程自动化',
    'No automations yet': '还没有自动化',
    'Customizations': '自定义', 'Marketplace': '应用市场', 'Installed': '已安装',
    'Featured': '精选', 'Add': '添加', 'Details': '详情',
    'Build with Google': '使用 Google 构建',
    'Connect an account so the agent can run automations while you\'re offline.': '连接账号，这样你离线时智能体也能运行自动化。',
    'Describe what should run and when — the agent will ask any follow-up questions and configure the schedule for you.': '描述要运行什么、什么时候运行 —— 智能体会追问几个问题，并帮你配置好计划。',
    'Run a prompt on a schedule, like a morning summary of yesterday\'s changes. Runs show up here.': '按计划运行提示，例如每天早上总结昨天的改动。运行记录会显示在这里。',
    'Search customizations...': '搜索自定义项...', 'Search customizations…': '搜索自定义项…',
    'Weekly Limit Remaining': '本周剩余额度',
    'Five Hour Limit Remaining': '5 小时剩余额度',

    /* ============ 设置 · 浏览器 ============ */
    'Configure built-in browser, link opening, and browser subagent preferences.': '配置内置浏览器、链接打开方式和浏览器智能体偏好。',
    'Built-in Browser': '内置浏览器',
    'Open links in': '链接打开方式',
    'Choose where links open by default when clicked.': '选择点击链接时默认在哪里打开。',
    'External Browser': '外部浏览器',
    'Download location': '下载位置',
    'Folder where files downloaded in the built-in browser are saved.': '内置浏览器下载的文件保存到此文件夹。',
    'Change…': '更改…',
    'Your plan:': '你的方案：',
    'Enter API key': '输入 API 密钥',
    'Gemini Models': 'Gemini 模型',
    'Browsing history': '浏览历史',
    'Clear visited URLs and autocomplete suggestions from the built-in browser.': '清除内置浏览器的访问记录和自动补全建议。',
    'Clear': '清除',
    'Browser Subagent': '浏览器智能体',
    'Browser actuation rules': '浏览器操作规则',
    'Configure allowed and denied URLs for the browser subagent. It runs in the built-in browser, so no separate browser install is needed.': '配置浏览器智能体允许和禁止的网址。它运行在内置浏览器中，无需单独安装浏览器。'
  };

  /* ---------- 正则规则：处理带变量的句子 ---------- */
  const RULES = [
    [/^Hey (.+), what should we build today\?$/, '你好 $1，今天想做点什么？'],
    [/^Good to see you, (.+)\. What's next\?$/, '又见面了，$1。接下来做什么？'],
    [/^Show (\d+) breakdowns?$/, '展开 $1 项明细'],
    [/^Show (\d+) More$/, '展开更多'],
    [/^The breakdown below shows token usage[\s\S]*$/, '以下明细展示规则、技能和 MCP 等自定义内容占用的 token 用量。'],
    [/^Send feedback as (.+)$/, '以 $1 身份发送反馈'],
    [/^You have used some of your weekly limit, it will fully refresh in (.+)\.$/, '你的每周额度已用掉一部分，将在 $1 后完全刷新。'],
    [/^Welcome back, (.+)\. Where should we pick up\?$/, '欢迎回来，$1。想从哪里继续？'],
    [/^Welcome back, (.+)$/, '欢迎回来，$1'],
    [/^What should we build today\?$/, '今天想做点什么？'],
    [/^(\d+) files?$/, '$1 个文件'],
    [/^(\d+) results?$/, '$1 个结果'],
    [/^Error Loading Models$/, '加载模型失败'],
    [/^No Model Selected$/, '未选择模型'],
    [/^Add your Google AI Studio key[\s\S]*$/, '添加你的 Google AI Studio 密钥，即可按 API 价格在本机对话中使用 Gemini 模型。'],
    [/^This Computer$/, '本机']
  ];

  // 长句（>18 字符）做整句包含匹配，解决文字被拆成多个节点的情况
  const LONG = Object.entries(DICT)
    .filter(([k]) => k.length > 18)
    .sort((a, b) => b[0].length - a[0].length);

  const translate = (str) => {
    const t = str.trim();
    if (!t) return null;
    if (Object.prototype.hasOwnProperty.call(DICT, t)) return str.replace(t, DICT[t]);
    if (t.length > 18) {
      for (const [en, zh] of LONG) {
        if (t.includes(en)) return str.replace(en, zh);
      }
    }
    for (const [re, rep] of RULES) {
      if (re.test(t)) return str.replace(t, t.replace(re, rep));
    }
    return null;
  };

  let changed = 0;

  const scan = (root) => {
    if (!root) return;
    // 文本节点
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode: (n) => {
        const p = n.parentElement;
        if (!p) return NodeFilter.FILTER_REJECT;
        if (/^(SCRIPT|STYLE|CODE|PRE|TEXTAREA|INPUT)$/.test(p.tagName)) return NodeFilter.FILTER_REJECT;
        if (p.closest && p.closest('[contenteditable="true"]')) return NodeFilter.FILTER_REJECT;
        return NodeFilter.FILTER_ACCEPT;
      }
    });
    let node;
    while ((node = walker.nextNode())) {
      const r = translate(node.nodeValue);
      if (r !== null && r !== node.nodeValue) { node.nodeValue = r; changed++; }
    }
    // 元素级兜底：整段文字被拆成多个文本节点时，直接替换叶子元素的文字
    if (root.querySelectorAll) {
      root.querySelectorAll('p,h1,h2,h3,h4,span,label,button,a,div').forEach((el) => {
        if (el.childElementCount !== 0) return;
        if (el.dataset && el.dataset.agyZh) return;
        const txt = (el.textContent || '').trim();
        if (txt.length < 4 || txt.length > 140) return;
        const zh = DICT[txt];
        if (zh) {
          el.textContent = zh;
          if (el.dataset) el.dataset.agyZh = '1';
          changed++;
        }
      });
    }
    // 属性（提示文字、悬浮说明、无障碍标签）
    if (root.querySelectorAll) {
      root.querySelectorAll('[placeholder],[title],[aria-label]').forEach((el) => {
        for (const attr of ['placeholder', 'title', 'aria-label']) {
          const v = el.getAttribute(attr);
          if (!v) continue;
          const r = translate(v);
          if (r !== null && r !== v) { el.setAttribute(attr, r); changed++; }
        }
      });
    }
  };

  window.__agyZhScan = () => scan(document.body);
  window.__agyZhScan();

  // 界面是动态渲染的，内容变化后重新扫一遍
  let timer = null;
  const observer = new MutationObserver(() => {
    clearTimeout(timer);
    timer = setTimeout(() => scan(document.body), 150);
  });
  observer.observe(document.body, { childList: true, subtree: true, characterData: true });
  window.__agyZhObserver = observer;

  return 'changed:' + changed;
})();
