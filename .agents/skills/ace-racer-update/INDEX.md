# 王牌竞速更新技能

渐进披露结构：先读 `SKILL.md` 的铁律、路由表与验收门禁，再按任务打开对应 `references/*.md`。更新前直接阅读，并以实际环境状态与当前源码核对执行条件。

| 文件 | 用途 | 何时读 |
|---|---|---|
| `SKILL.md` | 精简入口：YAML frontmatter、核心铁律（原文裁决 / 零泄露与脱敏占位边界 / 裁决归属 / 推送前 3 步安全校验）、完整任务路由表、三态显隐与防闪速查、主干一键命令与验收检查门禁 | 每次开始任务时必读 |
| `references/adjudication.md` | 原 §0、§0.5、§1、§2：字段裁决铁律、拿到全量包后的 5 项差分检测、新车更新六步、逐字段裁决要点与语义陷阱（含灰色条件小字、辅助车、芯片槽、跨段误匹配、前端绿框自检、裁决表规范） | 拿到**全量包**做差分更新 / 加新车 / 平衡性调整 / 改芯片与赋能 / 逐字段裁决与写 `data/car-overrides.json` 时 |
| `references/extraction-and-formulas.md` | 原 §3、§4、§5、§7、§9：起步能量计算公式、`init_ratio` 与 `ult_charge_first` 5 数据源、`extract-cars.js` 提取规则与跨段防护、手动/一键更新命令、图片 CDN 硬性要求、`ADDED_AT` 登记、B 站 Cookie 维护、全量文件说明表 | 核对公式/提取口径、补 `ADDED_AT`、配 Cookie、查脚本与文件职责时 |
| `references/media-and-seo.md` | 原 §5.1 A~G：车身图、官方故事分享图、大招/SP 官方演示视频、技能词条释义与元数据、`scroll-early.js` 滚动恢复与早期防闪、`render-screenshots.py` 截图、`sync-car-wiki.mjs` / `build-seo-pages.mjs` 日志核对与验收 | 补图片/分享图/视频/词条、改静态 SEO 页与滚动/防闪逻辑、重跑截图或核对构建日志时 |
| `references/upcoming-placeholders.md` | 公开仓安全版：即将上线车辆/芯片脱敏占位、物理不可选、缓存更新与转正、前端三态显隐（`hidden` / `upcoming` / `public`）表现、`arc_site_meta_cache_v1` 与 `scroll-early.js` 目录页/详情页早期防闪与接管、验收清单 | 处理未上线车辆/芯片脱敏占位、排查目录页/详情页防闪、切三态前端表现或转正上线时 |

## 同步与公开仓边界

- 本目录是公开仓安全版 Skill，只包含公开安全内容；未公开对象的完整真实数据、私有流程路径与后台配置不在本仓维护，也不得写入公开仓。
- 工作区级完整副本可按需维护私有细则，但不得把私有内容带入公开仓；修改 `SKILL.md` / `references/*.md` 后需同轮维护公开安全版并保持各自 `INDEX.md` 同步。
