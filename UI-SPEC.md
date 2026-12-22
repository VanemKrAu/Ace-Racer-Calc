# 王牌竞速芯片计算器 · 网站 UI 设计与工程规范 (UI-SPEC)

> **版本**：v3.1 (2026-12-22)
> **适用范围**：本项目所有前端页面与脚本，包括主页面 `index.html`、样式（`style.css`、`community-plans.css`、`site-drawer.css`、`seo-pages.css`）、数据脚本（`car-database.js`、`data/talents-data.js`、`data/drawer-cars.js`、`cdn-icons.js`）、构建期词条数据（`data/wiki-tips.json`、`data/wiki-tips-meta.json`）、动态交互脚本（`csp-scripts/index-bindings.js`、`csp-scripts/index-01.js` ~ `index-14.js`、`scroll-early.js`、`v4.js`、`community-plans.js`、`view.js`、`liquid-theme.js`、`desk.js`、`profile.js`、`site-drawer.js`）以及静态 SEO 长尾页（`guide.html`、`cars/index.html`、`cars/<id>.html`）。
> **核心宗旨**：**所有后续开发人员与 Agent 必须 100% 遵守本规范，严禁凭主观臆想自创 UI 或随意打破既有排版平衡**。

---

## 目录
- [一、 第 0 号最高复用准则（UI 红线）](#一-第-0-号最高复用准则ui-红线)
- [二、 色彩系统与材质规范](#二-色彩系统与材质规范)
- [三、 PC 端双列排版与“抗瘸腿”数学平衡准则](#三-pc-端双列排版与抗瘸腿数学平衡准则)
- [四、 全站统一高度变形与展开动画规范（__pvMorph 铁律）](#四-全站统一高度变形与展开动画规范__pvmorph-铁律)
- [五、 徽章与图标纯净展示规范](#五-徽章与图标纯净展示规范)
- [六、 赋能系统与状态互斥设计规范](#六-赋能系统与状态互斥设计规范)
- [七、 移动端与全端响应式适配规范](#七-移动端与全端响应式适配规范)
- [八、 核心组件、交互样板与 SEO FAQ 规范](#八-核心组件交互样板与-seo-faq-规范)
- [九、 全站抽屉与静态 SEO 深度组件规范](#九-全站抽屉与静态-seo-深度组件规范)

---

## 一、 第 0 号最高复用准则（UI 红线）

1. **绝对复用，禁止自创与禁用原生 `<select>`**：
   - 网站已有成熟组件模式的一律 100% 复用，严禁在不同卡片里自造第二套开关、下拉框、分段器或折叠机制；
   - **全站任何页面与弹窗绝对禁止使用原生 `<select>` 标签**，统一下拉控件复用 `.dropdown-container` / `.dropdown-menu`；
   - 严禁擅自引入未在规范中的色彩、圆角、阴影或动画曲线。
2. **严禁纯色死黑底**：
   - 本站背景为深邃微透多层毛玻璃（Glassmorphism），任何卡片、分段器、条目**绝对禁止写死 `#000` / `#111` 等纯色无层次死黑背景**；
   - 必须使用系统变量 `--surface`、`--cell`、`--fill`，配合浅色 `--surface-glint` / `--surface-shadow` 与深色顶光微渐变、`--surface-rim` 内高光描边、`--surface-edge` 细边和 `--surface-drop` 投影。
   - 页面主题默认是深色（`.ds-c:not(.light-mode)` 命中）；切换为浅色时由 `.ds-c.light-mode` 控制；静态 SEO 页使用 `seo-pages.css` 的固定深色 Token 与 `body[data-quality]` 品质色，不参与主站深浅切换。
3. **视觉语言一致性**：
   - 状态激活态（Active）统一以当前 `--acc` 为主题色：强调色描边高光（`var(--acc)`）+ 半透明浅底（`var(--acc-soft)` / `var(--raise)`）或垂直微光渐变（如 `.empower-item.active` 使用 `linear-gradient(180deg, color-mix(in oklab, var(--acc) 16%, transparent), transparent)`）；
   - 字体与排版统一使用 `style.css` 的字体变量：`--sans: "Noto Sans SC", system-ui, -apple-system, "PingFang SC", "HarmonyOS Sans SC", "MiSans", "Microsoft YaHei UI", "Microsoft YaHei", "Segoe UI", sans-serif`、`--round`（圆体标题/数字）、`--mono`（等宽），数字展示必须启用 `font-variant-numeric: tabular-nums` 避免抖动。
4. **同类控件全仓排查与设计一致性铁律**：
   - **修改任何一个控件或模块的视觉效果（颜色、透明度、描边、圆角、投影、动效或间距）时，严禁只改眼前这一个实例，必须同步排查全站（主站 `style.css`、`community-plans.css`、`site-drawer.css` 及静态页 `seo-pages.css`）中的全部同类控件或同系列组件，确认并统一一并更新，保证全站跨页面、跨模块视觉语言高度一致**。

---

## 二、 色彩系统与材质规范

全站严格依托 CSS 变量构建深色与浅色双套色彩体系（定义于 `style.css` 的 `.ds-c` / `.ds-c.light-mode` / `.ds-c:not(.light-mode)` 及相关品质选择器）：

### 1. 全局设计 Token 表

| 变量名 | 浅色模式（.light-mode） | 深色模式（默认） | 用途与语义 |
| :--- | :--- | :--- | :--- |
| `--bg` | `#e4e7ef` | `#05060a` | 页面底层主背景 |
| `--cell` | `#ffffff` | `#1c1c1e` | 不透明控件/次级底色（如旧版卡片基底兜底） |
| `--surface` | `rgba(255,255,255,.44)`（支持 `color-mix` 时按 `--acc` 混入 3%） | `rgba(22,23,29,.62)`（支持 `color-mix` 时按 `--acc` 混入 8%） | 一级卡片毛玻璃半透明基底 |
| `--surface-edge` | `rgba(255,255,255,.72)` | `rgba(255,255,255,.055)` | 一级卡片外边框/内描边细边 |
| `--surface-rim` | `rgba(255,255,255,.94)` | `rgba(255,255,255,.09)` | 卡片顶部 1px 模拟光照的高光内描边 |
| `--surface-drop` | `0 12px 32px -12px rgba(24,32,56,.13), 0 2px 6px rgba(24,32,56,.04)` | `0 22px 44px -22px rgba(0,0,0,.7)` | 卡片悬浮投影（柔和深色投影） |
| `--surface-glint` | `linear-gradient(160deg, rgba(255,255,255,.34) 0%, rgba(255,255,255,.04) 54%, rgba(255,255,255,.16) 100%)` | 未单独定义（使用通用顶光渐变） | 浅色玻璃高光面 |
| `--surface-shadow` | 复合内高光 + `--surface-drop` 组合（浅色模式定义） | 未单独定义 | 浅色卡片完整阴影层 |
| `--fill` | `rgba(17,24,39,.058)` | `rgba(255,255,255,.065)` | 二级嵌套条目、选项框底色（微透底） |
| `--fill-2` | `rgba(17,24,39,.145)` | `rgba(255,255,255,.16)` | 滑块轨道/次级强调填充/滚动条 |
| `--fill-hover` | `rgba(17,24,39,.095)` | `rgba(255,255,255,.1)` | 悬停态背景 |
| `--sep` | `rgba(17,24,39,.085)` | `rgba(255,255,255,.08)` | 分隔线/边框 |
| `--raise` | `rgba(255,255,255,.12)` | `rgba(255,255,255,.075)` | 浮起层/滑块药丸底色 |
| `--ink` | `#111114` | `#f5f5f7` | 主文字颜色 |
| `--ink-2` | `#5f5f67` | `#a3a3aa` | 次要说明文字、辅助标签 |
| `--ink-3` | `#6f6f78` | `#6c6c73` | 占位符、禁用态文字、弱提示 |
| `--acc` | 未选车 `#1d1d1f`；传说 `#f2a900` / 史诗 `#9b5de5` / 稀有 `#1e90e8` / 普通 `#2fb872` | 未选车 `#8e8e93`；传说 `#ffbf2e` / 史诗 `#b77bff` / 稀有 `#4aaeff` / 普通 `#3ccf84` | 品牌/车辆品质强调色、激活边框、焦点圈 |
| `--acc-ink` | 未选车 `#1d1d1f`；传说 `#9a6400` / 史诗 `#7a3fc4` / 稀有 `#0f6fb8` / 普通 `#15814a` | 未选车 `#f5f5f7`；传说 `#ffc94d` / 史诗 `#c99bff` / 稀有 `#6fbfff` / 普通 `#5edc9b` | 强调色前景文字（保证对比度） |
| `--acc-soft` / `--acc-glow` / `--flash-rgb` | 按品质动态定义（低透明度底色/辉光/RGB 值） | 按品质动态定义 | 激活底、柔和辉光、动效数值 |
| `--zone-first` / `--zone-loop` | `#ff8a1f` / `#14c4e3` | `#ff8a1f` / `#14c4e3` | V4 分区光：首发点火橙 / 循环回路青 |
| `--r-lg` | `20px` | `20px` | 大卡片外层圆角 |
| `--r-md` | `14px` | `14px` | 内部子卡片、输入框、条目圆角 |
| `--r-sm` | `10px` | `10px` | 徽章、小型 Pill 标签圆角 |

> 静态 SEO 页（`seo-pages.css`）使用独立固定深色 Token：`--bg:#05060a`、`--surface:rgba(22,23,29,.62)`、`--surface-edge:rgba(255,255,255,.08)`、`--surface-rim:rgba(255,255,255,.12)`、`--fill:rgba(255,255,255,.04)`、`--ink:#f0f2f5`、`--ink-2:#9ba1ad`、`--ink-3:#636b78`、`--acc:#8e8e93`、`--acc-soft:rgba(142,142,147,.15)`、`--acc-ink:#d6d8dd`，品质强调色由 `body[data-quality]` 覆盖为深色品质色，`color-scheme: dark`。

### 2. 标准卡片材质代码范式（当前实现）
```css
.ds-c .card {
  background-color: var(--surface);
  background-image: linear-gradient(180deg, rgba(255, 255, 255, .045), rgba(255, 255, 255, 0) 140px);
  border-radius: var(--r-lg);
  padding: 18px;
  box-shadow: inset 0 1px 0 var(--surface-rim),
              inset 0 0 0 1px var(--surface-edge),
              var(--surface-drop);
}
/* 浅色模式改用高光面与浅色复合阴影 */
.ds-c.light-mode .card:where(:not(.result-card, .tm-result)) {
  background-image: var(--surface-glint);
  box-shadow: var(--surface-shadow);
}
```
> 说明：卡片背景本身透出页面已模糊的环境底图，**不再给所有卡片叠加 `backdrop-filter`**（省 GPU）；个别浮层/弹窗（如 `.seo-faq-details`）可按需单独使用 `backdrop-filter: blur(16px)`。

---

## 三、 PC 端双列排版与“抗瘸腿”数学平衡准则

### 1. 什么是“瘸腿”问题？
在桌面端宽屏（`≥850px`），主操作区由两列构成的 Flex 布局（`#topLayout > .desktop-col`）。当其中某一列的内容远长于另一列时，短的那一侧下方会产生一大段空荡荡的死黑空白，被用户称为“瘸腿”。

### 2. 双列高度平衡法则（硬性约束）
两列卡片职责分配经过严谨测算，**严禁随意跨列移动卡片**：
- **左列固定卡片集合**（1440×900 默认未选车状态实测总高约 `1134px`）：
  1. `#cardCoreParams`（全局核心基准充能参数）
  2. `#cardNitro`（氮气规格及单发时长同步）
  3. `.counter-card`（对手反制干扰设定）
  4. `.eff-card-mobile`（车辆技能附加充能效率；窄屏下通过 `order: 10` 沉底）
- **右列固定卡片集合**（默认状态实测总高约 `1140px`）：
  1. `.empower-card`（全赋能系统矩阵；面板 `.empower-tab-pane` 桌面限高 `460px` + 半透明细滚动条）
  2. `.extra-card`（扩展自充能附加模块）
  3. `#extraCustomSection`（自定义触发自充能）
- **两列下方全宽独立展示卡片**：
  - `特殊芯片卡片（#cardChips）`：独占全宽放置在 `#topLayout` 容器正下方！**绝对禁止将特殊芯片塞进左列或右列**！
    - *血泪教训*：一旦把特殊芯片塞入左列，左列高度瞬间从 1137px 暴增至 1357px，导致右列下方立刻空出 220px 巨大死黑断层，引发更严重的瘸腿！
- **动态增长说明**：2026-12-15 在 1440×900 默认状态实测左列约 `1134px`、右列约 `1140.1px`，差值约 6px；选中带自定义自充能等字段的车辆时，右列会按自动填充内容增长（例如选中炎龙驹时实测右列约 1261px），因此更必须保持 `.empower-tab-pane` 的最大高度与内部滚动，绝不能靠搬移左列卡片来“填坑”。

### 3. 动态展开卡片的“最大高度视口化”铁律
右列的卡片如果带有丰富子项（如全赋能的 12 项矩阵）：
- **禁止让卡片无限向下自由撑开**；
- 必须为滚动子容器（如 `.empower-tab-pane`）设置固定的 `max-height: 460px`（窄屏 `400px`），并配置优雅的半透明细滚动条：
  ```css
  @media (min-width: 850px) {
    .ds-c .empower-tab-pane {
      max-height: 460px;
      overflow-y: auto;
      overflow-x: hidden;
      padding-right: 4px;
      scrollbar-width: thin;
      scrollbar-color: var(--fill-2) transparent;
    }
  }
  ```
- 这样无论右侧赋能内容如何切换展开，右列高度始终被锚定在可控范围，与左列保持对称平衡。

---

## 四、 全站统一高度变形与展开动画规范（__pvMorph 铁律）

网站所有可折叠卡片（方案库、赋能、特殊芯片、自充能模块、教程、FAQ 等）**全部由 `window.__pvMorph` 统一驱动 Web Animations API**（实现位于 `v4.js`），严禁使用粗糙的 CSS `max-height` 猜测动画或瞬间切 display。

### 1. `window.__pvMorph` 参数签名与运行机制
```javascript
window.__pvMorph(el, opening, keys, kids, prepare, finish, fromZero);
```
- `el`：执行高度变形的目标元素容器（卡片根节点）；
- `opening`：是否为展开（`true` 为展开，`false` 为收起）；
- `keys`：变形的尺寸属性键名数组（如 `['height']`，教程折叠也可传 `['height', 'marginBottom']`）；
- `kids`：参与透明度淡入/平移渐变的子元素数组（**可包含 `el` 自身**，也可传直接子元素集合；不能传父级/无关节点）；
- `prepare`：**核心回调**。必须在回调内部改变 DOM/类名，并返回目标终点尺寸对象；未返回的键按 `0` 处理；
- `finish`：动画彻底完成（或不做动画直接落态）后的清理回调；
- `fromZero`：可选布尔值，`true` 时起点所有键按 0 计算（用于 `<details>` 关闭时内容仍有布局尺寸的场景）。
- 实际运行约束：`prefers-reduced-motion` 或 `body.performance-mode` 下不播放动画；目标父/元素不在视口附近（`inView`）不播放动画；终点与起点高度差 `< 2px` 时直接 `finish()`；动画时长 `min(420, max(240, 180 + dist * 0.4))` ms，缓动 `cubic-bezier(.2,.8,.2,1)`；中途打断时从当前动画帧反向衔接。

### 2. 展开与收起的标准时序（绝不可颠倒！）
```javascript
// ✅ 正确范式（展开时必须在 prepare 内移除 pv-collapsed）
if (shouldShut) {
  window.__pvMorph(card, false, ['height'], kids, function () {
    card.classList.add('pv-collapsed');
    var h = card.getBoundingClientRect().height;
    card.classList.remove('pv-collapsed');
    return { height: h };
  }, function () {
    card.classList.add('pv-collapsed');
    if (container !== card) container.classList.add('pv-collapsed');
  });
} else {
  // ⚠️ 严禁在此处提前调用 card.classList.remove('pv-collapsed')！
  window.__pvMorph(card, true, ['height'], kids, function () {
    card.classList.remove('pv-collapsed');
    if (container !== card) container.classList.remove('pv-collapsed');
    return { height: card.getBoundingClientRect().height };
  }, function () {
    // 可做布局刷新等收尾
  });
}
```
> `.pv-shut` 管箭头朝向（立即生效）；`.pv-collapsed` 管内容隐藏（展开时立即去掉、收起时等动画走完再加）。

### 3. 展开动画避坑红线
1. **绝不提前破坏起点高度**：
   展开前若提前执行 `card.classList.remove('pv-collapsed')`，`morph` 内部量测的起点高度会直接等于终点高度，高度差为 0，直接 `return` 跳过动画，导致用户视觉上看到卡片“吭一下瞬间弹开”！
2. **移动端高度暴冲限制**：
   在小屏幕手机上（宽度 `<850px`），卡片展开高度差严禁超过 `500px`。如果子内容很多，必须设置 `max-height: 400px; overflow-y: auto; -webkit-overflow-scrolling: touch;`。如果在 400ms 内暴冲 1500px（速度每秒 3700px），人眼根本无法捕捉插值帧，会产生剧烈的向下砸落感。

---

## 五、 徽章与图标纯净展示规范

### 1. 标志独立悬浮原则（图 0 规范）
- 官方徽标、国服车神黑面罩冰晶头盔、赋能图标等视觉符号，**直接输出为无外框的 `<img>` 标签**；
- **严禁**在其外部强行套用带背景底色、圆角矩形边框的容器框（`.cp-sec-pro-icon` 禁止套 `.cp-sec-icon-box`）；`.cp-sec-icon-box` 仅保留给方案库其他分区的通用线性图标容器（AI 图标 / 玩家 / 友站 / 热门等）；
- 必须保持悬浮透明、直接衬于卡片背景之上，与标题文本自然垂直对齐（样式位于 `community-plans.css`）：
  ```css
  .ds-c .cp-sec-pro-icon {
    width: 28px;
    height: 28px;
    object-fit: contain;
    flex: none;
    display: inline-block;
    position: relative;
    z-index: 2;
    filter: drop-shadow(0 2px 5px rgba(0, 0, 0, 0.35));
  }
  ```

### 2. SVG 矢量图标规范
- 全站 SVG 图标必须遵循微描边风格：
  ```html
  <svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">...</svg>
  ```
- 严禁引入带写死颜色的第三方色彩图标，严禁出现 emoji 字符代替图标。

---

## 六、 赋能系统与状态互斥设计规范

赋能矩阵分为 **核心赋能 (12)** 与 **次要赋能 (12)**，数据源为 `data/talents-data.js`（`window.TALENTS_DATA` 共 24 项，涵盖创造、防御、战斗、能量四大派系，每系 6 项）；`index.html` 中通过 `data-role="core" | "sub"` 与 `data-series="1~4"` 标记角色与派系。

### 1. 互斥变灰显示规范
- **核心分类**：一旦选中任意一个核心赋能，核心分类下其余 11 个赋能的复选框 `disabled` 并加 `.is-muted-exclusive`；
- **次要分类**：一旦选中任意一个次要赋能，次要分类下其余 11 个赋能的复选框 `disabled` 并加 `.is-muted-exclusive`；
- **同系冲突**：若已选核心赋能，次要分类中同系（`data-series` 相同）的全部赋能额外加 `.is-conflict` + `.is-muted-exclusive`，若原本被勾选会被自动取消，并在 `.empower-conflict-tip` 显示「同系互斥 (核心已装配X系)」；
- 变灰态样式规则：
  - `opacity: .32 !important;`
  - `filter: grayscale(.85) !important;`
  - `border-color: transparent !important; box-shadow: none !important;`
  - `cursor: not-allowed;`（`.is-conflict` 额外 `pointer-events: none;`）
  - 悬停高亮选择器必须排除 `.is-muted-exclusive` 与 `.is-conflict`，严禁保留点击 hover 浮起效果；
- 严禁在点其他项时擅自取消前一项后重新激活，必须明确给用户视觉锁定信号。

### 2. 冲突解决逻辑（核心赋能优先）
- 若次要赋能先选择，随后选择核心赋能时若两者冲突：
  - 核心赋能具有最高优先级，照常选中；
  - 自动取消先前选择的冲突次要赋能；
  - 弹出系统级 Toast 气泡明确提示用户：「核心赋能已装配【X系】，已自动取消冲突的次要赋能【Y】，请重新选择次要赋能」（英文同步）。
- 核心赋能候选池永不受次要赋能锁定限制（选择核心不需要先处理次要）。

---

## 七、 移动端与全端响应式适配规范

### 1. 响应式断点定义（以当前 CSS 实际值为准）
- **桌面宽屏 (Desktop)**：`min-width: 850px`（`#topLayout` 左右双列；`.empower-tab-pane` 最大高度 `460px`）
- **窄屏 / 平板与手机共用主断点**：`max-width: 849px`（`#topLayout` 纵向排列、`#topLayout > .desktop-col { display: contents }`、`.eff-card-mobile { order: 10 }`、`.empower-tab-pane` 最大高度 `400px`；卡片渐进折叠仅在此断点挂载）
- **次级断点**：
  - `min-width: 1100px`：`.cp-calc` 中缝列宽 `60px`（850~1099px 为 `44px`）
  - `max-width: 640px`：方案库手机端标题栏/徽章/按钮等（`community-plans.css` 多数移动适配块）
  - `max-width: 599px`：开局连发三格纵向排布（`style.css`）
  - `max-width: 480px` / `400px` / `374px` / `600px` / `760px`：小屏与方案库局部微调
  - `seo-pages.css`：详情页车身 FLIP 启动门槛 `min-width: 860px`，以及 `max-width: 1024px / 980px / 767px / 760px / 640px` 等静态页响应式（以文件实际规则为准）。
- 断点变更须同时检查 `v4.js` 中 `isMobile()` / 850px 媒体查询监听（横竖屏切换时自动装/卸折叠机制）。

### 2. 移动端头部单行排布铁律
- 移动端卡片标题栏（如芯片方案库卡片头部）：
  - 标题、标签、操作按钮组（保存当前配装、下载、上传、折叠箭头）**必须通过 `flex-wrap: nowrap` 保持在单行展示**；
  - 标题文本使用 `text-overflow: ellipsis; white-space: nowrap; overflow: hidden;` 自适应缩写，按钮采用紧凑图标按钮（`.cp-icon-btn`），**严禁折行断裂到第二行**。

### 3. 移动端单列流与卡片折叠
- 平板与手机端下，`#topLayout > .desktop-col` 采用 `display: contents;`，让卡片按自然流单列垂直排布；
- 折叠只在手机端（窄屏，`isMobile()`）启用：`v4.js` 为 `.empower-card`、`.chips-card`、`.extra-card`、`#extraCustomSection`、`.eff-card-mobile` 挂载 `.pv-collapsible` 并在标题栏插入摘要 `.pv-sum`；有值自动展开，空卡片在首次加载/换车时自动收起（`.pv-collapsed`），用户手动开合后尊重用户操作；宽屏恢复时自动卸载折叠类与摘要节点。

---

## 八、 核心组件、交互样板与 SEO FAQ 规范

### 1. 开关组件 (Switch)
```html
<input type="checkbox" id="mySwitch" class="ui-switch">
```
- 直接使用 `<input type="checkbox" class="ui-switch">`，在 `style.css` 中通过 **背景图 `var(--knob)` + `background-position` 位移**实现轨道与滑块（`width: 44px; height: 26px`，未选中 `background-color: var(--fill-2)`，选中 `background-color: var(--acc)` 且 `background-position: 20px 50%`），**不要改用 `input::after` 绘制滑块**（html2canvas 导出会失败）。
- 例外：`.ui-switch.loop-carry-switch:checked` 使用站点绿色 `var(--pass-fill)` 表示“带入首发溢出能量”语义。

### 2. 分段选择器 (Segmented Control)
- 顶部模式切换 `.mode-switch` / `.mode-seg` 与赋能分类分段器 `.empower-seg` 共用同一套滑动药丸机制：
  - 底层为毛玻璃/微透基底（`var(--surface)` 或 `var(--fill)`），带 `var(--sep)` 边框；
  - 选中滑块（`.mode-thumb` / `.empower-seg-thumb`）使用 `background: var(--raise)` + `inset 0 0 0 1.5px var(--acc)` 内描边，浅色模式叠加 `--raise-glint` 高光；
  - 切换时通过 `transform` / `width` / `height` 过渡（`.46s cubic-bezier(.3, .8, .2, 1)`）平滑移动；支持触控拖拽 `.is-dragging`（顶部模式切换）。

### 3. 首页 SEO FAQ 折叠区（`.seo-faq-section`）
- 位于 `index.html` 分享卡之后、页脚之前，**默认折叠**（使用 `<details class="tutorial-details seo-faq-details">`，不默认加 `open`），外层必须声明 `data-html2canvas-ignore="true"`，避免进入长截图导出；
- 复用 `.section-divider`（眉标通过 CSS `::before` 注入 `GUIDE · 百科` / `GUIDE · WIKI`）、`.tutorial-details` 折叠视觉与 `.card` 玻璃 Token（`--surface`、`--surface-edge`、`--surface-rim`、`--surface-drop`），中英双语使用 `.zh` / `.lang-en`，样式统一落在 `style.css` 末尾；
- 内容包含 6 条高频 FAQ 与 `guide.html` / `cars/` 百科入口链接；修改其文案或数字（如车辆数、赋能数、芯片数）时，必须同步核对首页 JSON-LD `FAQPage`、`llms.txt` 与 `README.md`，保持零虚构一致；
- 静态 SEO 页（`guide.html`、`cars/`）使用独立样式 `seo-pages.css` 与无内联交互脚本 `seo-pages.js`（加载 `Noto Sans SC` 字体、统一 `14px` 按钮圆角、透明浮空芯片/赋能/游戏原技能与 51 家自适应色调厂商车标图标及启动+捕获双阶段本地兜底、计算器同款去底抠图槽位 `1d`–`5d`、目录默认收起的平滑展开筛选栏与卡片右上角前半车身原色浮现、PC 端指针手电筒与边框高光、点击式磨砂玻璃词条与标签释义气泡 `.seo-tip-popover`、详情页无外框开放展台 `.car-detail-hero` + 手机端负边距全幅 `1.15×` 放大 `.seo-car-stage` 与虚化车影环境光 `#seoAmbientCanvas`、去噪精简文案并按重点顺排：原技能与内嵌面板置顶 → 核心充能与自充机制 → 车辆基本规格与等高带图滚动配合/被克制关系（`match` 为可相互配合车辆，`beRestraint` 为被克制车辆） → 车厂大徽章 `.story-hero-head`（去重双层抬头，54px 桌面 / 46px 手机徽章光晕 + 制造厂商堆叠标题）配纯净车厂故事卡 → FAQ/同定位车型，及移动端响应式栈表），不得把主站 `style.css` 的复杂布局规则复制进静态页，也不得在静态页写内联脚本（CSP `script-src` 无 `'unsafe-inline'`）。

### 4. 底部结果胶囊（`.ds-dock` · SaltUI 通透玻璃 + 饱满胶囊体块）
- **柱面受光基底**：暗色模式 `--glass-tint` 为 `linear-gradient(180deg, rgba(255,255,255,.11) 0%, rgba(28,31,40,.22) 34%, rgba(16,18,24,.30) 100%)`，浅色模式为 `linear-gradient(180deg, rgba(255,255,255,.52) 0%, rgba(255,255,255,.26) 46%, rgba(232,238,248,.32) 100%)`；顶部圆润受光亮带、底部沉稳厚度暗槽，既保留通透又聚拢胶囊体块；严禁回退到高不透明度浓灰底。
- **立体体块阴影**：`.ds-dock` 使用 `--glass-body-shadow` —— 暗色 `inset 0 2px 6px rgba(255,255,255,.28), inset 0 -4px 10px rgba(0,0,0,.42), inset 0 0 14px rgba(255,255,255,.06), 0 18px 44px rgba(0,0,0,.52), 0 3px 10px rgba(0,0,0,.34)`，浅色 `inset 0 2px 6px rgba(255,255,255,.88), inset 0 -4px 10px rgba(15,23,42,.12), inset 0 0 12px rgba(255,255,255,.24), var(--glass-shadow)`。
- **1px 柔和高光环**：`::after` 使用 `padding: 1px` + `mask-composite: exclude` / `-webkit-mask-composite: xor` 镂空出 1px 柔和渐变内发光环；暗色 `--glass-ring` 峰值 `.48`、浅色 `.78`，像玻璃自身弧面边缘反光而非生硬白线；浅色模式加深 `--glass-edge` 外缘对比。
- **可读性保护**：`.ds-dock-k` / `.ds-dock-v` 继承 `--dock-text-shadow`（暗色 `0 1px 3px rgba(0,0,0,.62)`，浅色高对比深字 `#111114` + 极柔浅晕），状态灯圆点使用 `--dock-dot-shadow` 并保留 pass/fail/info 光环。
- **Chromium 折射层**：`view.js` 的 `capsuleMap` 边缘 bezel 为 `Math.min(24, r * 0.96)`，透镜曲线为 `0.72 * (tt * tt * (3 - 2 * tt)) + 0.28 * tt`（平滑延伸进边缘 20px+，端帽饱满鼓起，中心 0 畸变）；SVG `feDisplacementMap` 单通道 `scale="-28"`（验证后淘汰 RGB 分离方案的彩色拖影）；`body.ds-lg-refract .ds-dock::before` 使用 `url(#ds-lg-filter) blur(2.8px) saturate(1.9)`，通用回退层 `.ds-dock` 使用 `blur(12px) saturate(1.9)`。
- **选中胶囊**：`.ds-dock-item.is-active` 使用清透亮底渐变 + 上缘高光与细描边（`--dock-2` / `--dock-2-rim` / `--dock-2-shadow`）。
- **降级红线**：`body.ds-c.performance-mode`、`body.diag-nodock`、`@media (prefers-reduced-transparency: reduce)` 均回退 `var(--cell)` 纯色底并关闭 `backdrop-filter`；`.lt-snap-body` 快照使用固定纯色底并全局禁用滤镜；不得破坏 `ds-results-visible` / `pv-sheet-open` / 输入聚焦隐藏与 `ResizeObserver` 宽度联动。

---

## 九、 全站抽屉与静态 SEO 深度组件规范

### 1. 全站左侧滑出玻璃抽屉（`site-drawer.css` / `site-drawer.js`）
- 主站 `index.html` 与静态 SEO 页（`guide.html`、`cars/index.html`、`cars/*.html`）共用同一套左侧抽屉：宽度 `--sd-w: 340px`（`max-width: 100vw`），与悬浮工具栏统一采用高通透液态毛玻璃底色——深色 `--sd-bg: rgba(20, 23, 32, .40)`、浅色 `rgba(255, 255, 255, .44)`，`backdrop-filter: blur(24px) saturate(1.75)`（浅色/深色遮罩分别减淡至 `.16` / `.28` 以透出背后车漆光影），去除拟物渐变与多余内浮雕边框；头部左右双钮 `.sd-head-badge` 与 `.sd-close` 统一为 `38×38px` 扁平微透圆角块（`14px`），卡片头部 `.sd-calc-ico` 与 `.sd-sec-ico` 统一为 `28×28px` 无边框微透方块（`9px`）并保持左列笔直对齐；打开时 `body.site-drawer-open` 锁定页面滚动。
- 抽屉由卡片区（`.sd-section`）与固定底栏组成：
  1. **「个人信息」置顶卡片**（`#sdProfileSection`）：主站把原顶栏 `#profileBtn`（保留 `#notifDot` 与 `ArcProfile` 弹窗）移入 `#siteDrawerProfileSlot`，展示动态昵称/设置引导，并在打开弹窗时以 `{ restoreFocus: false }` 平滑收起抽屉；同时同步未读红点状态到左上角 `#authorBtn.has-notif`。静态 SEO 页无此控件时保持隐藏；
  2. **「偏好与链接」卡片**（`#sdToolsSection`）：主站把原左上角菜单 `#authorMenu` 移入 `#siteDrawerToolsSlot` 并取消 `hidden`；静态页无该菜单时该卡片保持隐藏；
  3. **计算器直达**（`.sd-calc`）：含计算器入口与三模式胶囊 `sd-mode-pills`；
  4. **赛车目录**（`data-sd-section="cars"`）：常驻展开，头部为整行直达链接 `#sdCarsLink`（右侧配备朝右小三角 `.sd-sec-go` 提示跳转到 `cars/index.html`），内部配备目录专属搜索框 `#sdCarSearch`（含清除按钮与回车直达）+ 定位筛选 `sd-pos-pills` + 滚动列表，静态页数据来自 `data/drawer-cars.js`（`window.__DRAWER_CARS`）；
  5. **使用指南**（`data-sd-section="guide"`）：常驻展开，头部为整行直达链接 `#sdGuideLink`（右侧配备朝右小三角 `.sd-sec-go` 提示跳转到 `guide.html`），内部列出 8 个指南章节锚点；
  6. **底部固定「界面语言」切换栏**（`.sd-foot` / `#siteDrawerFoot`）：主站位于 `.sd-body` 下方并含安全区底部留白，将原顶栏 `#langToggleBtn`（保留 `#langBtnText`）封装为 `.sd-foot-card.sd-section` 水平语言卡片；静态 SEO 页无双语切换时保持隐藏。
- 主站顶栏 `.top-bar` 改为固定顶栏（`position: fixed`，顶部未滚动时全透明无横框、`.top-right` 仅展示 `38×38px` 圆形 SVG 纯图标 `[使用指南 (guide.html)] → [赛车目录 (cars/index.html)] → [主题切换 (#themeBtn)]`）；向下滚动超过阈值（`scrollY > 44` 开启、`< 20` 关闭滞回防抖）切换 `.is-scrolled`（同步切换 `body.top-bar-scrolled`）后，`.top-bar-inner` 以 `.34s` 缓出曲线收敛为居中悬浮毛玻璃胶囊（通用 `720px`，选中赛车且 `≥860px` 平板横屏及桌面放宽至 `min(100%, 960px)`，背景置于 `::before` 伪元素以 `opacity: 0 → 1` 平滑淡入避免合成层闪顿，暗色回归 `v163` 上顶栏经典毛玻璃规范：`rgba(20, 23, 32, .36)`、`border: 1px solid rgba(255, 255, 255, .11)`、`box-shadow: inset 0 1px 0 rgba(255, 255, 255, .13), 0 12px 28px -16px rgba(0, 0, 0, .55)`、`blur(24px) saturate(1.75)`；浅色使用 `rgba(255, 255, 255, .44)`、`rgba(255, 255, 255, .72)` 边框与 `inset 0 1px 0 rgba(255, 255, 255, .92)` 柔影），`.header` 中的 `60×60px` Logo 与 `<h1>` 在 `scrollY ∈ [0, 84]` 区间执行实时 Scroll-Linked FLIP 缩放平移动画（移除了 `.top-brand-clip`/`.top-brand-mini` 的透明度延迟并在胶囊收窄动画期实时追踪按钮屏幕坐标、前 86% 抵达坐标后原地 14% 互补淡入以实现平板/电脑零重影交接），最终合拢为左侧圆角 Logo 一键回顶按钮（`#topLogoBtn`：「王牌竞速计算器 / Ace Racer Calc」；`≥560px` 平板/桌面展示全称，`≤559px` 手机通过 `.top-brand-mid` 收起精简为「王牌计算器 / Ace Calc」且点击平滑逆向回顶）；同时在 `≥860px` 且已选车辆时（`body.has-calc-car-morph`），紧随 `#topLogoBtn` 右侧接入 1px 渐变细分隔线 `#topCarDivider` 与弹性车位 `#topCarBtn`（`72×38px` 车身图 + 车名），解除 `.car-hero` / `.car-stage` 的 `overflow: hidden` 与 `isolation` 限制，使选车展台 `#carImage` 与 `#carPreviewName` 随滚动实时 FLIP 飞入（支持动态追踪切车、教程折展及双语切换，点击平滑回顶）；右侧「使用指南」「赛车目录」同步横向展开说明文字（手机 `≤640px` 显示两字「指南」「目录」），而 `#themeBtn` 全端始终保留纯图标圆钮不展开文字；社区编辑悬浮条 `.cp-editing-bar` 在桌面滚动态自动下移至 `top: 70px`、抽屉开启时淡出，在移动端 `≤759px` 固定置于 `top: 62px` 并给 `.header` 让出 `padding-top: 62px` 防文字遮挡；带锚点/`pageshow` 首屏处于已滚动位置时以 `.is-instant` 无过渡直达最终态，5 分钟内短时刷新统一记录上次浏览纵坐标，由 `<head>` 极早期的 `scroll-early.js` 将 `history.scrollRestoration` 设为 `manual`（仅 `back_forward` 保留 `auto`），随后在页面高度与 `document.readyState === 'complete'` 稳定后调用**单次** `window.scrollTo({ top, behavior: 'smooth' })` 从顶部平滑滚回原位（主站与静态 SEO 页一致，`prefers-reduced-motion` / `performance-mode` 直接瞬时定位，用户滚轮 / 触屏 / 键盘输入立即中断恢复），兼容深浅色、性能模式、`body.lt-snap-body` 导出长图与 `prefers-reduced-motion`。
- 抽屉内所有 `.sd-section` 在 PC 细指针下（`@media (hover: hover) and (pointer: fine)`）各自拥有**独立坐标系**的指针柔光与边框高光：`::before` 为 240px 径向柔光，`::after` 用 `padding: 1.5px` + `mask-composite: exclude` 镂空出 1.5px 镜面边框高光（含 `--acc` 混色描边）；`--sd-mx` / `--sd-my` / `--sd-scroll` 由 `site-drawer.js` 逐卡维护，滚动时打光随内容平移；`body.performance-mode` 与 `prefers-reduced-motion: reduce` 下自动关闭打光。
- 行为约定：支持遮罩点击与 `Esc` 关闭；打开时以 `inert` 隔离背景且始终仅聚焦 `#siteDrawer` 容器（绝不自动聚焦任何搜索框或弹出输入法）；中英双语 `.sd-zh` / `.sd-en` 随 `body.en-mode` 切换，顶部搜索同时命中车名与指南章节，目录专属 `#sdCarSearch` 仅筛车辆列表。

### 2. 全站滚动悬浮胶囊顶栏与静态页吸顶导航参数
- 静态页顶栏 `.seo-topbar` 与主站同步采用固定悬浮渐进模式：在顶部（`!is-scrolled`）彻底取消横条底框、保持全透明分布，左上角展示 `.seo-drawer-btn` 与网站真实圆角 Logo `.seo-brand-logo`（CDN + `icon-192.png` 本地兜底）+ 完整站点标题「王牌竞速计算器」（仅 `<345px` 极窄屏隐藏文字），右上角 3 枚工具（「计算器」「使用指南」「赛车目录」）为 `38×38px` 圆形 SVG 纯图标；向下滚动进入 `.is-scrolled` 后，`.seo-topbar-inner` 以 `.34s` 缓出曲线收敛为居中毛玻璃悬浮胶囊（通用 `max-width: 780px`；详情页 `≥860px` 平板横屏及桌面放宽至 `min(100%, 960px)`，并在左站标与右侧导航之间嵌入 1px 渐变细分隔线 `.seo-top-divider` 及固定占位的弹性槽位 `.seo-top-car-slot` 容纳 `#seoTopCarBtn` `[72×38px 缩略车身图 + 车名]`，超长车名按剩余宽度自动单行省略号而不推挤右侧按钮；采用车名 `h1` 与车身 `.seo-car-render` 分轨实时 FLIP 映射并解除 `.seo-car-stage` 的 `isolation` 隔离与 `860px–980px` 裁剪：两者在交接窗口前（`86%` / `90%`）即已抵达目标坐标与尺寸、以 `z-index: 60` 稳定凌驾于顶栏上方且以钳位纵坐标避免负值飞出顶栏，最后阶段通过 `--seo-name-op` / `--seo-img-op` 同帧零过渡互补淡入杜绝双影，开屏动画完成后永久锁定 `animation: none` 彻底根除回顶闪烁，且车身跨度结合展台高度自适应延展至约 `300–372px` 确保上滑展台露出一半前车身早已落回展台上空，点击 `#seoTopCarBtn` 平滑回顶）；锚点直达或 5 分钟内短时刷新从滚动态进入时以 `.is-drop-in` 轻柔下落淡入而非硬闪。
- `.guide-toc` 与 `.car-quick-nav`（吸顶 `top: 66px`，移动端 `top: 60px`，圆角 `var(--r-lg)`）：与主站 `.top-bar-inner::before` 及 `.seo-topbar-inner::before` 完全统一为 `rgba(20, 23, 32, .36)`、`border: 1px solid rgba(255, 255, 255, .11)`、`box-shadow: inset 0 1px 0 rgba(255, 255, 255, .13), 0 12px 28px -16px rgba(0, 0, 0, .55)`、`backdrop-filter: blur(24px) saturate(1.75)`，消除旧版上下磨砂参数与透度落差；内部通过 `.seo-sticky-scroll` 承接横向溢出滚动并隐藏滚动条，在悬浮胶囊下方保留干净空气间距。
- 统一原则：全站所有同类顶部悬浮栏（主站 `.top-bar-inner`、静态页 `.seo-topbar-inner`、`.guide-toc`、`.car-quick-nav`）始终保持完全一致的经典通透毛玻璃与中性细白边，不加车辆品级彩色描边与额外厚外阴影；禁止回退为不透明实色条，移动端保持单行横向滚动。

### 3. 赛车目录卡片景深层次（`.car-card`）
- 网格断点：Desktop 3 列（`>1024px`）→ Tablet 2 列（`600px–1024px`，`@media (max-width: 1024px)`）→ Mobile 1 列（`≤599px`，`@media (max-width: 599px)`，车图放大至 `clamp(296px, 78vw, 368px)`）。
- 卡片内层级（自下而上）：
  - `.car-card-scrim`（`z-index: 1`）：左侧文字区微暗化遮罩，保证车漆较亮时标题对比度；
  - `.car-card-tags` 与 `.car-card-mid`（均 `z-index: 2`）：定位/品质/专精徽章（`width: max-content; flex-wrap: nowrap; gap: 4px;` 保持单行整齐不折行）与槽位参数区，位于车身图之下；
  - `.car-card-ghost`（`z-index: 3`）：右上角前半车身展示区（桌面 `top: -6px; right: -92px; width: 296px; height: 156px`），带品质色径向柔光 `::before`；车头保持清晰锐利**不虚化**（`img` 静态不透明度 `.90`、悬停 `1.0`），只在最左边缘与底边轻柔收边；
  - `.car-card-name` / `.car-card-en`（`z-index: 5`）与覆盖链接 `::after`（`z-index: 4`）：标题与点击热区位于最上层。
- 禁止把 `.car-card-ghost` 压到徽章/参数区下方，也禁止对车头加模糊滤镜，否则会破坏「车头清晰浮现」的景深设计；
- 即将上线脱敏占位：赛车目录与使用指南分别复用 `.car-card.is-coming-soon` / `.item-card.is-coming-soon` 现有卡片结构，徽章统一 `.badge.is-soon`（琥珀色）；不提供详情链接、不展示未公开属性与数值；赛车目录顶部独立 `.car-group-soon` 分组（分组标题图标沿用 `.group-pos-icon` 中性色，与「全部赛车」分组保持一致，严禁另加强调色），指南特殊芯片区下方以 `.chip-soon-head` 引出「即将上线芯片」占位网格；占位卡悬停动效与普通卡片保持一致（车卡 `translateY(-3px)` + 车身图 `translateX(-6px) scale(1.08)`，芯片/赋能 `item-card` 抬起 `translateY(-2px)`），不得覆盖关闭。

### 4. 车辆详情页品级角标与获取途径胶囊
- `.car-grade-emblem`（位于 `.seo-car-stage` 右下角 `right: 12px; bottom: 16px;`，平板 `right: 20px; bottom: 14px;`，移动 `right: 16px; bottom: 12px;`）：官方品级标签图直接悬浮展示，桌面 `height: 52px`（平板 `44px`，移动端 `40px`）、`object-fit: contain`、`filter: drop-shadow(0 6px 16px rgba(0, 0, 0, .55))`；不得外包方框底色或挤压主标题换行；素材来自 `data/icon/obtain/item_tag_icon_*.png`（CDN + 本地双层兜底）。
- `.pill.car-acquire-pill`（位于详情页 Hero `.car-detail-info > .meta-row` 顶部标签栏末尾，移除此前位于 `#sec-specs` 卡片底部的孤立 `.car-acquire-row`）：沿用 `.pill` 基础字号/内边距与圆角保证同排绝对等高对齐（`26.2px`），搭配清晰放大且不撑高胶囊的获取方式图标 `.acquire-pill-ico`（`data/icon/obtain/commonnew_*.png`，`filter: brightness(0) invert(1)`；桌面与手机端 `17px`、`margin: -1px 0`，平板端 `≤1024px` `18px`、`margin: -1.5px 0`）；带释义条目用 `<button>` 并挂 `data-tip` 打开 `.seo-tip-popover`，激活态 `.is-active` 使用 `--acc-ink` 与 `--acc` 混色描边。
- `.restraint-car-grid`（详情页配合与被克制车辆列表）：Desktop（`>980px`）两列半宽卡片排布 `2` 列；Tablet（`601px–980px` 全宽卡片）排布 `3` 列；Mobile（`≤640px`）采用 `2` 列紧凑卡片（`48×28px` 缩略图），仅极窄屏（`≤330px`）回退 `1` 列，消除单行右侧大面积留白。

### 5. S 型平衡历史调整 SVG 曲线时间线
- 详情页 `#sec-balance` 由 `build-seo-pages.mjs` 输出 `.balance-origin-bar`（出厂时间 + 车图舞台 `balance-origin-stage` + 调整次数/时间跨度）与 `.balance-flow` 内的 `.balance-stage` 阶段卡片（`.is-left` / `.is-right` 左右交错、`.is-latest` 标记最新，含日期 / 版本 / 调整分组列表）。
- `.balance-flow-svg` 由 `seo-pages.js` 采用忽略 `transform` 的布局偏移坐标实时计算绘制 S 型三次贝塞尔连线（`markerWidth/Height: 15px` 锋利燕尾箭头、`stroke-width: 2.2/2.6px`），DOMContentLoaded 后立即呈现且随 `ResizeObserver` / 视口缩放同步自适应更新，零卡顿阻塞；无调整记录车辆显示 `.balance-empty` 空态。
- 该时间线仅在详情页呈现。

### 6. 玻璃态词条释义气泡（`.seo-tip-popover`）
- 技能正文 `#tips` 词条与 Hero 特性标签 `.car-tag-chip` 改为带 `data-tip` 的语义 `<button>`，点击由 `seo-pages.js` 单例气泡弹出释义（不再依赖原生 `title`）。
- 气泡为 `position: fixed; z-index: 90`，`max-width: min(296px, calc(100vw - 24px))`、`border-radius: 12px`，`overflow: visible`（不内部滚动，内容完整展开），`background: rgba(24, 26, 33, .62)` + `backdrop-filter: blur(28px) saturate(1.75)`，1px 细边 + 顶部内高光 + 投影；外置双层 CSS 三角指针（`::before` 描边 + `::after` 填充，紧贴气泡外缘不侵入内部）随 `.is-below` 上下翻转并指向触发元素，支持视口内自动避让、滚动跟随，并在超出触发元素视口时隐藏。
- 交互约定：点击触发、`Esc` 或空白关闭；手机端详情页 `.panel-kv-grid`、底盘规格 `.dossier-kv-list` 与充能参数卡片 `.stat-grid` 保持统一双列等宽网格（仅 `≤330px` 极窄屏回退单列）。
- 词条视觉元数据来自 `data/wiki-tips-meta.json`：每个词条 `{ cat, icon }`，`cat` 固定 5 个语义色系（`hit` 琥珀金 / `control` 玫红 / `speed` 天蓝 / `charge` 翡翠绿 / `state` 柔紫），`icon` 为 `seo-pages.js` 内置 `viewBox="0 0 16 16"` 极简矢量图标名；`data/wiki-tips.json` 仅提供 `#tips` 词条兜底释义（查表优先级：本车 `tagMap` → `globalTagMap` → `wiki-tips.json`）；新增词条必须同步补齐同名 meta，否则 `build-seo-pages.mjs` 直接报错。

### 7. 车辆详情页官方分享图故事卡片与灯箱
- 有官方分享图（`data/car-wiki.json` 的 `shareImage`，仅 `https://h65.gdl.netease.com/` 白名单）时，车厂故事区使用 `.story-card--with-share` 左右双栏：左侧文字 `.story-text`，右侧 `.story-share-wrap` 内嵌 `button.story-share-btn` 与 `img.story-share-img`；无分享图保持单栏全宽 `.story-card`、不留空框也不放占位图。
- `.story-share-img` 置于 `overflow: hidden` 容器内并加 `transform: scale(1.035)`（悬停/聚焦 `scale(1.075)`）裁掉官方分享图四角白边；图片必须带 `referrerpolicy="no-referrer"`、`loading="lazy"`、`decoding="async"`。
- 点击 `.story-share-btn` 打开全屏 `.share-lightbox` 大图灯箱（`seo-pages.js` 的 `initStoryShareLightbox()`），支持关闭 / `Esc`；图片加载失败时 `degradeStoryShareImage()` 自动降级为单栏全宽故事卡。CSP `img-src` 必须保留 `https://h65.gdl.netease.com`。

### 8. 车辆详情页官方技能演示视频与手机端顺序
- 大招 / SP 存在官方视频（`ult.video` / `sp.video`，仅 `https://vod.cc.163.com/` 白名单）时渲染封面触发式 Facade：`.skill-overview.skill-overview--with-video` 内 `.skill-video-box > button.skill-video-btn[data-video-url]`，**不点击不加载视频**。
- 封面优先级：`.skill-video-poster`（该车 `shareImage`，同样 `scale(1.035)` 去白边）→ 无分享图时降级 `.skill-video-media.is-car-stage` 车身展台图（`carRenderImgHtml`）→ 仍无则 `.skill-video-media.is-fallback` 技能图标；`thumbnail` 字段不是 URL，禁止作为封面。
- 版式：桌面与平板（`≥768px`）保持左右双栏——左列 `.skill-overview-text`（`.skill-desc` + `.skill-lv-diff`），右列 16:9 `.skill-video-box`；下方整宽放 `.skill-sub-grid`（Lv.2/3/6/8 子卡片）与 `.skill-panels-wrap`。
- **手机端（`<768px`，`@media (max-width: 767px)`）必须单列严格顺序**：① `.skill-desc` → ② `Lv.1 → Lv.10 成长` 胶囊 `.skill-lv-diff` → ③ 大招演示视频 `.skill-video-box`（16:9 满宽，播放按钮 `58×58px`） → ④ `.skill-sub-grid` → ⑤ `.skill-panels-wrap`；SP 技能卡片手机端顺序为 `.skill-desc` → SP 视频 → SP 面板数值。严禁使用 `display: contents` 或 `order` 打乱该顺序。
- 点击封面后由 `seo-pages.js` 的 `initSkillVideos()` 原地插入 `<video class="skill-video-el" controls autoplay playsinline referrerpolicy="no-referrer">`，同页视频互斥暂停；加载失败（`15s` 超时或 error）显示 `.skill-video-status--error` + 重试 / 新窗口打开；CSP `media-src` 必须放行 `https://vod.cc.163.com` 与重定向域 `https://ali-video-wpjs.cc.netease.com`。

---
**遵循本规范是一切前端修改的最高前提。未经评审严禁违背上述任何一项规则。**
