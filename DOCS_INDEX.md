# 文档索引

更新日期：2026-12-24。项目使用入口为 `README.md`；工程约束以当前代码及 `AGENTS.md` 为准。

| 文件 | 用途与状态 | 阅读时机 | 更新日期 |
|---|---|---|---|
| `README.md` | 项目介绍、使用入口、在线攻略/车型目录与本地运行说明（含官方分享图、技能演示视频与词条气泡），现行 | 初次了解项目 | 2026-12-24 |
| `AGENTS.md` | 项目工程规则、推送红线、SEO/GEO 模块、媒体与词条规范及验证命令，现行 | 修改代码或数据前 | 2026-12-24 |
| `UI-SPEC.md` | 页面设计、Token、双列平衡、动效与静态页组件规范（v3.1，含分享图故事卡与技能演示视频版式），现行 | 修改界面或样式前 | 2026-12-22 |
| `PRODUCT.md` | 玩家工具及各核心产品面（计算器、指南、车型目录）的目标与一致性要求，现行 | 设计或调整产品界面时 | 2026-12-22 |
| `LOG.md` | 施工日志，追加记录 | 核对改动与验证 | 2026-12-22 |
| `LOG-INDEX.md` | 施工日志索引，现行 | 按日期检索变更 | 2026-12-22 |
| `.agents/INDEX.md` | 项目技能文档入口，现行 | 查找项目技能 | 2026-12-22 |
| `.agents/skills/INDEX.md` | 项目技能目录，现行 | 选择项目技能 | 2026-12-22 |
| `.agents/skills/ace-racer-update/INDEX.md` | 更新技能渐进披露子索引与公开安全版边界说明，现行 | 更新游戏数据前 | 2026-12-24 |
| `.agents/skills/ace-racer-update/SKILL.md` | 车辆数据、CDN、裁决、媒体链接、脱敏占位与静态 SEO 页更新流程入口（公开安全版精简主文件），现行 | 更新车辆与 CDN 时 | 2026-12-24 |
| `.agents/skills/ace-racer-update/references/` | 公开安全版完整细则：`adjudication.md`（全量包差分/裁决）、`extraction-and-formulas.md`（公式/提取/命令）、`media-and-seo.md`（媒体/SEO/滚动恢复）、`upcoming-placeholders.md`（脱敏占位、三态显隐前端表现、目录/详情早期防闪），现行 | 处理全量包、裁决、媒体或未上线占位时 | 2026-12-24 |
| `llms.txt` | 面向搜索引擎与 AI 助手的对外站点概览（非内部工程文档），与 `README.md`、`guide.html`、`cars/` 保持内容一致 | 核对对外 SEO/GEO 文案时 | 2026-12-24 |

## 关系说明

- `README.md` 是对外项目入口，指向在线站点、`guide.html`、`cars/`、`sitemap.xml` 与 `llms.txt`；
- `AGENTS.md` 与 `UI-SPEC.md` 是仓库内工程与设计约束，`.agents/` 下索引用于定位 `ace-racer-update` 更新技能；
- `llms.txt` 面向外部搜索/AI 助手，摘要与 `README.md`、首页 JSON-LD 及 `guide.html` 保持一致；修改数量或能力描述时需同步核对（当前正式车 201 辆、官方分享图 168 辆、大招演示视频 201 辆、SP 技能车与 SP 演示视频 20 辆、`wiki-tips.json` 13 条补齐词条 / `wiki-tips-meta.json` 27 个词条视觉元数据）。
