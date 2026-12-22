# 王牌竞速更新技能

更新日期：2026-12-22。

- `SKILL.md`：项目自带的车辆数据、CDN、媒体链接与静态 SEO 页更新流程；更新前直接阅读，以 `scripts/update.mjs`、`scripts/extract-cars.js`、`scripts/sync-car-wiki.mjs`、`scripts/build-seo-pages.mjs` 等当前源码为准。
- 关键提醒：裁决表 `data/car-overrides.json` 优先于脚本提取；`scripts/update.mjs` 已包含 Step 4.5 自动重建 `guide.html`、`cars/` 与 `sitemap.xml`；`UPCOMING_CARS` 预告车不得进入静态 SEO 页；第 5.1 节完整说明车身图、官方分享图、官方技能演示视频与技能词条的链接来源、白名单、渲染与验收。
- 双端同步：仓库内 `.agents/skills/ace-racer-update/SKILL.md` 与工作区级副本（`~/.agents/skills/ace-racer-update/SKILL.md`，由 `SKILLS_DIR` 指定）必须保持一致。
