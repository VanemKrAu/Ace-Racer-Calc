# Product

## Register

product

## Users

王牌竞速玩家在手机和电脑上配置芯片、计算能量、查阅攻略与车型参数并交流方案。

## Product Purpose

让玩家清晰地比较配装、保存与分享方案、查阅与计算器同源的攻略和车型参数，并安全管理投稿身份。

## Core Surfaces

- **计算器首页（`index.html`）**：三轨测算、三种计算模式、芯片与赋能配置、社区方案库、纯文本/长截图/链接分享；
- **使用指南与百科（`guide.html`）**：静态 SEO/GEO 长页，覆盖三轨原理、模式区别、芯片先机/汇能/团魂计算公式、100% 能量消耗口径、氮气规格、已实装特殊芯片与四大派系全赋能；
- **车型参数目录（`cars/index.html`、`cars/<id>.html`）**：按正式车辆数据库生成，展示芯片槽位、品质定位、专精与出厂充能参数，并直达计算器 `?car=<id>`；详情页同时提供 Lv.1→Lv.10 成长与技能词条释义气泡、封面触发式官方大招 / SP 演示视频，以及官方车厂故事分享图与灯箱大图；
- **可发现性入口**：`sitemap.xml`、`robots.txt`、`llms.txt` 与首页底部默认折叠的 FAQ/百科入口（`.seo-faq-section`）共同连接首页、指南与车型目录。

## Consistency Rules

- 指南与车型页必须与计算器共享同一份正式数据源（`car-database.js` 的 `CAR_DATABASE`、`data/talents-data.js`，以及构建期读取的 `data/car-wiki.json`、`data/wiki-tips.json` / `data/wiki-tips-meta.json`），不得手写与数据库冲突的参数或数量；
- 官方分享图（`https://h65.gdl.netease.com/`）与官方演示视频（`https://vod.cc.163.com/`，播放重定向 `https://ali-video-wpjs.cc.netease.com`）只使用导出包官方链接并通过 CSP 白名单放行，不得引入非白名单外链或占位图；
- 未上线预告车（`UPCOMING_CARS`）与预告芯片保持脱敏占位，不生成详情页、不进入站点地图与抽屉索引，仅在赛车目录与使用指南以「即将上线」占位展示；
- 首页、指南、车型页之间必须可双向互相直达，移动端与桌面端保持可读、可触达。

## Brand Personality

清晰、可靠、轻快；沿用现有网站风格。

## Anti-references

避免遮挡计算结果、互相干涉的控件，以及让用户误解安全操作的说明。

## Design Principles

- 优先保持计算与配置过程清晰。
- 个人信息与安全操作使用明确名称和后果说明。
- 在手机和电脑上保持一致、易触达的操作。
- 指南与车型目录沿用站点既有玻璃拟态与品质强调色语言，同时与计算器数据保持同源一致。
- 延续已有交互与视觉语言。

## Accessibility & Inclusion

支持深浅色、键盘操作、清晰对比和减少动态效果。
