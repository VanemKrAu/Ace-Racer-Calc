# 王牌竞速更新技能

更新日期：2026-12-15。

- `SKILL.md`：项目自带的车辆数据、CDN 与静态 SEO 页更新流程；更新前直接阅读，以 `scripts/update.mjs`、`scripts/extract-cars.js`、`scripts/build-seo-pages.mjs` 等当前源码为准。
- 关键提醒：裁决表 `data/car-overrides.json` 优先于脚本提取；`scripts/update.mjs` 已包含 Step 4.5 自动重建 `guide.html`、`cars/` 与 `sitemap.xml`；`UPCOMING_CARS` 预告车不得进入静态 SEO 页。
- 双端同步：仓库内 `.agents/skills/ace-racer-update/SKILL.md` 与工作区级 `E:\WorkSpace\.agents\skills\ace-racer-update\SKILL.md` 必须保持一致。
