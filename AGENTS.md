# AGENTS.md

本文件供在此仓库工作的编码代理和维护者使用。内容依据当前仓库的 `README.md`、`manifest.json`、`src/`、`dist/`，以及当前工作副本中存在的本地 `dev/` 核实。标为 **TODO** 的项目无法从仓库确认，不要用猜测补齐。

## 1. 项目目标

`GoThere! ChatGPT! 对话导航` 是一个个人使用的、非官方的 Chrome / Brave Manifest V3 浏览器扩展，与 OpenAI 没有关系。

它只做一件事：在 ChatGPT 页面右侧加入对话目录。收起时显示提问对应的小横线；鼠标悬停或键盘聚焦后，展开由“用户提问 + 助手回复中的 `h1`–`h6` 标题”组成的树形导航。用户可以点击条目定位到当前 DOM 中的消息、虚拟列表占位节点，或通过滚动加载/页面原有定位机制到达尚未加载的历史消息，并且定位过程不刷新聊天页面。

维护时需要保留的产品与安全约束：

- 目标站点仅为 `https://chatgpt.com/*` 和 `https://chat.openai.com/*`；清单中没有声明额外的扩展 API 权限。
- 不修改或发送聊天内容，不加载远程代码，不加入分析、统计、广告或第三方数据上报。
- 网络请求仅为读取 ChatGPT 会话而发往 ChatGPT 自己的域名，且只读；页面目录缓存、历史接口缓存、待跳转状态只保存在当前页面内存中。
- 它是依赖 ChatGPT 私有页面结构和内部接口的非官方适配，不具备公开、稳定的兼容性承诺，也不建议直接发布到浏览器商店；原因见 `README.md` 的“已知限制”。

## 2. 目录结构

```text
.
├── AGENTS.md                          # 本文件
├── README.md                          # 用户说明、限制、安装与测试说明
├── manifest.json                      # MV3 清单；版本 0.5.3
├── src/
│   ├── content.js                     # 单一 IIFE：扫描、取数、目录、定位、界面交互
│   └── styles.js                      # 写入 globalThis.__GTC_STYLES__ 的 Shadow DOM 样式字符串
├── icons/                             # 16/32/48/128 图标
├── docs/                              # README 预览截图
├── dist/
│   ├── GoThere-ChatGPT-0.5.3.zip      # 预打包发布文件
│   └── GoThere-ChatGPT-0.5.3/         # 随仓库提交的解压版，含 manifest、src、icons、docs、README
├── dev/                               # 被 .gitignore 忽略，仅存在于当前本地工作副本
│   ├── prepare-test-extension.mjs     # 生成 dev/.test-extension
│   ├── serve.mjs                      # 本地模拟站点和模拟历史接口
│   ├── cdp-client.mjs                 # 测试用 CDP 客户端
│   ├── fixture*.html                   # 各页面布局和接口场景的模拟页
│   ├── test-*.mjs                     # 浏览器端自动化脚本
│   ├── make_icons.py                  # 图标重生成辅助脚本
│   ├── .test-extension/               # 测试脚本生成的扩展副本
│   ├── screenshots/                   # 测试脚本生成的截图
│   └── .brave-profile-*/              # 本地浏览器 profile，非源码
└── .history/                          # 被忽略的本地历史目录
```

`.gitignore` 忽略整个 `/dev/` 和 `/.history/`，所以全新克隆通常没有测试代码；本地 `dev/` 不应被当成必然受版本控制的内容。核实本文件时，`src/content.js`、`src/styles.js`、`manifest.json` 与 `dist/GoThere-ChatGPT-0.5.3/` 中对应文件内容一致，`README.md` 也与发布目录中的副本一致；这只是当前状态，不是自动同步保证。

## 3. 安装、构建、运行与测试

### 3.1 安装与运行

这是无需编译的浏览器扩展，没有需要先执行的依赖安装步骤。根据 `README.md`：

1. 取得包含 `manifest.json` 的扩展目录。可以直接使用仓库根目录，也可以解压 `dist/GoThere-ChatGPT-0.5.3.zip` 后使用解压目录。
2. 在 Brave 打开 `brave://extensions`，或在 Chrome 打开 `chrome://extensions`。
3. 打开“开发者模式”，点击“加载已解压的扩展程序”，选择包含 `manifest.json` 的目录。
4. 如果 ChatGPT 已打开，刷新 ChatGPT 标签页。内容脚本按清单在 `document_idle` 自动加载，不需要单独启动扩展服务。
5. 更新扩展文件后，在扩展管理页重新加载扩展，再刷新 ChatGPT 页面。

### 3.2 构建与发布

- **没有构建步骤，也没有可用的构建命令。** 仓库没有 `package.json`、锁文件、打包器、转译器、任务运行器或 CI 配置；源码就是浏览器直接加载的 JavaScript/CSS 字符串。
- **没有已文档化的打包/发布命令。** `dist/` 是已提交的发布副本和 ZIP；不要用不存在的“构建脚本”说明替代。版本升级时如何重新生成解压目录和 ZIP、是否要包含新文件，**TODO：由维护者确认发布流程**。
- `dev/make_icons.py` 会导入 Pillow（`PIL`）写 `icons/icon{16,32,48,128}.png`，是图标辅助脚本，不是 `README.md` 规定的构建步骤；所需 Python、Pillow 版本与具体调用方式 **TODO**。

### 3.3 本地自动化测试

`README.md` 说明测试需要 Node.js 和无头 Chromium 浏览器（文档所用为 Brave）；支持的 Node.js 最低版本、浏览器最低版本及依赖安装方式 **TODO**。`dev/` 已被忽略，测试文件当前只存在于本地工作副本，新克隆如何取得测试 **TODO**。

当前已确认的测试流程如下：

1. 生成专用于本地页面的扩展副本：

   ```powershell
   node dev/prepare-test-extension.mjs
   ```

   该命令会删除并重建 `dev/.test-extension`，复制 `src/`、`icons/`、改写后的 `manifest.json`，并把匹配范围扩展为 `http://127.0.0.1/*`、`http://localhost/*` 和 `https://chatgpt.com/*`。它是测试副本，不是发布物；修改源码后应重新生成。

2. 在独立终端启动本地模拟服务器并保持运行：

   ```powershell
   node dev/serve.mjs
   ```

   默认监听 `127.0.0.1:8137`，可用环境变量 `PORT` 改端口；但现有四个本地 `test-*.mjs` 脚本都把地址写死为 `127.0.0.1:8137`，未同步修改测试时不要改端口。

3. 用无头 Chromium/Brave 加载 `dev/.test-extension`，并让测试脚本能访问其 CDP 页面目标。`dev/cdp-client.mjs` 默认读取 `http://localhost:9333/json/list` 并选择第一个 `page` 目标。具体浏览器可执行文件路径、启动参数、如何加载测试扩展，**TODO：仓库未给出可直接照抄的启动命令**。

4. 在服务器和浏览器运行后执行：

   ```powershell
   node dev/test-ui.mjs        # 旧布局、键盘、主题、动态新增
   node dev/test-outline.mjs   # DOM 多级标题目录与标题点击
   node dev/test-layouts.mjs   # 新版布局、Octane 转录、移动端数据回退
   node dev/test-api.mjs       # 分页 API、鉴权、滚动懒加载、不刷新定位、反向滚动、一级样式
   node dev/test-live.mjs      # 可选：真实公开分享页面，需要外网
   ```

   这些脚本使用 Node.js 内置断言并直接连接已启动的浏览器，没有集中式测试运行器。截图写入 `dev/screenshots/`。`test-live.mjs` 还会访问真实的 ChatGPT 公开分享页（脚本支持通过第一个命令行参数替换 URL）；页面或网络变化会影响结果，不要把它当成离线可重复测试。

**验证状态不要夸大。** `README.md` 记录了若干模拟场景和公开分享页的验证结果，同时明确写明：尚未用真实登录账号验证“新版布局 + 内部历史接口 + 滚动触发加载 + 同页原生定位回退”这条完整路径。是否已有其他实机验证 **TODO**。

## 4. 代码规范

仓库没有 ESLint、Prettier、EditorConfig、TypeScript 或其他静态检查配置，也没有 `lint`、`format`、`typecheck` 脚本。以下是维护现有代码时应遵循的既有风格与边界，不应当被描述成由工具强制执行的规则：

- 使用无模块、无转译、浏览器可直接执行的 JavaScript。`src/content.js` 用一个开启 `'use strict'` 的 IIFE 包裹，内部主要是函数声明；`src/styles.js` 必须先把 CSS 字符串赋给 `globalThis.__GTC_STYLES__`。`manifest.json` 中 `styles.js` 必须先于 `content.js` 加载。
- 保持现有格式：两空格缩进、单引号、分号、camelCase 变量/函数、`UPPER_SNAKE_CASE` 常量，以及常见的尾随逗号。新增浏览器兼容写法时不要依赖构建转译；最低浏览器版本 **TODO**。
- 保持职责分层：DOM 布局识别、数据源解析/合并、目录构建、滚动与定位、交互与样式各自沿用现有辅助函数。界面全部放在 `[data-gtc-nav-host]` 的 open Shadow DOM 中，样式选择器使用 `.gtc-*` 前缀，避免污染 ChatGPT 页面。
- 把页面、接口响应和对话文本都视为不可信输入。聊天文本应经 `textContent`、属性/text 节点或既有清洗函数输出；不要把对话文本、标题、消息 ID 拼进 `innerHTML`。目前 `innerHTML` 只用于静态界面模板和内置 SVG 图标；选择器转义沿用 `escapeSelectorValue`/`CSS.escape`。
- 不引入远程脚本、内联事件处理器、第三方 CDN、网络遥测或新的持久化。只做与 ChatGPT 页面的只读 DOM 交互；界面文案面向中文用户。
- UI 改动不能破坏已有键盘可达性（Tab、方向键、Home/End、Enter/Space、Esc）、当前项高亮、浅色/深色适配和 Shadow DOM 隔离。
- `dev/test-*.mjs` 使用 Node ESM、`node:assert/strict` 和现有 `cdp-client.mjs` 风格；`make_icons.py` 使用 Python/Pillow。增加新工具或依赖前先确认项目是否要引入工具链，**TODO：依赖与锁定策略**。

## 5. 禁止修改的安全关键文件

**现状：仓库没有明确指定的“禁止修改的安全关键文件”清单。** 没有 `SECURITY.md`、`CODEOWNERS`、只读标记或飞控安全文件可供确认；**TODO：由维护者明确是否需要把某些文件指定为只读**。不要编造官方关键文件清单。在得到该清单前，必须遵守以下边界：

- **禁止修改、探测利用、打包或提交本地浏览器 profile**：`dev/.brave-profile-final/`、`dev/.brave-profile-test/` 是本地浏览器运行数据，可能包含 Cookie、登录会话、缓存或浏览记录，不是项目源码。不要读取其中内容，不要为了让测试可复现而强制加入 Git。`.history/` 也是被忽略的本地数据，不应提交。
- **禁止手改或强制跟踪生成物和测试产物**：`dev/.test-extension/` 由 `prepare-test-extension.mjs` 重建，`dev/screenshots/` 由测试重写；不要用它们替代源码修改，也不要 `git add -f` 被忽略的 `dev/`。
- **`dist/` 是发布副本，不是修复入口**：不要只手改解压目录或 ZIP 里的脚本/清单来“修 bug”。源码变更与发布物的同步必须作为明确的发布步骤核对；自动打包流程 **TODO**。当前不能假设有命令能保证两者同步。
- **以下文件是安全敏感变更区，而不是可以绕过审查的禁区**：`manifest.json`（站点匹配、脚本加载顺序、版本、权限）；`src/content.js`（页面 DOM、会话 token、同源内部接口、HTML sink）；`src/styles.js`（注入页面的样式）。修改其中任一项的权限、域名、认证、网络、缓存、日志或 HTML 注入行为，必须先说明威胁与兼容性影响并取得明确审核。特别是不得擅自扩大 `matches`、添加站点权限/背景页/远程资源或把 token、缓存写到磁盘。

## 6. 无人机合规与飞控边界

**本仓库没有无人机、地面站或飞控功能，相关合规要求和飞控安全边界当前均为“不适用”。**

- 已在当前仓库与已跟踪内容中核实：没有飞控、固件、传感器/执行器驱动、遥控/遥测链路、PID/姿态控制、解锁/上锁、电机、航线执行、地理围栏、失效保护或空域/Remote ID 等实现、依赖、配置或合规文档。它不是无人机控制软件，也不具备适航、空域、无线电或其他无人机认证。
- `dev/serve.mjs`、`dev/fixture*.html`、`dev/test-api.mjs` 中出现 UART、波特率、RK3588、40pin 引脚等词，只是模拟对话内容和测试数据，用来模拟 ChatGPT 页面；它们不是串口、引脚或飞控代码。不要根据这些关键词推断仓库具有硬件或无人机能力。
- 本扩展的“导航/定位”仅指 ChatGPT 对话消息的页面内滚动与目录定位，不是物理导航、航点导航或飞行控制。维护此仓库时不得借机加入真实或模拟的飞行控制、固件刷写、解锁、遥控链路、航线/航点执行、传感器控制或执行器驱动逻辑。
- 如果需求方未来要改变项目范围、接入无人机相关功能，必须先取得明确的范围变更和需求，并由合规/安全负责人确认适用司法辖区、飞行限制、认证、人工接管与故障保护等要求。这些内容目前全部 **TODO**，不得在仓库或对外说明中虚构为已满足。

## 7. 接口协议位置

仓库没有独立的 OpenAPI、Proto、JSON Schema 或协议文档。协议分为 ChatGPT 页面/内部 HTTP 接口和模拟测试契约，均以当前代码为事实来源；它们不是 OpenAI 公开承诺的稳定 API。

### 7.1 ChatGPT 内部 HTTP 接口

实现集中在 `src/content.js`：

- `getConversationRoute`：从 `/c/<conversationId>`、`/share/<shareId>`、可选 `/g/g-p-...` 项目段及 `owner_user_id`/`conversation_owner_id` 查询参数解析会话身份；ID 需匹配 `^[a-z0-9_-]{12,}$`（忽略大小写）。
- `fetchConversationPrompts`：读取当前会话历史。每页 `num_turns=100`（`API_PAGE_SIZE`）、最多 30 页（`API_MAX_PAGES`）；首请求是 `GET /backend-api/conversations/{id}?include_has_versions=true&num_turns=100`，有更早历史时请求 `GET /backend-api/conversations/{id}/messages?...&before=<start_cursor>`。仅首页遇到 400/404/405 时回退到 `GET /backend-api/conversation/{id}`。它容忍 `messages/page_info`、`conversation.messages` 和旧版 `mapping` 等响应形态。`start_cursor` 必须是不导致循环的字符串；请求超时为 20 秒（`API_TIMEOUT_MS`）。
- `getApiToken`、`apiHeaders`、`requestApiJson`：先读 `#client-bootstrap` 里的 `session.accessToken`，否则以 `credentials: 'include'`、`cache: 'no-store'` 请求同源 `GET /api/auth/session` 的 `accessToken`。历史请求为带凭据的同源 GET，`Accept: application/json`，token 存在时加 `Authorization: Bearer <token>`；项目/所有者场景另加 `chatgpt-project-id`、`chatgpt-conv-owner-id`。收到 401 时强制刷新 token 并仅重试一次。完整响应和错误对象不得原样输出到日志或界面。
- `outlineFromApiMessages`、`outlineFromLegacyConversation`、`extractApiMessageText` 等：把上述响应转换为提问和助手 Markdown 标题；它们与请求格式的耦合点也在这里。

### 7.2 ChatGPT 页面数据与定位契约

- `src/content.js` 顶部的 `*_SELECTOR`、`DOM_TIERS`、`NAVIGATION_*` 等常量定义了对多种页面布局的数据属性、角色节点和标题位置的假设；`collectDomTurns`、`collectTranscriptTurns`、`merge*` 等函数负责 DOM 回退与合并。
- 页面内嵌数据：`parseTranscript` 读取 `#octane-conversation-transcript`，`parseMobileData` 读取 `#__WEB_MOBILE_DATA__`；`collectTranscriptTurns` 优先使用转录数据，再考虑 API 和 DOM。
- 同页原生历史定位：`loadPromptWithNativeHistory` 临时设置 URL 的 `messageId`，用 `history.replaceState` + `popstate` 请求 ChatGPT 旧消息定位，`restoreNativeUrl` 负责恢复；这是非公开行为，不是受支持的消息 API。
- 对外行为概述和隐私承诺见 `README.md` 的“跳转逻辑”“数据来源与隐私”；修改协议假设时同步更新该说明和相关测试。

### 7.3 本地模拟协议

`dev/serve.mjs` 的 `/api/auth/session` 仅返回占位符 `fixture-token`；`/backend-api/conversations/fixture-api-conversation` 及其 `/messages` 路由模拟 Bearer 校验、`before` 游标、`messages` 和 `page_info`，并与 `dev/fixture-api.html` 的懒加载/反向滚动场景配合。其他 DOM 契约由 `dev/fixture*.html`、`dev/test-*.mjs` 固定。模拟服务只代表仓库作者的假设，不能证明真实 ChatGPT 当前协议；扩展仍须只向同源/ChatGPT 域名发请求。

## 8. 日志与密钥处理要求

- **真实凭据只允许留在页面内存。** 现有实现只把会话 token 存在 `state.apiToken`，目录/API 缓存存在内存中的 `state`/`Map`，没有使用 `chrome.storage`、`localStorage`、`sessionStorage`、IndexedDB、文件或扩展消息传递。不要新增 token 的落盘、持久化缓存、URL 参数、DOM 属性、剪贴板或跨标签页传输。
- **不得记录或泄露秘密与聊天数据。** 禁止把真实 token、Cookie、Authorization/请求头、含 token 的 bootstrap 原文、原始历史接口响应、对话正文/标题、消息 ID，以及 `dev/.brave-profile-*` 的内容写入 `console`、状态提示/DOM、错误上报、遥测、截图、测试夹具、提交、issue 或文档。当前唯一显式日志是定位失败时的 `console.warn('[GoThere! ChatGPT!] 定位失败', error)`；排障时也不要为了“看清错误”打印响应体或请求头，必要时只输出脱敏后的通用阶段/状态码。
- **测试只用合成凭据。** `fixture-token` 是公开占位符；不要为了真实账号测试而把个人 token、Cookie 或浏览器 profile 复制进仓库。`test-live.mjs` 的截图/日志可能包含公开对话内容，虽被 `.gitignore` 忽略，也不要未经确认提交或转发。
- **保持无遥测与最小权限。** 不加入分析、远程日志、错误追踪 SDK、额外第三方域名或更宽的站点权限。确需改变数据流、日志或权限时，先做隐私/安全评估，更新 `README.md` 的隐私说明，并明确告知使用者；当前没有集中日志系统或脱敏配置，相关规范 **TODO**。

## 9. 提交前检查清单

- [ ] 变更仍只服务于 ChatGPT 页面内对话导航；没有把测试夹具里的 UART/硬件文字当成实现，也没有引入无人机/飞控、硬件控制或物理导航代码。
- [ ] 用 `git status --short` 和 `git diff` 核对改动范围；没有把 `dev/`、`.history/`、`dev/.brave-profile-*`、`.test-extension/`、`screenshots/` 强制暂存，也没有提交真实凭据、Cookie、对话内容或浏览器缓存。
- [ ] 没有修改发布副本 `dist/` 来替代源码修复；若本次是发布变更，已按确认的发布流程同步 `manifest.json` 版本、`README.md` 中版本/路径、`dist/GoThere-ChatGPT-0.5.3/`（或新版本目录）与对应 ZIP，并核对内容一致。发布流程若仍不明确，先记 TODO，不要声称发布物已重新生成。
- [ ] 若改了 `manifest.json`：版本、`matches`、脚本顺序、图标路径与所需文件一致；没有无说明的新增权限、远程代码或非 ChatGPT 域名。
- [ ] 若改了 `src/content.js`/`src/styles.js`：保持 IIFE/`globalThis.__GTC_STYLES__` 加载契约、Shadow DOM 隔离、文本安全输出和无持久化；涉及 token、认证、接口、缓存或日志的变更已单独做安全复核。
- [ ] 若改了源码且有可用的本地测试环境：重新运行 `node dev/prepare-test-extension.mjs`，重新加载测试扩展并保持 `node dev/serve.mjs` 运行，执行受影响脚本（UI/键盘/主题 → `test-ui.mjs`；多级标题 → `test-outline.mjs`；页面布局/转录/移动数据 → `test-layouts.mjs`；分页接口/鉴权/懒加载/定位/反向滚动 → `test-api.mjs`）。需要时单独说明 `test-live.mjs` 的外部网络结果，不把它当作稳定离线门槛。
- [ ] 测试证据与文档一致：不要声称运行过不存在的 `npm`/`pnpm` 构建或测试命令；不要声称真实登录账号下尚未验证的完整路径已经过测；没有运行测试时如实说明。
- [ ] 已同步必要文档：协议、权限、数据流、隐私、已知限制或运行方式变化时更新 `README.md`；若维护者确定了新的安全关键文件、日志规范、合规要求或发布/启动流程，消除对应 **TODO** 并更新本文件。
