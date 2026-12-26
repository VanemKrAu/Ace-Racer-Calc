# 媒体与 SEO：车身图、官方分享图、技能演示视频、词条、滚动恢复与截图

> 本文件承载原 `SKILL.md` 的 §5.1 全量内容（A~G 与提取验证）。所有媒体 URL 一律由 `scripts/sync-car-wiki.mjs` 从官方车辆 JSON 的 `item.media` 读取并做域名白名单校验，再由 `scripts/build-seo-pages.mjs` 生成静态详情页；**不要手拼 URL、不要引用非白名单域**。

---

## 5.1 · 🖼️ 新车图片与视频链接获取完整流程（车身图 / 官方分享图 / 官方技能视频 / 词条）

### A. 车身图（选车列表 / 计算器车图 / 详情页展台）

- **从哪里找**：导出包内 `body/<id>_m.png`（旧布局 `single-{id}/assets/...`，新布局 `single-{id}/vehicles/images/<车名>_<id>/body/<id>_m.png`）。
- **复制与重建**：`node scripts/update.mjs [--from <导出根>] [车ID...]` 会把车身图同步进仓库、重建 `car-database.js`，Step 4.5 自动重建静态页。
- **上传 B 站 CDN（硬性）**：`node scripts/upload-bili.mjs` 上传新图并写入 `data/bili-url-mapping.json` → `node scripts/update.mjs --cdn-only` 调 `scripts/cdn-code.mjs` 生成 `cdn-icons.js`（`_CAR_IMG[<车ID>]` 指向 `https://i0.hdslb.com/...`，`_ICONS` 同步图标映射）。无 cookie 会直接退出，必须向用户要 `SESSDATA` + `bili_jct` 后再继续，不能只放本地图就结束。
- **本地兜底**：车身图同时提交进仓库；`index.html` 加载 `cdn-icons.js`，CDN 失效时由 `csp-scripts/index-bindings.js` 捕获 error / `#carImage` 的 `onerror` 逐级回退到本地资源（静态页由 `seo-pages.js` 按 `data-local-src` 回退 `data/icon/`）。
- **验收**：`cdn-icons.js` 的 `_CAR_IMG[<车ID>]` 能查到 `i0.hdslb.com` URL；`curl -sI <CDN_URL>` 返回 200 且 `content-type: image/png`。

### B. 官方故事分享图（详情页车厂故事右侧大图 + 灯箱）

- **从哪里找**：车辆 JSON 的 `item.media.shareImage.url`（优先）；为空时回退 `item.media.shareImageAdvance.url`。`scripts/sync-car-wiki.mjs` 的 `extractShareImage()` 按这个顺序读取。
- **白名单**：仅接受 `https://h65.gdl.netease.com/` 前缀；非白名单会打印 `warning: skipped non-whitelisted share image url for car <id>` 并跳过，**不要绕过**。
- **同步**：`node scripts/sync-car-wiki.mjs --from <车辆 JSON 目录> [--balance <balance.json>]` 写入 `data/car-wiki.json` 每车 `shareImage` 字段；核对日志 `[sync-car-wiki] share images: N cars`（截至 2026-12-22 实测：167/200 辆；2026-12-23 实测：168/201 辆）。
- **无分享图**：`shareImage` 留空（不写占位图），详情页故事卡片自动退为单栏全宽 `.story-card`；不要外链非白名单图片。
- **渲染与去白边**：`build-seo-pages.mjs` 为有图车型生成 `.story-card--with-share`（左文右图）、`.story-share-btn[data-share-img]` 与 `.story-share-img`；`seo-pages.css` 对 `.story-share-img` 做容器裁切并加 `transform: scale(1.035)` 放大 3.5% 去掉官方图四角白边；图片带 `referrerpolicy="no-referrer"`、`loading="lazy"`；点击由 `seo-pages.js` 的 `initStoryShareLightbox()` 打开 `.share-lightbox` 灯箱。
- **CSP 与验收**：`vercel.json` 的 `img-src` 必须保留 `https://h65.gdl.netease.com`。验收时核对 `cars/<id>.html` 故事卡右侧分享图正常加载、四角无白边露角、点击打开灯箱；无分享图车辆保持单栏且无 404/占位图。

### C. 官方技能演示视频（大招 / SP）

- **从哪里找**：车辆 JSON 的 `item.media.skillVideo`：
  - 大招：`item.media.skillVideo.ultimate.url`；
  - SP：`item.media.skillVideo.sp.url`（仅带 SP 技能的车才有）。
  - ⚠ `thumbnail`（例如 `"table_video_img_10017"` / `"table_video_img_10017sp"`）只是资源/表键，**不是 URL**，不要拼进 `src`、`poster` 或 `data-video-url`。
- **白名单**：仅接受 `https://vod.cc.163.com/` 前缀（`SKILL_VIDEO_ALLOWED_PREFIX`）；非白名单打印 `[sync-car-wiki] warning: skipped non-whitelisted <ultimate|sp> skill video url for car <id>` 并置空。
  - 播放时 `vod.cc.163.com` 可能重定向到 CDN 域 `https://ali-video-wpjs.cc.netease.com`，`vercel.json` 的 `media-src` 必须同时保留 `https://vod.cc.163.com` 与 `https://ali-video-wpjs.cc.netease.com`。
- **同步**：`node scripts/sync-car-wiki.mjs ...` 写入 `data/car-wiki.json` 的 `ult.video`（无视频为空字符串 `""`）与 `sp.video`（无 SP 时 `sp` 保持 `null`）；核对日志 `[sync-car-wiki] skill videos: ult=X cars, sp=Y cars`（截至 2026-12-22 实测：ult=200 / sp=20；2026-12-23 实测：ult=201 / sp=20）。
- **渲染（封面 Facade，零首屏视频流量）**：`build-seo-pages.mjs` 的 `skillVideoFacadeHtml()` 只输出按钮封面 `.skill-video-btn[data-video-url]`：
  - 封面优先使用该车 `shareImage`（`.skill-video-poster`，同样用 `scale(1.035)` 裁掉四角白边）；
  - **无分享图时自动降级为车身展台图**（`carRenderImgHtml` → `.skill-video-media.is-car-stage`）；再无资源才退回技能图标 `.skill-video-icon`；
  - 点击后由 `seo-pages.js` 的 `initSkillVideos()` 原地插入真实 `<video class="skill-video-el" controls autoplay playsinline referrerpolicy="no-referrer">`；同页视频互斥暂停，加载失败显示提示 +「重试」/「新窗口打开」。
  - 技能卡片布局：桌面/平板 `.skill-overview--with-video` 左列 `.skill-overview-text`（`skill-desc` + `skill-lv-diff`）、右列 `.skill-video-box`；手机 `<768px` 单列严格按 技能说明 → `Lv.1 → Lv.10 成长` → 大招视频 → `Lv.2/3/6/8` 子卡片排布；SP 技能卡片手机端为 技能说明 → SP 视频 → SP 面板数值（`seo-pages.css` `@media (max-width: 767px)`）。
- **验收**：打开新车 `cars/<id>.html` 技能区确认「官方演示 · 点击播放」；点击封面后视频真实加载播放、页内视频互斥暂停、失败态可重试；有分享图时封面用分享图、无分享图时显示车身展台图；并检查 `vercel.json` CSP `media-src` 已放行 `https://vod.cc.163.com` 与 `https://ali-video-wpjs.cc.netease.com`。

### D. 技能词条释义气泡（`#tips` 文本与视觉元数据）

- `data/wiki-tips.json`：全局兜底词条词典（`词条名 -> 释义`，`\n` 换行）。截至 2026-12-22 共有 13 条补齐词条（锁定类、加速推进、直接命中、充能效率、触碰类、放置类、封禁、震击、立即生效、完美阵容、实体放置类、隐形、共享）。
- `data/wiki-tips-meta.json`：词条视觉元数据 `词条名 -> { cat, icon }`，`cat` 限定 5 个语义色系（`hit` 琥珀金 / `control` 玫红 / `speed` 天蓝 / `charge` 翡翠绿 / `state` 柔紫），`icon` 为 `seo-pages.js` 内置 `viewBox="0 0 16 16"` SVG 图标名；截至 2026-12-22 共 27 个词条的定义（其中 13 个有 `wiki-tips.json` 释义、其余来自车辆 `tagMap` / `globalTagMap`）。
- `scripts/build-seo-pages.mjs` 的 `wikiRichHtml()` 查表优先级：本车 `tagMap` → `globalTagMap` → `WIKI_TIPS`；当文本出现 `#tips[词条]` / `#tipsnoicon[词条]` 且有释义时，会生成 `<button class="wiki-tip" data-tip="..." data-tip-cat="..." data-tip-icon="...">`，并**强制要求 `data/wiki-tips-meta.json` 存在同名 `{cat, icon}`**，缺失会直接报 `缺少词条视觉元数据（data/wiki-tips-meta.json）：<词条>`。
- **维护方式**：新车/平衡更新出现新股词条时，读原文确认释义后补进 `wiki-tips.json`（只写释义），同时在 `wiki-tips-meta.json` 补齐 `{cat, icon}`（沿用既有 5 色系与已有图标名，不新增随意颜色/图标）；前端由 `seo-pages.js` 的 `initTipPopover()` 驱动 `.seo-tip-popover`（点击 `.wiki-tip` / `.car-acquire-pill` / `.car-tag-chip` 打开，`Esc`/空白关闭）。
- **验收**：重跑 `node scripts/build-seo-pages.mjs`，确认 `cars/*.html` 中对应 `.wiki-tip` 带有正确的 `data-tip` / `data-tip-cat` / `data-tip-icon`，且无构建报错。

### E. `scroll-early.js` 与刷新滚动恢复（页面 `<head>` 早期脚本）

- `scroll-early.js` 必须在 `index.html` 与 `build-seo-pages.mjs` 生成的所有静态页（`guide.html`、`cars/index.html`、`cars/<id>.html`）`<head>` 中、样式表与主脚本之前同步加载（`renderPage` 已自动输出 `<script src="${root}scroll-early.js"></script>`；`sw.js` 的 `PRECACHE` 已预缓存 `/scroll-early.js`）。
- 作用：按 `performance.getEntriesByType('navigation')` 判定 `navType` 并写入 `window.__arcNavType`；非 `back_forward` 导航将 `history.scrollRestoration = 'manual'`，避免浏览器原生恢复与站内恢复双触发。
- 站内恢复由 `csp-scripts/index-bindings.js` 与 `seo-pages.js` 各自维护：5 分钟内短时刷新且 `savedScrollY > 12` 时，等页面高度稳定且 `document.readyState === 'complete'` 后调用 **一次** `window.scrollTo({ top, behavior: 'smooth' })`（原生合成器滚动；不再逐帧 rAF），用户 `wheel` / `touchmove` / `keydown` / `pointerdown` 立即中断；超过 5 分钟或常规打开则回顶。**不要改回每帧 `rAF + scrollTo`**。
- 改动了 `scroll-early.js`、`index-bindings.js`、`seo-pages.js` 的滚动逻辑或静态页模板后，必须重跑 `node scripts/build-seo-pages.mjs` 生成静态页并递增 `sw.js` 的 `CACHE_NAME`。
- **补充（非公开车辆防闪）**：`scroll-early.js` 还会同步读取 `arc_site_meta_cache_v1`：`/cars/<id>.html` 命中 `hidden` / `upcoming` 时在绘制前加 `html.arc-early-lock` 物理遮罩；`/cars/` 与 `/cars/index.html` 预隐藏非公开卡片，并在卡片解析完成时立即把 `upcoming` 卡片脱敏移入顶部 `#metaUpcomingGroup`；详情页的其他跨车引用（同定位赛车卡片与配合/被克制小卡）也按非公开 ID 在首屏预隐藏，由 `seo-pages.js` 应用显隐后释放（详见 `references/upcoming-placeholders.md` §6.4.6）。

### F. `scripts/render-screenshots.py` 使用（PWA 展示截图）

- 命令：`python scripts/render-screenshots.py [--url <地址>] [--out <目录>] [--chrome <路径>] [--quality <1-100>]`
- 默认行为：不传 `--url` 时自动起本地静态服务（`QuietLocalHandler` 拦截 `/api/*` 返回空 `site_meta`，禁用公告与个人信息引导弹窗）截取当前工作区代码；传 `--url https://aceracercalc.top/` 则截线上版本。
- 输出（全部为 `.webp`，**不再输出 `.png`**，与 `manifest.json` 声明一致；默认 quality=88）：
  - `screenshot-desktop-1.webp` ~ `-3.webp`：2560×1516（1280×758 视口 @2x）；
  - `screenshot-mobile-1.webp` ~ `-3.webp`：1440×3200（720×1600 视口 @2x）。
- 依赖与固定状态：Python + Playwright + Pillow，自动探测本机 Edge/Chrome；脚本固定选择「炎龙驹」、先机 30 / 汇能 45、释放一大所需氮气 1 个、大招内释放氮气 2 个、勾选「能源回收」赋能，并强制断言无 `#cpAnnouncementModal` / `.cp-modal-overlay` / `.cp-loading-box`。界面改版或计算流程变化后需重跑并一起提交这 6 张图。

### G. `sync-car-wiki.mjs` + `build-seo-pages.mjs` 日志核对要点

- `node scripts/sync-car-wiki.mjs --from <车辆 JSON 目录> [--balance <balance.json>]`
  - 若源目录不在仓库内，可用环境变量 `ACE_VEHICLES_DIR` / `ACE_BALANCE_FILE` / `ACE_IMAGES_DIR` / `ACE_VEHICLES_FILE` 指定；未显式指定时默认回退仓库 `data/26-07-15_29734784_android/full/` 兜底。
  - 必看日志：`[sync-car-wiki] wrote N official cars -> data/car-wiki.json`（原记录 200；2026-12-23 实测 201）、`[sync-car-wiki] SP cars: N`（当前 20）、`[sync-car-wiki] share images: N cars`（原记录 167；2026-12-23 实测 168）、`[sync-car-wiki] skill videos: ult=X cars, sp=Y cars`（原记录 200/20；2026-12-23 实测 201/20）、以及 `icons referenced` / `fallback used` / `balance source` / `release source` / `obtain` 各统计；任何 `skipped non-whitelisted ...` 警告都要核对域变化或脏数据，不能静默忽略。
- `node scripts/build-seo-pages.mjs`（或 `npm run build:seo`）
  - 输出 `[build-seo-pages] generated guide.html, cars/index.html, N car pages, sitemap.xml (YYYY-MM-DD)`，核对 `N` = 正式车数（不含 `UPCOMING_CARS`），且 `cars/<id>.html` 已生成；内容无实质变化时跳过写入并保留原 `dateModified` 与 `sitemap.xml` `<lastmod>`。
  - 必须跑 `node scripts/build-seo-pages.mjs --check` 确认零差异退出；如报 `缺少词条视觉元数据` / `UPCOMING_CARS 含未脱敏字段` / `芯片槽位非法` 等，先修对应数据/词条表再重跑。
  - 静态页变化后确认 `node scripts/verify-guide-formulas.mjs` 与 `python scripts/test-ace-core.py` 通过；按影响面递增 `sw.js` 的 `CACHE_NAME`（不把视频/分享图/`cars/*.html` 塞进 `PRECACHE`），并一起提交 `cars/*.html`、`cars/index.html`、`guide.html`、`sitemap.xml`。

---

### 验证数据是否提取正确

```bash
node -e "
eval(require('fs').readFileSync('car-database.js', 'utf-8').replace('const CAR_DATABASE', 'var CAR_DATABASE'));
var car = CAR_DATABASE.find(c => c.id === 12099);
console.log(JSON.stringify(car, null, 2));
"
```
