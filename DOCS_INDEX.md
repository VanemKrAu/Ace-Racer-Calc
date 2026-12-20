# 文档索引

更新日期：2026-12-20。项目使用入口为 `README.md`；工程约束以当前代码及 `AGENTS.md` 为准。

| 文件 | 用途与状态 | 阅读时机 | 更新日期 |
|---|---|---|---|
| `README.md` | 项目介绍、使用入口、在线攻略/车型目录与本地运行说明，现行 | 初次了解项目 | 2026-12-20 |
| `AGENTS.md` | 项目工程规则、推送红线、SEO/GEO 模块与验证命令，现行 | 修改代码或数据前 | 2026-12-20 |
| `UI-SPEC.md` | 页面设计、Token、双列平衡、动效与组件规范，现行 | 修改界面或样式前 | 2026-12-20 |
| `PRODUCT.md` | 玩家工具及各核心产品面（计算器、指南、车型目录）的目标与一致性要求，现行 | 设计或调整产品界面时 | 2026-12-20 |
| `LOG.md` | 施工日志，追加记录 | 核对改动与验证 | 2026-12-20 |
| `LOG-INDEX.md` | 施工日志索引，现行 | 按日期检索变更 | 2026-12-20 |
| `.agents/INDEX.md` | 项目技能文档入口，现行 | 查找项目技能 | 2026-12-15 |
| `.agents/skills/INDEX.md` | 项目技能目录，现行 | 选择项目技能 | 2026-12-15 |
| `.agents/skills/ace-racer-update/INDEX.md` | 更新技能子索引，现行 | 更新游戏数据前 | 2026-12-15 |
| `.agents/skills/ace-racer-update/SKILL.md` | 车辆数据、CDN、裁决与静态 SEO 页更新流程，现行 | 更新车辆与 CDN 时 | 2026-12-20 |
| `llms.txt` | 面向搜索引擎与 AI 助手的对外站点概览（非内部工程文档），与 `README.md`、`guide.html`、`cars/` 保持内容一致 | 核对对外 SEO/GEO 文案时 | 2026-12-20 |

## 关系说明

- `README.md` 是对外项目入口，指向在线站点、`guide.html`、`cars/`、`sitemap.xml` 与 `llms.txt`；
- `AGENTS.md` 与 `UI-SPEC.md` 是仓库内工程与设计约束，`.agents/` 下索引用于定位 `ace-racer-update` 更新技能；
- `llms.txt` 面向外部搜索/AI 助手，摘要与 `README.md`、首页 JSON-LD 及 `guide.html` 保持一致；修改数量或能力描述时需同步核对。
