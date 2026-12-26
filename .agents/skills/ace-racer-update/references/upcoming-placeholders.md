# 即将上线预告（脱敏占位）与三态显隐前端表现

> 公开仓安全版：只包含公开前端的脱敏占位与展示规则；未公开对象的完整真实数据与后台配置不在本仓维护。
> 本文件覆盖原 Skill §6 的公开安全部分与三态显隐前端表现，详细图文与组件规范见 `UI-SPEC.md`。

---

## 核心铁律（零泄露 + 物理不可选）

1. **禁止入库源文件**：绝不可把未公开车辆/芯片的源 JSON 复制进 git 跟踪目录（如 `data/.../full/vehicles/`），也不得登记进 `CAR_DATABASE`、`ADDED_AT` 或 `data/car-overrides.json`。
2. **禁止泄露属性与数值**：前端任何文件（`car-database.js`、`csp-scripts/index-08.js`、`csp-scripts/index-11.js`、`v4.js`、`community-plans.js`、`LOG.md` 等）严禁写入未公开的定位、专精、品质、充能、时长、槽位、排期时间戳、专属车辆限制或效果数值文本。
3. **检查历史残留**：接入未上线芯片时，同步核查 `community-plans.js` 的 `OFFICIAL_CHIP_META` 中是否已有对应编号的早期条目。
4. **必须同步两个静态页占位**：所有即将上线的车辆与其他物品（芯片等）除主站占位外，**必须同时在静态页「赛车目录（`cars/index.html`）」与「使用指南（`guide.html`）」的「即将上线」占位区展示**（脱敏、无详情链接、不进 `sitemap.xml` 与 `data/drawer-cars.js`）：车辆走 `UPCOMING_CARS` → `build-seo-pages.mjs` 的 `loadUpcomingCars()` → `cars/index.html` 顶部 `.car-card.is-coming-soon` 占位卡；物品走 `UPCOMING_CHIPS` → `guide.html` 特殊芯片区下方 `.chip-soon-head` + `.item-card.is-coming-soon` 占位网格；统一复用 `.badge.is-soon` 与现有卡片样式。**占位卡片悬停动效（车卡轻微抬起 + 车身图缩放、芯片/赋能 `item-card` 抬起 `translateY(-2px)`）必须与同页普通卡片保持一致，严禁额外写 `transform: none`、`opacity` 降低之类的覆盖规则**。修改后必须重跑 `node scripts/build-seo-pages.mjs`（或 `node scripts/update.mjs --cdn-only`）并提交生成的 `cars/index.html`、`guide.html`。

---

## 1 · 即将上线车辆

1. **展示图片**：仅提取车身 `_m.png` 放至 `data/icon/upcoming_<id>.png`（同步上传 B 站图床进 `_CAR_IMG[<id>]`，保留本地文件作兜底），严禁放进 `full/vehicles/`。
2. **脱敏数据**：以 `scripts/extract-cars.js` 中的 `const UPCOMING_CARS = [...]` 为准维护（重建时会写入 `car-database.js` 末尾的 `UPCOMING_CARS`），只放 `id`、`name`、`name_en`、`search_text`、`img`、`comingSoon: true`（`CAR_DATABASE` 保持不变）。不要只手改 `car-database.js` —— 下次重建会被覆盖。`scripts/build-seo-pages.mjs` 的 `loadCars()` 在 `const UPCOMING_CARS` 前截断 `CAR_DATABASE`，另由 `loadUpcomingCars()` 白名单校验 `UPCOMING_CARS`，仅用于 `cars/index.html` 顶部「即将上线」脱敏占位区（`.car-card.is-coming-soon`）；**预告车绝不生成 `cars/<id>.html`，也不进入 `sitemap.xml` 与 `data/drawer-cars.js`**。
3. **列表渲染与拦截**：
   - `csp-scripts/index-08.js` 在 `populateCarGrid()` 的「未上线车辆（手动填写）」正下方渲染 `UPCOMING_CARS`，使用 `data-upcoming-id="<id>"`（**不设 `data-id`**）与 `.is-coming-soon`、`aria-disabled="true"`，右侧展示 `.pv-soon-badge`（`即将上线 / Coming Soon`），不渲染定位/专精图标和右侧数值。
   - 点击监听与 `pickCar()` 均拦截不可选；且**不得加入 `#mateDropdown` 队友辅助车列表**。
   - `filterCarList()` 与 `v4.js`（`decorateList` / `applyQual` / `fixCount`）负责挂缩略图与筛选显示：对未标注定位的占位车，在「团魂获能」自动设置的 `!辅助位` 排除筛选下保持展示；仅当用户正向选定冲突定位、专精，或选中具体品质（`qualFilter !== ''`）时才隐藏；按名称/拼音搜索时正常命中展示、不误报空列表提示、且不计入可选实车数量。

## 2 · 即将上线芯片（或其他扩展项）

1. **展示图标**：仅提取芯片小图标放至 `data/icon/chip_<key>.png`（并执行 `upload-bili.mjs` 与 `update.mjs --cdn-only` 写入 `cdn-icons.js` 的 `_ICONS`；注意 `--cdn-only` 也会重跑 `build-seo-pages.mjs`；保留本地文件作兜底）。
2. **注册表占位**：在 `csp-scripts/index-11.js` 的 `CHIP_REGISTRY` 对应分类下新增 `comingSoon: true` 条目（分类 id：`core` / `heroine` / `supreme` / `overclock`），仅保留 `id`、`category`、`icon`、`name` 与占位 `desc`（`该芯片即将上线，敬请期待。` / `This chip is coming soon. Stay tuned.`），不写 `allowLabel`、`canEquip`、`stats` 或任何能量/阈值字段；同时在 `scripts/build-seo-pages.mjs` 的 `UPCOMING_CHIPS` 登记同名条目，供 `guide.html`「即将上线芯片」脱敏占位区渲染（不写 limit/属性/数值）。现有占位示例：`id: 'biyue'`（至美：闭月）、`id: 'zhulong'`（烛龙之芯）。
3. **禁用与拦截**：
   - 卡片带有 `.is-coming-soon` 与原生 `disabled`，头部标注 `.chip-tile-lock.is-soon`（`即将上线 / Coming Soon`），副标题仅显示 `敬请期待 / Stay tuned`。
   - `_chipCanEquip`、`chipEquip`、`chipRestore` 全链路拦截（含 `?chips=` 分享参数）。

## 3 · 缓存更新与上线转正

- 每次改动前端核心资产（`index.html`、`scroll-early.js`、`style.css`、`community-plans.*`、`seo-pages.*`、`site-drawer.*`、`csp-scripts/*`、`v4.js`、`view.js`、`liquid-theme.js`、`desk.js`、`profile.js`、预缓存清单等）需**读取实际 `sw.js` 的 `CACHE_NAME` 并递增**（编写时实测 `calc-shell-v205`）；新图标如属于离线首屏核心资源则加入 `PRECACHE`（`data/drawer-cars.js` 为静态页抽屉数据，当前已在 `PRECACHE` 中）。
- **不要把 200+ 个 `cars/*.html`（以及 `guide.html`、`cars/index.html`）塞进 `sw.js` 的 `PRECACHE`**：它们不是核心计算器壳；静态 SEO 页在访问后按需运行时缓存即可。
- 全站图片遵循「优先 B 站 CDN，CDN 失效自动回退仓库本地」两层防范。
- 正式上线转正时：从 `UPCOMING_CARS`（在 `scripts/extract-cars.js` 中）、`CHIP_REGISTRY` 的 `comingSoon` 条目与 `scripts/build-seo-pages.mjs` 的 `UPCOMING_CHIPS` 移除，再按本 skill 第 1~5 节（见 `references/adjudication.md`）正式入库、完成人工裁决、重建 `car-database.js` 与静态 SEO 页，并一并提交生成的 `cars/*.html`、`cars/index.html`、`guide.html`、`sitemap.xml`。

## 4 · 前端三态显隐表现（hidden / upcoming / public）

| 状态 | 公开前端表现（本仓） |
|---|---|
| `hidden` | 彻底不可见：主站列表 / 抽屉 / 注册表 / 详情页均不显示；详情页直接访问由 `scroll-early.js` 早期锁定 + `seo-pages.js` 显示遮罩；芯片静态占位在站点元数据加载后判定为隐藏；公告不得挂该车/芯片附件 |
| `upcoming` | 仅展示极简脱敏占位且物理不可选；不渲染属性 / 数值；不生成 `cars/<id>.html`、不进 `sitemap.xml`；主站列表、抽屉与静态目录均显示「即将上线」占位 |
| `public` | 按站点元数据下发的声明式内容动态水合 / 还原展示，无需重新部署公开仓；下次拉取 `/api/plans?meta=site_config` 或本地缓存 60 秒过期后生效 |

## 5 · `arc_site_meta_cache_v1` 与早期防闪

- 缓存键 `arc_site_meta_cache_v1`，包含 `ts`、`hidden_cars`、`car_visibility`、`chip_visibility`、`vault_upcoming`、`vault_public`、`site_meta.announcement` 等；TTL 判定 `age >= 0 && age < 60000`（`community-plans.js` / `seo-pages.js` 保持一致）。
- `scroll-early.js` 在 `<head>` 同步执行，除滚动恢复外还负责：
  1. **目录页预隐藏与早期接管**：匹配 `/cars/` 或 `/cars/index.html`，同步读缓存并注入 `style#arcDirEarlyVisStyle` 预隐藏非公开卡片（`hidden` 直接匹配；`upcoming` 选择器带 `:not(.is-meta-upcoming)`）；同时用 `MutationObserver` 在卡片节点解析完成时立即创建顶部 `#metaUpcomingGroup`（「即将上线 · N 辆」），将 `upcoming` 卡片脱敏占位并移入，写入与 `seo-pages.js` 兼容的 `__metaOrigAttrs`、`__metaUpcomingHtml`、`__metaUpcomingSearch`、`__arcOrigParent` 等字段。这样刷新时卡片不等整页 HTML 解析完才出现，也不会先以完整参数闪出。`seo-pages.js` 随后接管（`organizeDirectoryVisibility` / `applyFilter`）时不重复建组；缓存过期但服务端恢复 `public` 时，原卡片无损还原回原分组位置；`hidden` 车辆最终由 `.car-card.is-meta-hidden` 隐藏并移除早期 style。
  2. **详情页防闪与跨车引用**：匹配 `/cars/(\d+)\.html`，命中 `hidden` / `upcoming` 时加 `.arc-early-lock` 与 `data-arc-early-lock` 锁定首屏，随后 `seo-pages.js` 渲染 `#seoCarHiddenOverlay` 或解除锁定；同时对本页所有非公开车辆的跨车引用（同定位赛车 `[data-same-pos-section]` 内的 `.car-card[data-car-id]` 与配合/被克制 `.restraint-car-card[data-car-id]`）注入 `style#arcDetailEarlyVisStyle` 预隐藏，`seo-pages.js` 的 `applyRelatedCarsVisibility()` 隐藏 `hidden`/`upcoming` 卡片、同步 `[data-restraint-count]` 计数与 `[data-restraint-empty]` 空态、无可见卡片时隐藏 `[data-same-pos-section]`，并用 `releaseDetailEarlyVis()` 释放预隐藏样式。
- 必须在 `index.html` 与 `build-seo-pages.mjs` 生成的所有静态页（`guide.html`、`cars/index.html`、`cars/<id>.html`）`<head>` 同步加载 `scroll-early.js`；`sw.js` 的 `PRECACHE` 已包含 `/scroll-early.js`。改动后重跑 `node scripts/build-seo-pages.mjs` 并递增 `sw.js` 的 `CACHE_NAME`。

## 6 · 验收清单（公开仓侧）

- [ ] 主站/抽屉/静态目录：`upcoming` 车辆显示「即将上线」且不可选，无真实属性或数值；`hidden` 车辆与芯片完全不可见；
- [ ] 目录页刷新：`upcoming` 卡片直接出现在顶部 `#metaUpcomingGroup`、无延迟闪现、无链接、无品质属性，悬停动效与普通车卡一致；`hidden` 卡片不显示；
- [ ] 缓存过期但站点元数据恢复 `public` 时，卡片无损回到原分组位置；`seo-pages.js` 接管后无重复分组；
- [ ] 其他车辆详情页的「同定位赛车」与「配合与被克制」区不显示 `hidden` / `upcoming` 车辆，计数与空态同步；恢复 `public` 后正常显示；
- [ ] `UPCOMING_CARS` 预告车未生成 `cars/<id>.html`、未进入 `sitemap.xml` 与 `data/drawer-cars.js`；
- [ ] 公告附件不会引用非公开车辆/芯片；
- [ ] `node scripts/build-seo-pages.mjs --check` 零差异；`python scripts/test-ace-core.py`、`python scripts/test-identity-sync.py` 通过；完成推送前 3 项安全核查。
