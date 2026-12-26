# 施工日志

## 2026-11-17 王牌核心与独立核心槽

- 改动：增加王牌核心的等级与能量计算，区分核心槽和 V 型槽，兼容分享与官方推荐，并修复连发触发能量重复计入。
- 原因：支持新核心芯片与不同车辆的 V 槽容量。
- 涉及文件：`index.html`、`style.css`、`community-plans.js`、`sw.js`、`data/icon/chip_wphx.png`、文档索引与本日志。
- 发布面：前端页面、社区方案与静态素材；未发布，未轮换密钥。冒烟：本地浏览器验证等级、槽位、分享及连发。
- git 状态：本次变更未提交；保留已有未跟踪目录 `video-community/`。

## 2026-11-17 核心互斥与回归验证

- 改动：官方推荐只选择一个核心芯片，王牌核心不与汇能核心增幅同时生效；新增隔离浏览器回归脚本。
- 原因：真实车辆仅一个核心槽，避免不可能的配置和计算回退。
- 涉及文件：`community-plans.js`、`index.html`、`scripts/test-ace-core.py`、本日志和索引。
- 发布面：前端与静态素材，未发布；10 级倍率、首发/连发、分享、槽位及手机/桌面本地冒烟通过；未轮换密钥。
- git 状态：未提交；保留原有未跟踪目录。

## 2026-11-17 社区投稿身份凭据

- 改动：浏览器生成并持久保存随机身份凭据，请求时放入专用标头；升级 Service Worker 缓存版本。
- 原因：为新投稿提供不可由公开设备特征推算的作者验证。
- 涉及文件：`community-plans.js`、`sw.js`、本日志和索引。
- 发布面：前端社区接口；尚未发布，未轮换密钥。王牌核心隔离浏览器回归通过；凭据需配合后端改动使用。
- git 状态：未提交；保留已有未跟踪目录。

## 2026-11-17 个人信息及跨设备身份联查

- 改动：沿用项目组件完善个人信息界面；修复本人方案找回、离线显示、身份切换通知隔离、提交与同步并发，以及凭据导出确认焦点；官方推荐不再继承当前芯片。
- 原因：确保跨设备方案管理和身份隔离，避免误导出或错误的芯片计算。
- 涉及文件：`profile.js`、`community-plans.js`、`community-plans.css`、`index.html`、`style.css`、`sw.js`、`vercel.json`、`scripts/test-identity-sync.py`、`PRODUCT.md`、文档索引与日志。
- 发布面：前端页面及 PWA；本地冒烟覆盖导入导出、短按取消、审核通知、同步并发、离线和三个视口；正式环境尚未更新，未轮换密钥。
- git 状态：未提交，保留原有 `video-community/`。

## 2026-11-17 前端部署范围控制

- 改动：新增 `.vercelignore`，排除本地缓存、视频、原始导出包与内部文档。
- 原因：避免部署时扫描或上传与网站无关的工作区文件。
- 涉及文件：`.vercelignore`、本日志与索引；git 状态：未提交。
- 发布面：前端构建输入；清单工具因本地文件系统错误未完成复核，正式部署使用 Git 跟踪清单；未轮换密钥。

## 2026-11-17 前端正式发布

- 改动：发布王牌核心、个人信息与跨设备方案同步；原因：完成芯片与社区安全联查。
- 涉及文件：前端正式提交 `68b334f` 的页面、脚本、样式与资源；git 状态：该提交已推送 `main`，本日志为发布后补记。
- 发布面：正式前端；冒烟：本地浏览器回归通过，GitHub 安全检查通过，Vercel 构建状态成功；未执行生产写入测试，未轮换密钥。

## 2026-11-17 芯片选择与昵称提示控制

- 改动：合并芯片选择入口；个人信息自动提示读取后台的开关、次数、延迟和间隔配置。
- 原因：统一选择体验，并允许管理员控制昵称提示频率。
- 涉及文件：`index.html`、`profile.js`、`community-plans.js`、`sw.js`、`scripts/test-ace-core.py`、`scripts/test-identity-sync.py`、本日志与索引。
- 发布面：前端页面及 PWA；本地芯片计算、身份同步和提示次数测试通过，尚未部署，未轮换密钥。
- git 状态：未提交，保留已有未跟踪目录。

## 2026-11-17 王牌核心固定满级

- 改动：移除王牌核心等级选择，始终按 10 级的 5% 基础返还计算，并兼容旧配装与分享链接。
- 原因：按用户要求简化芯片选择，保持返还受反制和充能效率影响。
- 涉及文件：`index.html`、`sw.js`、`scripts/test-ace-core.py`、本日志与索引。
- 发布面：前端计算与 PWA；本地芯片及身份回归通过，尚未部署，未轮换密钥。
- git 状态：未提交，保留此前工作区改动与未跟踪目录。

## 2026-11-17 芯片选择与昵称提示发布

- 改动：发布合并芯片入口、王牌核心固定满级及昵称提示控制；原因：完成用户要求的功能调整。
- 涉及文件：前端提交 `aa71e8d` 及本日志与索引；git 状态：功能提交已推送 `main`，此记录为发布后补记。
- 发布面：正式前端和 PWA；冒烟：本地芯片与身份回归、gitleaks 扫描通过，Vercel 构建状态成功；未执行生产写入测试，未轮换密钥。

## 2026-11-17 昵称弹窗按打开次数节流（每 5 次弹 1 次）

- 改动：`profile.js` 新增 `visit_interval`（默认 5）、`show_on_first` 与 `max_shows=0`（不限次数直到填写昵称）支持；`community-plans.js` 同步离线默认策略；`sw.js` 升级至 `calc-shell-v74`。
- 原因：未填写昵称的访客按每打开 5 次网站弹出 1 次提醒，填写后不再自动弹窗。
- 涉及文件：`profile.js`、`community-plans.js`、`sw.js`、`scripts/test-identity-sync.py`、本日志与索引。
- 验证：本地 Playwright 跑通 `scripts/test-ace-core.py` 与 `scripts/test-identity-sync.py`（验证第 1、6 次弹出，第 2~5 次不弹，填写后不再弹）。
- git 状态：仅本地未提交；待用户确认后提交并推送。

## 2026-11-18 身份隔离与分享参数安全修复

- 改动：限制配装分享参数类型和大小；身份切换时丢弃旧请求并清理旧身份状态；本人方案状态查询改为轮转。
- 原因：修复恶意参数卡顿、跨标签身份竞态及超过 20 条方案时的状态遗漏。
- 涉及文件：`index.html`、`community-plans.js`、`sw.js`、`scripts/test-identity-sync.py`、本日志与索引。
- 发布面：前端计算器、社区及 PWA；离线浏览器回归通过，尚未部署，未轮换密钥。
- git 状态：未提交；保留原有未跟踪视频工程。

## 2026-11-30 PC 端液态玻璃鼠标手电筒打光适配

- 改动：在 `style.css` 新增仅 PC 细指针（`@media (hover: hover) and (pointer: fine)`）生效的 `::before` 径向镜面高光与长图/快照/性能模式隔离，在 `view.js` 新增 rAF 指针追踪、首帧同步定位、滚轮/缩放重检及性能开关联动，`sw.js` 缓存递增至 `calc-shell-v87`。
- 原因：在 PC 端鼠标移动至各玻璃卡片表面时提供顺滑的手电筒打光视觉反馈，同时保持移动端零开销与零残留。
- 涉及文件：`style.css`、`view.js`、`sw.js`、本日志与索引。
- 验证：`node --check view.js`/`sw.js` 通过；Playwright 桌面端（1440×900 深/浅色、选车下拉菜单、性能模式、`.pv-export` 隔离）与移动端（375×812 触屏）截图与断言全量通过，`scripts/test-ace-core.py` 回归通过。
- git 状态：仅本地修改，待提交发布。

## 2026-11-30 零视觉降级性能优化与浅色模式打光清晰化

- 改动：① `liquid-theme.js` 切换动画架构加速（Tier 1 改用 `adoptedStyleSheets` + `CSSStyleRule.style.setProperty` 单规则原地更新替代每帧重写 `<style>.textContent`，移除冗余强制回流，SVG 路径脏检查；Tier 2 Shadow DOM 降级将 `getComputedStyle` 扫描从 1500+ 节点收窄至 11 次并剪枝未展开隐藏下拉菜单 DOM；100% 保持原版 96/24/20 几何波形精度）；② `style.css` + `view.js` 新增卡片 `rect` 缓存（同卡连续滑动 0 次 `getBoundingClientRect`）、以 `.lg-sheen-cut` 替代 `:has(.lg-sheen-on)`、移除 `.pv-odo-dec`/`.pv-odo-t` 常驻 `will-change`（完整保留赋能/装置图标原有 `drop-shadow`）；③ `sw.js` 递增至 `calc-shell-v88`。
- 原因：解决移动端（含夸克浏览器）深浅色切换动画卡顿并消除全站高频交互隐性性能热点，同时严守零视觉降级。
- 涉及文件：`liquid-theme.js`、`style.css`、`view.js`、`sw.js`、本日志与索引。
- 验证：`node --check` 全部通过；Playwright 实测 PC 同卡滑动 0 次 `getBoundingClientRect`、移动端 Tier 1/Tier 2 零残留零报错（Tier 2 `getComputedStyle` 仅 11 次，准备耗时 ~23ms）；`scripts/test-ace-core.py` 回归通过。
- git 状态：仅本地修改，待提交发布。

## 2026-11-30 浅色模式全站液态玻璃重塑与纯白手电筒打光回归

- 改动：① 浅色画布压沉半档至冷雾银 `#e4e7ef` + 斜向渐变与增强车图环境光（`opacity: .42`），同步更新 `view.js` 的 `theme-color` 与 `liquid-theme.js` 的 3 处浅色液滴/快照底色；② 全站浅色一级卡片（`.card`/`.car-hero`/`.mode-switch`/`.tutorial-details`/`.footer-legal`/`.bottom-image-wrapper`/`.top-bar .nav-btn`/`.cp-card-item`）统一改为 `44%` 透明白玻璃 + 斜向镜面渐变 + 三向内棱边高光；③ 消除浅色实白补丁（`.empower-seg-thumb`/`.mode-thumb`/`.empower-item.active`/`.nitro-item.selected`/`.car-list-btn`/`.empower-sub-options`/`.extra-body`/`.pv-step-btn`/`.form-control:focus` 等统一改用 `72%` 结晶白 `--raise`；弹窗 `.cp-modal-dialog` 采用 `84%` 高可读磨砂玻璃）；④ PC 端浅色打光回归纯净白光手电筒（`280px`、`rgba(255,255,255,.86)`），将 `.mode-switch` 纳入打光目标，并新增零特异性 `:where(...) > * { position: relative; }` 将光斑精准置于玻璃底板之上、文字之下；⑤ 深色模式 100% 保持原样；`sw.js` 递增至 `calc-shell-v89`。
- 原因：解决浅色模式整体过白、卡片不透明与深色模式割裂的问题，并在透明白玻璃上以更高反差呈现纯净白色手电筒打光。
- 涉及文件：`style.css`、`community-plans.css`、`view.js`、`liquid-theme.js`、`sw.js`、本日志与索引。
- 验证：`node --check` 全部通过；Playwright 全区域（PC 未选车/传说车首屏、中段核心+赋能、下段结果区、选车下拉、个人信息弹窗、深色对照、移动端 375×812）截图验收通过；`scripts/test-ace-core.py` 回归通过。
- git 状态：仅本地修改，待提交发布。

## 2026-11-30 菜单液态玻璃打光统一与手机系统返回键关弹窗

- 改动：① 菜单面板质感与打光统一（`style.css` 将桌面端 `--dd-bg` 实底收窄至 `#carDropdown`/`#mateDropdown` 长列表专用，解放 `#authorMenu` 与轻量 `.dropdown-menu` 回归通透磨砂液态玻璃 + 16px 圆角 + 三向棱边高光，在不改动 `position: absolute` 前提下接入 PC 指针柔光与零洗白文字层级；`view.js` 将 `.dropdown-menu` 加入 `LG_SHEEN_SEL` 并加固 `e.pointerType !== 'mouse'` 拦截，确保手机和平板触屏/触控笔绝不显示打光）；② 全站弹窗系统返回键绑定（`v4.js` 新增轻量 Token 历史栈 `window.__pvModalBack`，支持多层叠加逐层关闭、同帧切弹窗槽位复用防误关、手动关闭微任务回收防历史栈残留及 `file://` 容错，接入手机主/队友选车抽屉、`profile.js` 全部 3 层个人信息弹窗与 `community-plans.js` 全部 4 个社区弹窗）；③ `sw.js` 递增至 `calc-shell-v90`。
- 原因：解决 PC 端左上角菜单无打光且质感偏实的问题，杜绝手机/平板误显打光，并让手机端按系统返回键可逐层关闭各类弹窗与选车抽屉。
- 涉及文件：`style.css`、`view.js`、`v4.js`、`profile.js`、`community-plans.js`、`sw.js`、本日志与索引。
- 验证：`node --check` 全部通过；Playwright 本地 HTTP 实测 PC 深/浅色菜单质感与打光截图通过、手机(375×812)/平板(820×1180)零打光通过、手机系统返回键 6 大场景（选车抽屉、个人信息、多层叠加、同帧切通知弹窗、提交方案弹窗、手动关窗后一次返回退回上一页）全部通过；`scripts/test-ace-core.py` 回归通过。
- git 状态：准备提交并推送至 `main`。

## 2026-12-01 浅色模式全站按钮与控件液态玻璃彻底适配

- 改动：① 重校准 `style.css` 浅色模式浮起与嵌套玻璃变量（`--raise` 从 `.72` 下调至 `.36`，新增 `--raise-glint`、`--raise-shadow`、`--chip-glass`，消除卡片内多层叠白）；② 全面适配遗漏实白/高亮控件：用零额外特异性 `:where(.nav-btn:not(.select-btn))` 接管非顶栏通用按钮并校准顶栏 `.top-bar .nav-btn`、模式/赋能滑块 `.mode-thumb`/`.empower-seg-thumb`、选车按钮 `.car-list-btn`、氮气选中磁贴、车辆定位/专精标签、整数步进器 `.pv-step-btn`/`.pv-sub-btn`、赋能激活卡/清空钮/徽标/展开体、分享图标圆底、特殊芯片全套组件（顺手修复 `var(--fill-1)` 拼写）、PC 选车下拉与缩略图、手机选车抽屉与舞台光晕、底部液态玻璃胶囊及个人信息弹窗；③ 全面补齐 `community-plans.css` 浅色适配：修复失效的 `:root[data-theme="light"]` 为 `.ds-c.light-mode`，修复删除/编辑/上传图标按钮在浅色下纯白隐形（深色模式保持 `#ffffff` 不变），消除方案卡片/投票钮/空态箱/弹窗/编辑条叠白，补齐浅色高对比度状态徽章字色、修复 `--ink2` 与 `--ease-out`/`--ease-spring` 未定义变量，并完善 `prefers-reduced-transparency` 与 `.pv-export` 长图导出实色兜底；④ `sw.js` 递增至 `calc-shell-v91`。
- 原因：清除浅色模式下残留旧版高亮度纯白按钮与嵌套叠白控件，修复社区图标与失效主题选择器，实现全站日间雾银液态玻璃视觉零割裂。
- 涉及文件：`style.css`、`community-plans.css`、`sw.js`、本日志与索引。
- 验证：Playwright 全区域（PC 首屏/选车下拉/方案库/基础+赋能/特殊芯片/测算结果/分享页脚/个人信息弹窗/深色对照、移动端 375×812 首屏与选车抽屉）DOM 审计残留实白按钮归零与真图逐张验收通过；`scripts/test-ace-core.py` 核心回归通过。
- git 状态：仅本地修改，待确认后提交推送。

## 2026-12-01 芯片库浅色减白与搜索框圆角统一

- 芯片搜索框复用选车搜索框的 14px 圆角。深色搜索框保留原有配色、边框和焦点阴影。
- 浅色芯片库降低面板、磁贴和图标底板的亮度，按规格调整悬停、选中和锁定状态。长图导出继续使用兼容颜色，PWA 缓存升至 `calc-shell-v93`。
- Chrome 核验桌面深浅色与移动端浅色截图，桌面两种主题均成功导出 PNG。

## 2026-12-01 赋能、诊断与个人信息双语更新

- 个人信息的昵称、身份凭据提示和无障碍标签已支持中英文，PWA 缓存升至 `calc-shell-v94`。
- 24 项赋能文案、赋能状态刷新和帧率诊断的改动已整理为本地补丁。当前会话对这三个目标文件的写入被拒绝，补丁尚待应用。
- `node --check` 验证个人信息脚本及补丁中的两个 CSP 脚本。已核对 24 项双语文案、3 段子选项、语言切换、冲突提示和诊断标签。浏览器截图核验受访问权限阻塞。

## 2026-12-01 全站双语全量补全、分组眉标与最终核验

- 改动：① 应用并扩展双语补丁覆盖 `index.html`（24 项赋能名称、系别徽标与技能说明）、`csp-scripts/index-11.js`（赋能槽位状态不截断英文名、同系冲突提示、`toggleLanguage()` 联动赋能/特殊芯片/方案库/`window.__pvRefreshCollapse` 实时刷新）及 `csp-scripts/index-06.js`（帧率诊断浮层）；② 重构 `community-plans.js` 补全方案库全量双语字典（赋能、增益装置、特殊芯片、官方 AI 权重/赛道与段位、时间/社交平台、筛选排序条、空态/懒加载/弹窗/通知/批注/校验/提示与 `onLanguageChanged()` 钩子，同时保留提交者昵称及用户自填标题与备注原文）；③ 为 `style.css` 7 处 `.section-divider > span::before` 分组眉标伪元素补充 `body.en-mode` 英文译文；④ 为 `v4.js` `CHIP_NAME_EN` 补充选车芯片槽位英文 `title`，并递增 `sw.js` 缓存至 `calc-shell-v95`。
- 原因：解决英文模式下方案库、赋能、手机折叠摘要、槽位悬停标签及分组眉标残留中文的问题，并完成全量跨端回归验收。
- 涉及文件：`index.html`、`style.css`、`community-plans.js`、`csp-scripts/index-06.js`、`csp-scripts/index-11.js`、`v4.js`、`sw.js`、`profile.js`、`LOG.md`、`LOG-INDEX.md`。
- 验证：`node --check` 全量通过；`scripts/test-ace-core.py` 回归通过；导出克隆 `oklab` 检测 0 命中；Playwright 全流程验证浅色 `.chip-picker` 降白（`rgba(17, 24, 39, 0.043)`）与 `.chip-search` 圆角统一（`14px`，对齐 `#carSearch`）、PC 深浅色导出 PNG（`王牌计算器_20261130.png` / `Ace_Calc_20261130.png`）、PC 与移动端英文模式 DOM 可见中文残留清零（仅保留语言按钮 `中文 / English` 标识）及全部截图人工核查通过。
- git 状态：待安全扫描及临时产物清理后执行本地提交。

## 2026-12-01 Android Chrome 滚动背景与手势栏适配

- 两层滚动背景按大视口预留高度，画布在窗口或可视视口变化后按帧更新。首屏与液态主题切换同步根元素和浏览器栏颜色，固定控件避开安全区，PWA 缓存升至 `calc-shell-v96`。
- Chrome 移动模拟已验证视口增高和安全区尺寸。1440×900 桌面双列布局与修改前一致，深浅主题 PNG 导出、核心回归与 JS 语法检查通过。Android 系统手势栏显示待真机复核。
- 三个受限文件的改动通过补丁交付，浏览器验证已加载补丁内容。

## 2026-12-01 安卓 Via 特殊芯片动画优化与双语无障碍修复

- 改动：① 零视觉降级优化 Android Via/WebView 特殊芯片展开/收起/装备动效：`style.css` 将移动端 `.chip-picker-scroll` 固定 `506px` 改为自适应上限 `min(380px, 52vh)`、为 `.chip-tile` 增加 `contain: layout style`、动画期对 `.chip-picker.is-morphing .chip-picker-scroll` 施加 `pointer-events: none; contain: layout paint`；`csp-scripts/index-11.js` `slideShow()` 仅对轻量 `.chip-picker-head` 做淡入微移以消除整块毛玻璃列表离屏重绘，并在 `chipEquip()` 中以单次 `#cardChips` `_flipHeight` 合并收库与建槽，辅以闲时图标 `img.decode()` 预热。② 修复 UI/双语/无障碍细节：`csp-scripts/index-08.js` 抽取 `_renderCarMetaPreview()` 统一 `updateCarPreview` 与 `pickCar`（补齐 5 类自充能回显）并新增 `refreshFilterLabels()` 统一 `All Specs` 与中英切换筛选标签同步；`csp-scripts/index-11.js` 修复 `.chip-ico-fb` 英文首字母及 `_syncStaticA11yLabels()`（同步关闭按钮、结果 dock 与双滑块 `aria-label`）；`index.html` 与 `csp-scripts/index-bindings.js` 为 `#authorMenu` 选项补全键盘 `tabindex`/`role`/`Enter`/`Space` 操作并将装饰性 `.dev-ico`/`.empower-ico` `alt` 置空；`v4.js` 为步进按钮补全双语 `aria-label` 并让 `setupFold()` 在宽窄屏动态切换时幂等挂载；`sw.js` 递增缓存至 `calc-shell-v97`。
- 原因：解决安卓 Via 浏览器打开及装备特殊芯片卡顿问题，同时消除选车预览分叉、英文模式下筛选/标签/图标残留中文与菜单键盘不可达问题。
- 涉及文件：`style.css`、`csp-scripts/index-11.js`、`csp-scripts/index-08.js`、`csp-scripts/index-bindings.js`、`index.html`、`v4.js`、`sw.js`、`LOG.md`、`LOG-INDEX.md`。
- 验证：`node --check` 语法检查全通过；`scripts/test-ace-core.py`、`scripts/test-identity-sync.py` 回归全通过；Playwright（1440×900 与 375×812 深浅色、动态缩放、EN 全检、`#authorMenu` 键盘操作、`pickCar`/`updateCarPreview` 一致性及芯片开合帧测量）全通过且截图视觉核验零降级、零错位。
- git 状态：安全扫描与临时文件清理后拟本地提交（不推送远程）。

## 2026-12-01 恢复芯片选择与切换完整组合动画

- 改动：修复 `921da4f` 中误将芯片选择/切换的收起与槽位展开动画跳过的问题——移除 `csp-scripts/index-11.js` `chipEquip()` 的 `instant=true` 早返回分支并恢复 `slideShow()` 整块 `[el]` 淡入/微移/淡出过渡；`style.css` 为 `.chip-picker.is-morphing` 补充动画期 `will-change: height, opacity, transform`（保留全部阴影、渐变与玻璃样式，并延续闲时图标预解码与移动端 `min(380px, 52vh)` 受控高度）；`sw.js` 递增缓存至 `calc-shell-v98`。
- 原因：`chipEquip()` 误传 `_chipPickerSet(false, true)` 与 `renderChips(true)` 导致点选或更换芯片时列表直接闪烁消失、切换动画丢失。
- 涉及文件：`csp-scripts/index-11.js`、`style.css`、`sw.js`、`LOG.md`、`LOG-INDEX.md`。
- 验证：`node --check`、`scripts/test-ace-core.py`、`scripts/test-identity-sync.py` 与 Playwright 桌面/移动双端动画实测（开库 `__pvA`/`__pvK`、装备与更换芯片 `#chipPicker` 收起 + `#chipSlots` `__pvFlip` + `.chip-slot.is-new`、动画结束 `.is-morphing` 清理）全通过。
- git 状态：已清理临时验证脚本并拟本地提交（等待用户确认后推送）。

## 2026-12-01 安卓手势小白条全面屏沉浸深化

- 改动：① `index.html` 与 `csp-scripts/index-05.js` 将首帧 `theme-color`、`html` 底色与 `color-scheme` 同步提前至 `<head>` 阶段（移除按系统深浅偏好的双 `media` 竞争），解决手机端系统主题与页面默认深色不一致时首帧状态栏/小白条错色；② `style.css` 统一 `:root` 四向安全区令牌（支持 Chrome 135+ `env(safe-area-max-inset-bottom)` 与触控设备 `pointer: coarse` 10px 兜底以防部分 Via/Android WebView `env()` 漏报为 0 压线，PC 端保持 `0px`）；③ 将 `.ds-ambient` 与 `.ds-zoneglow` 改为 `width: 100%; height: 100%` 并向移动端底缘延展 `var(--app-inset-bottom) + 72px`（修复 `<canvas>` 替换元素 `height: auto` 截断底部 82px），同时把浅色模式 `.ds-ambient` 渐变终点对齐为 `#e4e7ef` 与系统 `theme-color`/`html` 零色差拼接；④ 为 `.app-container`、`.ds-dock`、`.copy-toast`、`.pv-sheet-list`、`community-plans.css` `.cp-modal-overlay`/`.cp-editing-bar` 统一接入 `--app-inset-*`（`.pv-export` 导出克隆置零四向 inset）；⑤ `sw.js` 缓存升至 `calc-shell-v99`。
- 原因：完善 Android Via / Chrome Edge-to-Edge 手势小白条沉浸、消除底部背景裁切/色差与悬浮胶囊贴底压线。
- 涉及文件：`index.html`、`csp-scripts/index-05.js`、`style.css`、`community-plans.css`、`sw.js`、`LOG.md`、`LOG-INDEX.md`。
- 验证：`node --check`、`scripts/test-ace-core.py`、`scripts/test-identity-sync.py` 与 Playwright 暗/浅反系统主题首帧、926px 画布延展、`.ds-dock` 距底 `26px`/桌面 `16px`、双列对称与移动端截图核验全部通过。
- git 状态：安全清理临时文件后已本地提交（待用户确认推送）。

## 2026-12-01 恢复手机端 dock 原有底距，仅保留纯小白条背景沉浸

- 改动：彻底撤回 `3534754` 中对 `.ds-dock`/`.copy-toast` 增加 `max(10px, ...)` 与 `safe-area-max-inset-bottom` 导致 dock 被额外顶高的问题；恢复 `.ds-dock` 为原版 `bottom: calc(16px + env(safe-area-inset-bottom, 0px))`、`.copy-toast` 为原版 `bottom: calc(82px + env(safe-area-inset-bottom, 0px))`、移除 `:root` 保底增量；仅保留 `<head>` 阶段 `theme-color` 首帧锁定、`.ds-ambient`/`#dsZoneGlow` 纯背景向下越底铺满及浅色渐变末梢 `#e4e7ef` 同色拼接；`sw.js` 缓存升至 `calc-shell-v100`。
- 原因：触控保底和 `safe-area-max-inset-bottom` 抬高了手机端透明 dock 栏位置。
- 涉及文件：`style.css`、`community-plans.css`、`sw.js`、`LOG.md`、`LOG-INDEX.md`。
- 验证：`scripts/test-ace-core.py` 及 Playwright 移动端验证通过（`.ds-dock` `bottom: 16px` 恢复原位，`.ds-ambient` 与 `#dsZoneGlow` 延展至 `916px`，`overflowX: false`）。
- git 状态：已清理临时文件并本地提交（等待用户确认后推送）。

## 2026-12-06 新增即将上线车辆与芯片脱敏占位展示

- 改动：① 新增本地展示图标 `data/icon/upcoming_12086.png` 与 `data/icon/chip_zhulong.png`；② 在 `car-database.js` 末尾与 `scripts/extract-cars.js` 中增加独立的脱敏 `UPCOMING_CARS` 占位清单（仅含 ID、中英文名称、拼音搜索词与展示图路径，不含定位/专精/品质/充能/时长/排期等数据），`CAR_DATABASE` 保持原 199 辆不变；③ `csp-scripts/index-08.js` 与 `v4.js` 将即将上线车辆渲染于选车列表「未上线车辆（手动填写）」正下方，标注「即将上线 / Coming Soon」徽章，禁用点击并拦截 `pickCar()`、定位/专精/品质筛选与 `?car=` 参数选中，同时避免搜索命中时误报空列表提示；④ `csp-scripts/index-11.js` 在 `CHIP_REGISTRY` 车姬芯片分类下新增 `zhulong`（烛龙之芯）`comingSoon: true` 占位项，仅展示「敬请期待 / Stay tuned」与「即将上线 / Coming Soon」徽章，隐藏全部限制与效果数值，并在 `_chipCanEquip`、`chipEquip`、`chipRestore` 及 `<button disabled>` 全链路拦截装配；⑤ `style.css` 补充深浅色统一的 `.is-coming-soon` 不可选态与琥珀金 `.pv-soon-badge` / `.chip-tile-lock.is-soon` 徽章样式；⑥ `sw.js` 递增缓存至 `calc-shell-v104` 并预缓存两张新图标。
- 原因：在列表与芯片库中提前预告即将上线内容，同时严格保证前端零数据泄露与完全不可选中。
- 涉及文件：`data/icon/upcoming_12086.png`、`data/icon/chip_zhulong.png`、`car-database.js`、`scripts/extract-cars.js`、`csp-scripts/index-08.js`、`v4.js`、`csp-scripts/index-11.js`、`style.css`、`sw.js`、`.agents/skills/ace-racer-update/SKILL.md`、`LOG.md`、`LOG-INDEX.md`。
- 验证：`scripts/test-ace-core.py` 回归测试全通过；Playwright（1440×900 深浅色与 375×812 移动端）验收通过，含前端零敏感字段静态扫描、点击/`pickCar(12086)`/`?car=12086`/`chipEquip('zhulong')`/`chipRestore('zhulong')` 拦截验证、双语切换与多端截图视觉核验。
- git 状态：已通过安全扫描，准备精确暂存本次改动并提交推送（不纳入未跟踪的 `video-community/`）。

## 2026-12-06 全量补齐 B 站 CDN 图床与双层本地兜底机制

- 改动：① 升级 `scripts/upload-bili.mjs` 递归扫描并上传 `data/icon/` 全部 76 个缺失图标（含即将上线车图、9 个特殊芯片、车神头盔、24 个赋能与 41 个官方芯片），`data/bili-url-mapping.json` 映射总数达 295；② `scripts/update.mjs` 新增 `--cdn-only` 模式并支持将 `upcoming_*.png` 自动写入 `_CAR_IMG`，重建后的 `cdn-icons.js` 覆盖 200 张车图与 96 个图标（100% 覆盖）；③ `csp-scripts/index-bindings.js` 实现 `<head>` 阶段全局捕获兜底（支持 `data-local-src`、`.brand-mark -> icon.png`、`DEV_IMG_FALLBACKS` 与 `_ICONS` 反向表），切换本地路径时自动移除 `crossorigin` 并 `stopPropagation()` 防止同一轮事件误删子容器图片，同时在 `DOMContentLoaded` 将 24 个 `.empower-ico` 优先切换为 B 站 CDN；④ `csp-scripts/index-08.js`、`v4.js`、`csp-scripts/index-11.js` 与 `community-plans.js` 统一改为优先走 `_CAR_IMG`/`_ICONS` CDN，并在加载失败时先回退本地仓库文件（本地再失败才降级占位/首字母/移除）；⑤ `sw.js` 递增缓存至 `calc-shell-v105`，并同步更新 `.agents/skills/ace-racer-update/SKILL.md`。
- 原因：兼顾国内 B 站 CDN 秒开加载速度与极端网络/防盗链异常下的仓库零裂图兜底。
- 涉及文件：`data/bili-url-mapping.json`、`cdn-icons.js`、`scripts/upload-bili.mjs`、`scripts/update.mjs`、`csp-scripts/index-bindings.js`、`csp-scripts/index-08.js`、`csp-scripts/index-11.js`、`v4.js`、`community-plans.js`、`sw.js`、`.agents/skills/ace-racer-update/SKILL.md`、`LOG.md`、`LOG-INDEX.md`。
- 验证：`scripts/test-ace-core.py` 回归全通过；`node --check` 全部 JS 语法通过；Playwright 全阻断 `https://i0.hdslb.com/**` 实测（84 次优先 CDN 请求触发后，品牌图、4 个增益装置、24 个赋能、11 个特殊芯片、选车下拉与主车图、辅助车下拉全部回退本地加载且 `naturalWidth > 0`，并核验 `fallback_offline_cdn.png` 截图零裂图）。
- git 状态：已清理临时验证文件并做本地提交（等待用户确认后推送）。

## 2026-12-06 放行 Vercel 线上车辆兜底图

- 改动：将 `.vercelignore` 中的 `data/*/full/` 细化为仅排除 `vehicles/`、`skill-icons/`、`skins/`、`*_s.png`、`packages/` 与 `*.json`，精确放行 199 辆正式车的 `body/*_m.png` 上线至 Vercel 作为 B 站 CDN 异常时的仓库兜底。
- 原因：确保线上生产环境与本地一样实现全量 200 辆车图「优先 CDN → 仓库兜底」闭环，单次部署体积控制在 ~35.9 MB，远低于 Vercel 10 GB 存储限额。
- 涉及文件：`.vercelignore`、`LOG.md`、`LOG-INDEX.md`。
- 验证：按 `.vercelignore` 通配规则核对，精确放行 199 个 `*_m.png`、排除 199 个 `vehicles/*.json` 与 `assets.json`；执行 `gitleaks` 扫描后本地提交并推送至 `origin/main`。
- git 状态：准备与 `b784046` 一并推送至 `origin/main`。

## 2026-12-06 放宽前端方案名称上限至 50 字并重构多档位引导与左对齐切换器

- 改动：将 `community-plans.js` 中投稿/编辑弹窗的 `cpInputTitle` `maxlength`、实时字符计数 `cpTitleCounter`、`PlanValidator.validate` 及提示文案由 `15` 字统一放宽至 `50` 字；在多档位卡片右上角 `.cp-card-badges` 新增带强调色的可点击提示徽章 `.cp-badge-presets`（`含 N 档配比 · 可自选`）并移除右上角冗余「生效中」徽章；优化 `.cp-card-header-line` 多端防冲突排版（PC 严格左右不掉落、手机端整齐上下两行），将左对齐 `.cp-preset-trigger` 恢复为素净中性玻璃样式以免抢占主操作视觉焦点；升级 `sw.js` 缓存至 `calc-shell-v107`。
- 涉及文件：`community-plans.js`、`community-plans.css`、`sw.js`、`LOG.md`、`LOG-INDEX.md`。
- 验证：Playwright PC（1440px）与手机（375px）渲染截图自检 + 语法与 `gitleaks` 扫描通过后推送至 `origin/main`。

## 2026-12-07 消除配比档位展开按钮与选中项双高亮冲突

- 改动：移除 `community-plans.css` 中 `.cp-preset-wrap.is-open .cp-preset-trigger` 及 `.is-open .cp-preset-arrow` 的 `var(--acc)` 暖金强调色，改为低调的中性展开态边框/底色与 `var(--ink)` 箭头，使抽屉展开后的唯一视觉焦点集中在当前选中档位 `.cp-preset-opt.is-active` 上；升级 `sw.js` 缓存至 `calc-shell-v108`。
- 涉及文件：`community-plans.css`、`sw.js`、`LOG.md`、`LOG-INDEX.md`。
- 验证：`node --check` 与 `gitleaks` 扫描通过后推送至 `origin/main`。

## 2026-12-07 修复切车加载多次闪烁与手机端右上角提示勋章换行挤占

- 改动：
  1. 解决切车加载闪烁：在 `community-plans.js` 中为 `onCarChanged` 补充同车并发去重保护，为 `fetchOfficialChips` 增加 `{ skipSyncRender: true }` 与 `_mountOfficialSectionOnly()` 局部增量挂载，加载阶段统一保活 `.cp-loading-box[data-loading-car]` 避免 `stream.innerHTML` 多次重写重播 `cpRiseIn` 动画，且 `syncOwnedPlans` 无实质改动或主列表拉取中不再重绘列表；顺手将本地保存残留的 `Utils.truncateChars(title, 15)` 同步修正为 `50`。
  2. 优化手机端右上角提示勋章：恢复 `≤640px` 下 `.cp-card-header-line` 为水平不换行双栏、`.cp-card-badges` 右上角右对齐叠放，并增设 `.cp-badge-txt-compact`（手机显示紧凑「`N档可自选`」），确保长标题左侧折行的同时提示勋章稳稳钉在首行右上角不与下方作者/友站徽章挤压；升级 `sw.js` 至 `calc-shell-v109`。
- 涉及文件：`community-plans.js`、`community-plans.css`、`sw.js`、`LOG.md`、`LOG-INDEX.md`。
- 验证：Playwright 延迟模拟 `MutationObserver` 重建次数检验、手机 `375px` 截图与 `gitleaks` 安全扫描通过后推送 `origin/main`。

## 2026-12-07 为前端方案列表排序补充全序兜底键并对齐后端排序规则

- 改动：完善 `community-plans.js` 中 `sortByCompatAndMetric()`：在同适配桶内按 `hot`（先赞数降序、次时间降序）或 `latest`（先时间降序、次赞数降序）比较后，追加 `title` + `id` 确定性字典序兜底，与后端保持严格全序一致；同步升级 `sw.js` 至 `calc-shell-v110`。
- 涉及文件：`community-plans.js`、`sw.js`、`LOG.md`、`LOG-INDEX.md`。
- 验证：`node --check` 语法检查与 `gitleaks` 扫描通过后提交推送至 `origin/main`。

## 2026-12-07 团魂占位车显示、多勋章防挤、5天以上日期格式及循环溢出开关

- 改动：
  1. 修复 `csp-scripts/index-08.js` 的 `filterCarList()`，使未标注定位的即将上线占位车在「团魂获能」自动设置的 `!辅助位` 排除筛选下正常显示；
  2. 优化 `community-plans.js` 与 `community-plans.css`：将 `团魂模式` 标签移入 `.cp-card-meta` 作者信息行并隐藏「玩家上传」分区重复来源角标，限制 `.cp-card-badges` 占位宽度彻底避免右上角多勋章拥挤；修改 `Utils.formatTime()`，5 天（432000s）内显示相对时间，5 天及以上统一格式化为 `YYYY.MM.DD`（如 `2026.11.03`）；
  3. 在 `index.html`、`style.css`、`csp-scripts/index-bindings.js`、`csp-scripts/index-11.js` 的 `#resultCardLoop` 中新增「带入首发溢出能量」开关（默认打开、不记忆且刷新/重进始终恢复开启），参照开局连发 `_chainCarry` 将首发达标且超 100% 的溢出能量转入后续大招循环计算与仪表盘总计，并与纯循环无限续航底线明确区分；递增 `sw.js` 至 `calc-shell-v111`。
- 涉及文件：`index.html`、`style.css`、`community-plans.js`、`community-plans.css`、`csp-scripts/index-08.js`、`csp-scripts/index-bindings.js`、`csp-scripts/index-11.js`、`sw.js`、`LOG.md`、`LOG-INDEX.md`。
- 验证：`node --check` 语法检查、Playwright（PC 1440px / 手机 375px 深浅双色与交互断言及截图自检）、`gitleaks` 安全扫描通过。

## 2026-12-07 核实重写 README、使用教程、更新 Skill 及文档零虚构规范

- 改动：
  1. 同步更新 `.agents/skills/ace-racer-update/SKILL.md`（与工作区根 Skill 一致）：补充团魂占位车在 `!辅助位` 排除下的可见性及 `#mateDropdown` 排除规则、`.vercelignore` 与 `sw.js` 同步要求，并将旧路径与扫秘命令更新为 Windows 工作区及 `gitleaks` 规范；
  2. 对照 `car-database.js`（199 辆车、48 辆辅助、1 辆占位车）、`csp-scripts/index-11.js`（11 种特殊芯片：10 个可用 + 1 个 `zhulong` 占位，`xiuhua` 为「至美：羞花」）、`index.html`、`style.css` 核实源码，移除 `README.md` 中虚构的 `corner-shape`/`squircle`、「十字形」及跨库泄露词，更正过时数量与交互描述；
  3. 重写 `index.html` `#notesContent` 使用说明（移除过时的顶栏选车标签说明，补入占位车、循环首发溢出开关、多档位与 5 天日期规则），更新 `AGENTS.md`（新增文档与引导文案零虚构铁律）与 `DOCS_INDEX.md`，递增 `sw.js` 至 `calc-shell-v112`。
- 涉及文件：`.agents/skills/ace-racer-update/SKILL.md`、`AGENTS.md`、`DOCS_INDEX.md`、`README.md`、`index.html`、`sw.js`、`LOG.md`、`LOG-INDEX.md`。
- 验证：`node --check` 语法检查与 `gitleaks` 安全扫描通过。

## 2026-12-07 将团魂模式徽章移回方案卡片右上角并优化手机端并排排版

- 改动：
  1. 在 `community-plans.js` 中将 `modeBadge`（「团魂模式」）从 `.cp-card-meta` 移回卡片右上角 `.cp-card-badges`，位于审核状态角标之后、`presetsBadge` 之前；
  2. 在 `community-plans.css` 中清理 `.cp-card-meta .cp-badge-mode-team` 样式并统一 `.cp-card-badge` 的 `10.5px`/`1.25` 行高，同时在 `@media (max-width: 640px)` 将 `.cp-card-badges` 调整为横排右对齐自动折行、统一收紧所有徽章字号至 `10px`，保证手机端两枚徽章并排且不挤占长标题；
  3. 递增 `sw.js` 至 `calc-shell-v113`。
- 涉及文件：`community-plans.js`、`community-plans.css`、`sw.js`、`LOG.md`、`LOG-INDEX.md`。
- 验证：`node --check` 语法检查、Playwright PC（1440px）与手机（375px）深浅双色渲染截图检查及 `gitleaks` 扫描。

## 2026-12-07 修复车辆库缺失起步充能、满级降阈、常驻充能与 26-12-03 数值同步

- 改动：
  1. 排查确认布加迪 Veyron 等友站方案首发不达标源于车库数据缺失（而非前端 `ParamsIO` 逻辑回退）：对照 `26-12-03_29938408_android` 官方解包数据与 `26-07-15` 满级技能面板，补齐缺失的起步/初始充能（`12098` `ult_charge_first: 13`、`10006` `ult_charge_first: 30`、`10010` & `12024` `init_ratio: 2000`）、满级大招降阈（`10081` `72%`、`10098` & `10084` `80%`）、常驻被动充能（`10057` `per_sec_charge: 1.5`、`12021` `ult_charge_loop: 8`），并同步 14 项 `ace_charge`/`nitro_duration`/`ult_duration`/`cost_ratio`/`chip_slots`/`speed_limit` 热更变动，累计更新 `car-database.js` 共 23 辆车；
  2. 严守「严禁脚本硬编码判断，必须通读语义后人工裁决」原则，不依赖正则扩写，将上述 23 辆车基于技能原文/数据表通读判定的数值及逐条 `evidence` 全部写入 `data/car-overrides.json`；
  3. 在 `AGENTS.md` 新增最高红线第 6 条（数据提取与语义判断零硬编码铁律）；递增 `sw.js` 至 `calc-shell-v114` 以便客户端刷新静态车辆数据缓存。
- 涉及文件：`car-database.js`、`data/car-overrides.json`、`AGENTS.md`、`sw.js`、`LOG.md`、`LOG-INDEX.md`。
- 验证：`node --check` 语法检查、前后端 199 车逐字段核对、全量友站方案首发重算模拟及 `gitleaks` 安全扫描通过。

## 2026-12-07 核查 26-12-03 全量导出数据包并同步 10072 摇尾萌萌虎辅助充能

- 改动：
  1. 通读 `26-12-03_29938408_android\full`（198 辆分车详情、129 芯片及 24 天赋）中与 `07-15` 有差异的 35 辆车全文、全部 48 辆辅助车及 `balance.json`（29 项芯片 / 60 项天赋调整记录），确认除 `10020`/`10044`/`10098` 已按实测纠错的槽位外，先前修正的 `23` 辆车基线参数与官方全量数据包完全一致；
  2. 定位并修正 `10072 摇尾萌萌虎` 辅助充能变动：在 `car-database.js`、`scripts/extract-cars.js`（`ASSIST_OVERRIDE`）与 `data/car-overrides.json` 将 `assist_charge` 由 `20` 更新为 `24`，二段点击补充说明由 `35%` 更新为 `32%`。
- 涉及文件：`car-database.js`、`data/car-overrides.json`、`scripts/extract-cars.js`、`LOG.md`、`LOG-INDEX.md`。
- 验证：`node --check` 语法检查、JSON 格式验证与 `gitleaks` 安全扫描通过。

## 2026-12-07 补齐法拉利 SF90 SP 自充能与百变小鹦触发充能

- 改动：
  1. 对 `12050 法拉利 SF90 XX Stradale` 按 SP 技能「剃刀切线」满 3 秒（每秒 6%）计入 `sp_charge: 18`（选车按 SP 规则默认首发 0 次 / 循环 1 次）；
  2. 对 `12099 百变小鹦` 按被动「开局 25 秒模仿后获得 50% 大招能量」作为一次性条件触发事件计入 `custom_charge: 50`（触发时机与次数默认留 0 由用户按实战跑法自行填写）；
  3. 同步更新 `car-database.js` 与 `data/car-overrides.json`。
- 涉及文件：`car-database.js`、`data/car-overrides.json`、`LOG.md`、`LOG-INDEX.md`。
- 验证：`node --check` 语法检查、JSON 格式校验与本地前后端同步核验通过。

## 2026-12-07 独立「带入首发溢出能量」开关卡片并修复手机端溢出

- 改动：
  1. 在 `index.html` 将 `#loopCarryRow`（「带入首发溢出能量」开关）从绿色结果卡 `#resultCardLoop` 内部移出，包裹进独立卡片 `.card.loop-carry-card#loopCarryCard`，放在 `#calcAreaLoop > .cp-group-body` 中 `.nitro-count-card` 与 `#resultCardLoop` 之间；
  2. 在 `style.css` 移除该开关上的 `tm-switch-field` 黄色强调样式与 `height: 46px` 覆盖冲突，新增 `.ds-c .loop-carry-card` / `.ds-c .loop-carry-row` 中性玻璃卡片布局与 `height: auto; min-height: 54px; padding: 12px 14px 12px 16px` 自适应高度，消除手机端三行文字上下溢出；
  3. 递增 `sw.js` 缓存版本至 `calc-shell-v115`。
- 涉及文件：`index.html`、`style.css`、`sw.js`、`LOG.md`、`LOG-INDEX.md`。
- 验证：Playwright 手机端（375×812 深/浅双色与开关切换）及桌面端（1440×1200）真实渲染截图检查，`scrollHeight/clientHeight` 无溢出且重载复位正常；`node --check sw.js` 语法检查通过。

## 2026-12-07 将「带入首发溢出能量」并入上方氮气卡片底部并同步主题色

- 改动：
  1. 在 `index.html` 将 `#loopCarryRow` 从两卡之间移入上方 `.card.nitro-count-card` 最底部，恢复后续大招循环区为纯粹的两卡片结构（输入卡 + 结果卡）；
  2. 在 `style.css` 去除开关的硬编码绿色强调色（继承全站 `.ui-switch:checked` 的 `var(--acc)` 主题变量，随车辆评级自动变色），并改为 `1px solid var(--sep)` 顶部分隔线的内置行样式，移除悬停时标题文字变色高亮；
  3. 递增 `sw.js` 缓存版本至 `calc-shell-v118`。
- 涉及文件：`index.html`、`style.css`、`csp-scripts/index-11.js`、`sw.js`、`LOG.md`、`LOG-INDEX.md`。
- 验证：`node --check` 校验 `sw.js` 通过；Playwright 手机端（375×812 深/浅双色与开关切换）及桌面端（1440×1200）实测双卡结构完整、悬停标题字色不变且随车辆主题变色。

## 2026-12-07 移除后续大招循环卡内的「先机要求 0%」黄字提示

- 改动：
  1. 在 `index.html` 清空 `#loopReqLine` 默认静态「先机要求：0%」黄字并设为 `hidden`；
  2. 在 `style.css` 新增 `.ds-c .result-req:empty { display: none; }` 兜底隐藏空节点占位；
  3. 在 `csp-scripts/index-11.js` 调整 `tdx.mode !== 'team'` 时清空并隐藏 `#loopReqLine`，仅在团魂获能模式下展示团魂要求；递增 `sw.js` 至 `calc-shell-v119`。
- 涉及文件：`index.html`、`style.css`、`csp-scripts/index-11.js`、`sw.js`、`LOG.md`、`LOG-INDEX.md`。
- 验证：`node --check` 校验 `index-11.js` 与 `sw.js` 通过；Playwright 真实渲染确认普通模式下循环结果卡无黄字、切换团魂模式后正常显示团魂要求，随后执行 `gitleaks` 校验并推送。

## 2026-12-07 统一「带入首发溢出能量」开关开启色为站点绿色变量

- 改动：
  1. 在 `style.css` 为 `.ds-c .ui-switch.loop-carry-switch:checked` 恢复站点语义绿色变量 `background-color: var(--pass-fill)`，与同行的绿色溢出手数提示及下方循环达标态保持视觉统一，避免传说车黄色主题带来的不协调感；
  2. 递增 `sw.js` 缓存版本至 `calc-shell-v120`。
- 涉及文件：`style.css`、`sw.js`、`LOG.md`、`LOG-INDEX.md`。
- 验证：`node --check` 校验 `sw.js` 通过；Playwright 截图确认绿色开关渲染无误并执行 `gitleaks` 扫描后推送。

## 2026-12-08 清晰标注隐匿猎手之芯「二大触发给三大」并去除偶数轮歧义

- 改动：
  1. 在 `csp-scripts/index-11.js` 与 `community-plans.js` 将周期触发芯片选项文案由易与“二大”混淆的 `偶数轮` 统一改名为 `触发轮`（英文 `Trigger`），保留“第 2 次使用大招（二大）放出时触发 +16%、充入三大”的实际计算逻辑不变；
  2. 在 `csp-scripts/index-11.js` 的 ③ 区开局连发卡片摘要与解析盒中将芯片充能明确标注为 `+ 二大触发 X.XXX%` / `芯片(二大放出触发)`（一大触发同理），并在 ② 区解析盒 `⑧ 特殊芯片循环充能` 处为隔轮触发芯片补充 `（仅触发轮生效，如二大放完后充给三大）` 提示；
  3. 递增 `sw.js` 至 `calc-shell-v121`。
- 涉及文件：`csp-scripts/index-11.js`、`community-plans.js`、`sw.js`、`LOG.md`、`LOG-INDEX.md`。
- 验证：`node --check` 语法校验、`scripts/test-ace-core.py` 回归及 Playwright 手机端真实渲染截图核验全部通过。

## 2026-12-08 正式上线新车 12086 奥迪 RS e-tron GT 并上传 CDN

- 改动：
  1. 将 `12086 奥迪 RS e-tron GT` 从 `UPCOMING_CARS` 脱敏预告转为正式入库车辆：通过 `scripts/update.mjs` 从 `26-12-03_29938408_android/single-12086` 复制车辆 JSON 与车身资源图并上传 B 站 CDN（`cdn-icons.js` 与 `data/bili-url-mapping.json` 已更新，图床 HTTP 200 校验通过），在 `scripts/extract-cars.js` 登记 `ADDED_AT` 与别名搜索词 `etron,audietron,rs`、清空 `UPCOMING_CARS` 并将 `RAW_PACKAGE` 同步为 `26-12-03_29938408_android`；
  2. 人工通读 `12086.json` 全部技能文本后将逐字段裁决依据写入 `data/car-overrides.json`（传说干扰位、城市专精、`ace_charge: 3300`、大招时长 `7s`、`nitro_duration: 6s`、芯片槽 `○○△◇◇V`，无任何额外自充能）；同步带出 `26-12-03` 中 `10090 王牌方程式` 氮气时长 `6 → 5.2`；
  3. 同步更新 `README.md`（收录数量更新为 200 辆）、`sw.js`（移除 `upcoming_12086.png` 预缓存并递增至 `calc-shell-v122`）。
- 涉及文件：`car-database.js`、`cdn-icons.js`、`data/bili-url-mapping.json`、`data/car-overrides.json`、`data/26-07-15_29734784_android/full/...`、`scripts/extract-cars.js`、`README.md`、`sw.js`、`LOG.md`、`LOG-INDEX.md`。
- 验证：`dump-car-skills.mjs 12086`、`curl -sI` CDN 200 校验、`node --check`、`scripts/test-ace-core.py` 回归及 Playwright 新车选车与双端渲染截图验收全部通过。

## 2026-12-09 移植 agy-monitor 新版边缘高光并关闭填充卡片呼吸灯

- 改动：
  1. 参照本地新版 `agy-monitor`（v1.3.1）的 `mask-composite: exclude` 镜面边框折射实现，在 `style.css` 保留 `::before` 表面柔光基础上，为 `.card, .tutorial-details, .footer-legal, .bottom-image-wrapper, .cp-modal-dialog, .mode-switch, .dropdown-menu` 的 `::after` 新增 `padding: 1.5px`（浅色模式 `2px`）的指针追踪径向边缘高光（`inset: 0` 以兼容 `.car-hero` 的 `overflow: hidden`），并按未选车冷银/冷蓝与选定车辆品质色 `--acc` / `--acc-ink` 自动联动边线折射晕染；
  2. 在 `view.js` 容忍边缘 1px 浮点坐标边界并同步在父子切换 `.lg-sheen-cut` 中立即刷新 `::after` 熄光，在 `style.css` 同步覆盖 `performance-mode`、`.pv-export`、`.lt-snap-body` 与 `prefers-reduced-motion` 隐藏隔离；
  3. 移除选车/选辅助车自动填充数值后的卡片呼吸灯闪烁（`csp-scripts/index-08.js` 将 `flashSection` 置空并清除填充触发，`csp-scripts/index-11.js` 移除调用，`style.css` 移除 `pvCardFlash` / `.is-flashing` 样式）；
  4. `sw.js` 缓存递增至 `calc-shell-v123`。
- 涉及文件：`style.css`、`view.js`、`csp-scripts/index-08.js`、`csp-scripts/index-11.js`、`sw.js`、`LOG.md`、`LOG-INDEX.md`。
- 验证：`node --check view.js`/`sw.js`/`csp-scripts/index-08.js`/`csp-scripts/index-11.js` 通过，`scripts/test-ace-core.py` 回归通过；Playwright 桌面端（1440×900 深/浅色未选车与传说车 `.car-hero`、`#resultCardFirst`、`#cardCoreParams`、`.mode-switch` 边缘截图与零 `.is-flashing` 断言，及性能模式/导出隔离）与移动端（375×812 触屏零打光）全量通过。

## 2026-12-10 核对并修正 AGENTS.md 与 DOCS_INDEX.md 中的过时及误导规范

- 改动：
  1. 在 `AGENTS.md` 同步站长 `2026-12-09` 授予的「完成校验后直接推送 `main` 无需二次确认」长期授权，保留推送前 `gitleaks`、`git status`/`diff` 与防呆校验要求；
  2. 清理 `AGENTS.md` 中的误导项：移除过时的 `calc-shell-v103` 硬编码版本说明、补充 `csp-scripts/index-*.js` 业务脚本落点与零 `'unsafe-inline'` CSP 约束、补齐 `channel="chrome"` 验证方式、修正动态 `--acc` 品质强调色描述、补充干扰/天平位缺省 `0%` 反制口径及 `loopCarrySwitch` 默认开启不做本地持久化约束；
  3. 同步刷新 `DOCS_INDEX.md` 文件更新时间。
- 涉及文件：`AGENTS.md`、`DOCS_INDEX.md`、`LOG.md`、`LOG-INDEX.md`。
- 验证：已通过公开仓库防呆校验与 `gitleaks` 检查。

## 2026-12-11 选车外链切换到 TapTap

- 改动：当前版及 v1/v2 的选车提示改为打开 TapTap 情报站入口，不再指向旧车辆详情；原提示和计算逻辑不变。
- 涉及文件：选车脚本、Service Worker 缓存 v124、本日志及索引。
- 验证：Chrome 桌面和移动选车跳转、核心计算回归；不修改后端或凭据。

## 2026-12-11 精简选车外链文字

- 仅将选车链接的可见文字保留为「瑞卡情报站」；链接仍打开同一 TapTap 入口。同步递增 Service Worker 缓存至 v125。
- 验证：桌面和移动视口核对链接文字和实际点击目标；不修改后端或凭据。

## 2026-12-15 SEO + GEO 全量改造

- 改动：
  1. `vercel.json` 删除 `/` 下针对 Bytespider 重写到 `/crawler.html` 的规则，新增 `/crawler.html` 的 `X-Robots-Tag: noindex, nofollow` 响应头，保留其余 rewrites 与全部安全响应头/CSP；`crawler.html` 增加 `<meta name="robots" content="noindex, nofollow">`；
  2. 重写 `robots.txt` 显式允许 Googlebot、Bingbot、Baiduspider、Bytespider、Sogou web spider、YisouSpider、360Spider、OAI-SearchBot、GPTBot、ChatGPT-User、ClaudeBot、Claude-SearchBot、PerplexityBot、Google-Extended、Applebot、Applebot-Extended 与通用爬虫，保留 `Sitemap`；新增根目录 `llms.txt` 与 IndexNow 公钥验证文件 `ac4f8d2e9b174c31a5e6d8092f7b14a2.txt`；
  3. 优化 `index.html` 的 title/description/keywords/robots、OG/Twitter 与 `@graph`（WebSite + WebApplication + FAQPage），修正 noscript 唯一 H1 与 `.brand-mark` alt，新增默认折叠、`data-html2canvas-ignore` 的「常见问题与百科入口」双语区块，并在 `style.css` 末尾补充样式；
  4. 新增 `seo-pages.css` 与 `scripts/build-seo-pages.mjs`，从 `car-database.js` 正式车数据与 `data/talents-data.js` 生成 `guide.html`、`cars/index.html`、200 个 `cars/<id>.html` 与全量 `sitemap.xml`；`package.json` 增加 `build:seo`，`scripts/update.mjs` 在 Step 4 后自动重建 SEO 页面；
  5. `sw.js` 缓存递增至 `calc-shell-v126`（不预缓存车型页）；`README.md` 补充在线攻略、车型目录与直达车型参数链接。
- 涉及文件：`vercel.json`、`crawler.html`、`robots.txt`、`llms.txt`、`ac4f8d2e9b174c31a5e6d8092f7b14a2.txt`、`index.html`、`style.css`、`seo-pages.css`、`scripts/build-seo-pages.mjs`、`package.json`、`scripts/update.mjs`、`sw.js`、`README.md`、`guide.html`、`cars/**`、`sitemap.xml`、`LOG.md`、`LOG-INDEX.md`。
- 验证：`node --check`（`sw.js`、`scripts/update.mjs`、`scripts/build-seo-pages.mjs`）通过；静态校验脚本核验 203 个 HTML 的 title/description/canonical/OG、唯一 H1、JSON-LD 解析、零内联 JS/事件属性、零 `<select>`、首页 6 条 FAQ 与 JSON-LD 逐条一致、200 个车型页与 203 条 sitemap URL 完整；`vercel.json`/`package.json` 合法，`robots.txt`、`llms.txt` 与 IndexNow key 校验通过；未改动计算/交互逻辑与 PC 双列结构。

## 2026-12-15 补充 Bing 站长验证标签

- 改动：在 `index.html` `<head>` 添加 Bing Webmaster Tools 验证标签 `<meta name="msvalidate.01" content="59F7DFC5449ED47D08903126A0E878D2" />`，并递增 `sw.js` 缓存至 `calc-shell-v127`。
- 涉及文件：`index.html`、`sw.js`、`LOG.md`、`LOG-INDEX.md`。

## 2026-12-15 补充百度根域名站长验证标签

- 改动：在 `index.html` `<head>` 保留原 `www` 验证串的同时，追加不带 `www` 主域名 `https://aceracercalc.top` 的百度验证标签 `<meta name="baidu-site-verification" content="codeva-dRHLDQYazh" />`，并递增 `sw.js` 缓存至 `calc-shell-v128`。
- 涉及文件：`index.html`、`sw.js`、`LOG.md`、`LOG-INDEX.md`。

## 2026-12-15 分享品牌词统一、选车动态 SEO 与爬虫入口零缓存

- 改动：
  1. `csp-scripts/index-11.js` 纯文本分享导出（先机汇能 / 辅助供能）末尾品牌词统一为「🔗 by Vanem - 王牌竞速芯片计算器 · aceracercalc.top」/「🔗 by Vanem - Ace Racer Chip Calculator · aceracercalc.top」，保持长截图导出画布逻辑不变；
  2. `csp-scripts/index-08.js` 新增 `_syncDynamicSeo(car)`，在选车、带配置分享链接载入、取消选车与 `csp-scripts/index-11.js` 切语言时动态同步 / 恢复 `document.title`、`meta[name="description"]`、`meta[property="og:title"]` 与 `#carImage` alt（不修改 canonical）；
  3. `vercel.json` 在 `/(.*)` 规则之前新增 `/(robots\\.txt|sitemap\\.xml|llms\\.txt)` 的 `Cache-Control: public, max-age=0, must-revalidate` 响应头，保留原有 rewrites、CSP 与安全头；
  4. `sw.js` 缓存递增至 `calc-shell-v129`。
- 涉及文件：`csp-scripts/index-11.js`、`csp-scripts/index-08.js`、`vercel.json`、`sw.js`、`LOG.md`、`LOG-INDEX.md`。
- 验证：`node --check csp-scripts/index-08.js`、`node --check csp-scripts/index-11.js`、`node --check sw.js` 与 `vercel.json` JSON 校验通过；`scripts/test-ace-core.py` 与 `scripts/test-identity-sync.py` 回归通过，未改动计算逻辑、UI 样式与 PC 双列布局。

## 2026-12-15 全仓文档与更新 Skill 深度审计与实证更新

- 改动：
  1. 重写 `.agents/skills/ace-racer-update/SKILL.md` 并同步工作区副本 `E:\WorkSpace\.agents\skills\ace-racer-update\SKILL.md`：修正图片映射已迁移至 `cdn-icons.js`（`_CAR_IMG`/`_ICONS`）、补全 `scripts/update.mjs` Step 4.5 自动执行 `scripts/build-seo-pages.mjs` 与裁决后重跑流程、`UPCOMING_CARS` 以 `extract-cars.js` 为准且不进入静态 SEO 页、`update.mjs` 的 `--from`/`--cdn-only` 与 `update/`、`updata/`、`data/` 候选源及新旧 `single-*` 布局；按当前源码修正脚本规则（`init_ratio` 25 辆、别名 98 条、`assist_charge` 48/48 辅助位、`release_at` 主排序 + `added_at` 次排序、`nitro_charge` 新正则、SP 默认循环 1 次等）；更新 Git 规则与 `AGENTS.md` 2026-12-09 直接推送授权一致并改为显式 `git add` 目标文件；刷新 6.3 缓存（`calc-shell-v129`、不把 `cars/*.html` 放入 `PRECACHE`）与图标双层兜底机制说明；补全第 9 节文件表（`cdn-code.mjs`、`build-seo-pages.mjs`、`cdn-icons.js`、`talents-data.js`、三个 Playwright 脚本、`sw.js`、`vercel.json`、公开守卫）与 `sync-skill.sh` 默认目标说明；澄清 2.1 的 6 辆大招面板「大招充能」与通用模板句 188/200 辆、辅助位 3 辆例外；消除圣骑士裁决示例矛盾；
  2. 更新 `AGENTS.md`：补充 SEO/GEO 模块（`llms.txt`、`robots.txt`、`sitemap.xml`、`seo-pages.css`、`guide.html`、`cars/`、`build:seo`、首页 `.seo-faq-section` 与 `_syncDynamicSeo` 不改 canonical、分享品牌词）、`sw.js` 递增与不预缓存 `cars/*.html` 规则、三个 Playwright 回归/截图脚本、显式暂存与公开守卫禁用路径清单、目录模块速查，并把双列实测基准更新为 1134px vs 1140px；
  3. 重写 `UI-SPEC.md` 至 v2.7 (2026-12-15)：补充 `seo-pages.css` 与 `csp-scripts/index-*.js` 范围、当前深浅双套 Token 与 `--acc-ink`/`--surface-drop`/`--surface-glint`/`--surface-shadow`/`--raise` 等、卡片材质与无全局 `backdrop-filter`、Playwright 实测双列高度基准、`__pvMorph` 的 `fromZero`/`kids` 可含自身/240~420ms/减弱动效与视口判断、赋能核心/次要互斥与精确 Toast、实际响应式断点、背景图实现 `.ui-switch`、分段器药丸规范与 `.seo-faq-section` 复用规范；
  4. 更新 `README.md`：实测 200 辆正式车、48 辆辅助位全部具备 `assist_charge`、10 颗已实装 + 1 颗预告芯片（按核心/车姬/至尊/超频顺序）、24 项赋能、排序口径、导出品牌词、选车动态标题、`guide.html`/`cars/`/`sitemap.xml`/`llms.txt`/`.seo-faq-section` 与 `npm run build:seo` 本地构建说明，并补充文档导航链接；
  5. 更新 `PRODUCT.md` 补充指南与车型目录核心产品面及同源一致性要求；刷新 `DOCS_INDEX.md` 日期/用途/阅读时机并补充 `llms.txt` 关系说明；刷新 `.agents/INDEX.md`、`.agents/skills/INDEX.md`、`.agents/skills/ace-racer-update/INDEX.md` 状态与路径。
- 涉及文件：`.agents/skills/ace-racer-update/SKILL.md`、`E:\WorkSpace\.agents\skills\ace-racer-update\SKILL.md`、`AGENTS.md`、`UI-SPEC.md`、`README.md`、`PRODUCT.md`、`DOCS_INDEX.md`、`.agents/INDEX.md`、`.agents/skills/INDEX.md`、`.agents/skills/ace-racer-update/INDEX.md`、`LOG.md`、`LOG-INDEX.md`。
- 验证：只读 Node 实测 `CAR_DATABASE` 200 辆、`init_ratio` 25 辆、`assist_charge` 48 辆（48 辆辅助位全量）、别名 98 条、`talents` 24 项、`CHIP_REGISTRY` 11 项（10 实装 + 1 `comingSoon`）、`cars/` 201 个 HTML（含 `index.html`）、`sitemap.xml` 203 条 URL 且无预告车；Playwright 实测 1440×900 默认左列 1134px vs 右列 1140.1px、850px 双列 / 849px 单列与赋能面板 460/400px；校验全部文档相对链接存在、仓库外 SKILL 副本与仓库内 SHA256 一致、`git status` 仅文档改动，未改业务代码、未执行 commit/push。

## 2026-12-15 恢复固定单一标题、全站 Bug 审计与 SaltUI 通透玻璃胶囊（SW v130）

- 改动：
  1. 恢复固定单一页面标题：删除 `csp-scripts/index-08.js` 的 `__seoBase` / `_syncDynamicSeo` 动态改写逻辑，改为仅同步 `#carImage` alt 的 `_syncCarImageAlt(car)`；删除 `csp-scripts/index-11.js` 与 `csp-scripts/index-03.js` 中随语言切换改写 `document.title` 的代码；保证选车、切车、清空、`?car=`、切换语言时 `<title>`、`meta[name="description"]`、`meta[property="og:title"]` 与 `canonical` 始终固定为 `index.html` 原值；
  2. 修复车辆本地兜底图路径：`scripts/extract-cars.js` 生成 `asset_dir` 时将 Windows 非法文件名字符 `<>:"/\|?*` 替换为 `_`，并同步修正 `car-database.js` 中 12068 柯尼塞格 One:1 的 `asset_dir` 为 `assets/柯尼塞格 One_1_12068`，与仓库实际目录一致；同时修复 `csp-scripts/index-11.js` 的 `loadConfigFromUrl` 将 `?s=` 中 `support` 模式回退为 `solo` 的白名单缺项，并移除选车链接分支里与 `initApp` 重复的 `pageshow` 监听；
  3. `.ds-dock` 重塑为 SaltUI 标准/通透玻璃：暗/浅双模式改用 13%–20% / 17%–30% 高通透微渐变基底，`::after` 改为 1.2px 45° 对角棱镜高光环（`mask-composite: exclude`），新增 `--dock-text-shadow` / `--dock-dot-shadow` 可读性保护与清透选中胶囊；`view.js` 优化 `capsuleMap` 曲线（bezel `Math.min(22, r * .92)`，中心平坦、外缘曲率集中）与单通道 `feDisplacementMap scale="-24"`，`ds-lg-refract .ds-dock::before` 降为 `blur(1.4px) saturate(1.85)`（实测 RGB 色散方案会产生背景彩边拖影故未采用）；保留 performance-mode、reduced-transparency、diag-nodock、`.lt-snap-body` 与隐藏/宽度联动降级；
  4. 更新 `AGENTS.md`、`README.md`、`UI-SPEC.md`（v2.8 新增 Dock 玻璃规范）、`.agents/skills/ace-racer-update/SKILL.md` 与工作区副本；
  5. `sw.js` 缓存递增至 `calc-shell-v130`。
- 涉及文件：`csp-scripts/index-03.js`、`csp-scripts/index-08.js`、`csp-scripts/index-11.js`、`style.css`、`view.js`、`scripts/extract-cars.js`、`car-database.js`、`sw.js`、`AGENTS.md`、`README.md`、`UI-SPEC.md`、`.agents/skills/ace-racer-update/SKILL.md`、`E:\WorkSpace\.agents\skills\ace-racer-update\SKILL.md`、`LOG.md`、`LOG-INDEX.md`。
- 验证：31 个 JS/MJS `node --check` 全通过；`sw.js` PRECACHE 74 项全部存在，207 个 HTML 本地 href/src/CSS url 与 `_ICONS`/`_CAR_IMG`/`bili-url-mapping.json`/`index-bindings.js` 兜底路径全部可达，`sitemap.xml` 203 条 URL 与 200 个车页一致，`vercel.json`/`robots.txt` 校验通过；`scripts/test-ace-core.py`、`scripts/test-identity-sync.py` 通过；Playwright 本地 HTTP 全交互回归（含标题固定、三模式、多次切车、芯片/赋能、导出品牌词、主题与语言切换、移动端、静态 SEO 页、Dock 隐藏/降级/滤镜尺寸同步）零 pageerror、零 console.error、零 404；未执行 commit/push。

## 2026-12-15 恢复饱满胶囊立体感：曲面透镜折射与柱面玻璃阴影（SW v131）

- 改动：
  1. `view.js` 的 `capsuleMap` 恢复饱满水滴透镜弧面：bezel 改为 `Math.min(24, r * 0.96)`，折射曲线改为 `0.72 * (tt * tt * (3 - 2 * tt)) + 0.28 * tt`（平滑延伸进边缘 20px+，中心仍 0 畸变），SVG `feDisplacementMap scale` 调整为 `"-28"`；
  2. `style.css` 重塑 `.ds-dock` 立体体块：暗/浅模式 `--glass-tint` 改为纵向柱面受光渐变（暗色顶亮底沉、浅色清润亮面），`--glass-body-shadow` 增加多层内阴影（顶部受光 + 底部厚度暗槽 + 内部柔光）与外投影；`::after` 高光环改为 `padding: 1px`，暗色峰值 `.48` / 浅色 `.78` 柔化去白线感；通用回退层 `backdrop-filter` 调至 `blur(16px) saturate(1.9)`，Chromium 折射层 `::before` 调至 `url(#ds-lg-filter) blur(5.5px) saturate(1.9)`；
  3. `sw.js` `CACHE_NAME` 递增至 `calc-shell-v131`，同步更新 `AGENTS.md`、`UI-SPEC.md`、`.agents/skills/ace-racer-update/SKILL.md` 与工作区外副本。
- 涉及文件：`style.css`、`view.js`、`sw.js`、`AGENTS.md`、`UI-SPEC.md`、`.agents/skills/ace-racer-update/SKILL.md`、`E:\WorkSpace\.agents\skills\ace-racer-update\SKILL.md`、`LOG.md`、`LOG-INDEX.md`。
- 验证：`node --check`（`view.js`、`sw.js`、`v4.js`、`community-plans.js`）通过；`scripts/test-ace-core.py`、`scripts/test-identity-sync.py` 通过；无头 Chrome 实测 `body.ds-lg-refract` 生效、`#ds-lg-filter` 挂载，暗/浅双模式与 `.is-active` 截图输出至 `.agent_tmp/capsule-dark.png`、`capsule-light.png`、`capsule-page.png`、`capsule-active.png`，零 pageerror；未执行 commit/push。

## 2026-12-15 校准 Dock 液态玻璃折射模糊度至黄金平衡（SW v132）

- 改动：在保留饱满端帽折射曲率与柱面立体阴影的基础上，将 `style.css` 中 `body.ds-c.ds-lg-refract .ds-dock::before` 的 `backdrop-filter` 从 `blur(5.5px)` 校准为 `blur(2.8px) saturate(1.9)`（通用回退层同步调至 `blur(12px) saturate(1.9)`），兼顾折射纹理可见度与玻璃柔焦厚度；同步更新 `sw.js`（`calc-shell-v132`）、`AGENTS.md`、`UI-SPEC.md`、双端 `SKILL.md`、`LOG.md` 与 `LOG-INDEX.md`。
- 涉及文件：`style.css`、`sw.js`、`AGENTS.md`、`UI-SPEC.md`、`.agents/skills/ace-racer-update/SKILL.md`、`E:\WorkSpace\.agents\skills\ace-racer-update\SKILL.md`、`LOG.md`、`LOG-INDEX.md`。

## 2026-12-16 手机 Chrome Dock 防闪烁、首页 FAQ 动画与百科/赛车目录/详情页重设计（SW v133）

- 改动：
  1. 修复手机端 Chrome 滚动 Dock 闪现模糊遮罩：`view.js` 的 `resize` 监听仅在 `window.innerWidth` 变化时移出 `ds-lg-refract`（过滤地址栏收展引发的纯高度变化），并在 `style.css` 为 `body.ds-c.ds-lg-refract .ds-dock::before` 增加 `overflow: hidden; transform: translateZ(0)`；
  2. 修复首页 `.seo-faq-details` 展开/收起动画：`v4.js` 改为遍历全部 `.tutorial-details` 节点并绑定 `__pvMorph`，`style.css` 同步限定无 JS 回退关键帧；
  3. 全面重设计静态页面与交互（`seo-pages.css`、`seo-pages.js`、`scripts/build-seo-pages.mjs` 并重新生成 `guide.html`、`cars/index.html`、200 辆正式赛车详情页与 `sitemap.xml`）：注入 `@fontsource/noto-sans-sc` 字体、统一按钮圆角为 `14px`（`--r-md`）、将指南三/四节表格改为手机端卡片式栈表（零横向滚动）、为特殊芯片/赋能/槽位/定位/专精与车辆补齐 CDN+本地双层图片、目录卡片改为右上角前半车身柔光浮现、车辆详情页直接复用主站 `.car-hero`/`.car-stage` 描边大字与聚光舞台并收敛空白特性卡片；
  4. `sw.js` 递增至 `calc-shell-v133`，同步更新 `UI-SPEC.md`、`AGENTS.md`、`LOG.md` 与 `LOG-INDEX.md`。
- 涉及文件：`view.js`、`v4.js`、`style.css`、`sw.js`、`seo-pages.css`、`seo-pages.js`、`scripts/build-seo-pages.mjs`、`guide.html`、`cars/*.html`、`sitemap.xml`、`UI-SPEC.md`、`AGENTS.md`、`LOG.md`、`LOG-INDEX.md`。
- 验证：`npm run build:seo` 重建 202 个 HTML 与 `sitemap.xml`（203 条 URL）；202 页静态 HTML / JSON-LD / CSP / 零 `<select>` / 本地资源兜底路径全部 0 错误；`node --check` 与 `scripts/test-ace-core.py`、`scripts/test-identity-sync.py` 通过；Playwright 桌面 1440×900 与手机 375×812 实测 Dock 防抖、FAQ 开合、目录筛选、图片加载及截图复核全部通过。

## 2026-12-16 提亮目录卡片车漆并复用计算器选车整页动态背景（SW v134）

- 改动：
  1. 提亮赛车目录卡片前半车身展示：[seo-pages.css](seo-pages.css) 将 `.car-card-ghost-img` 静态不透明度从 `.44` 提至 `.90`（悬停 `1.0`）、外露区渐隐遮罩改为 `0%–44%` 全实显并在左侧与底边柔和溶出，并新增左侧仅覆盖文字区的 `.car-card::before` 微暗保护层，保留鲜明真实车漆且保证左侧标题对比度；
  2. 车辆详情页整页复用计算器选车背景：在 `scripts/build-seo-pages.mjs` 为带 `quality` 属性的车页注入 `<div class="seo-ambient"><canvas id="seoAmbientCanvas">`，[seo-pages.css](seo-pages.css) 对齐 `style.css` 深色模式纯黑 `#000000` 基底、质感噪点层、品质十六进制强调色（`#ffbf2e` / `#b77bff` / `#4aaeff` / `#3ccf84`）与半透玻璃舞台面板，[seo-pages.js](seo-pages.js) 复刻 `view.js` 同源 200px 缩略模糊 + 1.7× 饱和度环境光画布渲染；
  3. 在 `.agents/skills/ace-racer-update/SKILL.md`（及工作区副本）第 9 节文件表补齐 `seo-pages.css` 与 `seo-pages.js`，并同步递增 `sw.js` 至 `calc-shell-v134`、更新 `UI-SPEC.md` 与 `AGENTS.md`。
- 涉及文件：`seo-pages.css`、`seo-pages.js`、`scripts/build-seo-pages.mjs`、`cars/*.html`、`sw.js`、`UI-SPEC.md`、`AGENTS.md`、`.agents/skills/ace-racer-update/SKILL.md`、`E:\WorkSpace\.agents\skills\ace-racer-update\SKILL.md`、`LOG.md`、`LOG-INDEX.md`。

## 2026-12-16 详情页接入全量技能/被动/档案数据、计算器跳转与目录交互精修（SW v135）

- 改动：
  1. 新增 `scripts/sync-car-wiki.mjs` 并从 `E:\AceRacer\RECA-private\deploy\community-export\26-12-11_29949296_android`（含本地 `data/26-07-15_29734784_android/full/vehicles/` 对 `10037` 的兜底）为全部 200 辆正式车抽取全量技能、Lv.1→Lv.10 成长、20 辆 SP 技能、被动特性、面板数值（自动将 `参数 XXXX` 条件挂入对应项）、清理后检验报告、获取途径、过滤后的正式车相克互链与车厂故事至 `data/car-wiki.json`（列入 `.vercelignore`，严格排除 `UPCOMING_CARS`）；
  2. 更新 `scripts/build-seo-pages.mjs`、`seo-pages.css`、`seo-pages.js`：在 `cars/<id>.html` 渲染完整技能/SP/被动/面板/档案/故事结构，并补充 PC 端玻璃卡片指针「手电筒打光 + 1.5px 镜面边框高光」；目录与详情页芯片槽位改用 `v4.js` `CHIP_IMG['1d'~'5d']` 纯形状透明抠图；赛车目录筛选条默认收起并新增平滑展开/计数角标；
  3. 修改 `csp-scripts/index-08.js` 选车绿色提示框内的「详细车辆技能参考」超链接指向本站 `cars/<id>.html`（未上线预告车回落 `cars/`），同步递增 `sw.js` 至 `calc-shell-v135` 并更新文档。
- 涉及文件：`scripts/sync-car-wiki.mjs`、`data/car-wiki.json`、`scripts/build-seo-pages.mjs`、`seo-pages.css`、`seo-pages.js`、`csp-scripts/index-08.js`、`cars/*.html`、`.vercelignore`、`sw.js`、`UI-SPEC.md`、`AGENTS.md`、`.agents/skills/ace-racer-update/SKILL.md`、`E:\WorkSpace\.agents\skills\ace-racer-update\SKILL.md`、`LOG.md`、`LOG-INDEX.md`。

## 2026-12-16 详情页原技能置顶、接入游戏技能透明图标与图床双层兜底、桌面展台放大及去噪精简（SW v136）

- 改动：
  1. 接入全量官方游戏技能图标与双层兜底：`scripts/sync-car-wiki.mjs` 从导出包抽取全部 200 辆正式车大招/SP/被动及 Lv.2/3/6/8 套件图标（去重拷贝 583 张 PNG 至 `data/icon/skills/`），运行 `upload-bili.mjs` 全量上传至 B 站图床（累计 879 条映射 / 679 个 Icons）并通过 `scripts/update.mjs --cdn-only` 重建 `cdn-icons.js` 与静态页面；同时增强 `seo-pages.js` 在初始化时补扫已提前失败的 `img[data-local-src]`，确保即便首屏 `loading="eager"` 大图在 `defer` 脚本加载前失败也能 100% 自动切回仓库本地路径；
  2. 重排详情页信息优先级与去噪设计：`scripts/build-seo-pages.mjs` 参考 RECA 情报站优先级与 `impeccable` `distill/clarify` 精简准则重构，将「车辆原技能与内嵌面板」提至详情页首块，随后依次排列核心充能、底盘规格与相克、车厂故事、FAQ 与同定位对比；移除技能卡彩色胶囊、假编号及各区块冗余解释段落，修复 `ICONS.zap` 未定义导致的 `undefined` 缺陷并清除无额外自充车辆的空字段废话；
  3. 放大桌面端车身舞台：`seo-pages.css` 将 `.car-detail-hero` 调整为 `1.24fr : 0.92fr`、`.seo-car-stage` 最低高 `360px`、`.seo-car-render` 放宽至 `min(98%, 590px)` / `max-height: 315px`，递增 `sw.js` 至 `calc-shell-v136` 并同步更新文档。
- 涉及文件：`scripts/sync-car-wiki.mjs`、`data/car-wiki.json`、`data/icon/skills/*`、`data/bili-url-mapping.json`、`cdn-icons.js`、`scripts/build-seo-pages.mjs`、`seo-pages.css`、`seo-pages.js`、`guide.html`、`cars/*.html`、`sw.js`、`UI-SPEC.md`、`AGENTS.md`、`.agents/skills/ace-racer-update/SKILL.md`、`E:\WorkSpace\.agents\skills\ace-racer-update\SKILL.md`、`LOG.md`、`LOG-INDEX.md`。
- 验证：全 202 页静态 HTML 审计（含 1,220 处技能/套件图 CDN + 本地回退校验）0 错误；`test-ace-core.py`、`test-identity-sync.py` 通过；Playwright 桌面 1440×900 与手机 375×812 实测 `cars/12095.html`（70 图）、`cars/10022.html`（69 图）、`cars/index.html`（1,808 图）、`guide.html`（34 图）及拦截 `hdslb.com` 回退测试全部 0 裂图、0 横向溢出，并完成截图目视确认。

## 2026-12-16 技能词条点击浮层、图文等高内部滚动相克卡及去除车厂故事左竖线（SW v137）

- 改动：
  1. 词条与标签点击浮出释义气泡：`scripts/build-seo-pages.mjs` 将技能正文带下划线的 `#tips` 词条与 Hero 特性标签 `.car-tag-chip` 替换为带 `data-tip`（保留换行）的原生语义 `<button>`，移除原生 `title` 干扰；`seo-pages.js` 新增单例点击释义气泡 `initTipPopover()`，支持上下自动避让定位、Esc/空白关闭及滚动超出触发视口才隐藏的平滑跟随；`seo-pages.css` 配置磨砂玻璃悬浮层 `.seo-tip-popover`；
  2. 相克与被克制关系升级为等高带车图滚动列表：在 `scripts/build-seo-pages.mjs` 与 `seo-pages.css` 将相克链接重构为「车身缩略图（CDN+本地双层兜底）+ 车名 + 定位品质」双列/单列卡片网格 `.restraint-car-card`，桌面端通过 `.specs-restraint-card > .restraint-scroll-body` 锁死高度与左卡「底盘性能与检验规格」完全等高并内嵌细滚动条，手机端限制合理最大高度；
  3. 取消车厂故事嵌套卡片与左侧竖线：移除 `.story-quote` 内套底框与左边框，改为直铺卡片内部的通透 `.story-text` 排版；递增 `sw.js` 至 `calc-shell-v137` 并更新相关文档。
- 涉及文件：`scripts/build-seo-pages.mjs`、`seo-pages.css`、`seo-pages.js`、`cars/*.html`、`sw.js`、`UI-SPEC.md`、`AGENTS.md`、`.agents/skills/ace-racer-update/SKILL.md`、`E:\WorkSpace\.agents\skills\ace-racer-update\SKILL.md`、`LOG.md`、`LOG-INDEX.md`。
- 验证：`node --check sw.js`、`node --check seo-pages.js`、`test-ace-core.py`、`test-identity-sync.py` 全部通过；Playwright 桌面 1440×900 与手机 375×812 实测 `12095` 词条与标签气泡正常开启/关闭且全在视口内、`#sec-specs` 左右卡等高 `570px / 570px`、`10039`（25 辆相克）内部平滑滚动且无破损图、`story-text` 零左边框，截图复核通过。

## 2026-12-16 拆除详情页车模展示外框卡片、手机全幅放大并接入 51 家自适应色调厂商车标（SW v138）

- 改动：
  1. 拆除车模展示外框卡片与手机端全幅放大：`seo-pages.css` 移除 `.car-detail-hero` 的底色/边框/阴影，使其直接悬浮于全页 `#seoAmbientCanvas` 环境光与地面聚光上，并从 `seo-pages.css` 与 `seo-pages.js` 鼠标手电筒边框列表中剔除 `.car-detail-hero`；手机端（`<= 980px` / `<= 760px`）采用负边距全幅出血舞台与 `1.15×` 缩放，桌面端放宽至 `1.28fr : 0.92fr`；
  2. 全量接入 51 家厂商车标与双层兜底：收集 49 个车标源并补充 `simple-icons` 的「宾利」「本田」透明矢量 PNG 至 `data/icon/brands/`，采用严格透明度边界阈值裁切对齐（修复 `brand_48.png` 腾势右侧低透明噪点导致偏斜的问题），全量上传至 B 站 CDN（累计 930 条映射 / 730 个 Icons）并重建 `cdn-icons.js` 与静态页；在 `scripts/build-seo-pages.mjs` 与 `seo-pages.css` 按色度与亮度区分 20 个纯单色暗标（`.is-brand-mono` 银白质感）与 31 个彩色金属徽章（`.is-brand-color` 微光护边），同时挂载于 Hero 厂商胶囊与 `#sec-story` 车厂详情抬头；
  3. 递增 `sw.js` 至 `calc-shell-v138`，同步更新 `UI-SPEC.md`、`AGENTS.md`、双端 `SKILL.md`、`LOG.md` 与 `LOG-INDEX.md`。
- 涉及文件：`data/icon/brands/*`、`data/bili-url-mapping.json`、`cdn-icons.js`、`scripts/build-seo-pages.mjs`、`seo-pages.css`、`seo-pages.js`、`cars/*.html`、`sw.js`、`UI-SPEC.md`、`AGENTS.md`、`.agents/skills/ace-racer-update/SKILL.md`、`E:\WorkSpace\.agents\skills\ace-racer-update\SKILL.md`、`LOG.md`、`LOG-INDEX.md`。
- 验证：全 200 辆车页品牌标签审计（`400` 个标签，含 CDN 与本地兜底路径）0 错误；Playwright 校验 `12095` 无外框渲染（桌面 `633×286`、手机全幅 `431×195`，0 横向溢出）、`12086`/`12075`/`12096` 车标 0 破损并完成截图复核；`node --check` 与 `test-ace-core.py`、`test-identity-sync.py` 全部通过。

## 2026-12-16 车厂故事抬头重构为大图徽章堆叠样式（SW v139）

- 改动：
  1. 重构 `#sec-story` 车厂抬头排版：`scripts/build-seo-pages.mjs` 移除卡片内重复小尺寸 `.story-brand-bar`，将厂牌图标直接提至章节抬头 `.story-hero-head`（`.story-emblem` 柔和径向光晕底座 + `54px` 桌面 / `46px` 手机高徽章 + `.story-title-stack`「制造厂商」眉标与加粗品牌大标题 `h2.story-brand-title`），下方 `.card` 仅展示简洁连贯的品牌故事正文；
  2. 递增 `sw.js` 至 `calc-shell-v139`，同步重建 `cars/*.html` 并更新 `UI-SPEC.md`、`AGENTS.md`、双端 `SKILL.md`、`LOG.md` 与 `LOG-INDEX.md`。
- 涉及文件：`scripts/build-seo-pages.mjs`、`seo-pages.css`、`cars/*.html`、`sw.js`、`UI-SPEC.md`、`AGENTS.md`、`.agents/skills/ace-racer-update/SKILL.md`、`E:\WorkSpace\.agents\skills\ace-racer-update\SKILL.md`、`LOG.md`、`LOG-INDEX.md`。
- 验证：`node --check sw.js`、`node --check seo-pages.js`、`test-ace-core.py`、`test-identity-sync.py` 及全 200 辆车 HTML 审计通过；Playwright 桌面/手机实测 `12050`（法拉利 `36×54` 桌面 / `36×46` 手机）、`12095`（布加迪 `101×54`）、`12086`（奥迪 `128×54`）车标加载完整且 0 横向溢出。

## 2026-12-16 全站滑出抽屉、目录景深、平衡演进、获取/品级素材上线、交互审计清零与全量包差分 Skill 升级（SW v146）

- 改动：
  1. 全站左侧玻璃滑出抽屉上线：新增 `site-drawer.css` / `site-drawer.js`，主站 `index.html` 与静态 SEO 页共用；「偏好与链接」置顶卡片（主站注入 `#authorMenu`，静态页无该菜单时隐藏）+ 计算器三模式直达 + 赛车目录定位筛选/搜索 + 使用指南章节；4 张 `.sd-section` 各自拥有独立坐标系指针柔光与 1.5px 镜面边框高光，性能模式与 `prefers-reduced-motion` 自动关闭；移动端/触控屏打开抽屉时仅聚焦抽屉容器、不自动聚焦搜索框弹出软键盘；`build-seo-pages.mjs` 生成与计算器选车同序的 `data/drawer-cars.js`（`window.__DRAWER_CARS`）；
  2. 赛车目录卡片景深、统一排序与三端均衡：`cars/index.html` 改为按计算器 `sortCarsByAdded()` 同款顺序（`release_at` 降序 → `added_at` 降序 → `id` 降序）直排全部 200 辆车（不再按 4 个定位割裂分组）；`.car-card` 建立 `.car-card-scrim` → `.car-card-tags`（单行不折行）/ `.car-card-mid` → `.car-card-ghost`（右上角前半车身，车头清晰不虚化）→ 标题/链接热区的层级，Desktop 3 列、Tablet 600–1024px 2 列、Mobile ≤599px 1 列大车图；Hero 背景图在桌面/平板/手机全断点明确右对齐（`object-position: right center`）且小屏提亮通透；
  3. 静态页顶栏与吸顶导航清透毛玻璃化：`.seo-topbar` 使用 `rgba(12,15,22,.42)` + `blur(26px) saturate(1.75)`，`.guide-toc` / `.car-quick-nav` 使用 `rgba(20,23,32,.36)` + `blur(24px) saturate(1.75)` 并与顶栏保持 8px（移动端 7px）呼吸间隔；
  4. 车辆出厂日期与 S 型平衡性调整演进：详情页接入 `.balance-origin-bar` 出厂/跨度摘要与 `.balance-flow` 左右交错阶段卡片，`.balance-flow-svg` 采用纯布局偏移坐标实时计算并绘制 `15×15` 锐利燕尾箭头，首屏刷新零等待零卡顿；
  5. 获取方式图标与官方品级徽章上线：新增 `data/icon/obtain/`（22 张官方素材：`commonnew_*.png`、`item_tag_icon_*.png`）与 `data/icon/ui/`（6 张背景/纹章素材）并全部上传 B 站 CDN（累计 958 条映射），详情页 Hero `.seo-car-stage` 右下角展示 `.car-grade-emblem` 官方品级角标（桌面 52px / 平板 44px / 手机 40px）、底盘档案区接入 `.car-acquire-pill` 带图标获取途径胶囊及玻璃态 `.seo-tip-popover` 词条释义气泡，全站 203 个 HTML 共 20,545 个 `<img>` 均具备 CDN 或内联+本地兜底；
  6. 四路 DeepSeek 交互 / 全链路审计发现的问题已全量清零；
  7. 升级 `.agents/skills/ace-racer-update/SKILL.md` 并同步 `E:\WorkSpace\.agents\skills\ace-racer-update\SKILL.md`（SHA-256 严格一致）：新增「0.5 · 全量包差分更新」总入口，明确全量包目录结构（`vehicles/`、`chips/`、`talents/`、`balance/balance.json`、`rk-assets/`）与 5 项差分检测及闭环发布链路，第 9 节文件表刷新为 `calc-shell-v146`；
  8. 文档同步：`AGENTS.md` 补齐抽屉、静态百科生成机制与素材目录；`UI-SPEC.md` 升级 v3.0 并新增第九章「全站抽屉与静态 SEO 深度组件规范」；`README.md` 与 `llms.txt` 补充出厂日期、平衡调整历史、获取方式与品级标签、全站抽屉与本地产物说明；`sw.js` 当前 `CACHE_NAME = 'calc-shell-v146'`。
- 涉及文件：`site-drawer.css`、`site-drawer.js`、`view.js`、`index.html`、`seo-pages.css`、`seo-pages.js`、`scripts/sync-car-wiki.mjs`、`scripts/build-seo-pages.mjs`、`cdn-icons.js`、`data/bili-url-mapping.json`、`data/car-wiki.json`、`data/drawer-cars.js`、`data/icon/obtain/`、`data/icon/ui/`、`guide.html`、`cars/index.html`、`cars/*.html`、`sitemap.xml`、`sw.js`、`AGENTS.md`、`UI-SPEC.md`、`README.md`、`llms.txt`、`.agents/skills/ace-racer-update/SKILL.md`、`E:\WorkSpace\.agents\skills\ace-racer-update\SKILL.md`、`LOG.md`、`LOG-INDEX.md`。
- 验证：多轮 Playwright 桌面/平板/手机全视口实景校验与坐标/焦点/兜底核验脚本、全量 `node --check`、`test-ace-core.py`、`test-identity-sync.py` 与 `gitleaks` / 公开仓库防呆校验全部通过。

## 2026-12-16 主站顶栏重构与侧边栏整合、平板获取图标放大及配合克制多列布局（SW v147）

- 改动：
  1. 主站顶栏右上角替换为按序排布的「**使用指南** (`guide.html`) → **赛车目录** (`cars/index.html`) → **主题切换** (`#themeBtn`)」，链接附带 `target="_self"` 避开 `<base target="_blank">`，与 `#authorBtn` 保持统一 `38×38px` 圆形纯图标毛玻璃样式（桌面与移动端均只展示图标，保留无障碍隐藏文本、悬停 `title` 与深浅色适配）；
  2. 将原顶栏 `#profileBtn`（个人信息）与 `#langToggleBtn`（切换语言）通过 `#sdStagingSlot` 无缝迁入左侧滑出抽屉 `#siteDrawer`：`#profileBtn` 置于抽屉最上方展示动态昵称名片卡并同步未读红点至 `#authorBtn.has-notif`（点击打开弹窗时以 `{ restoreFocus: false }` 收起抽屉），`#langToggleBtn` 固定置于抽屉最底部 `.sd-foot`（含安全区留白与指针打光），保留全部既有 ID 契约，静态百科页自动隐藏不占位；打开抽屉时强制重置 `.sd-body.scrollTop = 0` 并仅在 `#sdCarList` 内部局部滚动定位当前车，避免选车/草稿恢复后抽屉整页被拖离顶部；
  3. 车辆详情页响应式优化（`seo-pages.css`）：平板（`≤1024px`）将 `.car-acquire-pill .acquire-pill-ico` 从 `18px` 放大至 `24px`（手机 `≤599px` 为 `22px`）；修复 `.restraint-car-grid` 在平板和手机端单行右侧大面积留白问题——平板全宽（`601–980px`）改排 `3` 列、手机端（`≤640px`）改为紧凑 `2` 列（`48×28px` 缩略图），仅 `≤330px` 极窄屏回退 `1` 列；
  4. 同步递增 `sw.js` 至 `calc-shell-v147`，更新 `UI-SPEC.md`、`AGENTS.md`、`.agents/skills/ace-racer-update/SKILL.md` 及镜像、本日志。
- 涉及文件：`index.html`、`style.css`、`site-drawer.js`、`site-drawer.css`、`seo-pages.css`、`sw.js`、`UI-SPEC.md`、`AGENTS.md`、`.agents/skills/ace-racer-update/SKILL.md`、`E:\WorkSpace\.agents\skills\ace-racer-update\SKILL.md`、`LOG.md`、`LOG-INDEX.md`。
- 验证：Playwright 1440×900 / 820×1024 / 375×812 多端实景截图与交互核验（`#profileBtn` 弹窗聚焦与昵称同步、语言切换、`24px` 平板获取图标、平板 3 列与手机 2 列配合克制布局）、`node --check`、`test-ace-core.py`、`test-identity-sync.py` 与 `gitleaks` 均通过。

## 2026-12-16 全站滚动悬浮胶囊顶栏、网站 Logo 替换与手机两字精简（SW v148）

- 改动：
  1. 主站计算器顶栏（`index.html`、`style.css`、`csp-scripts/index-bindings.js`）：参考 DeepSeek 官网实现 `position: fixed` 固定渐进顶栏；顶部未滚动时无横条背景且右侧 3 枚工具保持 `38×38px` 圆形纯图标，`.app-container` 补齐顶部内边距（桌面 62px / 移动 58px）；向下滚动（`>44px` 开启 / `<20px` 关闭滞回防抖）后 `.top-bar-inner` 以 `.34s` 缓出曲线收敛为居中毛玻璃悬浮胶囊（`720px`，将毛玻璃层移入 `::before` 伪元素作 `opacity: 0 → 1` 渐隐消闪，暗色 `rgba(20, 23, 32, .36)` + `blur(24px) saturate(1.75)` 与下方吸顶条同通透度，浅色 `.44` 白透），左侧（`≥680px`）通过 `grid-template-columns: 0fr → 1fr` 与位移淡出站点圆角 Logo 一键回顶按钮（`#topLogoBtn`：「王牌竞速计算器 / Ace Racer Calc」），右侧「使用指南」「赛车目录」以 `.3s` 平滑展开文字（手机 `≤640px` 显示两字「指南」「目录」），`#themeBtn` 全端始终保留纯图标圆钮；以 `.is-instant` 消除带锚点/`pageshow` 进入的首帧重播闪跳；
  2. 静态使用指南与赛车目录（`scripts/build-seo-pages.mjs`、`seo-pages.css`、`seo-pages.js`）：左上角 `.seo-brand` 计算器图标替换为真实圆角网站 Logo `.seo-brand-logo`（CDN + `icon-192.png` 本地兜底）；取消 `.seo-topbar` 顶部全宽横条底框，在顶部仅呈全透明分布与右侧 3 枚 `38×38px`（移动 `36×36px`）圆形 SVG 纯图标；滚动后以 `.34s` 收敛为居中 `780px` 悬浮毛玻璃胶囊（`::before` `rgba(20, 23, 32, .36)` 与下方 `.guide-toc`/`.car-quick-nav` 一致）并以 `.3s` 展开说明文字（手机 `≤640px` 显示两字「计算」「指南」「目录」），保持呼吸留白及锚点首屏 `.is-instant` 防跳变；
  3. 重建全站 `guide.html`、`cars/index.html`、200 张 `cars/*.html`、`sitemap.xml` 与 `data/drawer-cars.js`，递增 `sw.js` 至 `calc-shell-v148`，同步更新 `UI-SPEC.md`、`AGENTS.md`、`SKILL.md` 及镜像、本日志。
- 涉及文件：`index.html`、`style.css`、`csp-scripts/index-bindings.js`、`scripts/build-seo-pages.mjs`、`seo-pages.css`、`seo-pages.js`、`guide.html`、`cars/index.html`、`cars/*.html`、`sitemap.xml`、`data/drawer-cars.js`、`sw.js`、`UI-SPEC.md`、`AGENTS.md`、`.agents/skills/ace-racer-update/SKILL.md`、`E:\WorkSpace\.agents\skills\ace-racer-update\SKILL.md`、`LOG.md`、`LOG-INDEX.md`。
- 验证：Playwright 1440×900（深/浅色）与 375×812 多端顶部态/滚动悬浮态 11 张截图实测、`#topLogoBtn` 点击平滑回顶、`node --check`、`test-ace-core.py`、`test-identity-sync.py` 与 `gitleaks` 全部通过。

## 2026-12-16 主站标题一镜到底 FLIP 缩放、多端顶栏标题留白优化与编辑浮条避让（SW v149）

- 改动：
  1. 主站计算器顶栏「一镜到底」Scroll-Linked FLIP 动效（`csp-scripts/index-bindings.js`、`style.css`）：页面首屏 `.header` 的 `60×60` 站点 Logo（`.brand-mark`）与主标题 `<h1>` 在 `scrollY ∈ [0, 62]` 区间随滚动进度逐帧执行 GPU `translate3d + scale` 缩放位移（`.is-brand-morphing` 置顶，`p ≥ 0.78` 与悬浮栏 `--tb-brand-op` 交叉淡入并淡出副标题），无缝汇入顶部居中悬浮胶囊内的 `#topLogoBtn`；点击回顶支持逆向无缝复原，并在长图导出（`body.lt-snap-body`）与 `prefers-reduced-motion` 下自动退场；
  2. 平板与手机端顶栏标题自适应留白（`index.html`、`style.css`、`seo-pages.css`、`seo-pages.js`、`scripts/build-seo-pages.mjs`）：放宽顶栏品牌名展示断点，使 `≥560px` 平板端与桌面端一致显示完整「王牌竞速计算器」；在 `index.html` `#topLogoBtn` 与静态页 `.seo-brand-text` 中包裹 `.top-brand-mid` / `.seo-brand-mid`（「竞速」），使 `≤559px` 手机端滚动态精简显示「王牌计算器」（英文 `Ace Calc`），同时静态页与指南/目录页恢复顶部正常在左上角展示完整「王牌竞速计算器」（仅 `<345px` 极窄屏隐藏文字）并在下滚时平稳收拢为悬浮胶囊；
  3. 社区方案编辑悬浮条避让修复（`community-plans.css`、`community-plans.js`、`csp-scripts/index-bindings.js`）：由 `initTopBarFloat()` 同步 `body.top-bar-scrolled`，桌面端滚动态将 `.cp-editing-bar` 由 `top: 10px` 平滑下移至 `top: 70px`、抽屉开启时淡出；移动端（`≤759px`）固定 `top: 62px` 并为 `body.cp-editing-active .header` 让出 `padding-top: 62px` 且触发重算，彻底避免与顶部悬浮条和主标题文字重叠；
  4. 同步重建 `guide.html`、`cars/index.html`、`cars/*.html` 与 `sitemap.xml`，递增 `sw.js` 至 `calc-shell-v149`，更新 `UI-SPEC.md`、`AGENTS.md`、`SKILL.md` 及工作区镜像、本日志。
- 涉及文件：`index.html`、`style.css`、`csp-scripts/index-bindings.js`、`community-plans.css`、`community-plans.js`、`scripts/build-seo-pages.mjs`、`seo-pages.css`、`seo-pages.js`、`guide.html`、`cars/index.html`、`cars/*.html`、`sitemap.xml`、`sw.js`、`UI-SPEC.md`、`AGENTS.md`、`.agents/skills/ace-racer-update/SKILL.md`、`E:\WorkSpace\.agents\skills\ace-racer-update\SKILL.md`、`LOG.md`、`LOG-INDEX.md`。
- 验证：Playwright 1440×900 / 820×1024 / 600×900 / 375×812 / 360×800 多端校验（主站 FLIP 中程缩放与回顶复原、指南/目录原顶栏与完整/紧凑标题、编辑浮条桌面与手机防遮挡 0 报错）、全量语法与同步脚本及 `gitleaks` 全部通过。

## 2026-12-16 移动端顶栏无重排平滑收缩重构与全站零视觉妥协性能优化（SW v150）

- 改动：
  1. 移动端顶栏收缩防抖重构（`style.css`、`seo-pages.css`）：将 `.top-nav-label-wrap` / `.top-brand-mini` / `.seo-nav-label-wrap` / 移动端 `.seo-brand-mid` 从每帧触发网格轨道重算的 `grid-template-columns: 0fr → 1fr` 改为固定外盒高宽的 `inline-flex`/`inline-block` + `max-width`/`opacity`/`translateX` 平滑过渡；在手机端点位（`≤640px`）保持 `.top-bar-inner` / `.seo-topbar-inner` 与所有圆形/胶囊按钮尺寸及图标大小在滚动态与未滚动态一致，使 `::before` `backdrop-filter: blur(24px)` 仅做纯 GPU 透明度淡入而不改变图层尺寸，消除手机端下拉收缩时按钮与文字的顿挫跳动；
  2. 首屏关键路径与字体真异步加载（`index.html`、`csp-scripts/index-bindings.js`、`scripts/build-seo-pages.mjs`、`seo-pages.js`）：为 `car-database.js`、`data/talents-data.js`、`cdn-icons.js` 与底部全量脚本统一加上保持执行序的 `defer`，消除 HTML 解析阻塞；将全站 3 份 `npmmirror` 外链字体 CSS 转为 `media="print" data-async-font` + 外部脚本合规切换 `media="all"` 解除渲染阻塞；增补 `i0.hdslb.com` 预连接与首页 `.brand-mark` 本地兜底及 `decoding="async"`；
  3. Service Worker Stale-While-Revalidate 与预缓存瘦身（`sw.js`）：精简 `PRECACHE` 中重复的 `'/'` 与非首页静态页 CSS/JS（递增至 `calc-shell-v150`）；HTML 导航保留网络优先，同源 JS/CSS/图标/数据升级为 Stale-While-Revalidate（缓存秒开 + 后台静默更新）；
  4. 运行期卡顿与大列表隔离优化（`community-plans.js`、`v4.js`、`view.js`、`seo-pages.css`、`seo-pages.js`、`site-drawer.js`）：`initFingerprintAsync()` 命中 64 位缓存指纹后跳过 Canvas 2D + WebGL 上下文建置，未命中则延后至空闲调度；去除 `renderPlans()` 同期重复触发的 `_scheduleTreeLayout()`、为分段栏与树线 `resize` 补 rAF 节流并给前后台自动同步加 30s 冷却窗；`v4.js` 下拉列表车图 DOM（`decorateList()`）延迟到首次打开下拉/选车面板或浏览器空闲时机创建；`view.js` 缓存 `.ds-dock-item`、滑块填充比较与 `.tm-gauge` 初始化完成状态；赛车目录 `.car-card` 启用 `content-visibility: auto; contain-intrinsic-size: auto 296px;`，目录与抽屉搜索输入补充 `requestAnimationFrame` 合批防抖；
  5. 短时刷新保留位置、常规打开与长时重载自动回顶（`csp-scripts/index-bindings.js`、`seo-pages.js`）：利用 `navigation.type` 与 `sessionStorage` 5 分钟离开时间戳区分「短时刷新（≤5 分钟内保留原位）」与「常规打开/超过 5 分钟的长时重载（切为 `manual` 并回顶 `scrollTo(0, 0)`，完成后恢复 `auto` 兼顾锚点跳转与前进后退）」；同步修复 `measureMorph()` 重测收尾未强制落地样式导致的字体就绪时顶栏按钮文本偶发瞬闪。
  6. 侧边导航栏常驻展开与目录专属搜索（`site-drawer.js`、`site-drawer.css`）：移除「赛车目录」和「使用指南」的收起/折叠开关保持常驻展开，两板块头部整体转为可点击直达页面链接（`#sdCarsLink` / `#sdGuideLink`）并于右侧增设朝右实心小三角 `.sd-sec-go` 提示跳转，同时在「赛车目录」板块内部定位胶囊上方新增目录专属搜车框 `#sdCarSearch`（含 rAF 防抖、清除按钮与回车直达），同步补充 `.is-drop-in` 滚动态短时刷新悬浮栏轻柔下落淡入动画，并将指南页、目录页与车型详情页 `<title>` 统一重命名为主题/车名置顶加横杠清晰格式（同时优化详页车名面包屑与常见问题抬头）。
- 涉及文件：`index.html`、`style.css`、`csp-scripts/index-bindings.js`、`scripts/build-seo-pages.mjs`、`seo-pages.css`、`seo-pages.js`、`site-drawer.js`、`site-drawer.css`、`v4.js`、`view.js`、`community-plans.js`、`sw.js`、`guide.html`、`cars/index.html`、`cars/*.html`、`sitemap.xml`、`UI-SPEC.md`、`AGENTS.md`、`.agents/skills/ace-racer-update/SKILL.md`、`E:\WorkSpace\.agents\skills\ace-racer-update\SKILL.md`、`LOG.md`、`LOG-INDEX.md`。
- 验证：Playwright 桌面/平板/手机多端顶部态、中程收缩与滚动态截图实测零视觉退化、移动端顶栏切换零按钮位置跳变、`node --check` 全量、核心回归 `test-ace-core.py`、`test-identity-sync.py`、Skill SHA-256 核对及 `gitleaks` 均通过。

## 2026-12-16 详情页宽屏车身/车名一镜到底悬浮栏与全端禁用抽屉自动聚焦（SW v151）

- 改动：
  1. 车辆详情页宽屏（`≥860px` 平板横屏及桌面端）车身图与车名实时一镜到底 FLIP 飞入悬浮工具栏（`scripts/build-seo-pages.mjs`、`seo-pages.css`、`seo-pages.js`）：为详情页顶栏增加 1px 渐变竖线分隔符 `.seo-top-divider` 与弹性占位槽 `.seo-top-car-slot`（放宽滚动态胶囊最大宽度至 `960px`，内部 `#seoTopCarBtn` 展示 `54×28px` 透明车身缩略图 + 车名，`flex: none` 锁定左右导航按钮坐标，超长车名按弹性槽剩余宽度自动单行省略号以实现全程 0 推挤、0 抖动）；车辆主图 `.seo-car-render` 与 `h1` 车名在 `scrollY ∈ [24, 220]` 区间随滚动进度实时缩放平移动画（支持停在半空与随时打断回拉，`p ∈ [0.80, 1.0]` 与顶栏交叉淡入淡出交接），点击 `#seoTopCarBtn` 平滑回滚到页面顶部；重建 200 辆车静态页面；
  2. 全端禁止打开侧边栏自动选中搜索框（`site-drawer.js`）：移除 `canAutoFocusSearch()` 条件分支，`openDrawer()` 在全部桌面、平板横竖屏及手机设备上统一只聚焦抽屉外框 `#siteDrawer`，彻底消除误弹输入法软键盘；
  3. 同步递增 `sw.js` 至 `calc-shell-v151`，更新 `UI-SPEC.md`、`AGENTS.md`、`.agents/skills/ace-racer-update/SKILL.md` 及镜像、本日志。
- 涉及文件：`scripts/build-seo-pages.mjs`、`seo-pages.css`、`seo-pages.js`、`site-drawer.js`、`cars/*.html`、`sw.js`、`UI-SPEC.md`、`AGENTS.md`、`.agents/skills/ace-racer-update/SKILL.md`、`E:\WorkSpace\.agents\skills\ace-racer-update\SKILL.md`、`LOG.md`、`LOG-INDEX.md`。
- 验证：Playwright 1440×900 桌面（`12050` 法拉利 & `12075` 宾利超长车名）、900×640 平板横屏、820×1024 竖屏多端实测（半程 FLIP 停驻与中断回退、右栏导航按钮全程 `dx === 0px` 无抖动、点击 `#seoTopCarBtn` 平滑回顶及抽屉 `activeElement === 'siteDrawer'`）、全量 `node --check`、`test-ace-core.py`、`test-identity-sync.py`、Skill SHA-256 核对及 `gitleaks` 均通过。

## 2026-12-16 修复详情页上滑回顶闪烁、顶栏双影重影与车身下落滞后（SW v152）

- 改动：
  1. 彻底消除回顶闪烁与合成层切换跳变（`seo-pages.js`、`seo-pages.css`）：引入 `heroIntroLocked` / `lockHeroIntroAnim()`，在开屏 `animationend`（含 720ms 兜底）或进入滚动后永久锁定 `.car-detail-hero` 与 `.seo-car-render` 的 `animation: none`，回顶 `lin <= 0` 与重测坐标时绝不再清回 `''` 触发入场重播，并在宽屏详情页常驻 `position: relative; z-index: 60; will-change: transform, opacity;`；
  2. 消除交接双影重影（`seo-pages.css`、`seo-pages.js`）：移除 `.seo-top-car` 的 `opacity .16s ease` CSS 滞后过渡并拆分为独立的 `--seo-img-op` / `--seo-name-op`；让车名与车身在交接前（`86%` / `90%`）即已抵达零误差目标位置与字号，最后窄窗口原地零偏移互补淡入，同时以 `Math.max(targetTop, sy - y)` 钳位纵坐标禁止飞出顶栏上沿；
  3. 同步车身上滑实时落位曲线（`seo-pages.js`）：依据车身展台几何高度将车身行程起点设为 `4px`、终点延展至 `300–372px`（配 `t^1.32` 曲线）并与车名 `140–230px` 分轨完成，确保从下往上滑展台刚露出大半时车身已大尺寸及时降落展台上空；
  4. 同步递增 `sw.js` 至 `calc-shell-v152`，更新 `UI-SPEC.md`、`AGENTS.md`、`.agents/skills/ace-racer-update/SKILL.md` 及镜像、本日志。
- 涉及文件：`seo-pages.css`、`seo-pages.js`、`sw.js`、`UI-SPEC.md`、`AGENTS.md`、`.agents/skills/ace-racer-update/SKILL.md`、`E:\WorkSpace\.agents\skills\ace-racer-update/SKILL.md`、`LOG.md`、`LOG-INDEX.md`。
- 验证：Playwright 上滑全链路帧采样（含 `12095` 布加迪 Bolide 回顶、锚点 `#skill-ult` 刷新回顶及截图实测，`animAnomalies === []`）、多端 `verify_detail_morph.py`、全量 `node --check`、`test-ace-core.py`、`test-identity-sync.py`、Skill SHA-256 核对及 `gitleaks` 均通过。

## 2026-12-16 解除详情页展台层叠隔离，使车身全程凌驾悬浮栏上方（SW v153）

- 改动：
  1. 解除 `.seo-car-stage` 层叠上下文锁定（`seo-pages.css`）：移除宽屏（`@media (min-width: 860px)`）下 `body.seo-has-car-morph .seo-car-stage` 的 `isolation: isolate` 隔离限制与 `860px–980px` 继承的 `overflow: hidden` 裁剪（强制设为 `isolation: auto; overflow: visible;`），将展台聚光 `::before` 与描边大字 `::after` 置为 `z-index: 0`，使车身 `.seo-car-render` 与标题在 `.is-seo-car-morphing` 飞行态统一升至 `z-index: 60` 稳定凌驾于 `.seo-topbar`（`z-index: 50`）之上而不再被半透明胶囊压住遮挡；
  2. 同步递增 `sw.js` 至 `calc-shell-v153`，更新 `AGENTS.md`、`.agents/skills/ace-racer-update/SKILL.md` 及镜像、本日志。
- 涉及文件：`seo-pages.css`、`sw.js`、`AGENTS.md`、`.agents/skills/ace-racer-update/SKILL.md`、`E:\WorkSpace\.agents\skills\ace-racer-update\SKILL.md`、`LOG.md`、`LOG-INDEX.md`。
- 验证：Playwright 针对《梅赛德斯-AMG C 63 S Coupe》（`12037`）、《布加迪 Bolide》（`12095`）、《法拉利 SF90 XX Stradale》（`12050`）与《宾利 Flying Spur Mulliner》（`12075`）在 1440px 桌面及 900px 平板横屏多端截屏实测（`nameTruncated: false`、`navStableAfterMid: true`、`overflow: false`、`animAnomalies: []`）、`node --check sw.js`、`test-ace-core.py`、`test-identity-sync.py`、Skill SHA-256 核对及 `gitleaks` 均通过。

## 2026-12-16 目录手机端单行搜索筛选条、主站宽屏车身/标题零重影一镜到底及侧边栏通透毛玻璃重构（SW v155）

- 改动：
  1. 赛车目录手机端单行搜索筛选栏（`scripts/build-seo-pages.mjs`、`seo-pages.css`、`seo-pages.js`）：`@media (max-width: 640px)` 下将 `.dir-toolbar` 收紧为一体化单行胶囊条，`.dir-search-row` 强制 `flex-wrap: nowrap`，`#dirSearch` 在窄屏自动切换精简占位文字，`.dir-count` 在手机端隐藏（由紧邻下方实时同步的 `.car-group-count` 展示计数），`#dirResetBtn` 复用双端标签在手机端精简为 `重置`，确保默认态与开启多维筛选态全程严格单行不换行、不溢出，并重建 `cars/index.html` 与全量静态页；
  2. 计算器主站标题一镜到底去重影与选车车身/车名飞入顶栏（`index.html`、`style.css`、`csp-scripts/index-bindings.js`）：去除 `.top-brand-clip` 与 `.top-brand-mini` 的 `opacity` / `max-width` 滞后过渡并常驻合成层，在胶囊收窄动画期间实时追踪真实目标按钮屏幕坐标（前 86% 对位、后 14% 原地互补淡入），彻底消除平板横屏与桌面下主站标题重影；同时复用详情页一镜到底效果在 `#topLogoBtn` 右侧新增 `#topCarDivider` + `#topCarBtn`（`72×38px` 车身图 + 车名，`≥860px` 且已选车启用 `has-calc-car-morph` 并将胶囊放宽至 `960px`），解除 `.car-hero` / `.car-stage` 的裁剪与层叠隔离，搭配 `MutationObserver` 与 `ResizeObserver` 自动响应切车、教程条折展与中英文切换；
  3. 侧边栏通透毛玻璃与全图标视觉统一（`site-drawer.css`、`style.css`、`seo-pages.css`）：将侧边抽屉底色调整为与悬浮工具栏同源的高通透毛玻璃（深色 `rgba(20, 23, 32, .40)`、浅色 `rgba(255, 255, 255, .44)` + `blur(24px) saturate(1.75)`），减淡背景蒙层并去除拟物渐变及多余 `inset` 内高光框；将左上角 `.sd-head-badge` 尺寸统一至与右侧关闭钮 `.sd-close` 一致的 `38×38px` 扁平极简透底，将 `.sd-calc-ico` 与 `.sd-sec-ico` 统一为 `28×28px` 无边框微透方块并对齐左列基线，同步简化 `.sd-profile-avatar`；并将全站悬浮工具栏 `.is-scrolled` 态下左上角展开菜单钮（`#authorBtn` / `.seo-drawer-btn`）改为纯透明无外圈圆框裸露展示（仅桌面悬停时给轻反馈）；
  4. 同步递增 `sw.js` 至 `calc-shell-v155`，更新 `UI-SPEC.md`、`AGENTS.md`、`.agents/skills/ace-racer-update/SKILL.md` 及镜像、本日志。
- 涉及文件：`index.html`、`style.css`、`csp-scripts/index-bindings.js`、`site-drawer.css`、`scripts/build-seo-pages.mjs`、`seo-pages.css`、`seo-pages.js`、`cars/index.html`、`cars/*.html`、`sw.js`、`UI-SPEC.md`、`AGENTS.md`、`.agents/skills/ace-racer-update/SKILL.md`、`E:\WorkSpace\.agents\skills\ace-racer-update\SKILL.md`、`LOG.md`、`LOG-INDEX.md`。
- 验证：Playwright 综合验证（`360×780` / `375×812` / `1440×900` 目录搜框筛选栏、深浅双色侧边栏通透毛玻璃与统一图标截屏、`1024×768` 平板横屏及 `1440×900` 桌面主站标题与兰博基尼 Urus 车身实时 FLIP + 点击回顶）、`verify_detail_morph.py`、全量 `node --check`、`test-ace-core.py`、`test-identity-sync.py`、Skill SHA-256 核对及 `gitleaks` 均通过。

## 2026-12-16 全站悬浮工具栏同心圆角四边等距内边距校准（SW v156）

- 改动：
  1. 统一四边等距同心圆角内边距（`style.css`、`seo-pages.css`）：将主站 `.top-bar.is-scrolled .top-bar-inner`（原 `6px 8px`）与静态页 `.seo-topbar.is-scrolled .seo-topbar-inner`（原 `6px 10px`）均校准为四边严格相等的 `padding: 6px;`（按钮间距同步 `6px`，并将静态页 `.seo-drawer-btn` 设为同高 `36×36px`）；移动端（`≤640px` / `≤760px`）同步统一为 `padding: 5px;`（按钮同高 `34px`，间距 `5px`），确保最右侧按钮圆弧与顶部/底部连线到工具栏外沿的距离处处严格等距且半圆同心；
  2. 同步递增 `sw.js` 至 `calc-shell-v156`，更新 `AGENTS.md`、`.agents/skills/ace-racer-update/SKILL.md` 及镜像、本日志。
- 涉及文件：`style.css`、`seo-pages.css`、`sw.js`、`AGENTS.md`、`.agents/skills/ace-racer-update/SKILL.md`、`E:\WorkSpace\.agents\skills\ace-racer-update\SKILL.md`、`LOG.md`、`LOG-INDEX.md`。
- 验证：Playwright 测量主站与静态详情页悬浮胶囊右端圆弧/上下边距像素级等距（桌面均差 `0px`，`topGap === bottomGap === rightGap === 7px` 含 1px 边线），重跑 `verify_detail_morph.py`、`verify_v155_bundle.py`、`node --check sw.js`、`test-ace-core.py`、`test-identity-sync.py`、Skill SHA-256 核对及 `gitleaks` 均通过。

## 2026-12-16 消除点击侧边栏外部收起卡顿与延迟，修复顶部圆形按钮正圆对齐（SW v157）

- 改动：
  1. 移除 `closeDrawer()` 首帧阻塞重排（`site-drawer.js`）：点击遮罩触发关闭时，首帧仅卸载 `site-drawer-open` 类与更新 `aria-expanded` 让 GPU 立刻启动退场动画；将移除 `inert`（`unlockPageSiblings()` / `setInert(els.drawer, true)`）与焦点归还延后到双 `requestAnimationFrame`（首帧渲染已送出后），并仅在真实存在搜索词时于抽屉彻底滑出不可见后（`240ms`）再静默复位 `applyFilter()`；
  2. 加速抽屉退场曲线（`site-drawer.css`）：保持展开曲线 `.28s cubic-bezier(.22, 1, .36, 1)`，将收起动画调为干脆利落的 `.20s cubic-bezier(.32, .72, 0, 1)`，遮罩淡出缩短至 `.18s ease`；
  3. 校准全站顶部未滚动状态下导航按钮正圆比例（`seo-pages.css`）：修复此前 `@media (max-width: 760px)` / `@media (max-width: 640px)` 下 `.seo-nav a` 被多处替换误合并导致的宽度溢出，并按边框与图标精确校准水平内边距（桌面 `padding: 0 9px` 得 `38×38px`、`≤760px` `padding: 0 8px` 得 `34×34px`、`≤640px` `padding: 0 9px` 得 `34×34px`，滚动态维持 `padding: 0 7px` 展开胶囊），消除指南/目录/详情页顶部图标按钮变成椭圆的问题；
  4. 同步递增 `sw.js` 至 `calc-shell-v157`，更新 `AGENTS.md`、`.agents/skills/ace-racer-update/SKILL.md` 及镜像、本日志。
- 涉及文件：`site-drawer.js`、`site-drawer.css`、`seo-pages.css`、`sw.js`、`AGENTS.md`、`.agents/skills/ace-racer-update/SKILL.md`、`E:\WorkSpace\.agents\skills\ace-racer-update\SKILL.md`、`LOG.md`、`LOG-INDEX.md`。
- 验证：Playwright 对主站计算器页点击 `#siteDrawerBackdrop` 实测抽屉关闭位移与首帧同步响应、对 `guide.html`/`cars/index.html`/`cars/12095.html` 与 `index.html` 在 `375px`、`680px`、`1440px` 测量顶部按钮 `w === h` 正圆、`node --check site-drawer.js sw.js`、`test-ace-core.py`、`test-identity-sync.py`、Skill SHA-256 核对及 `gitleaks` 均通过。

## 2026-12-16 全站一镜到底车名/标题与车身飞入动效消抖对齐（SW v158）

- 改动：
  1. 消除主站计算器页车名交接垂直错位与双影（`style.css`）：为 `.ds-c #carPreviewName` 显式补齐 `line-height: 1.2` 与 `letter-spacing: -.01em`，使其与顶栏 `.top-car-name`（`13.5px / 1.2`）缩放比完全等价，消除此前 `line-height: 1.5` 导致的 `2.0px` 偏高悬停及终点跳变；
  2. 修复 `MutationObserver` 自激重测循环与入场动画基准漂移（`csp-scripts/index-bindings.js`、`view.js`）：`carMo` 与 `view.js` 的 `mo` 均改为仅在 `src`、文本或 `style.display` 切换时响应，过滤滚动期 `transform`/`opacity`/`visibility` 样式改写（单轮滚动 `style` 回调从 184 次清零）；扩展 `ResizeObserver` 同步覆盖 `.car-stage`、`.car-meta`、`.tutorial-details` 与 `.app-container` 并监听 `animationend` 锁稳 `pvMetaEnter`（若用户 340ms 内提前开滚则即时锁定入场动画并重测稳态高度），消除旧版提前测量偏移 `71.3px` 的隐患；
  3. 全站所有一镜到底滚动同步去滞后（`csp-scripts/index-bindings.js`、`seo-pages.js`）：`onScroll` / `schedule` 在 `scrollY` 变化时立即同步更新（辅以 `rAF` 尾帧去重校验），不再延后一帧，彻底消除滚轮连续下滚时的 `-Δy` 瞬间上蹿回弹闪烁；
  4. 同类详情页一致化校准（`seo-pages.css`、`seo-pages.js`）：详情页 `.seo-top-car` 对齐 `.car-detail-info h1` 的 `var(--round)` 字体与 `800` 字重、`h1` 统一 `line-height: 1.2`，`applyCarMorph` 超过 `MORPH_START` 锁定入场动效时无条件重测，并将车身图缩放改为 `Math.min(ew/sw, eh/sh)` 双轴 `contain` 居中；
  5. 同步递增 `sw.js` 至 `calc-shell-v158`，更新 `AGENTS.md`、`.agents/skills/ace-racer-update/SKILL.md` 及镜像、本日志。
- 涉及文件：`style.css`、`csp-scripts/index-bindings.js`、`view.js`、`seo-pages.css`、`seo-pages.js`、`sw.js`、`AGENTS.md`、`.agents/skills/ace-racer-update/SKILL.md`、`E:\WorkSpace\.agents\skills\ace-racer-update\SKILL.md`、`LOG.md`、`LOG-INDEX.md`。
- 验证：Playwright 针对主站（`1440×900` 兰博基尼 Urus、`1024×768` 梅赛德斯-AMG C 63 S Coupe 及选车后 20ms 立即开滚）与详情页（`1440×900` 12050、`1024×768` 10000）全流程滚轮+阶梯校验（主站车名交接 `nTop === tnTop === 27.9`、`nH === tnH === 16.2`、`wheel_dips_above_target: []`，详情页 `h1Top === tnTop === 26.9`、`h1H === tnH === 16.2`），并完成全量回归与密钥扫描。

## 2026-12-17 推迟计算器车身起飞时机并统一侧边栏三个右箭头样式（SW v159）

- 改动：
  1. 推迟计算器车身图飞入顶栏触发点（`csp-scripts/index-bindings.js`）：将 `startC` 由 `Math.max(88, Math.round(syC - 190))` 调整为 `Math.max(120, Math.round(syC - 78))`，使车身图在卡片展台刚贴近悬浮顶栏下缘（`natTopC ≈ 78px`）时才开始缩小飞入，避免刚下滚约 `160~240px`、车辆仍在展台正中时过早变形漂移；
  2. 统一侧边抽屉全部入口右箭头（`site-drawer.js`、`site-drawer.css`）：将「赛车目录」(`sdCarsLink`) 与「使用指南」(`sdGuideLink`) 右侧原本使用的实心小三角 `ICON_TRI_RIGHT`（`.sd-tri-ico` 12px）替换为与「芯片计算器」(`sdCalcLink`) 完全相同的 `ICON_ARROW`（`18×18px` 线性右箭头 `m9 6 6 6-6 6`），并统一 `.sd-calc-go` 与 `.sd-sec-go` 的 `color: var(--sd-ink-3)` 及 `hover` 位移高亮效果；
  3. 同步递增 `sw.js` 至 `calc-shell-v159`，更新 `AGENTS.md`、`.agents/skills/ace-racer-update/SKILL.md` 及镜像、本日志。
- 涉及文件：`csp-scripts/index-bindings.js`、`site-drawer.js`、`site-drawer.css`、`sw.js`、`AGENTS.md`、`.agents/skills/ace-racer-update/SKILL.md`、`E:\WorkSpace\.agents\skills\ace-racer-update\SKILL.md`、`LOG.md`、`LOG-INDEX.md`。
- 验证：Playwright 针对《布加迪 Veyron》实测 `y = 200px` 时车身图保持原始尺寸未变形（`cTf: ""`）、`y = 260px`（`cTop = 77px`）才起飞；实测侧边栏 3 个入口箭头均精确一致（`18×18px`、`right: 314px`、`d="m9 6 6 6-6 6"`），完成 `node --check`、全量回归、Skill SHA-256 核对与 `gitleaks` 密钥扫描。

## 2026-12-17 统一抽屉「偏好与链接」标题样式并重构全站悬浮工具栏随滚动连续插值（SW v160）

- 改动：
  1. 对齐抽屉「偏好与链接」图标底衬与标题排版（`site-drawer.js`、`site-drawer.css`）：重整 `.sd-tools-head` 结构，将 `ICON_SLIDERS` 包裹进与下方完全同款的 `.sd-tools-ico`（`28×28px`、`border-radius: 9px`、`background: var(--sd-surface)`、`16×16px` 图标），并将 `.sd-tools-title` 字体字重与对齐修正为 `14.5px / 700`（对齐下方「芯片计算器」左缘 `25px` 垂直线）；
  2. 全站悬浮工具栏改为随滚动进度连续插值、可随时中断手感（`csp-scripts/index-bindings.js`、`style.css`、`seo-pages.js`、`seo-pages.css`）：引入 `--tb-p`（主站 `0..72px`）与 `--seo-p`（百科/目录/详情页 `0..72px`），去掉原本 `.is-scrolled` 二元跳变下的尺寸/边距/透明度固定时长 CSS transition，使顶栏外宽、内边距、按钮透明化、导航文字展开与品牌区扩展全程随 `scrollY` 逐帧推进、随时停驻与回退；`measureMorph` / `measureCarMorph` 测算终点时临时锁定 `p = 1` 保证落点不偏；
  3. 悬浮工具栏背景色与模糊度经实测对比后回退保持原有 `24px` 磨砂玻璃通透度（不对齐底部 Dock 栏），仅保留上述抽屉对齐与连续滚动插值改造；
  4. 同步递增 `sw.js` 至 `calc-shell-v160`，更新 `AGENTS.md`、`.agents/skills/ace-racer-update/SKILL.md` 及镜像、本日志。
- 涉及文件：`site-drawer.js`、`site-drawer.css`、`csp-scripts/index-bindings.js`、`style.css`、`seo-pages.js`、`seo-pages.css`、`sw.js`、`AGENTS.md`、`.agents/skills/ace-racer-update/SKILL.md`、`E:\WorkSpace\.agents\skills\ace-racer-update\SKILL.md`、`LOG.md`、`LOG-INDEX.md`。
- 验证：Playwright 验证抽屉图标盒/字号字重像素对齐（`28×28` / `14.5px / 700`）、主站与百科顶栏在 `y = 0 / 36 / 72` 半路打断连续插值（深色/浅色/`375px` 零溢出），确认回退后顶栏恢复 `blur(24px) saturate(1.75)`，并完成 `node --check`、核心/身份同步与 `verify_v155_bundle` / `verify_detail_morph` 全量回归、Skill SHA-256 核对与 `gitleaks` 密钥扫描。

## 2026-12-17 将车辆详情页获取方式徽章移入顶部信息标签栏（SW v161）

- 改动：
  1. 迁移获取方式徽章至顶部 Hero 标签栏（`scripts/build-seo-pages.mjs`）：将 `buildSpecsSection` 中原孤立附在 `#sec-specs`「底盘性能与检验规格」卡片底部的 `.car-acquire-row`（`.car-acquire-pill`）移除，改在 `buildCarDetailPage` 的 `.car-detail-info > .meta-row`（`品质 / 定位 / 擅长赛道 / 厂商 / 赛季 / 出厂时间` 胶囊之后）以 `class="pill car-acquire-pill"` 统一输出，点击仍通过 `data-tip` 弹出 `.seo-tip-popover` 释义并全量重生成 `cars/*.html`；
  2. 对齐同排胶囊高度与图标尺寸（`seo-pages.css`）：清理已废弃的 `.car-acquire-row`，为 `.car-detail-info > .meta-row` 补充 `align-items: center`，使 `.car-acquire-pill` 与同排 `.pill` 严格等高（`26.2px`），并将 `.acquire-pill-ico` 设以负垂直边距对齐展示（桌面与手机 `17×17px`、平板 `≤1024px` `18×18px`），确保单条及多条获取途径均自然换行不撑高行高；
  3. 同步递增 `sw.js` 至 `calc-shell-v161`，更新 `UI-SPEC.md`、`AGENTS.md`、`.agents/skills/ace-racer-update/SKILL.md` 及镜像、本日志与索引。
- 涉及文件：`scripts/build-seo-pages.mjs`、`seo-pages.css`、`cars/*.html`、`sw.js`、`UI-SPEC.md`、`AGENTS.md`、`.agents/skills/ace-racer-update/SKILL.md`、`E:\WorkSpace\.agents\skills\ace-racer-update\SKILL.md`、`LOG.md`、`LOG-INDEX.md`。
- 验证：Playwright 针对《王牌方程式 EVO》（`12031`，桌面 `1440×900` / 平板 `900×640` / 手机 `375×812`）、《保时捷 911 GT2 RS》（`10000`，3 获取途径）与《法拉利 SF90 XX Stradale》（`12050`）实测 `#sec-specs` 已无残留胶囊、`.meta-row` 全部胶囊等高 `26.2px`、气泡弹窗开启位于视口内且全端零横向溢出；并完成 `node --check`、全量回归脚本、Skill SHA-256 核对与 `gitleaks` 密钥扫描。

## 2026-12-16 放大详情页顶栏车身缩略图至 84×44px（SW v154）

- 改动：
  1. 放大顶栏车身图（`seo-pages.css`）：将 `.seo-top-car-img` 由 `54×28px` 放大至 `84×44px`（配合 `margin: -4px 0` 及 `.seo-top-car-slot { overflow: visible; }` 避免透明边距占高并保持 `36px` 按钮与 `48px` 外胶囊总高度不变），自动同步给 `measureCarMorph()` 重新计算终点缩放比，使车辆主体与左侧 28px Logo 及右侧导航按钮体积协调统一；
  2. 同步递增 `sw.js` 至 `calc-shell-v154`，更新 `UI-SPEC.md`、`AGENTS.md`、`.agents/skills/ace-racer-update/SKILL.md` 及镜像、本日志。
- 涉及文件：`seo-pages.css`、`sw.js`、`UI-SPEC.md`、`AGENTS.md`、`.agents/skills/ace-racer-update/SKILL.md`、`E:\WorkSpace\.agents\skills\ace-racer-update\SKILL.md`、`LOG.md`、`LOG-INDEX.md`。
- 验证：Playwright 针对《梅赛德斯-AMG C 63 S Coupe》（`12037`）、《布加迪 Bolide》（`12095`）、《法拉利 SF90 XX Stradale》（`12050`）与《宾利 Flying Spur Mulliner》（`12075`）在 1440px 桌面及 900px 平板横屏多端截屏实测（`nameTruncated: false`、`navStableAfterMid: true`、`overflow: false`、`animAnomalies: []`）、`node --check sw.js`、`test-ace-core.py`、`test-identity-sync.py`、Skill SHA-256 核对及 `gitleaks` 均通过。

## 2026-12-18 修复手机端大招面板双列排版与释义气泡外置三角，消除易过时静态计数（SW v162）

- 改动：
  1. 恢复手机端技能/大招面板双列排版（`seo-pages.css`）：在 `@media (max-width: 760px)` 中将 `.panel-kv-grid` 从单列 `1fr` 移出，改为统一双列等宽网格 `repeat(2, minmax(0, 1fr))`（仅 `≤330px` 极窄屏回退单列），收紧移动端 `.kv-tile` 内边距与 `.kv-v` 字号并补充 `overflow-wrap: anywhere` 防长备注撑宽，消除右侧大面积空白；
  2. 修复词条与获取途径释义气泡内部滚动及三角内嵌问题（`seo-pages.css`、`seo-pages.js`）：移除 `.seo-tip-popover` 的 `max-height` 与 `overflow-y: auto` 改为 `overflow: visible`，使所有内容直接完整展开不出现竖向滚动条；将原居中压边框的旋转方块 `::before` 重构为完全贴在弹窗外缘的双层 CSS 三角指针（`::before` 外描边 + `::after` 填充，紧贴 `100%` 边界外侧不侵入 `padding-box` 内部），随 `.is-below` 自动翻转指向触发胶囊，并在 `positionPopover()` 中放宽间距 `gap = 10` 及圆角安全区；
  3. 清除全站易过时硬编码数量并自动同步更新日期（`scripts/build-seo-pages.mjs`、`index.html`、`site-drawer.js`、`llms.txt`、`README.md`、`PRODUCT.md`）：移除赛车目录与指南 `<title>`、`<h1>`、`lead`、`description`、抽屉菜单项、首页 JSON-LD / FAQ 及对外文档中的写死或易过时车辆/芯片/赋能数量（目录页与指南页正文实时统计徽章/计数保留由数据源动态计算），并让 `build-seo-pages.mjs` 构建时自动同步 `index.html` 的 `dateModified`；重跑 `npm run build:seo` 重建静态页；
  4. 同步递增 `sw.js` 至 `calc-shell-v162`，更新 `UI-SPEC.md`、`AGENTS.md`、`.agents/skills/ace-racer-update/SKILL.md` 及镜像、本日志与索引。
- 涉及文件：`seo-pages.css`、`seo-pages.js`、`scripts/build-seo-pages.mjs`、`index.html`、`site-drawer.js`、`llms.txt`、`README.md`、`PRODUCT.md`、`guide.html`、`cars/index.html`、`cars/*.html`、`sitemap.xml`、`sw.js`、`UI-SPEC.md`、`AGENTS.md`、`.agents/skills/ace-racer-update/SKILL.md`、`E:\WorkSpace\.agents\skills\ace-racer-update\SKILL.md`、`LOG.md`、`LOG-INDEX.md`。
- 验证：Playwright 针对《奥迪 RS 3》（`12067`，`419×695`）及含最长备注的《罗刹》（`12094`，`375×812`）实测：`.panel-kv-grid` 稳定呈 2 列布局且零横向溢出；点击「限时活动」获取胶囊弹出 `.seo-tip-popover` 时 `overflowY: 'visible'`、无滚动条，且在触发胶囊上方与下方（`.is-below`）两种位置下外置三角尖端均在弹窗外缘指向胶囊，截图人工视觉复核无叠影；重建静态页验证 `cars/index.html` 与 `guide.html` 标题无静态人数硬编码、`index.html` `dateModified` 自动同步为 `2026-12-18`，并完成 `node --check`、全量回归脚本及安全核查。

## 2026-12-18 统一静态页吸顶章节导航条与顶部悬浮胶囊视觉质感（SW v163）

- 改动：
  1. 统一吸顶导航与悬浮顶栏玻璃质感（`seo-pages.css`）：将 `.guide-toc` 与 `.car-quick-nav` 的背景与模糊参数调整为中性低透度深色基底 `background: rgba(14, 15, 19, .22)`、`border: 1px solid rgba(255, 255, 255, .10)`、`box-shadow: inset 0 1px 0 rgba(255, 255, 255, .12), 0 12px 28px -16px rgba(0, 0, 0, .55)` 与 `backdrop-filter: blur(18px) saturate(1.75)`，消除宽幅空白导航在暗卡片上产生的冷灰蓝发雾感，使上下两栏的颜色深浅与通透度视觉一致；
  2. 同步递增 `sw.js` 至 `calc-shell-v163`，更新 `UI-SPEC.md`、`AGENTS.md`、`.agents/skills/ace-racer-update/SKILL.md` 及镜像、本日志与索引。
- 涉及文件：`seo-pages.css`、`sw.js`、`UI-SPEC.md`、`AGENTS.md`、`.agents/skills/ace-racer-update/SKILL.md`、`E:\WorkSpace\.agents\skills\ace-racer-update\SKILL.md`、`LOG.md`、`LOG-INDEX.md`。
- 验证：Playwright 针对《游龙惊鸿》（`12036`，`1440×900` 与 `375×812`）与 `guide.html`（`1440×900`）滚动态截图对比，上下两栏颜色与通透度视觉一致、文字对比度清晰；并完成 `node --check sw.js`、`test-ace-core.py`、`test-identity-sync.py`、Skill SHA-256 核对与 `gitleaks` 扫描。

## 2026-12-18 全站顶部悬浮栏统一局部强调色微光描边与同类排查准则（SW v164）

- 改动：
  1. 全站四类顶部悬浮栏统一玻璃底与对角局部强调色微光描边（`style.css`、`seo-pages.css`、`seo-pages.js`、`scripts/build-seo-pages.mjs`）：将主站 `.top-bar-inner::before`（深色模式同步 `rgba(14, 15, 19, .24)` + `blur(18px) saturate(1.75)`，浅色模式保持 `.44` 白透玻璃）、静态页 `.seo-topbar-inner::before`、`.guide-toc` 与 `.car-quick-nav` 的整圈白边框替换为透明边，并统一通过 `::after`（`padding: 1px` + `mask-composite: exclude`）在左上（`3% 0%`）与右下（`97% 100%`）圆弧浅浅勾出随 `--acc`（主题色/车辆品质色）动态联动的 1px 局部微光弧线（其余位置隐没透明）；为 `.guide-toc` 和 `.car-quick-nav` 拆分内层 `.seo-sticky-scroll` 横滑容器并更新 `initGuideToc()`，确保移动端横滑时外框描边始终固定不跑偏，重跑 `npm run build:seo` 重建 `guide.html` 与全部 `cars/*.html`；
  2. 将「同类控件全仓排查与设计一致性铁律」正式写入规范文档（`UI-SPEC.md` 第一章第 4 条及第 9.2 节、`AGENTS.md` 红线 4）；
  3. 同步递增 `sw.js` 至 `calc-shell-v164`，更新双端 `SKILL.md`、本日志与索引。
- 涉及文件：`style.css`、`seo-pages.css`、`seo-pages.js`、`scripts/build-seo-pages.mjs`、`guide.html`、`cars/*.html`、`sitemap.xml`、`data/drawer-cars.js`、`index.html`、`sw.js`、`UI-SPEC.md`、`AGENTS.md`、`.agents/skills/ace-racer-update/SKILL.md`、`E:\WorkSpace\.agents\skills\ace-racer-update\SKILL.md`、`LOG.md`、`LOG-INDEX.md`。
- 验证：Playwright 针对主站 `index.html`（深色/浅色选传说车 12036）、详情页《游龙惊鸿》（`12036`，传说金，桌面 1440×900 & 手机 375×812 横滑）、《奥迪 RS 3》（`12067`，史诗紫）及 `guide.html`（中性主题）实测截屏均正常呈现局部微光弧边且零报错；通过 `node --check`、核心与身份回归脚本、双端 Skill SHA-256 核对及 `gitleaks` 扫描。

## 2026-12-18 全站顶部悬浮栏统一改用方案4黑曜石外轮廓与全周强调色细边（SW v165）

- 改动：
  1. 全站四类顶部悬浮栏统一应用方案 4 玻璃体块风格（`style.css`、`seo-pages.css`）：移除此前断续的局部对角 `::after` 描边，将主站 `.top-bar-inner::before`（深色）、静态页 `.seo-topbar-inner::before`、`.guide-toc` 与 `.car-quick-nav` 统一改为 `background: linear-gradient(180deg, color-mix(in oklab, var(--acc) 3%, rgba(36, 38, 46, .32)), rgba(18, 20, 26, .28))`、全周均匀闭合 `border: 1px solid color-mix(in oklab, var(--acc) 22%, rgba(255, 255, 255, .13))`、`box-shadow: inset 0 1px 0 rgba(255, 255, 255, .16), 0 0 0 1px rgba(0, 0, 0, .55), 0 14px 34px -6px rgba(0, 0, 0, .82), 0 4px 12px rgba(0, 0, 0, .48)` 与 `backdrop-filter: blur(20px) saturate(1.8)`（主站浅色同步对应 `.52 → .42` 浅白微渐变与 `24%` `--acc` 柔边），既保留通透，又用外黑环和大投影清晰切开背景卡片、消除断边割裂感；
  2. 同步递增 `sw.js` 至 `calc-shell-v165`，更新 `UI-SPEC.md`、`AGENTS.md`、`.agents/skills/ace-racer-update/SKILL.md` 及镜像、本日志与索引。
- 涉及文件：`style.css`、`seo-pages.css`、`sw.js`、`UI-SPEC.md`、`AGENTS.md`、`.agents/skills/ace-racer-update/SKILL.md`、`E:\WorkSpace\.agents\skills\ace-racer-update\SKILL.md`、`LOG.md`、`LOG-INDEX.md`。
- 验证：Playwright 针对主站 `index.html`（深色/浅色选传说车 `12036`）、详情页《游龙惊鸿》（`12036`，传说金，桌面 1440×900 & 手机 375×812）、《奥迪 RS 3》（`12067`，史诗紫）与 `guide.html`（中性主题）实机截图验收通过且零脚本报错；完成 `node --check sw.js`、`test-ace-core.py`、`test-identity-sync.py`、双端 Skill SHA-256 核对及 `gitleaks` 扫描。

## 2026-12-18 全站顶部悬浮栏回归品级描边前经典中性边缘、彻底统一上下磨砂并实现全站短时刷新从顶平滑回滚（SW v167）

- 改动：
  1. 响应反馈，撤回品级强调色描边与黑曜石重外影探索（`v164`–`v165`），并将全站四类同类顶部悬浮栏（`style.css` 主站 `.ds-c .top-bar-inner::before` 深色、`seo-pages.css` 静态页 `.seo-topbar-inner::before`、`.guide-toc` 与 `.car-quick-nav`）完全统一回加描边前上一版（`v163`）上顶栏的经典通透毛玻璃与简洁中性细边：`background: rgba(20, 23, 32, .36)`、`border: 1px solid rgba(255, 255, 255, .11)`、`box-shadow: inset 0 1px 0 rgba(255, 255, 255, .13), 0 12px 28px -16px rgba(0, 0, 0, .55)`、`backdrop-filter: blur(24px) saturate(1.75)`（消除了 `v163` 中下方快捷栏 `.22 + blur(18px)` 与上方顶栏 `.36 + blur(24px)` 的磨砂与透度落差），主站浅色 `.ds-c.light-mode .top-bar-inner::before` 同步保持 `rgba(255, 255, 255, .44)` 与 `72%` 白边；
  2. 为主站 `csp-scripts/index-bindings.js` 与全部静态 SEO 页 `seo-pages.js` 补全「短时刷新从页面顶部平滑滚回上次位置」机制：在 `sessionStorage` 同步保存滚动纵坐标 `y`（附 `pagehide`/`beforeunload` 兜底与连续刷新保护），5 分钟内短时刷新先锁定 `history.scrollRestoration = 'manual'` 与瞬时归零，在 `DOMContentLoaded` 后两帧用 `window.scrollTo({ top: clampedY, behavior: 'smooth' })` 丝滑滑回原位（并严格尊重 `prefers-reduced-motion` / 性能模式及用户手势打断），彻底消除本地异步预览与线上 SW 缓存秒开的行为差异；
  3. 同步递增 `sw.js` 至 `calc-shell-v167`，并更新 `UI-SPEC.md` 第 9 节、`AGENTS.md`、`.agents/skills/ace-racer-update/SKILL.md` 及全局镜像、`LOG.md` 与 `LOG-INDEX.md`。
- 涉及文件：`style.css`、`seo-pages.css`、`csp-scripts/index-bindings.js`、`seo-pages.js`、`sw.js`、`UI-SPEC.md`、`AGENTS.md`、`.agents/skills/ace-racer-update/SKILL.md`、`E:\WorkSpace\.agents\skills\ace-racer-update\SKILL.md`、`LOG.md`、`LOG-INDEX.md`。
- 验证：Playwright 针对《终焉梦魇》（`12090`）、《奥迪 RS 3》（`12067`）、`guide.html` 及主站 `index.html` 深浅双色实机核验确认上下两栏磨砂通透度与边缘完全一致，且 Edge 实机采样确认三类页面短时刷新后均从 `0` 平滑滚回上次浏览位置、零报错；完成 `node --check`、`test-ace-core.py`、`test-identity-sync.py`、双端 Skill SHA-256 核对及 `gitleaks` 扫描。

## 2026-12-19 手机端底盘规格网格对齐双列排版（SW v168）

- 改动：
  1. 排查全站静态页移动端网格，将 `seo-pages.css` 中位于 `@media (max-width: 760px)` 的 `.dossier-kv-list`（「底盘性能与检验规格」）并入 `.panel-kv-grid` 统一双列等宽网格（`repeat(2, minmax(0, 1fr))`，`padding: 9px 11px`，`.kv-v` 为 `14.5px` + `word-break: break-word`），并于 `≤330px` 极窄屏同步回退单列，消除手机端右侧大面积留白；
  2. 同步递增 `sw.js` 至 `calc-shell-v168`，并更新 `UI-SPEC.md`、`AGENTS.md`、双端 `SKILL.md`、`LOG.md` 与 `LOG-INDEX.md`。
- 涉及文件：`seo-pages.css`、`sw.js`、`UI-SPEC.md`、`AGENTS.md`、`.agents/skills/ace-racer-update/SKILL.md`、`E:\WorkSpace\.agents\skills\ace-racer-update\SKILL.md`、`LOG.md`、`LOG-INDEX.md`。
- 验证：Playwright（Edge）实机渲染《奥迪 RS e-tron GT》（`12086`，419×695、375×812 与 320×568 极窄屏）核验底盘规格卡片双列均衡、无溢框错位，完成 `node --check sw.js`、`git diff --check`、`test-ace-core.py`、`test-identity-sync.py`、双端 Skill SHA-256 核对及 `gitleaks` 扫描。

## 2026-12-19 新增即将上线预告占位：雅典娜与至美沉鱼/闭月（主站 + 赛车目录 + 使用指南）（SW v169）

- 改动：
  1. 按 `ace-racer-update` Skill §6 即将上线脱敏占位规范接入：新增图标 `data/icon/upcoming_12083.png`（12-18 最新车身图 660×298）、`data/icon/chip_chenyu.png`、`data/icon/chip_biyue.png`（174×174）并上传 B 站图床写入 `data/bili-url-mapping.json` 与 `cdn-icons.js`（`_ICONS` + `_CAR_IMG[12083]`）；
  2. 主站：`scripts/extract-cars.js` 的 `UPCOMING_CARS` 登记 `12083 雅典娜 / Athena`（仅 id/name/name_en/search_text/img/comingSoon），重建 `car-database.js` 仅更新末尾占位；`csp-scripts/index-11.js` 的 `CHIP_REGISTRY` 在 `supreme` 分类新增 `chenyu`（至美：沉鱼）与 `biyue`（至美：闭月）的 `comingSoon: true` 脱敏占位（无属性/数值字段），卡片禁用且不可装备/分享恢复；
  3. 静态页：`scripts/build-seo-pages.mjs` 新增 `loadUpcomingCars()` 白名单校验与 `UPCOMING_CHIPS`（至美：沉鱼 / 至美：闭月 / 烛龙之芯），`cars/index.html` 顶部渲染「即将上线」`.car-card.is-coming-soon` 占位卡（无详情链接、不进 sitemap/drawer-cars），`guide.html` 特殊芯片区下方渲染「即将上线芯片」占位网格；`seo-pages.css` 新增 `.badge.is-soon` 与 `.is-coming-soon` 复用样式；
  4. 同步递增 `sw.js` 至 `calc-shell-v169`（预缓存 `chip_chenyu.png` / `chip_biyue.png`），更新 `UI-SPEC.md`、`AGENTS.md`、`PRODUCT.md`、`README.md`、双端 `SKILL.md`、`LOG.md` 与 `LOG-INDEX.md`。
- 涉及文件：`data/icon/upcoming_12083.png`、`data/icon/chip_chenyu.png`、`data/icon/chip_biyue.png`、`data/bili-url-mapping.json`、`cdn-icons.js`、`scripts/extract-cars.js`、`car-database.js`、`csp-scripts/index-11.js`、`scripts/build-seo-pages.mjs`、`seo-pages.css`、`guide.html`、`cars/index.html`、`cars/*.html`、`sitemap.xml`、`sw.js`、`UI-SPEC.md`、`AGENTS.md`、`PRODUCT.md`、`README.md`、`.agents/skills/ace-racer-update/SKILL.md`、`E:\WorkSpace\.agents\skills\ace-racer-update\SKILL.md`、`LOG.md`、`LOG-INDEX.md`。
- 验证：Playwright 本地离线探针核验主站 `12083` 占位不可选、`chenyu/biyue/zhulong` 芯片卡片禁用且 `chipEquip/chipRestore` 拦截；`cars/index.html`（桌面 1440×900 & 手机 375×812）占位卡无链接、最新车身图 660×298 加载正常、搜索「雅典娜」命中且定位/品质筛选自动隐藏、`guide.html` 三张即将上线芯片占位卡渲染正常且零脚本报错；完成 `node --check`、`test-ace-core.py`、`git diff --check`、双端 Skill SHA-256 核对及 `gitleaks` 扫描。

## 2026-12-19 修复静态页即将上线车辆卡片悬停缩放并强化 Skill 静态页占位准则（SW v170）

- 改动：
  1. 移除 `seo-pages.css` 中上一轮给 `.car-card.is-coming-soon:hover .car-card-ghost-img` 写的 `scale(1.02)` 覆盖规则，使赛车目录「即将上线」占位卡悬停时复用普通卡片默认的 `translateX(-6px) scale(1.08)` 车身图轻微放大与高光动效；
  2. 在 `.agents/skills/ace-racer-update/SKILL.md`（及工作区镜像）第 6 节核心铁律新增第 4 条：所有即将上线车辆与其他物品（芯片等）必须同时在静态页「赛车目录（`cars/index.html`）」与「使用指南（`guide.html`）」占位区展示，并明确占位卡 hover 缩放不得被覆盖禁用、改后须重跑 `build-seo-pages.mjs`；
  3. 同步递增 `sw.js` 至 `calc-shell-v170`，更新 `UI-SPEC.md`、`AGENTS.md`、双端 `SKILL.md`、`LOG.md` 与 `LOG-INDEX.md`。
- 涉及文件：`seo-pages.css`、`sw.js`、`UI-SPEC.md`、`AGENTS.md`、`.agents/skills/ace-racer-update/SKILL.md`、`E:\WorkSpace\.agents\skills\ace-racer-update\SKILL.md`、`LOG.md`、`LOG-INDEX.md`。
- 验证：Playwright 核验赛车目录「即将上线」占位卡悬停时 `.car-card-ghost-img` 的 computed transform 为 `matrix(1.08, 0, 0, 1.08, -6, 0)`，与普通车卡完全一致；完成 `node --check sw.js`、`git diff --check`、双端 Skill SHA-256 核对及 `gitleaks` 扫描。

## 2026-12-19 恢复即将上线芯片/赋能占位卡悬停上浮与车卡轻微抬起动效（SW v171）

- 改动：
  1. `seo-pages.css` 移除 `.item-card.is-coming-soon:hover` 的 `transform: none` 覆盖（保留动态透明度 `opacity: .9 → 1`），恢复 `guide.html`「即将上线芯片」卡片与普通 `item-card` 一致的 `translateY(-2px)` 上浮与边框高光；同时去掉 `.car-card.is-coming-soon:hover` 的 `transform: none`，让即将上线车卡也能继承普通车卡的 `translateY(-3px)` 抬起 + 车身图 `translateX(-6px) scale(1.08)` 缩放；
  2. 补全 Skill §6 铁律与 `UI-SPEC.md` 的占位卡悬停动效描述（含 `item-card` 抬起）；
  3. 同步递增 `sw.js` 至 `calc-shell-v171`，更新双端 `SKILL.md`、`AGENTS.md`、`LOG.md` 与 `LOG-INDEX.md`。
- 涉及文件：`seo-pages.css`、`sw.js`、`UI-SPEC.md`、`AGENTS.md`、`.agents/skills/ace-racer-update/SKILL.md`、`E:\WorkSpace\.agents\skills\ace-racer-update\SKILL.md`、`LOG.md`、`LOG-INDEX.md`。
- 验证：Playwright 实机核验 `guide.html` `.item-card.is-coming-soon` 悬停 computed transform 为 `matrix(1, 0, 0, 1, 0, -2)`，`cars/index.html` `.car-card.is-coming-soon` 卡片为 `matrix(1, 0, 0, 1, 0, -3)`、车身图为 `matrix(1.08, 0, 0, 1.08, -6, 0)`，与普通卡片一致；完成 `node --check sw.js`、`git diff --check`、双端 Skill SHA-256 核对及 `gitleaks` 扫描。

## 2026-12-19 赛车目录即将上线分组改用独立时钟 SVG 图标（SW v172）

- 改动：
  1. `scripts/build-seo-pages.mjs` 的 `ICONS` 新增微描边时钟图标 `clock`，`cars/index.html`「即将上线」分组标题改用 `.group-pos-icon.is-soon` + `ICONS.clock`（琥珀色强调），与「全部赛车」分组的车辆图标区分；
  2. `seo-pages.css` 新增 `.group-pos-icon.is-soon { color: #fbbf24; }`；
  3. 同步递增 `sw.js` 至 `calc-shell-v172`，更新双端 `SKILL.md`、`AGENTS.md`、`LOG.md` 与 `LOG-INDEX.md`。
- 涉及文件：`scripts/build-seo-pages.mjs`、`seo-pages.css`、`cars/index.html`、`sw.js`、`AGENTS.md`、`.agents/skills/ace-racer-update/SKILL.md`、`E:\WorkSpace\.agents\skills\ace-racer-update\SKILL.md`、`LOG.md`、`LOG-INDEX.md`。
- 验证：重跑 `node scripts/build-seo-pages.mjs` 确认 `cars/index.html` 即将上线分组输出时钟 SVG 且其余 200 个详情页无变更；完成 `node --check sw.js`、`git diff --check`、双端 Skill SHA-256 核对及 `gitleaks` 扫描。

## 2026-12-19 撤销即将上线分组时钟图标的琥珀色强调，恢复全组中性色一致（SW v173）

- 改动：
  1. 移除 `scripts/build-seo-pages.mjs` 即将上线分组图标上的 `is-soon` 类与 `seo-pages.css` 的 `.group-pos-icon.is-soon { color: #fbbf24; }` 规则，时钟图标回归 `.group-pos-icon` 默认中性色（`var(--ink-2)`），与「全部赛车」分组标题颜色保持一致；
  2. 在 `UI-SPEC.md` 注明分组标题图标沿用 `.group-pos-icon` 中性色、严禁另加强调色；
  3. 同步递增 `sw.js` 至 `calc-shell-v173`，更新双端 `SKILL.md`、`AGENTS.md`、`LOG.md` 与 `LOG-INDEX.md`。
- 涉及文件：`scripts/build-seo-pages.mjs`、`seo-pages.css`、`cars/index.html`、`sw.js`、`UI-SPEC.md`、`AGENTS.md`、`.agents/skills/ace-racer-update/SKILL.md`、`E:\WorkSpace\.agents\skills\ace-racer-update\SKILL.md`、`LOG.md`、`LOG-INDEX.md`。
- 验证：重跑 `node scripts/build-seo-pages.mjs` 确认 `cars/index.html` 即将上线分组为 `<span class="group-pos-icon">`（无 `is-soon` 类，时钟 SVG 保留）且 `guide.html` 与 200 个详情页无变更；完成 `node --check sw.js`、`git diff --check`、双端 Skill SHA-256 核对及 `gitleaks` 扫描。

## 2026-12-19 修复车辆详情页展台入场动画重复闪两次（SW v174）

- 改动：
  1. `seo-pages.js` 的 `applyCarMorph()` 在 `y <= MORPH_START && !heroIntroLocked` 时直接清理形变样式并返回，不再在首屏入场动画播放期间触发 `measureCarMorph()`；`initTopbarFloat()` 首屏 `applyState(true, !shouldSmoothReloadRestore, false)` 不再允许入场期间测量，避免 `measureCarMorph` 将 `.car-detail-hero` / `.seo-car-render` 的 `animation` 临时置为 `none` 再恢复导致 CSS 入场动画重启（`heroReveal` + `carRenderIn` 连播两次）；入场结束后的 `animationend` / 720ms 兜底仍照常锁定动画并测量车身形变参数，滚动 FLIP 与短时刷新回滚不受影响；
  2. 同步递增 `sw.js` 至 `calc-shell-v174`，更新双端 `SKILL.md`、`AGENTS.md`、`LOG.md` 与 `LOG-INDEX.md`。
- 涉及文件：`seo-pages.js`、`sw.js`、`AGENTS.md`、`.agents/skills/ace-racer-update/SKILL.md`、`E:\WorkSpace\.agents\skills\ace-racer-update\SKILL.md`、`LOG.md`、`LOG-INDEX.md`。
- 验证：Playwright 从 `cars/index.html` 点击卡片跳转 `cars/12086.html`，记录显示 `DOMContentLoaded` 后无 `style.animation` 改写，`heroReveal` 与 `carRenderIn` 各仅启动一次；滚动到 220px 时顶栏车身 FLIP 形变正常（`is-seo-car-morphing` 生效、车身 `translate3d/scale` 渲染、`#seoTopCarBtn` 可交互）；完成 `node --check seo-pages.js`、`node --check sw.js`、`git diff --check`、双端 Skill SHA-256 核对及 `gitleaks` 扫描。

## 2026-12-20 使用指南新增第三条「先机/汇能/团魂计算公式」并修正「释出阈值」用词（SW v175）

- 改动：
  1. `scripts/build-seo-pages.mjs`：将车辆详情页大招卡片右上角生硬用词 `释出阈值` 改为 `释放阈值`（重生成全部 200 个车页同步生效）；在使用指南新增第三条 `#sec-charge-formula`（`三、芯片先机、汇能与团魂计算公式`），对照 `csp-scripts/index-11.js` 真实计算口径写出起步基础充能、先机、汇能、团魂、反制防御系数、充能效率公式、一气首大常用反算公式、装置与赋能参考值及核算示例；原有第三至七条顺延为第四至八条，并顺手把「站长确认过的唯一例外口径」「自洽回满」「不做持久化」等生硬说法改为自然玩家口吻。
  2. `site-drawer.js`：`GUIDE_SECTIONS` 同步插入第 `03` 项 `sec-charge-formula`，原 `03~07` 顺延为 `04~08`。
  3. 重跑 `node scripts/build-seo-pages.mjs` 重新生成 `guide.html`、`cars/index.html`、200 个 `cars/*.html`、`sitemap.xml` 与 `data/drawer-cars.js`；递增 `sw.js` 至 `calc-shell-v175`，同步更新 `AGENTS.md` 与 `UI-SPEC.md` 中的指南章节数（7 → 8）。
- 涉及文件：`scripts/build-seo-pages.mjs`、`site-drawer.js`、`sw.js`、`AGENTS.md`、`UI-SPEC.md`、`guide.html`、`cars/index.html`、`cars/*.html`（200 个）、`sitemap.xml`、`data/drawer-cars.js`、`LOG.md`、`LOG-INDEX.md`。
- 验证：Node 逐项核算全部示例数字精确无误；全仓检索 `释出`（排除 `LOG.md`）为 0 命中；Playwright 实测 PC 1440×900 与手机 375×812 均零横向溢出、吸顶目录 8 项正常、`cars/12086.html` 显示 `释放阈值 100%`；完成 `node --check`、公开仓敏感词与 `gitleaks` 扫描。

## 2026-12-20 前端指南公式纠错、统一自然用词与静态生成防日期抖动（SW v176）

- 改动：
  1. `scripts/build-seo-pages.mjs`：修正使用指南第 3 条 `#sec-charge-formula`：`团魂` 拆分为「团魂（队友辅助）」（含辅助核心 ×1.3 与反制/效率）与「团魂（充能 / 超级充能装置）」（34% / 48% × (1 + 团魂%)，装置模式无辅助核心、不乘 0.82/1.05），装置示例改为可复现的 `34% → 40.8%`、`48% → 57.6%`；对第 2 条 `#sec-modes` 增益装置锁定表述纠偏；主公式表补规格系数说明（1×5/1×6 = 1.0、2×2/2×2.5/2×3 = 0.5、3×2 = 1/3），专精参考值区分原始值与满反值，补充节奏赋能 / 能源回收 / 花信风参考值及「缺一不可」己方完美 / 敌非完美标签、复苏之泉触发前提；反算公式统一小数口径并给出 18.995% / 19.0% 示例；去掉内联样式改复用 `calc-subsection`；对齐表格 `data-label` 与表头；新增 3 条指南 FAQ；统一自然用词（降低阈值、起步与氮气基础充能、车辆档案、基本规格、专精地图）。
  2. `scripts/build-seo-pages.mjs`：日期改用东八区日期；`guide.html` 的 `datePublished` 固定读取首次发布日期；新增 `writeIfChanged()` 按 `dateModified` 占位归一跳过未变更页面写入；`sitemap.xml` 各 `<url>` 的 `<lastmod>` 读取对应页面保留的真实 `dateModified`；新增 `--check` 只读校验模式（有实质差异列清单并 exit 1）；`index.html` 的 `dateModified` 仅在文件修改时间晚于现有日期时更新。
  3. `csp-scripts/index-11.js`：解析盒用词「降阈生效」→「已降低阈值」、「首发大招阀门 / 大招阀门 / 达到阀门」→「首发大招阈值 / 大招阈值 / 达到阈值」，同步英文；`view.js` 循环结果目标正则同步兼容「大招阈值 / Ult Threshold」，未改任何计算逻辑。
  4. `site-drawer.js`：`GUIDE_SECTIONS` 第 03 项补齐搜索关键词，第 05 项补 `2x25`；8 个锚点与 `guide.html` 对齐。
  5. 新增只读校验脚本 `scripts/verify-guide-formulas.mjs`：从 `csp-scripts/index-11.js` 提取装置 / 辅助核心 / 拒绝溢出 / 复苏 / 缺一不可 / 花信风 / 节奏 / 能源回收等常量，重算指南全部示例数字并断言旧错误值与旧用词不再出现于 `guide.html`。
  6. 递增 `sw.js` 至 `calc-shell-v176`；同步更新双端 `SKILL.md`、`AGENTS.md`、`UI-SPEC.md`、`README.md`、`llms.txt`、`PRODUCT.md`、`DOCS_INDEX.md`。
  7. 注：前一条 2026-12-20 记录的涉及文件中 `cars/index.html` 与 `data/drawer-cars.js` 经核实未出现在提交 `142654e` 的变更清单中（多写），本次按真实变更清单记录；本次 200 个 `cars/*.html` 因详情页标题用词统一产生 2 处文案变更，`cars/index.html`、`data/drawer-cars.js` 与 `sitemap.xml` 内容未变未写入。
- 涉及文件：`scripts/build-seo-pages.mjs`、`scripts/verify-guide-formulas.mjs`（新增）、`csp-scripts/index-11.js`、`view.js`、`site-drawer.js`、`sw.js`、`guide.html`、`cars/*.html`（200 个）、`AGENTS.md`、`UI-SPEC.md`、`README.md`、`llms.txt`、`PRODUCT.md`、`DOCS_INDEX.md`、`.agents/skills/ace-racer-update/SKILL.md`、`E:\WorkSpace\.agents\skills\ace-racer-update\SKILL.md`、`LOG.md`、`LOG-INDEX.md`。
- 验证：`node scripts/build-seo-pages.mjs` 后紧接 `node scripts/build-seo-pages.mjs --check` 零差异通过（再次构建 written files: 0）；`node scripts/verify-guide-formulas.mjs` 全部示例通过；`node --check` 检查 6 个改动脚本通过；全仓检索旧用词与旧错误数字（排除 `LOG.md`）均 0 命中；`python scripts/test-ace-core.py` 离线核心回归通过。

## 2026-12-20 将使用指南「出厂起步充能」改为「开局起步基础充能」

- 改动：`scripts/build-seo-pages.mjs` 两处「车辆出厂起步充能」改为「开局起步基础充能」，重跑仅写入 `guide.html`（防日期抖动生效，200 个车页与 `sitemap.xml` 未动）。
- 涉及文件：`scripts/build-seo-pages.mjs`、`guide.html`、`LOG.md`、`LOG-INDEX.md`。
- 验证：`build-seo-pages.mjs --check` 通过、`verify-guide-formulas.mjs` 19 项全过。

## 2026-12-21 封禁 Anthropic 全部已知来源（Vercel WAF + robots.txt）

- 改动：
  1. 在 Vercel 边缘防火墙为前端站点（`aceracercalc.top`）与配套 API 服务均上线合并单条 `Deny` 规则 `Block Anthropic (robotic)`（零 Serverless 调用、零带宽消耗，剩余 2 条自定义规则额度）：覆盖 `VanemKrAu/robotic` 全部 5 个 ASN（4167、60808、399358、400243、401551）、17 条 IPv4 CIDR、2 条 IPv6 CIDR，以及 Anthropic 全部 User-Agent 子串（`ClaudeBot`、`claudebot`、`Claude-`、`claude-`、`Claude/`、`claude/`、`anthropic`、`Anthropic`、`ANTHROPIC`）；
  2. `robots.txt` 将 `ClaudeBot`、`Claude-SearchBot` 改为 `Disallow: /`，并补充 `Claude-Bot`、`Claude-User`、`Claude-Web`、`Claude-Code`、`anthropic-ai` 全部 `Disallow: /`。
- 涉及文件：`robots.txt`、`LOG.md`、`LOG-INDEX.md`。
- 验证：线上实测 Anthropic 系列 UA 在前后端均直接返回 `403`，正常浏览器 UA 保持 `200`。

## 2026-12-21 清除 AI/Bot 署名历史、仅保留 main 分支、切换 AGPLNC-1.0 并挂 declauded 勋章

- 改动：
  1. 清理历史提交中的 5 条 AI/Bot 署名（Claude Opus 5.5 两条、Devin AI 一条、Vercel Bot 两条），仅保留 `main` 分支，删除 `codex/release-20261117`、`devin/1792228304-docs-zh`、`vercel/install-vercel-speed-insights-fpqa2i` 三个旧分支；
  2. `LICENSE` 从原版 GNU AGPL-3.0 切换为 `AGPLNC-1.0`（Affero Copyleft + NO CLAUDE，`LicenseRef-AGPLNC-1.0`，版权归属 `VanemKrAu`），`package.json` 新增 `"license": "SEE LICENSE IN LICENSE"`；
  3. `README.md` 顶部挂上 `declauded`（`flat-square`）与 `AGPLNC-1.0` 勋章，在简介下方显眼位置新增全面的禁止 Anthropic/Claude 及其附属公司/项目/关联个人与实体访问声明，并同步更新版权与使用声明。
- 涉及文件：`LICENSE`、`package.json`、`README.md`、`LOG.md`、`LOG-INDEX.md`。
- 验证：4 个分支强推前后 `tree` 哈希与提交数完全一致，全量复扫 0 残留；`public-guard.cjs` 与 `gitleaks` 校验通过。

## 2026-12-22 零视觉降级性能优化、根治背景车图黑闪与方案库竞态卡加载，并重拍 PWA 截图（SW v177）

- 改动：
  1. 根治背景车身图慢一拍黑闪：`index.html` 与 `csp-scripts/index-08.js` 将 `#carImage` 改为 `loading="eager" fetchpriority="high" decoding="async"`；`view.js` `syncAmbient()` 改为等 `paintAmb()` 成功绘制的同一帧才添加 `ds-has-car` 与 `.is-on`，优先同步复用已加载完的 `#carImage`（未完时挂载 `load` 与 `new Image()` 竞速）；`style.css` 新增 `.is-first-paint` 加速首屏出现至 `0.22s ease-out`（换车仍保持 `0.9s` 交叉淡入）；
  2. 消除滚动与移动端渲染开销（零视觉/动画降级）：新增 `170×170` 预烘焙中性灰无缝噪点 `data/icon/ui/noise-170.webp` 替代全屏实时 SVG `<feTurbulence>`（`style.css`、`seo-pages.css` 并加入 `sw.js` `PRECACHE`，版本升至 `calc-shell-v177`）；`index.html` 移除重复的 `csp-scripts/index-05.js`；`view.js` 移动端 `paintAmb()` 改用 `22px → 64px → 200px` 硬件两步降采样避开 Android Chrome 大半径 CPU 软模糊，`onScroll` 加状态缓存，`GLASS_LONG` 按视口动态缩放并在窄窗拉宽时自动扩容，`.ds-dock` `ResizeObserver` 合并到 `rAF`，全局捕获 `scroll` 监听忽略子列表滚动；`style.css` 顶栏加 `contain: layout style` 与伪元素 `transform: translateZ(0)`，收敛 `#carImage`/`#carPreviewName`/品牌标题 `will-change` 为飞行期间启用；`csp-scripts/index-bindings.js` `applyState`/`applyHeroMorph`/`applyCalcCarMorph` 增加状态缓存与 `resetMorphCache()`（并在 `remeasureAndApply()` 中同步重置），`onScroll()` 移除同步双倍 `applyState`；
  3. 修复 `community-plans.js` 异步竞态卡加载：当主列表先于官方推荐返回、且官方推荐为空或失败降级时，若画面仍停在 `.cp-loading-box`，补调一次 `renderPlans()` 退出加载态；
  4. 升级 `scripts/render-screenshots.py` 并重拍 6 张 PWA WebP 截图（`screenshot-desktop-1..3.webp` 2560×1516、`screenshot-mobile-1..3.webp` 1440×3200）：改为直接输出 `.webp`、自动探测浏览器、汇能贴合炎龙驹基础上限 `45%`（实测首发 `133.500%` / 循环 `150.500%`、连放三大全达成），屏蔽公告与个人信息引导弹窗并强制断言零弹窗、零加载态。
- 涉及文件：`data/icon/ui/noise-170.webp`、`index.html`、`csp-scripts/index-08.js`、`csp-scripts/index-bindings.js`、`style.css`、`seo-pages.css`、`view.js`、`sw.js`、`community-plans.js`、`scripts/render-screenshots.py`、`screenshot-desktop-1..3.webp`、`screenshot-mobile-1..3.webp`、`LOG.md`、`LOG-INDEX.md`。
- 验证：`node --check` 全部改动 JS 通过；`test-ace-core.py` 与 `test-identity-sync.py` 回归通过；Edge 无头桌面 `1440×900` 与移动 `390×844`（Android Chrome UA）实测：刷新恢复草稿零黑闪（`blackFlashCount=0`）、移动端两步降采样 `0.03 ms`、滚动到位后零多余 `--tb-p` 改写、`noise-170.webp` 在首页与车页均返回 `200`、A→B 换车维持 `0.9s` 交叉淡入、深浅主题重画正常；6 张新截图已逐张原生视觉核验无公告/引导弹窗、无加载态、无遮挡裁切。

## 2026-12-22 修复刷新恢复草稿时先闪占位图再硬切车辆且零动画（SW v178）

- 改动：
  1. `csp-scripts/index-04.js` 在 `<body>` 开头同步探测本地草稿（未禁用自动草稿、URL 无 `s`/`cfg`、存在有效 `car_id !== -1` 与 `params`），首帧即挂 `draft-boot`（含 `2500ms` 兜底移除），`style.css` 在 `draft-boot` 期间以 `opacity: 0` 隐藏 `#carImgWrap`、`#carPreviewPlaceholder` 与 `.car-meta > *`（不改变舞台高度，零 CLS）；
  2. `csp-scripts/index-09.js` 仅在无 `draft-boot` 时把 `#carImage.src` 设为占位车图 `icon_mhyck_m.png`，有草稿用户刷新全程不闪、不请求占位车图；
  3. `csp-scripts/index-08.js` `_playCarEnter(force)` 支持强制重播并挂载至 `window._playCarEnter`（同时把 `#carPreviewAutoMsg` 纳入 `.pv-meta-enter`）；`community-plans.js` `Draft.restore()` 等目标车辆图 `complete`（或 `load`/`error`/800ms 兜底）后在同一帧移除 `draft-boot` 并调用 `window._playCarEnter(true)` 播放完整的 `pvCarEnter` + `pvMetaEnter` 入场动画，无草稿/关草稿/分享链接场景兜底移除 `draft-boot` 并回填占位图；
  4. `sw.js` 递增 `calc-shell-v177` → `calc-shell-v178`。
- 涉及文件：`csp-scripts/index-04.js`、`csp-scripts/index-08.js`、`csp-scripts/index-09.js`、`community-plans.js`、`style.css`、`sw.js`、`LOG.md`、`LOG-INDEX.md`。
- 验证：`node --check` 全部改动 JS 通过；Edge 无头 4 组实测通过——桌面与移动端有草稿刷新均 `sawDraftBoot=true`、`placeholderSeenVisible=false`、`placeholderImageRequests=[]`、退出 `draft-boot` 同刻实测运行 `pvCarEnter` + `pvMetaEnter` 动画且 `blackFlashCount=0`；无草稿首开占位图正常可见；关动画（`animFx=off`）+ 有草稿刷新正常揭露不卡透明。

## 2026-12-22 消除车身图入场半透明拖尾，改为全程实心弹性落位（SW v179）

- 改动：
  1. `style.css` 将 `pvCarEnter` / `pvCarEnterB` 从 `opacity: 0 → 1`（`0.38s`）改为全程 `opacity: 1` 的 GPU 合成位移缩放落位（`translate3d(0, 14px, 0) scale(.93) → none`，`.36s cubic-bezier(.16, 1, .3, 1)`），彻底消除刷新/切车中途车身半透明混入背景与 `LEGEND` 描边字的问题；`pvMetaEnter` / `pvMetaEnterB` 收紧为 `.28s` 轻快上浮淡入；
  2. `sw.js` 递增 `calc-shell-v178` → `calc-shell-v179`。
- 涉及文件：`style.css`、`sw.js`、`LOG.md`、`LOG-INDEX.md`。
- 验证：Edge 无头 `rAF` 逐帧采样兰博基尼 Urus 草稿刷新（308 帧）：`semi_after_reveal=0`（退出 `draft-boot` 后全程 `opacity: 1`）、`anim_frames=31`（`pvCarEnter@0` 至 `pvCarEnter@358`）；动画启动 40ms 截屏原生视觉核验车身扎实饱满不透底。

## 2026-12-22 补齐全部车辆技能词条弹窗并上线分级配色与专属 SVG 图标（SW v180）

- 改动：
  1. 新增 `data/wiki-tips.json` 补齐 13 个缺失 `#tips` 词条（锁定类、加速推进、直接命中、充能效率、触碰类、放置类、封禁、震击、立即生效、完美阵容、实体放置类、隐形、共享），修正「充能效率」「立即生效」表述并对齐「开局起步基础充能」用词；查表优先级为本车 `tagMap` → `globalTagMap` → `data/wiki-tips.json`；
  2. 新增 `data/wiki-tips-meta.json`，将全站 27 个词条分为 5 个语义色系（`hit` 琥珀金、`control` 玫红、`speed` 天蓝、`charge` 翡翠绿、`state` 柔紫，深浅双主题均 ≥ AA 4.5:1），并为每个词条配置唯一原创 `viewBox="0 0 16 16"` 极简矢量图标；
  3. `scripts/build-seo-pages.mjs` 加载两份词典并校验元数据完整性，给 `.wiki-tip` 输出 `data-tip-cat` / `data-tip-icon`；`seo-pages.css` 采用 CSS `mask-image` + data-URI SVG 绘制微底色圆标与图标（首屏零 JS 立现、HTML 零内联 SVG 膨胀，并内置浅色模式色板与弹窗样式）；`seo-pages.js` 新增 `applyTipMeta()` 同步/清理弹窗与标题栏的分类和图标（兼容 `.car-tag-chip` / `.car-acquire-pill` 无空占位）；
  4. 重跑 `scripts/build-seo-pages.mjs` 重新生成 172 个 `cars/*.html` 及 `sitemap.xml`（`index.html` 仅自动更新 JSON-LD `dateModified` 至 `2026-12-22`）；`sw.js` 递增 `calc-shell-v179` → `calc-shell-v180`。
- 涉及文件：`data/wiki-tips.json`、`data/wiki-tips-meta.json`、`scripts/build-seo-pages.mjs`、`seo-pages.css`、`seo-pages.js`、`sw.js`、`index.html`、`sitemap.xml`、`cars/*.html`（172 个）、`LOG.md`、`LOG-INDEX.md`。
- 验证：`node scripts/build-seo-pages.mjs --check` 零差异通过；改动 JS 均通过 `node --check`；全站 `<span class="wiki-kw">` 由 188 处（13 词）降为 0，351 处 `.wiki-tip` 全量覆盖；Edge 无头 4 场景（复仇者 `10078` 深色「触碰类」、深色「反弹」、浅色「锁定类」、移动 `390×844`「触碰类」）零报错、零 404，并已逐张原生视觉验收通过。

## 2026-12-22 车辆详情页故事卡片上线官方分享图与灯箱大图（SW v182）

- 改动：
  1. `scripts/sync-car-wiki.mjs` 新增 `extractShareImage()`（优先 `media.shareImage.url`，其次 `media.shareImageAdvance.url`，仅放行 `https://h65.gdl.netease.com/` 官方图床直链）；同步写入 `data/car-wiki.json` 覆盖 167/200 辆正式车（161 + 6 互斥），其余字段零变动；
  2. `vercel.json` 的 `Content-Security-Policy` `img-src` 放行 `https://h65.gdl.netease.com`；
  3. `scripts/build-seo-pages.mjs` 更新 `buildStorySection()`：有分享图车型渲染左文右图 `.story-card--with-share`（16:9 高清图 + `referrerpolicy="no-referrer"` + `loading="lazy"` + 极简磨砂放大镜「查看大图」角标），无分享图 33 辆车保持单栏全宽不留空框；
  4. `seo-pages.css` 完成桌面（≥1024px `clamp(320px,34%,400px)` 右栏、`align-items: start` 顶对齐、左栏 `.story-text` `16px/1.82`）/平板（768~1023px `minmax(240px,42%)`、`15px/1.78`）/手机（<768px 满宽堆叠、`14.5px/1.75`）全断点适配、浅色模式兼容及沉浸式 `.share-lightbox` 灯箱；经实测全量 167 张分享图四边浅色相框约 `7~8px`，缩略图与灯箱 `.share-lightbox-frame` 均采用 `scale(1.035)` 安全裁边（缩略图 hover `scale(1.06)`），彻底消除四角露白；`seo-pages.js` 实现单实例灯箱（遮罩/Esc/关闭按钮、焦点归还、滚动锁定）与图片加载失败自动退回单栏降级；
  5. 同步更新两份 `ace-racer-update/SKILL.md`（工作区与仓库内），补充新车分享图提取与验收规范；`sw.js` 递增 `calc-shell-v180` → `calc-shell-v182`（不预缓存分享图或 `cars/*.html`）；重跑 `scripts/build-seo-pages.mjs` 更新 167 个 `cars/*.html` 及 `sitemap.xml`。
- 涉及文件：`scripts/sync-car-wiki.mjs`、`data/car-wiki.json`、`vercel.json`、`scripts/build-seo-pages.mjs`、`seo-pages.css`、`seo-pages.js`、`sw.js`、`sitemap.xml`、`cars/*.html`（167 个）、`.agents/skills/ace-racer-update/SKILL.md`、`E:\WorkSpace\.agents\skills\ace-racer-update\SKILL.md`、`LOG.md`、`LOG-INDEX.md`。
- 验证：`node scripts/build-seo-pages.mjs --check` 零差异通过；改动 JS 均通过 `node --check`；Edge 无头多轮截图（`12086` 桌面/灯箱/平板/手机、`10078` 桌面、`10001` 无图桌面）均零报错、零裂图（`naturalWidth === 1390`），灯箱与失败降级实测通过；原生看图核验四角无白边、PC 左文饱满顶对齐。

## 2026-12-22 根治短时刷新滚动动画偶发不触发与连续双触发（SW v183）

- 改动：
  1. 新增 `scroll-early.js` 置于首页与静态页 `<head>` 最早期同步执行，在样式表与主脚本前按 `navigation.type` 将 `history.scrollRestoration` 设为 `manual`（仅 `back_forward` 保留 `auto`）并记录 `window.__arcNavType`；
  2. `csp-scripts/index-bindings.js` 与 `seo-pages.js` 统一重构短时刷新恢复逻辑：初始化后保持 `manual` 不再切回 `auto`；改用自控 `rAF` + ease-out cubic 单次平滑动画（防重入、严格单调递增、动态跟随 `maxY`），最长等待 `900ms` 让异步高度撑开；用户滚轮/`touchmove`/`keydown`/动画中 `pointerdown` 立即取消并交还控制权；新增 `lastObservedY` 防止卸载瞬时读到 `0` 覆写进度；`ts` 改为真实最后活动时间，`navigate` 新开强制回顶并清零旧记录；`prefers-reduced-motion` 与 `performance-mode` 瞬时落位并两帧校正；
  3. `seo-pages.css` 将初始 `html` 设为 `scroll-behavior: auto`，`DOMContentLoaded` 后加 `html.seo-smooth-ready` 再启用平滑；`scripts/build-seo-pages.mjs` 生成页 `<head>` 同步引入 `scroll-early.js` 并重建静态页；`sw.js` 递增 `calc-shell-v182` → `calc-shell-v183` 并预缓存 `/scroll-early.js`。
- 涉及文件：`scroll-early.js`、`index.html`、`csp-scripts/index-bindings.js`、`seo-pages.js`、`seo-pages.css`、`scripts/build-seo-pages.mjs`、`sw.js`、`guide.html`、`cars/index.html`、`cars/*.html`（200 个）、`sitemap.xml`、`LOG.md`、`LOG-INDEX.md`。
- 验证：`node --check` 全部改动 JS、`build-seo-pages.mjs --check` 与 `verify-guide-formulas.mjs` 均通过；Edge 无头连续 `reload()` 实测：桌面/移动首页与 `cars/12086.html` 均 3/3 稳定触发且严格单调（`drops=[]`），常规 `navigate`、`y=0` 刷新、空闲 6 分钟后刷新均正确回顶，卸载归零保护与中途滚轮接管、`prefers-reduced-motion` 均验证通过。

## 2026-12-22 车辆详情页上线大招与 SP 技能官方演示视频（SW v184）

- 改动：
  1. `scripts/sync-car-wiki.mjs` 新增 `extractSkillVideoUrl()`（白名单仅放行 `https://vod.cc.163.com/` 官方直链），写入 `ult.video` 与 `sp.video`；同步 `data/car-wiki.json` 覆盖大招视频 `200/200` 辆、SP 视频 `20/20` 辆，其余字段逐字段深比较 0 差异；
  2. `vercel.json` 的 `Content-Security-Policy` 追加 `media-src 'self' https://vod.cc.163.com https://ali-video-wpjs.cc.netease.com;`；
  3. `scripts/build-seo-pages.mjs` 新增 `skillVideoFacadeHtml()`：大招/SP 有视频时渲染 `.skill-overview--with-video`（左文右 16:9 封面触发式播放器，默认零 `<video>` 零首屏流量，大招优先复用去白边 `shareImage` 暗化封面，无图/SP 用毛玻璃微光底 + 居中播放按钮 + 「官方演示 · 点击播放」角标）；`seo-pages.css` 完成桌面/平板/手机全断点适配、加载中/失败态、浅色模式与 `prefers-reduced-motion`；`seo-pages.js` 新增 `initSkillVideos()` 实现点击加载真实 `<video controls autoplay playsinline preload="metadata" referrerpolicy="no-referrer">`、同页互斥暂停、失败重试与新窗口打开兜底；
  4. 同步更新两份 `ace-racer-update/SKILL.md` 补充 `ult.video` / `sp.video` 同步与验收规范；`sw.js` 递增 `calc-shell-v183` → `calc-shell-v184`；重跑 `build-seo-pages.mjs` 重建 200 个 `cars/*.html`。
- 涉及文件：`scripts/sync-car-wiki.mjs`、`data/car-wiki.json`、`vercel.json`、`scripts/build-seo-pages.mjs`、`seo-pages.css`、`seo-pages.js`、`sw.js`、`cars/*.html`（200 个）、`.agents/skills/ace-racer-update/SKILL.md`、`E:\WorkSpace\.agents\skills\ace-racer-update\SKILL.md`、`LOG.md`、`LOG-INDEX.md`。
- 验证：`node scripts/build-seo-pages.mjs --check` 零差异通过；改动 JS 均通过 `node --check`；按 `vercel.json` 原样 CSP + `Referrer-Policy: no-referrer` 通过 Edge 无头真实播放验收：`10078` 大招 `readyState=4` / `1280×720`、`10017` 大招与 SP 均 `readyState=4` / `1280×724` 且互斥暂停生效、失败重试与键盘 Enter 触发通过、5 张多视口截图已逐张原生视觉核验无溢出无裂图。

## 2026-12-22 播放键比例与 SP 封面优化、滚动动画回归合成器原生丝滑、手机顺序调整与全仓文档/Skill 审计（SW v185）

- 改动：
  1. 播放键与 SP 封面精修：三角 `polygon` 重算为质心 `(12, 12)` 的等边三角 `7.0 3.34 7.0 20.66 22.0 12.0`（桌面 SVG `36px` / 手机 `33px`，三角视觉高占圆直径 `40.59%` / `41.06%`，`dx=0, dy=0`）；`.skill-video-btn:hover .skill-video-play` 删除 `0 0 0 6px var(--acc-glow)` 外环，仅保留纯净微缩放与柔和投影；SP 与大招视频统一优先使用 `wiki.shareImage` 暗化封面并配左上角「大招演示」/「SP 演示」角标，无 `shareImage` 车型（如 `10017` 福特 GT）复用高清车身图展台封面，告别黑框；
  2. 手机端（`<768px`）大招卡片严格顺序调整为：`.skill-desc` → `.skill-lv-diff`（Lv.1→Lv.10 成长）→ `.skill-video-box`（16:9 满宽）→ `.skill-sub-grid`（Lv.2/3/6/8 小卡），桌面/平板保持优雅双栏；
  3. 根治刷新滚动动画掉帧卡顿：移除自控 `rAF` 逐帧 `window.scrollTo` 及每帧布局读取，改为高度稳定后单次调用浏览器合成器原生 `window.scrollTo({ top, behavior: 'smooth' })` 并通过 `scrollend` + 兜底收尾；`syncBottomHighlight` 改为 `rAF` 节流；
  4. 全面审计更新过时文档与 Skill：更新 `AGENTS.md`、`UI-SPEC.md`（v3.1）、`README.md`、`PRODUCT.md`、`DOCS_INDEX.md`、`llms.txt`、`scripts/render-screenshots.py` 及两份 `ace-racer-update/SKILL.md`（哈希一致，新增图片/视频链接获取完整流程并清理私有路径默认残留），脱敏 `scripts/extract-cars.js` 与 `data/26-07-15_29734784_android/full/assets.json`；`sw.js` 递增 `calc-shell-v184` → `calc-shell-v185`；重跑 `build-seo-pages.mjs` 重建 201 页。
- 涉及文件：`scripts/build-seo-pages.mjs`、`seo-pages.css`、`seo-pages.js`、`csp-scripts/index-bindings.js`、`sw.js`、`scripts/extract-cars.js`、`scripts/render-screenshots.py`、`data/26-07-15_29734784_android/full/assets.json`、`AGENTS.md`、`UI-SPEC.md`、`README.md`、`PRODUCT.md`、`DOCS_INDEX.md`、`llms.txt`、`.agents/INDEX.md`、`.agents/skills/INDEX.md`、`.agents/skills/ace-racer-update/INDEX.md`、`.agents/skills/ace-racer-update/SKILL.md`、`E:\WorkSpace\.agents\skills\ace-racer-update\SKILL.md`、`guide.html`、`cars/*.html`（200 个）、`LOG.md`、`LOG-INDEX.md`。
- 验证：`node --check` 全部改动 JS、`build-seo-pages.mjs --check` 零差异通过；Edge 无头连续 2 次 `reload()` 实测：`index.html`（y=1400）第 2 次 `avgDt=5.07ms / maxDt=13.4ms / 掉帧 0 / 回跳 0`，`cars/12086.html`（y=1800）`avgDt=4.17ms / maxDt=7.2ms / 掉帧 0 / 回跳 0`；手机端 `390×844` 四块 `top` 严格递增；4 张播放键/hover/手机顺序/桌面截图均原生视觉验收通过。

## 2026-12-22 交换手机端大招视频与 Lv.1→Lv.10 成长胶囊位置（SW v186）

- 改动：`seo-pages.css` 在 `@media (max-width: 767px)` 中用 `.skill-overview-text { display: contents; }` 与 `order` 将手机端大招卡片顺序改为：`.skill-desc`（技能文字）→ `.skill-video-box`（演示视频）→ `.skill-lv-diff`（Lv.1→Lv.10 成长）→ `.skill-sub-grid`（Lv.2/3/6/8），让等级成长与等级子卡保持成组，桌面与平板不受影响；`sw.js` 递增 `calc-shell-v185` → `calc-shell-v186`。
- 涉及文件：`seo-pages.css`、`sw.js`、`LOG.md`、`LOG-INDEX.md`。
- 验证：Edge 无头手机 `390×844` 实测炎龙驹 `cars/12104.html`：`desc=185` < `video=396` < `growth=595` < `subGrid=682`，原生截图核验通过。

## 2026-12-22 补齐视频与分享图胶囊按钮字体（SW v187）

- 改动：`seo-pages.css` 新增全局 `button { font-family: inherit; }` 兜底，并在 `.skill-video-btn`、`.skill-video-kind`（「大招演示」「SP 演示」）、`.skill-video-badge`（「官方演示 · 点击播放」）、`.story-share-btn`、`.story-share-badge`（「查看大图」）与 `.share-lightbox-close` 显式指定 `font-family: var(--sans);`；`sw.js` 递增 `calc-shell-v186` → `calc-shell-v187`。
- 涉及文件：`seo-pages.css`、`sw.js`、`LOG.md`、`LOG-INDEX.md`。
- 验证：Edge 无头实测 `cars/12104.html` 与 `cars/10017.html`（`Noto Sans SC` 400/500/700 已加载）：`.skill-video-btn`、`.skill-video-kind.is-ult`、`.skill-video-kind.is-sp`、`.skill-video-badge`、`.story-share-btn`、`.story-share-badge`、`.share-lightbox-title`、`.share-lightbox-open`、`.share-lightbox-close` 的 `fontFamily` 均与 `body` 一致命中 `"Noto Sans SC"`；3 张 2x 渲染截图原生验收通过。

## 2026-12-23 统一 SP 视频左上角胶囊配色（SW v188）

- 改动：移除 `seo-pages.css` 中 `.skill-video-kind.is-sp` 深色与浅色两段紫色覆盖规则，使「SP 演示」与「大招演示」完全复用统一的 `.skill-video-kind` 胶囊配色；`sw.js` 递增 `calc-shell-v187` → `calc-shell-v188`。
- 涉及文件：`seo-pages.css`、`sw.js`、`LOG.md`、`LOG-INDEX.md`。
- 验证：Edge 无头实测 `cars/10017.html` 深色与浅色模式下 `.skill-video-kind.is-sp` 与 `.skill-video-kind.is-ult` 的背景色、边框色、文字色及字体（`Noto Sans SC`）完全一致（`DARK match: True`、`LIGHT match: True`）；2x 渲染截图原生验收通过。

## 2026-12-23 雅典娜（12083）预告转正正式入库（SW v189）

- 改动：
  1. `scripts/extract-cars.js`：`UPCOMING_CARS` 移除 `12083`（变为空数组），`ADDED_AT` 登记 `12083`（2026-12-23），补充英文名 `Athena` 与搜索别名 `athena,战争女神`；
  2. 以 **26-12-22** 最新数据版本的雅典娜 `12083.json`（含大招 4 秒强制巡航与按键消失、完整 13 条技能面板、5 枚标签「触碰干扰 / 强制巡航 / 按键消失 / 极速提升 / 充能次数」、配合与克制关系、`releaseDate: 2027-01-01` 及官方分享图 `https://h65.gdl.netease.com/web_res_list_20261216/share_12083.webp`）及车身图、3 个新技能图标入库并上传 B 站 CDN（`_CAR_IMG[12083]` 指向 `https://i0.hdslb.com/`）；`data/car-overrides.json` 新增 `12083` 人工裁决记录（通读原文与 13 条面板确认无额外充能数值，`智勇双全可以充能两次` 与「大招充能次数 +1」为通用存两管措辞，赛道专精通用句不填 `nitro_charge`，干扰位无 `assist_*`，`fields: {}`）；
  3. 重建 `car-database.js`（201 辆，旧 200 辆零差异，人工裁决 65 条无未裁决警告）；同步 `data/car-wiki.json` 至 201 辆（SP 20、分享图 167 → 168、大招视频 201、SP 视频 20、发布日期 200，旧 200 辆零差异）；重建 `guide.html`、`cars/index.html`、`cars/*.html`、`sitemap.xml` 与 `data/drawer-cars.js`（`cars/index.html` 即将上线车辆占位清空、`cars/12083.html` 正式页已生成并含官方分享图与大招演示视频）；`sw.js` 递增 `calc-shell-v188` → `calc-shell-v189`。
- 涉及文件：`scripts/extract-cars.js`、`data/car-overrides.json`、`data/car-wiki.json`、`car-database.js`、`cdn-icons.js`、`data/bili-url-mapping.json`、`data/icon/skills/`（3 个新图标）、`data/26-07-15_29734784_android/full/vehicles/12083.json`、`data/26-07-15_29734784_android/full/assets/雅典娜_12083/`、`cars/12083.html`、`cars/*.html`、`cars/index.html`、`guide.html`、`sitemap.xml`、`data/drawer-cars.js`、`sw.js`、`LOG.md`、`LOG-INDEX.md`。
- 验证：`node scripts/dump-car-skills.mjs 12083` 归属自检零矛盾；`node scripts/build-seo-pages.mjs --check` 零差异通过；`node scripts/verify-guide-formulas.mjs` 通过；`python scripts/test-ace-core.py` 通过；旧 200 辆车在 `car-database.js` 与 `car-wiki.json` 均实测 0 差异；官方分享图 `share_12083.webp` 实测 `200 OK`、B 站 CDN `_CAR_IMG[12083]` 实测 `200 OK`；`cars/12083.html` 首屏、大招与视频封面、故事卡与分享图 3 张 2x 截图原生验收通过；公开仓库防呆校验通过。

## 2026-12-23 清理雅典娜旧预告图与旧 CDN 映射（SW v190）

- 改动：移除 `data/bili-url-mapping.json` 中已无引用的 `data/icon/upcoming_12083.png` 键（正式车身映射 `full/雅典娜_12083/body/12083_m.png` 保留完好），按单文件暂存核对流程删除旧预告图 `data/icon/upcoming_12083.png`（206,970 字节）；运行 `node scripts/update.mjs --cdn-only` 重建 `cdn-icons.js`（`_ICONS` 已移除 `upcoming_12083.png`，`_CAR_IMG[12083]` 仍指向 `https://i0.hdslb.com/bfs/openplatform/c6046357929f7f39a88b29af7c67f6c76daa37d7.png`）；`sw.js` 递增 `calc-shell-v189` → `calc-shell-v190`。
- 涉及文件：`data/bili-url-mapping.json`、`cdn-icons.js`、`data/icon/upcoming_12083.png`（删除）、`sw.js`、`LOG.md`、`LOG-INDEX.md`。
- 验证：全仓检索 `upcoming_12083` 除 `LOG.md` 外零残留；`node --check cdn-icons.js`、`node --check sw.js`、`node scripts/build-seo-pages.mjs --check` 零差异、`python scripts/test-ace-core.py` 均通过；`git status --short` 仅含目标改动与原有未跟踪目录。

## 2026-12-23 车辆显隐过滤与多场景公告弹窗升级（SW v191）

- 改动：
  1. `vercel.json`：CSP 的 `img-src` 增加 `https:` 以支持公告外链图片展示；未放行 `http:`，未改动 `script-src` / `connect-src` / `frame-src`；
  2. `community-plans.js` / `community-plans.css`：定义统一站点元缓存键 `arc_site_meta_cache_v1`（存 `{ ts, hidden_cars, site_meta }`，仅公开字段），将 `hidden_cars` 规范化为正整数去重数组并写入缓存，挂载 `window.__ARC_HIDDEN_CARS = new Set(...)` 并广播 `arc:hidden-cars`，拉取失败时使用未损坏缓存兜底；公告规范化支持 6 种场景类型（info / new_car / update / warning / urgent / success）、必读倒计时（0~60 秒整数钳位）、严格校验 `attach_image`（仅 https）、`attach_car_id`（正整数或 null）、`attach_chip_id`（安全白名单）与 `cta_url`（https/http 或安全单斜杠相对路径，相对路径同标签跳转）；弹窗与横幅按 6 类色系与专属线性 SVG 图标渲染，倒计时仅在页面可见时每秒递减、切后台暂停并在归零后记录 `readVersion = ann.version`，关闭时清理定时器与 `visibilitychange` 监听；新增图片（点击新窗口看原图、加载失败自动隐藏）、车辆（缩略图 + 名称 + 标签 + 查看详情 / 去测算）、芯片（图标 + 名称 + 简述）横排附件卡片；动态文案统一经 `Utils.escapeHtml` 转义，按钮与附件沿用 `var(--sans)` / `var(--round)`，深浅双主题保持 ≥ AA 对比度；
  3. `csp-scripts/index-08.js` / `csp-scripts/index-11.js` / `site-drawer.js`：新增 `isCarHidden(id)`，计算器主选车下拉、队友辅助车列表、草稿恢复与 URL `?car=` 参数统一过滤隐藏车辆，命中隐藏车辆时提示「该车辆暂未公开展示」并安全回落空选状态（不白屏不报错），监听 `arc:hidden-cars` 动态重绘并检查当前选中车辆 / 队友车；全站侧边抽屉赛车目录渲染与搜索同步跳过隐藏车辆；
  4. `seo-pages.js` / `seo-pages.css`：静态百科页启动读取 `arc_site_meta_cache_v1`，缓存有效（60 秒内）立即应用 `hidden_cars` 且零网络请求，过期或缺失时静默请求一次 `/api/plans?meta=site_config`、写回缓存并应用；`cars/index.html` 隐藏对应 `.car-card` 并同步刷新顶部可见车辆数量与空分组提示；`cars/<id>.html` 命中隐藏车辆时覆盖毛玻璃提示卡片「该车型暂未公开展示」（含返回赛车目录 `/cars/index.html` 与前往计算器 `/`），并锁定背景滚动；
  5. `sw.js` 递增 `calc-shell-v190` → `calc-shell-v191`（未将 `cars/*.html` 或动态 API 加入 `PRECACHE`）。
- 涉及文件：`vercel.json`、`community-plans.js`、`community-plans.css`、`csp-scripts/index-08.js`、`csp-scripts/index-11.js`、`site-drawer.js`、`seo-pages.js`、`seo-pages.css`、`sw.js`、`LOG.md`、`LOG-INDEX.md`。
- 验证：全部改动 JS 通过 `node --check`；`vercel.json` JSON 与 CSP 范围校验通过；`node scripts/build-seo-pages.mjs --check` 零差异；`node scripts/verify-guide-formulas.mjs` 通过；`python scripts/test-ace-core.py` 与 `python scripts/test-identity-sync.py` 均通过；临时 Playwright 验证隐藏车辆（下拉 / 抽屉 / 草稿 / URL / 动态事件 / 队友列表）、公告六类型与必读倒计时（后台暂停、Esc 阻止、解锁写 `readVersion`、手动重开可关）、三类附件卡片（车辆 / 芯片 / 破图隐藏）、相对 CTA 同标签、危险字段拦截、静态页 60 秒缓存零请求与过期单次请求均通过；公开仓库防呆守卫 worktree 模式仅命中未跟踪 `video-community/` 内音频二进制误报（未触碰该目录）。

## 2026-12-23 对抗性审查修复：公告必读绕过、隐藏车 `new_car` 例外与关键 P2 加固（SW v192）

- 改动：
  1. `community-plans.js`：P1-1 在 `[data-ann-pick-car]` 点击处理器最开头加 `if (!guardRead()) return;`，必读倒计时未解锁前阻止关闭弹窗、阻止 `pickCar`、阻止写入 `dismissedVersion`；P1-2 删除 `buildAnnCarAttachment` 中 `ann.level !== 'new_car'` 例外，`attach_car_id` 命中 `hidden_cars` 时一律返回 `''` 不渲染该车卡片；`closeAnnouncementModal` 未解锁时 toast 并显式 `return false`，正常关闭返回 `true`；`tick` 发现弹窗已不存在立即 `stopReadWatchers()` 防定时器泄漏；`sanitizeAttachImage` / `sanitizeCtaUrl` 拒绝控制字符 `/[\x00-\x1F\x7F]/`，`attach_image` 超长（>400 字符）直接返回 `''` 不截断；草稿恢复命中隐藏车后调用 `Draft.clear()` 清理残留草稿，避免每次刷新重复提示。
  2. `v4.js`：`__pvModalBack` 的 `popstate` 处理器改为先读取栈顶 `close()` 返回值，严格返回 `false` 时不弹栈、用 `writeSlot(top.id, false)` 补回占位槽后返回，避免必读倒计时期间按一次返回键就消耗掉历史槽位导致下次直接退出页面。
  3. `seo-pages.js`：`arc_site_meta_cache_v1` 的 TTL 判定改为 `age >= 0 && age < 60000`（防止未来时间戳永远命中缓存）。
  4. `csp-scripts/index-11.js`：收到 `arc:hidden-cars` 且当前 `teamMateCar` 位于隐藏集合时清空 `teamInBase` / `teamInFirst` / `teamInLoop` 为 `0`，同步重置队友车选择并 `calculate()` 重算，防止旧数值以「手动填写」幽灵残留参与计算。
  5. `csp-scripts/index-08.js`：`pickCar` 隐藏车回退分支补充 `_syncCarImageAlt(null)` 与 `CommunityPlans.notifyCarChanged(id)`（方法存在时），避免残留旧车 `alt` 或编辑方案态。
  6. `sw.js`：递增 `calc-shell-v191` → `calc-shell-v192`（含首行注释）。
- 涉及文件：`community-plans.js`、`v4.js`、`seo-pages.js`、`csp-scripts/index-11.js`、`csp-scripts/index-08.js`、`sw.js`、`LOG.md`、`LOG-INDEX.md`。
- 验证：全部改动 JS 通过 `node --check`；`node scripts/build-seo-pages.mjs --check` 零差异；`node scripts/verify-guide-formulas.mjs` 通过；`python scripts/test-ace-core.py` 与 `python scripts/test-identity-sync.py` 均通过；临时 Playwright 复测通过：P1-1 锁态点击「去测算」不关闭弹窗、不调用 `pickCar`、不写 `dismissedVersion`，解锁后正常关闭并写 `readVersion`，`closeAnnouncementModal` 锁态返回 `false`、解锁返回 `true`；P1-2 `new_car` 公告指向隐藏车 `12083` 时车辆卡片与「去测算」按钮数量均为 0（`info` 等级同样为 0）；控制字符与 >400 `attach_image` 均被清洗为 `''`；隐藏队友车后三输入归零、选择框归 `0`、结果面板归 `--` 并重算变化；锁定态 `history.back()` 后弹窗仍开且 `history.state` 补回同 id 占位槽；公开仓库防呆守卫针对改动文件零违规（未跟踪 `video-community/` 目录为既有误报，本次未触碰）。

## 2026-12-23 至美：沉鱼（chenyu）预告转正正式上线（SW v193）

- 改动：
  1. `csp-scripts/index-11.js`：`CHIP_REGISTRY` 中 `chenyu` 移除 `comingSoon: true`，按官方 26-12-22 规格转正为 `supreme` 分类 V 型芯片：`canEquip` 限复仇者（`car.id === 10078`）、`allowLabel` 为「限复仇者 / Avenger only」、`efficiencyBonus: 0.10` 接入原生充能效率计算，补充中英文说明与三条 `stats`；
  2. `scripts/build-seo-pages.mjs`：`chenyu` 从 `UPCOMING_CHIPS` 移入 `SPECIAL_CHIPS`（紧跟 `xiuhua`，`cars: [10078]`、`limit: '限复仇者'`、正式描述），`UPCOMING_CHIPS` 仅保留 `biyue`、`zhulong` 2 个；重建 `guide.html`、`cars/10078.html`、`cars/index.html`、`sitemap.xml` 与 `data/drawer-cars.js`（已实装特殊芯片 11 颗、即将上线芯片 2 颗）；
  3. `README.md` 与 `.agents/skills/ace-racer-update/SKILL.md`：同步「至美：沉鱼」由预告占位改为正式上线说明，占位示例更新为至美：闭月 / 烛龙之芯；
  4. `sw.js`：递增 `calc-shell-v192` → `calc-shell-v193`（含首行注释，`chip_chenyu.png` 已在 `PRECACHE`）。
- 涉及文件：`csp-scripts/index-11.js`、`scripts/build-seo-pages.mjs`、`guide.html`、`cars/10078.html`、`README.md`、`.agents/skills/ace-racer-update/SKILL.md`、`sw.js`、`LOG.md`、`LOG-INDEX.md`。
- 验证：`node --check csp-scripts/index-11.js`、`node --check sw.js` 通过；`node scripts/build-seo-pages.mjs --check` 零差异；`node scripts/verify-guide-formulas.mjs` 通过；`python scripts/test-ace-core.py` 与 `python scripts/test-identity-sync.py` 通过；`data/icon/chip_chenyu.png` 存在（26,909 bytes）且 B 站 CDN `https://i0.hdslb.com/bfs/openplatform/4727f0f737276ff6a1295f811446143e7d8718b4.png` 实测 `200 OK`；临时 Playwright 实测通过：复仇者（10078）可选可装备，装备前后 `E` 由 `1.0` → `1.1`（`chipEffBonus() = 0.10`），首发差值由 `17.160%` 降至 `12.076%`；雅典娜（12083）与隐匿猎手（10082）等非复仇者均不可装备且 `chipRestore('chenyu')` / `chipEquip('chenyu')` 被拦截；`?s=` 分享链接回灌成功恢复 `chenyu` 与 `E = 1.1`；`guide.html` 显示「11 颗已实装特殊芯片」「即将上线 2 颗芯片」，至美：沉鱼位于已实装特殊芯片区（标注「限复仇者」），即将上线区仅剩至美：闭月与烛龙之芯；临时测试脚本已按删除六步法清理。

## 2026-12-23 三态显隐（public / upcoming / hidden）车辆与芯片全链路前台消费与详情页防闪（SW v194）

- 改动：
  1. 统一 `arc_site_meta_cache_v1` 状态模型：`hidden_cars` 数组、`car_visibility`（正整数 ID → `upcoming` / `hidden`，兼容合并旧 `hidden_cars`）、`chip_visibility`（小写 `[a-z0-9_-]{1,32}` → `upcoming` / `hidden`）、`site_meta` 内完整保留 `hidden_cars` / `car_visibility` / `chip_visibility` / `announcement`；全局维护 `window.__ARC_HIDDEN_CARS`（仅 hidden）、`window.__ARC_CAR_VISIBILITY`、`window.__ARC_CHIP_VISIBILITY`，变更时同步派发 `arc:site-visibility` 并保留 `arc:hidden-cars` 兼容；
  2. `scroll-early.js`：对 `/cars/<id>.html` 在 body 绘制前同步读取站点元缓存，命中 `hidden` / `upcoming` 时立即添加 `html.arc-early-lock`、`data-arc-early-lock` 与极简锁屏样式（含深浅双主题背景色 `#0f1014` / `#f4f5f8`），不引入网络请求或异步阻塞；
  3. `seo-pages.js` / `seo-pages.css`：兼容新旧缓存格式与芯片显隐写入并保留公告；详情页按 `hidden`（该车型暂未公开展示）与 `upcoming`（该车型即将上线，琥珀色图标与按钮）渲染锁屏遮罩，确认非公开时用 body 锁类隐藏其他子元素防闪，最新配置恢复 `public` 时立即移除极早期锁、样式与遮罩；目录页 `hidden` 隐藏卡片、`upcoming` 保留位置并脱敏为「即将上线」占位（移除参数胶囊、数值与链接，恢复 `public` 无损还原原始卡片）；
  4. `csp-scripts/index-08.js`：新增 `getCarVisibility` 与 `window.__arcGetCarVisibility`；选车下拉跳过 `hidden`，`upcoming` 渲染为不可选的即将上线占位且不显示充能/时长等数值；筛选同步处理不可选与搜索占位；选中车辆转为非公开时立即清空并重绘；监听 `arc:site-visibility` 刷新；
  5. `csp-scripts/index-11.js`：新增 `_getChipEffectiveState`，`comingSoon` 芯片 `zhulong` / `biyue` 强制维持 `upcoming`（仅允许 `hidden`），其余按 `chip_visibility` 生效；芯片网格全量与增量路径按可见芯片数重建并过滤 `hidden`、禁用 `upcoming`（即将上线 / 敬请期待）；已装备芯片变为非公开时自动卸下并重算；队友辅助车选择器统一排除非公开车辆；
  6. `site-drawer.js` / `site-drawer.css`：兼容 `__ARC_CAR_VISIBILITY` 与 `arc:site-visibility`；抽屉列表跳过 `hidden`，`upcoming` 渲染为带「即将上线」徽章的禁用条目且不可跳转详情页；
  7. `community-plans.js`：缓存读写完整保留车辆与芯片显隐及公告；拉取 `site_config` 后同步写入三套全局状态并派发双事件；草稿恢复、方案保存提交、公告车辆附件与车辆变更联动统一将 `hidden` / `upcoming` 视为不可选；
  8. `sw.js`：递增 `calc-shell-v193` → `calc-shell-v194`（未预缓存 `cars/*.html`）。
- 涉及文件：`scroll-early.js`、`seo-pages.js`、`seo-pages.css`、`csp-scripts/index-08.js`、`csp-scripts/index-11.js`、`site-drawer.js`、`site-drawer.css`、`community-plans.js`、`sw.js`、`LOG.md`、`LOG-INDEX.md`。
- 验证：全部改动 JS 通过 `node --check`；`node scripts/build-seo-pages.mjs --check` 零差异；`python scripts/test-ace-core.py` 通过；临时 Playwright 实测通过（主站下拉 hidden 隐藏 / upcoming 脱敏不可选、芯片 `catnap` 隐藏与 `hunter` / `zhulong` / `biyue` 即将上线禁用、已装备芯片变非公开自动卸下、选车变非公开清空、抽屉脱敏条目、目录页 hidden/upcoming/恢复 public、详情页 hidden/upcoming 遮罩与恢复 public、阻断主脚本时 `scroll-early` 极早期锁定及浅色背景、旧 `hidden_cars` 缓存兼容与新旧缓存字段互通）；公开仓库防呆守卫 worktree 模式仅命中未跟踪 `video-community/` 内音频二进制既有误报，本次改动 JS/CSS 零敏感词条；临时测试脚本已按删除六步法清理。

## 2026-12-23 保险库芯片/车辆声明式动态水合与零 eval 安全接入（SW v195）

- 改动：
  1. 统一 `arc_site_meta_cache_v1` 透传 `vault_upcoming` / `vault_public`（车辆与芯片字段白名单、数组与类型校验、图标路径校验，仅存纯数据不存函数），同步维护 `window.__ARC_VAULT_UPCOMING`、`window.__ARC_VAULT_PUBLIC`，并从 `arc:site-visibility` 事件详情透传；服务端 `site_config` 成功拉取后标记 `window.__ARC_SITE_META_LOADED`；保险库占位芯片在已加载后既不在预告也不在公开列表时按 hidden 彻底隐藏并自动卸下；缓存有最新状态时优先即时应用；
  2. `csp-scripts/index-11.js`：保留 `STATIC_CHIP_REGISTRY` 中纯脱敏占位，新增零 `eval` / 零 `new Function` 的声明式 `_buildVaultChipDef` 与预告芯片构造器，动态合成 `CHIP_REGISTRY`；后端文本经 HTML 转义后再渲染、图标严格正则校验、`allowedCarIds` 仅保留正整数并生成 `canEquip`；声明式公式接入 `scale` / `cycle` / `firstCharge` / `efficiencyBonus` / `ultThreshold` / `ultDurationMult` / `ultChargeEnd` / `ultCostCurrentPct`（每轮按阈值比例扣除开大消耗，不受反制与充能效率影响）与 `assistBonus` / `assistBonusSelf` / `assistCarIds`（接入 `chipAssistBonus`、`getTeamDeviceTerms`、`assistFormulaLine` 与循环/团魂对账，补全 `_chipEnergyTags` 与循环解析盒直白文案）；可见性事件触发重组注册表、清空网格缓存、卸下非公开或失配芯片后重绘并重算；
  3. `csp-scripts/index-08.js` / `v4.js` / `desk.js` / `site-drawer.js`：保险库预告新车以脱敏不可选占位展示在主站选车下拉与全站抽屉；保险库公开新车经字段白名单校验后按 `id` 去重并入运行时车辆列表（不改写静态 `CAR_DATABASE`），立即支持选车自动填充、计算、百科与抽屉查看；切回非公开时即时移除并清空已选状态；
  4. `community-plans.js` 的 `OFFICIAL_CHIP_META` 兜底表移除提前写入的未公开芯片真实效果条目（改由通用脱敏名称与描述兜底），确保公开仓不残留限定效果数值或技能说明；
  5. `sw.js`：递增 `calc-shell-v194` → `calc-shell-v195`。
- 原因：配合后端私有内容保险库动态下发与三态切换，确保未公开数据零硬编码、零 HTML 注入与零动态代码执行风险。
- 涉及文件：`community-plans.js`、`seo-pages.js`、`csp-scripts/index-08.js`、`csp-scripts/index-11.js`、`site-drawer.js`、`v4.js`、`desk.js`、`sw.js`、`LOG.md`、`LOG-INDEX.md`。
- 验证：全部改动 JS 通过 `node --check`；`node scripts/build-seo-pages.mjs --check` 零差异；`python scripts/test-ace-core.py` 通过；临时 Playwright 实测通过（`hidden` 彻底消失并自动卸下已装备芯片、`upcoming` 芯片与车辆均为脱敏不可选占位并写入缓存、`public` 动态水合两枚芯片与两辆新车、描述/属性 HTML 转义无注入、闭月循环开大消耗与结束充能计算差值精确且解析盒/标签文案齐全、烛龙辅助能量加成本车与异车两档数值精确、团魂模式 `calculate()` 与 `_tmFirst()` / `_tmLoop()` 零对账告警、车辆切回非公开移除并清空已选、缓存/广播字段白名单与类型钳制）；公开仓库防呆守卫针对改动文件零命中（整工作区模式仍仅命中未跟踪音频目录既有误报）；临时测试脚本已按删除六步法清理。
- git 状态：仅本地未提交（按要求未 commit / push）。

## 2026-12-23 红队第 1 轮修复：保险库公开装备、闭月/烛龙公式口径、缓存 TTL 与保留字防护（SW v196）

- 改动：
  1. `csp-scripts/index-11.js`：`_buildVaultChipDef` 仅在 `allowedCarIds` 过滤后为非空正整数数组时才挂载 `canEquip`，无白名单芯片（如 `zhulong`）默认全车通用；`assistCarIds` 仅用于 `assistBonusSelf` / `assistBonus` 选择，不参与装备白名单；新增 `chipRaceTimeDelta()` 与芯片卡标签「完赛时间 −1 秒」、首发/循环解析盒属性提示（仅展示，不改核心充能）；闭月开大消耗统一按循环实际开大阈值 `targetLoop` 扣除，循环解析行明确显示「开大消耗 −13.500%（90% × 15%）」，首发解析盒标注「首发不扣除」；`chipId` 校验统一拒绝 `__proto__` / `constructor` / `prototype`，`_recomposeChipRegistry` 的 `pubById` / `upById`（以及 `seen` / `pubSet` / `upSet`）改用 `Object.create(null)`，过期缓存不在启动时信任旧 `vault_public`；
  2. `community-plans.js` / `seo-pages.js`：`arc_site_meta_cache_v1` 读写增加 60 秒 TTL 与 `config_version` 校验与透传；`fetch('/api/plans?meta=site_config')` 失败且缓存已过期时清空本地与全局 `vault_public`；服务端返回新 `config_version` 时立即覆写缓存并广播 `arc:site-visibility`（事件详情附带 `config_version`）；芯片显隐/公告芯片 ID 校验统一拦截保留字键；
  3. `guide.html` 模板与 `scripts/build-seo-pages.mjs`：即将上线占位卡补充 `data-chip-id`、计数 badge 与胶囊标记；`seo-pages.js` 监听并应用 `arc:site-visibility`，当占位芯片既不在 `vault_upcoming` 也不在 `vault_public` 时动态隐藏并更新计数，`upcoming` 保持现状；重新生成 `guide.html` / `sitemap.xml`；
  4. `sw.js`：递增 `calc-shell-v195` → `calc-shell-v196`。
- 涉及文件：`csp-scripts/index-11.js`、`community-plans.js`、`seo-pages.js`、`scripts/build-seo-pages.mjs`、`guide.html`、`sitemap.xml`、`sw.js`、`LOG.md`、`LOG-INDEX.md`。
- 验证：全部改动 JS 通过 `node --check`；`node scripts/build-seo-pages.mjs --check` 零差异；`node scripts/verify-guide-formulas.mjs`、`python scripts/test-ace-core.py`、`python scripts/test-identity-sync.py` 均通过；临时 Playwright 实测通过（`zhulong` 公开后烛龙 `12006` 与普通车 `10072` 均可装备且辅助加成分别为 `+30%` / `+20%`、`raceTimeDelta` 标签与解析提示正常；`biyue` 仅 `10099` 可装备且 `10072` 锁定，加速装置 `80%` 首发 / `90%` 循环下消耗 `13.500` 与公式对账 `calculate()` / `_tmFirst()` / `_tmLoop()` 误差 `< 0.0005` 零告警，`counter=100` / `efficiency=0` 与多芯片叠加无 NaN；`guide.html` `hidden` 占位卡消失且计数 `1`、`upcoming` 保持 `2`；主站与 guide 过期缓存 + 请求失败均清空 `vault_public`，`config_version` 变化即时覆写缓存并广播；伪造 `__proto__` / `constructor` / `prototype` 键与芯片均被拦截）；临时脚本已按删除六步法清理。
- git 状态：仅本地未提交（按要求未 commit / push）。

## 2026-12-23 红队第 2 轮剩余修复：过期缓存双清 vault 列表与静态页首次 config_version 校验（SW v197）

- 改动：
  1. `community-plans.js` / `seo-pages.js`：`stripStaleVaultPublic` 与 `clearStaleVaultPublicInCache` 在缓存过期、离线且缓存已过期或 `config_version` 不匹配时同步清空 `vault_upcoming` 与 `vault_public`（含 `site_meta` 内副本），避免从 `upcoming` 切回 `hidden` 后旧占位继续展示；
  2. `seo-pages.js`：`initHiddenCarsMeta()` 命中 60 秒新鲜缓存时先立即应用防闪，但每页仍以 `{ cache: 'no-store' }` 校验一次 `site_config`；返回 `config_version` 与本地一致则跳过冗余刷新，不同则立即覆写缓存并应用显隐（派发 `arc:site-visibility`）；
  3. `csp-scripts/index-11.js`：`_chipCacheFresh` 增加 `config_version` 失配判定，`_chipCacheVaultLists` 读取 `upcomingChips` / `publicChips` 均受新鲜度约束，过期或版本不匹配视作空；
  4. `sw.js`：递增 `calc-shell-v196` → `calc-shell-v197`。
- 涉及文件：`community-plans.js`、`seo-pages.js`、`csp-scripts/index-11.js`、`sw.js`、`LOG.md`、`LOG-INDEX.md`。
- 验证：全部改动 JS 通过 `node --check`；`node scripts/build-seo-pages.mjs --check` 零差异；`python scripts/test-ace-core.py` 通过；临时 Playwright 实测通过（静态页/主站过期缓存 + 接口失败时 localStorage 与全局及事件中的 `vault_upcoming` / `vault_public` 同时清空；静态页新鲜缓存仍携带 `cache: 'no-store'` 校验一次 `site_config`，版本变化覆写缓存并刷新隐藏车辆卡片与事件，版本一致不重复刷新；`_chipCacheVaultLists` 过期与版本失配均返回空、新鲜缓存正常返回两列表）；临时脚本已按删除六步法清理。
- git 状态：仅本地未提交（按要求未 commit / push）。

## 2026-12-24 修复即将上线车辆目录卡片变暗并恢复与正式车一致的 hover 动效（SW v199）

- 改动：
  1. `seo-pages.css`：移除 `.car-card.is-meta-upcoming` 的整卡 `opacity: .78`，并删除 `.car-card.is-meta-upcoming:hover` 的 `transform: none`，使后台设为 `upcoming` 的车辆卡片默认亮度恢复 100%，悬停时与正式车共用 `.car-card:hover` 的 `translateY(-3px)` 上浮及 `.car-card-ghost-img` 的 `translateX(-6px) scale(1.08)`、`opacity: 1`、`saturate(1.18) contrast(1.05)` 放大提亮动效；保留「即将上线」琥珀徽章、不可点击与金色 hover 描边；
  2. `sw.js`：`CACHE_NAME` 递增 `calc-shell-v198` → `calc-shell-v199`（并同步头部注释版本号）。
- 涉及文件：`seo-pages.css`、`sw.js`、`LOG.md`、`LOG-INDEX.md`。
- 验证：Playwright（Chrome 1440×900，本地静态服务注入 `arc_site_meta_cache_v1` 将 `12083` 设为 `upcoming`）实测：雅典娜卡片进入「即将上线」分组，默认 `opacity: 1`、无链接；hover 后卡片 `matrix(1,0,0,1,0,-3)`、车图 `matrix(1.08,0,0,1.08,-6,0)`、车图 `opacity: 1`、`saturate(1.18) contrast(1.05)`，与普通车卡 `12086` hover 实测值完全一致，零脚本报错，截图目视通过；`node --check sw.js`、`node scripts/build-seo-pages.mjs --check`、`node scripts/verify-guide-formulas.mjs`、`python scripts/test-ace-core.py`、`python scripts/test-identity-sync.py` 均通过。

## 2026-12-24 公告弹窗与横幅强调色统一跟随站点主题色（SW v200）

- 改动：
  1. `community-plans.css`：移除公告 6 种类型（info / new_car / update / warn / urgent / success）的 `--ann-accent` 专属色覆盖（深浅双主题），并清理旧版 `.cp-ann-dialog` / `.cp-ann-level-pill` / `.cp-site-banner` 的 warn/success 硬编码色、浅色 `.cp-site-banner.is-success .ico` 与长截图导出回退规则，改为公告弹窗与横幅统一使用 `--ann-accent: var(--acc)`（跟随站点主题色 / 车辆品质色），公告类型区分仅由专属 SVG 图标与标签文案承担；
  2. `sw.js`：`CACHE_NAME` 递增 `calc-shell-v199` → `calc-shell-v200`（并同步头部注释版本号）。
- 涉及文件：`community-plans.css`、`sw.js`、`LOG.md`、`LOG-INDEX.md`。
- 验证：Playwright（Chrome 1440×900，本地静态服务选传说车 `12086` 激活金色 `--acc: #ffbf2e`）逐一打开 6 种公告类型实测：弹窗与徽章 `--ann-accent` 均等于 `--acc`，徽章前景色为 `rgb(255, 191, 46)`，「常规通知」不再出现蓝色边框/徽章，顶部公告横幅 `--ann-accent` 同步等于 `--acc`；截图目视通过、零脚本报错；`node --check sw.js`、`node scripts/build-seo-pages.mjs --check`、`node scripts/verify-guide-formulas.mjs`、`python scripts/test-ace-core.py`、`python scripts/test-identity-sync.py` 均通过。

## 2026-12-24 修复目录页刷新时即将上线卡片延迟闪现（SW v201）

- 改动：
  1. `scroll-early.js`：目录页早期脚本不再只做全量 `display:none` 预隐藏——对 `hidden` 车辆继续预隐藏，对 `upcoming` 车辆改为在卡片节点解析完成时由 `MutationObserver` 立即生成顶部「即将上线」分组并完成脱敏占位替换与移入（沿用 `seo-pages.js` 的 `is-meta-upcoming` / `is-coming-soon`、`__metaOrigAttrs`、`__metaUpcomingHtml`、`__arcOrigParent` 等状态字段与占位文案，确保后续 `seo-pages.js` 接管、筛选与恢复 `public` 时无损衔接与还原）；早期隐藏选择器对 upcoming 增加 `:not(.is-meta-upcoming)`，脱敏完成即显示；卡片完整性校验以名称链接与主操作按钮文本解析完成作为条件，避免解析中途移动未闭合节点；
  2. `sw.js`：`CACHE_NAME` 递增 `calc-shell-v200` → `calc-shell-v201`（并同步头部注释版本号）。
- 涉及文件：`scroll-early.js`、`sw.js`、`LOG.md`、`LOG-INDEX.md`。
- 验证：Playwright 时间线（4× CPU 降速，缓存标 `12083` upcoming）：首屏 FCP 约 688ms，早期接管后「即将上线」卡片在约 359ms 即已可见（修复前需等 `seo-pages.js` 在约 1264ms 执行后才出现，晚于首屏近 0.5 秒）；功能回归通过：顶部「即将上线 1 辆」分组及 201 卡片总数、占位无链接且无品质属性、`seo-pages.js` 接管后无重复分组、缓存过期但服务端恢复 `public` 时卡片无损还原到原分组首个位置、`hidden` 与 `upcoming` 并存正常、零脚本报错，截图目视通过；`node --check scroll-early.js`、`node --check sw.js`、`node scripts/build-seo-pages.mjs --check`、`node scripts/verify-guide-formulas.mjs`、`python scripts/test-ace-core.py`、`python scripts/test-identity-sync.py`、`gitleaks` 均通过。

## 2026-12-24 重构并同步 ace-racer-update Skill 与过时文档索引

- 改动：
  1. 工作区级完整 Skill（`E:\WorkSpace\.agents\skills\ace-racer-update\`）：明确公开安全版与工作区完整版边界；将 `SKILL.md` 2 处与 `references/adjudication.md`、`extraction-and-formulas.md`、`vault-and-visibility.md` 共 5 处 `CACHE_NAME` 过时快照（`calc-shell-v195` / `v185`）改为以实际 `sw.js` 为准（编写时实测 `calc-shell-v201`）；`SKILL.md`、`references/media-and-seo.md`、`references/vault-and-visibility.md` §6.4.6 补充目录页 `arc-dir-early-vis` 预隐藏、`MutationObserver` 早期接管 `#metaUpcomingGroup`、`seo-pages.js` 无缝接管及恢复 `public` 无损还原；`INDEX.md` 同步说明。
  2. 公开仓 `.agents/skills/ace-racer-update/`：重构为公开安全版渐进披露结构 —— 重写脱敏 `SKILL.md` 与 `INDEX.md`，新增 `references/adjudication.md`、`extraction-and-formulas.md`（剔除私有后端文件表）、`media-and-seo.md`、`upcoming-placeholders.md`（即将上线脱敏占位、三态显隐前端表现、目录/详情早期防闪与验收）；全部 `.md` 通过公开守卫敏感词扫描。
  3. `scripts/sync-skill.sh`：检测目标目录含仓库外额外文件时拒绝覆盖（除非 `ALLOW_PUBLIC_OVERWRITE=1`），防止公开安全版误覆盖含私有细则的工作区级完整副本；两份 `references/extraction-and-formulas.md` 同步说明。
  4. 过时文档同步：`AGENTS.md`（`CACHE_NAME` 改为读取实际值/实测 v201、补 `scroll-early.js` 目录早期接管说明、文档列表加入 `references/`）、`DOCS_INDEX.md`（日期与 Skill 结构、当前 201 辆 / 168 分享图 / 201 大招视频 / 20 SP）、`.agents/INDEX.md`、`.agents/skills/INDEX.md`、`README.md` 与 `llms.txt`（数量基线更新）。
- 涉及文件：`.agents/INDEX.md`、`.agents/skills/INDEX.md`、`.agents/skills/ace-racer-update/INDEX.md`、`.agents/skills/ace-racer-update/SKILL.md`、`.agents/skills/ace-racer-update/references/*.md`、`AGENTS.md`、`DOCS_INDEX.md`、`README.md`、`llms.txt`、`scripts/sync-skill.sh`、`LOG.md`、`LOG-INDEX.md`。
- 验证：公开安全版 Skill 全部 Markdown 通过公开守卫敏感词正则扫描（CLEAN）；`sh -n scripts/sync-skill.sh` 通过；`scripts/sync-skill.sh` 对工作区级完整副本按预期拒绝覆盖且副本 SHA-256 未变；`node scripts/build-seo-pages.mjs --check` 零差异、`node scripts/verify-guide-formulas.mjs` 通过；`git diff --check` 通过；实测正式车 201、分享图 168、大招视频 201、SP 视频 20、`sw.js` 为 `calc-shell-v201`。

## 2026-12-26 车辆详情页核心充能卡片改显起步总能量（SW v202）

- 改动：
  1. `scripts/build-seo-pages.mjs`：`carMetrics()` 新增 `startEnergy` 与 `startEnergyNote` —— 起步能量 = `min(100, (ace_charge + init_ratio) / 100) + ult_charge_first`（无额外充能时即基础起步充能；有额外充能时小字拆分 `起步充能 X% + 额外充能 Y%`）；`statTile()` 支持可选 `note` 渲染 `.stat-note`；详情页 `#sec-charge` 第一行第二格由「起步充能」改为「起步能量」并展示总值与拆分小字（复仇者 10078：起步能量 52%，`起步充能 32% + 额外充能 20%`；光天使 12082：起步能量 126%，`起步充能 26% + 额外充能 100%`）；
  2. `seo-pages.css`：新增 `.stat-note` 小字样式（11.5px / 行高 1.45 / `--ink-2` / 等宽数字 / 自动换行），网格内其余卡片自动等高；
  3. 重新生成 `cars/*.html`（201 页）与 `sitemap.xml`（`dateModified` 与 `<lastmod>` 更新至 2026-12-26）；`sw.js` 递增 `calc-shell-v201` → `calc-shell-v202`。
- 涉及文件：`scripts/build-seo-pages.mjs`、`seo-pages.css`、`cars/*.html`（201）、`sitemap.xml`、`sw.js`、`LOG.md`、`LOG-INDEX.md`。
- 验证：Playwright 桌面 1440×900 与手机 390×844 实测 10078 显示 `起步能量` / `52%` / `起步充能 32% + 额外充能 20%`，12082 显示 `126%` 与 `起步充能 26% + 额外充能 100%`，10000（无额外充能）仅显示 `起步能量` / `34%` 且无小字；同行 5 格等高、桌面与手机零横向溢出、零脚本报错，截图目视通过；`node --check scripts/build-seo-pages.mjs`、`node --check sw.js`、`node scripts/build-seo-pages.mjs --check`、`node scripts/verify-guide-formulas.mjs`、`python scripts/test-ace-core.py`、`python scripts/test-identity-sync.py`、`gitleaks` 均通过。

## 2026-12-26 统一全站起步能量展示、封堵详情页跨车引用泄露并同步 Skill（SW v204）

- 改动：
  1. **全站起步能量口径统一**：`scripts/build-seo-pages.mjs` 的目录卡片（`carCardHtml()`）、详情页 SEO `description` 与目录「参数口径说明」统一改为「起步能量 = 起步充能 + 起步额外充能（ult_charge_first，没有则为 0）」，目录卡片悬停 `title` 展示 `起步充能 X% + 额外充能 Y%`；`desk.js` 主站桌面「出厂数据」六格的「起步充能」同步改为「起步能量」总值（含中英文与悬停拆分标题，并修正 `tile()` 的 `title` 属性拼接）；重新生成 `cars/index.html`、201 个 `cars/*.html` 与 `sitemap.xml`。
  2. **封堵详情页跨车引用泄露**：`scripts/build-seo-pages.mjs` 为配合/被克制 `.restraint-car-card` 补 `data-car-id`、计数 `[data-restraint-count]` 与空态 `[data-restraint-empty]`，为同定位区补 `[data-same-pos-section]`；`seo-pages.js` 新增 `applyRelatedCarsVisibility()`，对所有 `.car-card[data-car-id]` / `.restraint-car-card[data-car-id]` 按 `getCarVisibility()` 隐藏 `hidden`/`upcoming`，同步配合/克制计数与空态、同定位区无可见卡片时整段隐藏；`scroll-early.js` 详情页注入 `style#arcDetailEarlyVisStyle` 在首屏预隐藏非公开跨车卡片，`releaseDetailEarlyVis()` 在显隐应用后释放；`seo-pages.css` 补 `.restraint-car-card.is-meta-hidden`、`.section[hidden]`、`.restraint-car-grid[hidden]`、`[data-restraint-empty][hidden]` 显隐规则。
  3. **Skill 与文档同步**：工作区级与公开仓 Skill 的 `CACHE_NAME` 版本更新为以实际 `sw.js` 为准（编写时实测 `calc-shell-v204`）；两份 `references/extraction-and-formulas.md` 补「起步能量」页面展示口径；`references/vault-and-visibility.md` §6.4.6 与公开 `references/upcoming-placeholders.md` / `references/media-and-seo.md` 补详情页跨车引用预隐藏、计数/空态与验收项；`AGENTS.md` 同步 v204。
  4. `sw.js` 递增 `calc-shell-v202` → `calc-shell-v204`（合并本轮两次前端改动最终为 v204）。
- 涉及文件：`scripts/build-seo-pages.mjs`、`seo-pages.js`、`seo-pages.css`、`scroll-early.js`、`desk.js`、`sw.js`、`cars/index.html`、`cars/*.html`（201）、`sitemap.xml`、`.agents/skills/ace-racer-update/*`、`AGENTS.md`、`LOG.md`、`LOG-INDEX.md`。
- 验证：Playwright 实测目录卡片（10078 `起步能量 52%` 且 `title` 拆分、12082 `126%`、10000 `34%` 无 title）、主站桌面 `desk.js`（10078/10000 一致）、详情页（10078 小字单行、SEO `description` 为「起步能量」）；模拟 `car_visibility['12083']='upcoming'` 遍历全部 54 个引用 `12083` 的详情页：同定位卡片与配合/克制小卡零可见泄露、计数与空态一致、无残留早期样式，恢复 `public` 后正常显示，阻断 `seo-pages.js` 时 `arcDetailEarlyVisStyle` 预隐藏生效；`node --check` 全部改动 JS、`node scripts/build-seo-pages.mjs --check` 零差异、`node scripts/verify-guide-formulas.mjs`、`python scripts/test-ace-core.py`、`python scripts/test-identity-sync.py`、`gitleaks` 均通过。

## 2026-12-26 优化手机端核心充能网格排版消除空白拉伸（SW v205）

- 改动：
  1. `scripts/build-seo-pages.mjs`：`statTile()` 支持可选 `className`；核心充能网格加 `is-charge-grid` 并为 5 个指标补 `.stat-ult-threshold` / `.stat-start-energy` / `.stat-nitro-charge` / `.stat-nitro-duration` / `.stat-ult-duration` 类；重新生成 201 个 `cars/*.html`。
  2. `seo-pages.css`：`.stat-note` 字号 11.5px → 11px；在 `@media (max-width: 760px)` 的 2 列断点下对 `.is-charge-grid` 重排：大招阈值 + 单次氮气充能（第 1 行）、起步能量整行满宽（第 2 行，`grid-column: 1 / -1`）、氮气时长 + 大招时长（第 3 行），消除小字换行导致相邻「大招阈值」卡片被 grid 拉伸出现的底部空白。
  3. `sw.js` 递增 `calc-shell-v204` → `calc-shell-v205`；工作区级/公开仓 Skill 与 `AGENTS.md` 的 `CACHE_NAME` 参考同步 v205。
- 涉及文件：`scripts/build-seo-pages.mjs`、`seo-pages.css`、`cars/*.html`（201）、`sw.js`、`.agents/skills/ace-racer-update/*`、`AGENTS.md`、`LOG.md`、`LOG-INDEX.md`。
- 验证：Playwright 在 1440/1024/820/760/419/390/375/320 宽度实测 10078 详情页：760px 及以下「起步能量」整行满宽且小字单行、其余四项两两同一行且等高、大招阈值不再被拉伸（≤76px）、零横向溢出；1440/1024 保持桌面 5 列原顺序；419 与 1440 截图目视通过、零脚本报错；`node --check`、`build-seo-pages.mjs --check`、`verify-guide-formulas.mjs`、`test-ace-core.py`、`test-identity-sync.py`、gitleaks 均通过。
