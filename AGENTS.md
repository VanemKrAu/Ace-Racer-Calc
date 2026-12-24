# Agent 开工守则与避坑指南 (Ace-Racer-Calc)

> **适用范围**：进入本仓库（`Ace-Racer-Calc`）的所有 AI Agent（包括 Codex、Claude Code、Antigravity、Cursor、DSH 等）。  
> **最高指令**：在执行任何代码修改之前，**必须通读本文件与根目录前端设计规范 [UI-SPEC.md](UI-SPEC.md)**，严格执行以下红线。

---

## 🚨 最高红线（违反即视为最严重失误）

1. **【推送与防呆校验红线（已获直接推送授权）】**
   - 站长已在 `2026-12-09` 对本公开仓库授予长期直接推送授权：**改动完成并通过本地校验后可直接 `git commit` 并 `git push origin main`，无需二次确认**；
   - **推送前必须完成 3 项安全与完整性核查**：
     1. 运行 `gitleaks` 扫描确认改动/跟踪文件零泄密；
     2. 检查 `git status` / `git diff` 确认无私有或多余未跟踪文件误入；
     3. 通过公开仓库防呆校验（`.github/workflows/public-safety-guard.yml`）。
   - **必须按 `git status` 显式 `git add <目标文件>`，严禁盲目 `git add -A`**：当前工作区可能含本地未跟踪目录（如 `.local/` 备份、`video/`、`video-community/`、`Claude outputs/`、`.agent_tmp/`、`.agent_reports/` 本地报告等），必须确认只暂存本次目标文件（含新车生成的 `cars/*.html`、`cars/index.html`、`guide.html`、`sitemap.xml`）。
   - 公开守卫禁用路径以 `.github/workflows/public-safety-guard.yml` 为准：严禁提交后端源码目录、环境配置、内部交接与管理文档、校验测试脚本、密钥证书及令牌/cookie 数据。
2. **【公开仓库零私密内容红线】**
   - 本仓库为纯静态开源前端仓库，**严禁存入任何后端服务源码、环境变量、私钥凭据、内部运维或审核交接文档**；相关私有内容一律仅存放在私有后端仓库中。
   - 严禁在公开文档或页面引导文案里写入 cookie 值、私钥、内部邮箱/凭据或后端私有业务逻辑细节。
3. **【严格执行删除六步法】**
   - 严禁执行 `rm -rf`、`Remove-Item 目录\*` 等任何通配/递归删除；
   - 临时文件必须严格按照：分级（A 级/B 级） -> 先列清单自检 -> 移入同卷独立暂存区（`.agent_tmp/.trash-*/`）全量比对计数 -> 确认无误再删除暂存区 -> 删后核对并汇报。
   - `.agent_reports/` 为历史归档报告目录，**不要修改其中的历史文档**。
4. **【前端设计严格遵循 UI-SPEC.md（第 0 号复用准则）并禁用原生 `<select>`】**
   - **能复用网站已有组件与设计模式的一律 100% 直接复用，严禁自创莫名其妙的 UI**！
   - 全站与社区弹窗组件一律禁止使用原生 `<select>` 标签，统一下拉交互复用 `.dropdown-container` / `.dropdown-menu`；
   - 严禁纯色死黑底（必须使用深浅双套毛玻璃半透明微透底、系统变量与随车辆品质动态联动的 `--acc` / `--acc-ink` / `--acc-soft` 强调色：未选车中性灰 / 传说金 / 史诗紫 / 稀有蓝 / 普通绿）；
   - **同类控件全仓排查铁律**：修改任何一个控件的视觉效果（颜色、透度、描边、圆角、阴影或动效）时，严禁只改当前一处，必须全仓排查主站与静态页中的所有同类控件并保持视觉一致性。
5. **【文档与引导文案零虚构铁律】**
   - **严禁不做源码/配置/数据实证核实就往 `README.md`、Skill 或页面引导文本里写臆测内容或拍脑袋数字**；每次改动功能、数据库数量或交互流程，必须对照实际代码核实后同步更新对应文案。
6. **【数据提取与语义判断零硬编码铁律】**
   - **所有需要判断、填写数值或其他内容的地方，严禁使用脚本硬编码提取方法，必须由 Agent 通读语义之后再做判断或填写数值**；脚本只能作辅助字段搬运，凡涉及充能归属、条件限制、触发口径、门槛判断或文案核对，一律由 Agent 读懂原文语义后逐条裁决并把原文依据落盘（如 `data/car-overrides.json`）。
   - 更新流程与裁决细则以 `.agents/skills/ace-racer-update/SKILL.md` 为准。

---

## ⚠️ 前端修复与增改的“避坑血泪史”（不要再踩坑了！）

以下都是真实踩过的坑、被用户严厉批评过的痛点，照着做，切勿再犯：

### 1. 瘸腿问题（PC 端双列数学平衡）—— 绝对不要把特殊芯片塞进左列！
- **血泪教训**：
  此前看到用户反馈“右边展开后左边空了一块”，误以为“把特殊芯片塞进左列就能填满空白”。结果导致：**静态未展开状态下，左列高度瞬间暴增到 1357px，而右列只有 1141px，右列下方立刻出现整整 220px 的巨大死黑窟窿，瘸腿反而更加严重**！
- **正确原则**：
  - PC 端左列与右列的基础高度经过严密测算（2026-12-15 在 1440×900 默认状态实测约左列 1134px vs 右列 1140px，差值约 6px），处于**数学平衡**；
  - **特殊芯片卡片（`#cardChips`）必须保持作为独立卡片留在两列容器 `#topLayout` 下方全宽展示，绝不能塞进左列或右列**！
  - 右列赋能卡片展开时产生的高度差，必须通过给 `.empower-tab-pane` 设置 `max-height: 460px; overflow-y: auto;`（内部精致滚动条）来限制，从源头上遏制右列无限暴增，而不是去搬移左列卡片。

### 2. 展开动画生硬、“吭一下瞬间弹开” —— 绝不可提前破坏 pv-collapsed！
- **血泪教训**：
  在 `community-plans.js` 的 `toggleCollapse` 中，如果展开分支写了 `card.classList.remove('pv-collapsed')` 然后再去调 `window.__pvMorph`，会导致 `morph` 内部量测的起点高度等于终点高度（`fromH === toH`），高度差为 0，动画引擎直接判定无需过渡而直接跳过，视觉上表现为没有任何展开动画、“吭一下就瞬间弹开了”！
- **正确原则**：
  - 展开时**绝不能在外部提前移除 `pv-collapsed`**；
  - 必须严格在 `prepare()` 回调内部才移除 `pv-collapsed` 并返回终点高度 `{ height: card.getBoundingClientRect().height }`；
  - 收起时同理，只在 `prepare` 内加类名测高度并立刻还原，交由 `morph` 驱动插值，动画结束后在 `finish` 回调中正式落类名。

### 3. 移动端展开动画“砸落暴冲” —— 必须设置最大视口阈值！
- **血泪教训**：
  移动端单列排布下，全赋能卡片 12 项完全展开时总高度达 1545px（差值 1489px）。在 400ms 内暴冲近 1500px，速度达每秒 3700px，视觉上产生剧烈的“轰的一下砸落/飞下”冲击感，用户误以为动画坏了。
- **正确原则**：
  - 在 `@media (max-width: 849px)` 下，必须为 `.empower-tab-pane` 设置 `max-height: 400px; overflow-y: auto; -webkit-overflow-scrolling: touch;`；
  - 高度差控制在 360px 舒适区间内，完全融入全站 200~420ms（`__pvMorph` 实际时长 240~420ms）的平滑展开韵律。

### 4. 国标徽章展示 —— 严禁外包方块边框容器！
- **血泪教训**：
  芯片方案库中“国服顶尖精选（官方推荐）”左侧的官方车神黑面罩头盔勋标，此前在外层加了一个 `.cp-sec-icon-box` 圆角方块边框，用户明确批评“看着像个突兀的小方块，不要外边框，直接像赋能那里的图片一样直接展示标志就行”。
- **正确原则**：
  - 直接输出 `<img src="data/icon/pro_helmet_m.png" class="cp-sec-pro-icon" alt="" loading="lazy">`；
  - 保持悬浮透明独立展示，严禁外包带边框底色的方形容器（`.cp-sec-icon-box` 仅用于其他分区通用线性图标）。

### 5. 移动端标题与按钮排版 —— 严禁折行断裂！
- **血泪教训**：
  移动端 375px 窄屏下，标题栏右侧的按钮组如果弹性挤压，容易折行掉到第二行，丑陋且破坏高度。
- **正确原则**：
  - 必须使用 `flex-wrap: nowrap`，按钮采用紧凑图标按钮（`.cp-icon-btn`），文字用省略号截断（`text-overflow: ellipsis`），确保在任何小屏下始终保持单行优雅排布。

### 6. 草稿保存与开关持久机制 —— 必须尊重左上角菜单开关！
- 左上角菜单内已实装【自动保存/恢复草稿】独立 Switch 开关（本地存储键名为 `arc_auto_draft_enabled`）：开关为关闭状态时，禁止任何自动恢复行为且必须清空历史草稿；
- **【带入首发溢出能量】开关（`loopCarrySwitch`）固定每次打开页面默认开启、不做本地持久化记忆**，不得错误接入 `localStorage`。

### 7. 能量消耗口径 —— 阈值不是消耗量！（站长 2026-11-16 亲自纠正）
- **每次开大固定清空一整管 = 100% 能量**。阈值（输入框的「大招释放能量阈值」、芯片降阈如修竹 80% / 羞花 88% / 猫眠梦 66%、加速装置 80%）只决定「能不能放」，**绝不改变消耗量，也不会把阈值以上的能量留在手里**；
- 开局连发卡片里，带进下一大的溢出必须写 `max(0, 攒到的能量 − 100)`（代码里是 `_chainCarry()`），**严禁再写 `能量 − 阈值`** —— 那样降阈值的芯片会虚增溢出，一大比一大虚高；
- 判定能不能放仍然用阈值比较（`>= 阈值`），只有「放完还剩多少」按 100 扣；
- 唯一例外是**大招时长**：仍按 `基础时长 × (阈值 / 100)` 折算，这是站长确认过的正确逻辑，不要顺手改掉。
- 反制默认值（仅在方案原文未标注反制时生效）：辅助位默认 **18%**，竞速位、干扰位与天平位默认 **0%**；若方案原文显式写了具体数值、「满反 / 18反」或「无反 / 0反」，一律以原文覆盖默认。

---

## 🛠️ 常用开发验证与命令指南

### 1. 本地查看、PWA 缓存与静态缓存更新
- 核心计算器与本地方案模块为无后端依赖的纯静态前端，使用本地任意静态 HTTP 服务（如 `npx serve .`）或现代浏览器打开 `index.html` 即可调试（在线社区库通过同源 `/api/plans`、`/api/vote` 重写到外部服务，本地离线时不启用；CSP 由 `vercel.json` 配置，`script-src` 不含 `'unsafe-inline'`）；
- 每次修改涉及核心前端资产（`index.html`、`scroll-early.js`、`style.css`、`community-plans.*`、`seo-pages.*`、`site-drawer.*`、`csp-scripts/*`、`v4.js`、`view.js`、`liquid-theme.js`、`desk.js`、`profile.js` 或 `sw.js` 预缓存清单）时，**必须先读取并递增 `sw.js` 当前实际的 `CACHE_NAME`**（以实际 `sw.js` 为准，编写时实测为 `calc-shell-v201`），避免 PWA 客户端命中旧缓存；
- **严禁把 200+ 个 `cars/*.html`（以及 `guide.html`、`cars/index.html`）塞进 `sw.js` 的 `PRECACHE`**：`sw.js` 只预缓存核心壳与首屏图标/数据；静态 SEO 页在访问后由运行时缓存按需回写，离线导航回退 `/index.html` / `OFFLINE_HTML`；
- `vercel.json` 已配置 `/sw.js` 与 `/(robots\.txt|sitemap\.xml|llms\.txt)` 为 `no-cache, must-revalidate`，`/crawler.html` 与 `/v1`、`/v2` 为 `noindex, nofollow`。

### 2. SEO / GEO 静态模块与动态规则
- **模块与文件**：
  - `llms.txt`：面向搜索引擎与 AI 助手的站点概览（核心能力、入口、FAQ）；
  - `robots.txt`：显式允许主流爬虫并给出 `Sitemap: https://aceracercalc.top/sitemap.xml`；
  - `sitemap.xml`：首页、`guide.html`、`cars/` 与全部正式车 `cars/<id>.html`；
  - `seo-pages.css` 与 `seo-pages.js`：`guide.html` 与 `cars/` 静态长尾页共享样式（深色玻璃 + `body[data-quality]` 强调色 + Noto Sans SC 字体 + `--r-md: 14px` 按钮 + `.seo-car-stage` 桌面宽展厅舞台）及无内联 CSP 交互脚本（CDN 失败本地兜底、WAAPI 折叠、Sticky TOC、目录默认收起筛选栏与详情页 PC 手电筒高光）；已包含固定透明顶栏 `.seo-topbar`（`.seo-brand-logo` 站点圆角 Logo，顶部透明无横框且左上展示完整站点标题，右侧 `38×38px` SVG 纯图标，滚动后收敛为居中 `780px` 悬浮毛玻璃胶囊并展开说明文字；平板/桌面 `≥560px` 保留完整「王牌竞速计算器」，手机 `≤559px` 滚动态精简为「王牌计算器」+ 右栏两字短标签）/ `.guide-toc` / `.car-quick-nav` 清透毛玻璃、赛车目录卡片景深（Desktop 3 列 / Tablet 600–1024px 2 列 / Mobile ≤599px 1 列）、详情页 `.car-grade-emblem` 品级角标、`.car-detail-info > .meta-row` 内的 `.car-acquire-pill` 带图标获取途径胶囊（与同排 `.pill` 等高对齐，图标 Desktop/Mobile 17px、Tablet 18px）、配合克制 `.restraint-car-grid`（Tablet 3 列 / Mobile 2 列）、S 型平衡历史 SVG 曲线时间线、车厂故事官方分享图卡片（`.story-card--with-share`，`.story-share-img` 容器裁切 + `scale(1.035)` 去白边）与 `.share-lightbox` 大图灯箱、技能演示视频封面 Facade（大招 / SP；桌面/平板左文右视频，手机 `≤767px` 顺序为 说明 → `Lv.1→Lv.10 成长` → 视频 → `Lv.2/3/6/8` 子卡片，SP 为 说明 → 视频 → 面板；无分享图时封面自动降级车身展台图，点击封面才原地加载 `<video>`）、`.seo-tip-popover` 词条释义气泡（`.wiki-tip` 5 色系，释义见 `data/wiki-tips.json`、视觉元数据见 `data/wiki-tips-meta.json`）；
  - `site-drawer.js` 与 `site-drawer.css`：主站 `index.html` 与静态 SEO 页共用的全站左侧滑出玻璃抽屉（主站顶部插入 `#profileBtn` 个人信息名片卡、中部为「偏好与链接」置顶卡片/计算器直达/常驻展开的「赛车目录」（头部整行 `#sdCarsLink` + 朝右小三角直达 `cars/index.html`，内置目录专属搜车框 `#sdCarSearch`、定位筛选与滚动列表）/常驻展开的「使用指南」（头部整行 `#sdGuideLink` + 朝右小三角直达 `guide.html` 与 8 章节锚点）、底部固定 `.sd-foot` 语言切换卡片，同步未读红点至 `#authorBtn`；打开抽屉强制重置 `.sd-body.scrollTop = 0` 并仅在 `#sdCarList` 内局部滚至当前车；所有 `.sd-section` 支持 PC 独立坐标系指针柔光与 1.5px 镜面边框高光，性能模式/减弱动效自动关闭）；主站顶栏 `.top-bar` 支持顶部透明纯图标 → 滚动期间 `.header` Logo 与 `<h1>` 一镜到底 FLIP 缩入居中悬浮胶囊（`720px`、左侧显现 `#topLogoBtn` 一键平滑回顶、平板/桌面保留完整标题、手机端精简为「王牌计算器」+ 右侧两字「指南 / 目录」，`#themeBtn` 始终纯图标），并与 `.cp-editing-bar` 保持分层避让（桌面滚动态下移 70px / 移动 ≤759px 固定 62px 且 `.header` 下移留空）；静态页通过 `data/drawer-cars.js`（由 `build-seo-pages.mjs` 生成，`window.__DRAWER_CARS`）提供抽屉赛车索引；
  - `guide.html`、`cars/index.html`、`cars/<id>.html`：由 `scripts/build-seo-pages.mjs` 生成的静态 SEO/GEO 页面；
  - `scripts/build-seo-pages.mjs`（`npm run build:seo`）：只读取 `car-database.js` 的正式车 `CAR_DATABASE`（及末尾 `UPCOMING_CARS` 脱敏占位，经字段白名单校验）、`data/talents-data.js` 的 `window.TALENTS_DATA` 与 `data/car-wiki.json`（含出厂时间、平衡历史、获取方式与品级标签、全量技能/面板/档案/故事、官方分享图 `shareImage` 与技能演示视频 `ult.video`/`sp.video`）及 `data/wiki-tips.json` / `data/wiki-tips-meta.json`（技能 `#tips` 词条释义与 5 色系视觉元数据，缺失同名 meta 直接报错），并校验车辆定位/品质/专精/芯片槽/充能数值合法性；输出 `guide.html`、`cars/index.html`、`cars/<id>.html`、`sitemap.xml` 与 `data/drawer-cars.js`；仅在内容有实质变化时写入并保留原 `dateModified`（`sitemap.xml` 的 `<lastmod>` 取对应页面保留的真实日期），支持 `node scripts/build-seo-pages.mjs --check` 零差异校验，`scripts/verify-guide-formulas.mjs` 校验指南公式示例与 `index-11.js` 常量一致；
  - `scripts/update.mjs` 的 **Step 4.5** 会自动调用 `build-seo-pages.mjs`；新车正式入库或裁决后重跑 `extract-cars.js` 时，必须同步重跑 `build-seo-pages.mjs` 并一并提交生成的 `cars/*.html`、`cars/index.html`、`guide.html`、`sitemap.xml`；
  - **`UPCOMING_CARS` 预告车只作脱敏占位，绝不允许生成详情页或进入 `sitemap.xml` 与抽屉索引**（`loadCars()` 在 `const UPCOMING_CARS` 前截断 `CAR_DATABASE`；`loadUpcomingCars()` 单独读取预告车，经字段白名单校验后在 `cars/index.html` 顶部「即将上线」占位区渲染；预告芯片在 `guide.html` 通过 `UPCOMING_CHIPS` 脱敏占位展示）。
- **首页底部折叠 FAQ（`.seo-faq-section`）**：
  - 位于 `index.html` 分享区下方、页脚上方，外层必须带 `data-html2canvas-ignore="true"`；
  - 复用 `.section-divider` 与 `.tutorial-details seo-faq-details`（默认折叠 `<details>`，不默认展开），中英双语 `.zh`/`.lang-en`，包含百科与车型目录链接；样式位于 `style.css` 末尾；
  - 若修改 FAQ 文案或数字，同步核对首页 JSON-LD `FAQPage`、`llms.txt` 与 `README.md`。
- **固定标题与分享品牌词**：
  - 页面 `<title>`、`meta[name="description"]`、`meta[property="og:title"]` 永远保持 `index.html` 的固定单一内容，选车、切车、清空、打开 `?car=` 与切换语言时均不得动态改写；
  - `csp-scripts/index-08.js` 的 `_syncCarImageAlt(car)` 仅同步 `#carImage` 的 `alt`（选中车辆为车名、未上线为“未上线车辆”、未选置空），`csp-scripts/index-11.js` 切换语言时也只重新同步该 `alt`；
  - **严禁修改 `<link rel="canonical">`**（canonical 固定为 `https://aceracercalc.top/`）；
  - 纯文本导出末尾品牌词为 `🔗 by Vanem - 王牌竞速芯片计算器 · aceracercalc.top`（英文 `Ace Racer Chip Calculator`）；长截图页脚固定写 `aceracercalc.top` 与 `王牌竞速芯片计算器` / `Ace Racer Chip Calculator`。

### 3. 本地测试、回归与截图核验
- 仓库自带 Python Playwright 回归/截图脚本（依赖本机 Chrome：`C:\Program Files\Google\Chrome\Application\chrome.exe`）：
  - `python scripts/test-ace-core.py`：离线核心回归（王牌核心固定满级、旧配装兼容、倍率、独立槽位、分享链接、开局连发；拦截全部 http/https 请求）；
  - `python scripts/test-identity-sync.py`：离线验证本人方案同步、通知隔离、并发与旧身份回落、离线身份隔离、昵称提示频率与 `?cfg=` 解析；
  - `python scripts/render-screenshots.py [--url <地址>] [--out <目录>] [--chrome <路径>] [--quality <1-100>]`：重渲 PWA 截图（不传 `--url` 时默认起本地静态服务截当前工作区代码；输出 6 张 `.webp`：`screenshot-desktop-1..3.webp` 2560×1516、`screenshot-mobile-1..3.webp` 1440×3200，与 `manifest.json` 声明一致）。
  - 车辆数据更新环境变量：`sync-car-wiki.mjs` / `extract-cars.js` 支持 `ACE_VEHICLES_DIR`、`ACE_BALANCE_FILE`、`ACE_IMAGES_DIR`、`ACE_VEHICLES_FILE`、`ACE_RAWDATA_DIR` 指定仓库外全量包目录；未指定时仅使用仓库内 `data/` 兜底数据，公开仓不写本机绝对路径。
- 自写探针/截图脚本统一放工作区 `.agent_tmp/`，测试完成后必须走删除六步法彻底清理；
- 真实布局/动效核验可用 Playwright（`channel="chrome"` 或上述 Chrome 路径）检查 PC 端（1440×900）与移动端（375×812）渲染和几何尺寸；
- 常用静态检查：`node --check sw.js`、`node --check <改动的 js>`、`node scripts/build-seo-pages.mjs`（或 `npm run build:seo`）、`node scripts/build-seo-pages.mjs --check`、`node scripts/verify-guide-formulas.mjs`、`node scripts/extract-cars.js`、`node scripts/dump-car-skills.mjs <车ID>`、`git diff --check`。

### 4. 代码修改规范（严守脚本零 `'unsafe-inline'` CSP）
- 样式修改统一落在 `style.css`（全局通用）、`community-plans.css`（方案库专属）、`site-drawer.css`（全站抽屉专属）或 `seo-pages.css`（静态 SEO 页专属）；
- 业务 JS 按模块落在 `csp-scripts/index-*.js`（含 `index-bindings.js` 全局事件绑定/图片兜底）及根目录独立脚本（`view.js`、`v4.js`、`community-plans.js`、`profile.js`、`liquid-theme.js`、`desk.js`、`site-drawer.js` 等）；数据更新脚本落在 `scripts/`；
- **严禁向 `index.html` 或静态页新增内联 `<script>` 或内联事件属性**（`vercel.json` CSP 的 `script-src` 无 `'unsafe-inline'`；`style-src` 虽允许 `'unsafe-inline'`，仍约定样式统一落入 CSS 文件）；
- 修改完成必须检查 `git status` 与 `git diff`，确认只有目标文件被改动，且同步追加 `LOG.md` 与 `LOG-INDEX.md`。

### 5. 目录与模块速查
- 入口与样式：`index.html`、`style.css`、`community-plans.css`、`site-drawer.css`、`seo-pages.css`；
- 业务脚本：`csp-scripts/index-bindings.js` + `csp-scripts/index-01.js` ~ `index-14.js`、`scroll-early.js`（`<head>` 极早期脚本：滚动恢复控制 `scrollRestoration = manual`、详情页非公开锁定、目录页非公开预隐藏与 upcoming 卡片 `MutationObserver` 早期接管）、`v4.js`、`view.js`、`community-plans.js`、`profile.js`、`liquid-theme.js`、`desk.js`、`site-drawer.js`；
- 数据与映射：`car-database.js`（生成物，勿手改）、`cdn-icons.js`（生成物，勿手改）、`data/talents-data.js`、`data/car-overrides.json`、`data/car-wiki.json`（静态百科构建期数据，勿直接手改）、`data/wiki-tips.json`（技能 `#tips` 词条兜底释义，当前 13 条，构建期读取）、`data/wiki-tips-meta.json`（词条 5 色系视觉元数据 `{cat, icon}`，当前 27 条，缺失同名 meta 构建报错）、`data/drawer-cars.js`（生成物，勿手改）、`data/bili-url-mapping.json`、`data/icon/obtain/`（获取方式与品级标签图）、`data/icon/ui/`（静态页公共背景/装饰素材，含 `noise-170.webp` 噪点纹理、`rk-*.webp`、`hero-*-bg.jpg`）、`data/26-07-15_29734784_android/full/`；
- 更新脚本：`scripts/update.mjs`、`scripts/extract-cars.js`、`scripts/dump-car-skills.mjs`、`scripts/upload-bili.mjs`、`scripts/cdn-code.mjs`、`scripts/build-seo-pages.mjs`、`scripts/verify-guide-formulas.mjs`、`scripts/sync-car-wiki.mjs`、`scripts/sync-skill.sh`；
- 测试与构建：`scripts/test-ace-core.py`、`scripts/test-identity-sync.py`、`scripts/render-screenshots.py`、`package.json`（`build:seo`）、`sw.js`、`vercel.json`、`.github/workflows/public-safety-guard.yml`、`.vercelignore`、`.gitignore`；
- 文档：`README.md`、`AGENTS.md`、`UI-SPEC.md`、`PRODUCT.md`、`DOCS_INDEX.md`、`LOG.md`、`LOG-INDEX.md`、`.agents/skills/ace-racer-update/SKILL.md` 与 `references/`、`llms.txt`。

---

## ✨ 微交互与动效参考规范

- **外部参考标杆**：[**designbookmark.com/motion**](https://designbookmark.com/motion)（适用于前端界面、组件重构及同类演示动画设计参考）。
- **已在本项目落地的模式与边界**：
  - **可借鉴并已按本机调性融合**：点赞琥珀金微粒子迸发 + 数字滚动、分享/复制图标原地旋转形变 `✓`、投稿按钮 `Loading → ✓ → Idle` 原地态变、结果读数与底部胶囊离散 `200ms` 滚跳、`.slider-control` 轻量按压微弹、布局平滑形变 `__pvMorph`；
  - **本站明确禁用/避坑项**：严禁影响数值核对的乱码解码或字重波浪文字动画；严禁破坏 PC 双列平衡的整卡悬浮大幅膨胀；严禁密集区强磁吸拖拽偏移；所有动效必须支持 `prefers-reduced-motion` 并兼容零内联脚本 CSP。
