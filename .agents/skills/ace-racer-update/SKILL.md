---
name: ace-racer-update
description: "更新 Ace-Racer-Calc 项目的数据、CDN、静态 SEO 页与媒体链接。当用户说「更新网站」「加新车」「更新车辆数据」「拿到全量包做差分更新」「补车身图/分享图/大招与 SP 视频/词条」「未上线车辆或芯片脱敏占位与三态显隐前端表现」或需要运行 update workflow 时使用。"
allowed-tools: Read, Bash, Glob, Grep, Write, Edit
user-invocable: true
---

# Ace-Racer-Calc Update Workflow

项目路径: 仓库根目录 (clone 后进入项目目录)

> ⚠ **本目录是公开仓安全版 Skill。**
> 公开仓 `.agents/skills/ace-racer-update/` 只允许放公开安全内容，不得写入未公开车辆/芯片真实数据、私有服务路径、内部交接文档或凭据；工作区级副本可另含私有细则，但不得带入公开仓。

> 📌 **渐进披露**：本文件只保留铁律、路由表、主干命令与验收门禁。按下方路由表打开对应 `references/*.md` 获取完整细则，避免一次通读全文漏读规则。

---

## 核心铁律（先读再动手）

### 0 · 字段填到哪个格子，由 agent 读原文判定，脚本只负责搬数据

**脚本做不了语义判断。** 它读到什么字面就填什么，读不出字缝里的条件。

真实翻车案例（兰博基尼 Revuelto）：

```
面板 skillPanelGroups.ultimate 里写着：
    「大招充能」        10%
      ✱ (超越/被超越)          ← 这一行是灰色小字 #a9a9a9，紧跟在上一条后面
```

脚本只看见「大招充能 10%」，看不见后面那行灰字，于是判定为「每次放大招都给 10%」，填进 `ult_charge_loop`，**循环产出直接虚高**。真相是这 10% 要靠超越或被超越才给 —— 条件触发，应填 `custom_charge`。

**所以：每辆新车的每个字段，都要人（agent）读完原文、想清楚归属，再下结论。结论写进 `data/car-overrides.json`。凡是不看原文、直接采信脚本提取值的，都算没做完。**
`car-database.js` 顶部写着 DO NOT EDIT MANUALLY，它是每次重建生成的 —— 手工改会在下次更新时被打回。**任何「提取值不对」的结论，都必须落到裁决表里才留得住。**

### 0.1 · 公开仓零泄露与脱敏占位边界

1. **公开仓零私有内容**：不得写入未公开车辆/芯片的真实属性、数值、定位、专精、品质、充能、时长、槽位、排期时间戳、专属车辆限制、私有服务源码/路径/环境配置/密钥或内部交接文档；禁止把未公开源 JSON 复制进 git 跟踪目录，也不得登记进 `CAR_DATABASE`、`ADDED_AT` 或 `data/car-overrides.json`。
2. **公开仓只保留脱敏占位**：未公开对象通过 `UPCOMING_CARS`、`UPCOMING_CHIPS` 与前端静态 `comingSoon: true` 占位展示，不含任何真实属性或数值；完整数据与显隐配置不在本仓维护。
3. **三态显隐的前端表现**：`hidden` 彻底不显示；`upcoming` 仅展示脱敏占位且不可选；`public` 按站点元数据下发内容动态展示。前端读取 `/api/plans?meta=site_config` 并缓存到 `arc_site_meta_cache_v1`，无需重新部署公开仓即可切换；公开仓规则见 `references/upcoming-placeholders.md`。
4. **物理不可选**：预告车辆不生成 `cars/<id>.html`、不进 `sitemap.xml` / `data/drawer-cars.js` / `CAR_DATABASE` / `#mateDropdown`；预告芯片全链路拦截（含 `?chips=`）。
5. 公告附件指向的车辆/芯片必须处于公开状态，否则不可作为附件展示。

### 0.2 · 作者归属 / 裁决归属与证据

- 语义归属由人类/Agent 读原文裁决；脚本只负责搬运字面值。作者归属、字段归属与依据统一落在 `data/car-overrides.json`：
  - `fields` 只写要改的字段，结论为「脚本值正确」也要留 `fields: {}`；
  - `evidence` 必须引原文原句说明理由，数值不得自创，必须能在原文或面板找到出处；
  - `extract-cars.js` 生成时必须核对 `Applied N human rulings` 且不存在未裁决新车告警。
- `scripts/extract-cars.js` 顶部 `FIELD_OVERRIDE` 是早期存档，**不要再往里加新条目**；`ASSIST_OVERRIDE` 仅在辅助充能面板读不到/需补充时登记。
- 裁决表三作用：**留得住**（重建不覆盖）、**说得清**（evidence 引原文 + 讲理由）、**拦得住**（生成脚本点名未审车）。

### 0.3 / 原 §8 · Git 检查与提交与推送前 3 步安全校验

```powershell
# 1) 按 git status 显式暂存本次目标文件（不要盲目 git add -A）
git status --short
git add <本次改动的具体文件...>

# 2) 推送前必须完成 3 项安全与完整性核查
gitleaks detect --source . --verbose
git status
git diff --cached --stat

# 3) 提交并推送（站长 2026-12-09 已授予长期直接推送 main 授权，完成校验后无需二次确认）
git commit -m "feat: ..."
git push origin main
```

- 与 `Ace-Racer-Calc/AGENTS.md` 保持一致：完成本地校验后可直接 `git commit` / `git push origin main`；推送前必须完成 3 项核查：`gitleaks` 扫描、`git status` / `git diff` 检查无私有或多余未跟踪文件误入、通过公开仓库防呆校验（`.github/workflows/public-safety-guard.yml`）。
- **不要盲目执行 `git add -A`**：工作区可能含 `.local/`、`video/`、`video-community/`、`Claude outputs/`、`.agent_tmp/` 等未跟踪文件；必须按 `git status` 显式暂存目标文件（含生成的 `cars/*.html`、`cars/index.html`、`guide.html`、`sitemap.xml`）。
- 公开仓库防呆校验禁止提交私有服务源码目录、内部交接/管理文档、环境配置、密钥证书以及任何令牌/cookie 数据（具体规则见 `.github/workflows/public-safety-guard.yml`）。推送前确认暂存区无 `.env` / `.pem` / `.key` / `credentials.json` / 私有路径或敏感信息。
- 公开仓 `.agents/skills/ace-racer-update/` 只维护公开安全版（不含私有流程细则或未公开源数据）；工作区级副本可在同轮维护私有细则，但不得把私有内容带入公开仓。

---

## 完整任务路由表（按需打开 `references/*.md`）

| 任务 / 触发词 | 必读文件 | 包含内容（原章节） |
|---|---|---|
| 拿到**全量包**做差分更新 / 新增与转正车辆 / 平衡性调整 / 芯片与赋能变化 / 素材闭环 | `references/adjudication.md` | §0 裁决铁律、§0.5 全量包 5 项差分检测、§1 新车更新六步、§2 逐字段裁决要点与语义陷阱（灰色小字、条件充能、辅助车、芯片槽、跨段误匹配等） |
| 车身图 / 官方故事分享图 / 大招与 SP 演示视频 / 技能词条释义 / `scroll-early.js` / `render-screenshots.py` / `build-seo-pages.mjs` 与日志核对 / 截图验收 | `references/media-and-seo.md` | §5.1 A~G 完整图文与视频链路、白名单、CSP、渲染与验收、数据提取验证、`scroll-early.js` 目录与详情早期防闪 |
| 起步能量计算公式 / `init_ratio` 与 `ult_charge_first` 5 数据源 / `extract-cars.js` 字段提取规则 / 跨段误匹配防护 / 手动与一键命令 / `ADDED_AT` / B 站 Cookie / 全量文件说明 | `references/extraction-and-formulas.md` | §3 起步能量公式、§4 脚本提取规则、§5 机械步骤与 CDN/ADDED_AT、§7 Cookie 维护、§9 文件说明表 |
| 即将上线预告车辆/芯片（脱敏占位）/ 三态显隐前端表现（`hidden` / `upcoming` / `public`）/ 目录页即将上线卡片早期接管与防闪 / 缓存与 `sw.js` 递增 | `references/upcoming-placeholders.md` | 公开仓 §6 安全版：零泄露 + 物理不可选、车辆/芯片占位、缓存更新与转正、前端三态表现、`arc_site_meta_cache_v1` 与 `scroll-early.js` 目录/详情防闪、验收清单 |

> 只提供单辆车 `single-*` 增量包时，直接从 `references/adjudication.md` §1 开始；全量包则**先做 §0.5 五项差分检测**再进入 §1~§6。

### 全量包 5 项差分速览（详细规则见 `references/adjudication.md` §0.5）

1. **新增 / 转正车辆**：读 `vehicles/vehicles.json` 过滤 `publication.state === 'released'`，与 `car-database.js` / `UPCOMING_CARS` 比对 ID 差集；逐辆走六步裁决与入库，原 `UPCOMING_CARS` 车辆转正时从占位移除。
2. **平衡性调整**：比对 `balance/balance.json` 与 `car-wiki.json` / `CAR_DATABASE`，核查 `ace_charge`、`init_ratio`、大招时长/阈值/`chip_slots`；更新裁决表后重跑 `extract-cars.js` 与 `sync-car-wiki.mjs`。
3. **芯片更新**：比对 `chips/` 与 `csp-scripts/index-11.js` 的 `CHIP_REGISTRY`、`scripts/build-seo-pages.mjs` 的 `SPECIAL_CHIPS`；补 `data/icon/chip_*.png` 并走 CDN 上传。
4. **赋能更新**：比对 `talents/` 与 `data/talents-data.js`（首页与 `guide.html` 的数据源）。
5. **素材与图文闭环**：同步技能/品牌/获取方式与品级标签图 → `upload-bili.mjs` → `update.mjs --cdn-only` → `sync-car-wiki.mjs --from ...` → `build-seo-pages.mjs`；若新图变更再补跑一次 CDN 映射；按影响面递增 `sw.js` 的 `CACHE_NAME`。

### 环境与数据约定速览

- 源目录候选：`--from <指定目录>` → 仓库根 `update/` → 仓库根 `updata/` → `data/26-07-15_29734784_android/`，支持再套一层批次子目录；名字含 `packages` 的目录跳过。
- 导出布局：`single-{id}/vehicles/{id}.json` 或 `single-{id}/vehicles/vehicles/{id}.json`；资源 `single-{id}/assets/` 或 `single-{id}/vehicles/images/`；车身图只取 `body/*_m.png`（排除 `tz_` 前缀）。
- `data/raw/<RAW_PACKAGE>` JSONL 数据仅开发机有（可用 `ACE_RAWDATA_DIR` 覆盖）；缺失会告警且 `nitro_duration` 等失真，**产物不要提交**。
- 图片必须同时提交进仓库并上传 B 站 CDN；无 cookie 时 `upload-bili.mjs` 直接 `exit(1)`，必须向用户索要 `SESSDATA` + `bili_jct`，不允许跳过。
- `update/`、`updata/`、`data/*/single-*/` 已在 `.gitignore` 忽略；未公开车辆/芯片源文件绝不能复制进 git 跟踪目录。
- 需要精确数字口径（车数、分享图数、视频数、词条数等）时，以当前源码/数据实测为准；原文档快照值仍保留在各参考手册中供对照。

---

## 三态显隐与防闪前端速查（公开仓安全版）

1. **`hidden`**：列表 / 注册表 / 详情页彻底不可见；详情页直接访问由 `scroll-early.js` 早期锁定 + `seo-pages.js` 遮罩；芯片静态占位在站点元数据加载后判定隐藏。
2. **`upcoming`**：主站列表、抽屉与静态目录展示「即将上线」脱敏占位，物理不可选，不渲染属性 / 数值；不生成 `cars/<id>.html`、不进 `sitemap.xml`。目录页 `scroll-early.js` 在卡片解析完成时立即生成顶部 `#metaUpcomingGroup` 并脱敏移入（不等尾部 `seo-pages.js`），详见 `references/upcoming-placeholders.md`。
3. **`public`**：前端按站点元数据（`vault_upcoming` / `vault_public` 等切片）动态水合或还原展示，**无需重新部署公开仓**；后台切换后下次 `/api/plans?meta=site_config` 或 60 秒缓存过期生效。
4. **防闪与缓存**：`scroll-early.js` 在 `<head>` 同步读 `arc_site_meta_cache_v1`，详情页首屏锁定、目录页预隐藏并早期接管 upcoming 卡片；`seo-pages.js` 接管时不重复建组，缓存过期且服务端恢复 `public` 时无损还原原卡片。改前端核心壳后读取实际 `sw.js` 的 `CACHE_NAME` 并递增（编写时实测 `calc-shell-v204`）。

---

## 最常用极简一键执行速查（更新流程主干）

```bash
# 0) 拉数据 + 重建（自动复制、重建 car-database.js、上传新图、生成 cdn-icons.js、重建静态 SEO 页）
node scripts/update.mjs [--from <导出根目录>] [车ID...]

# 1) 摊开原文（必做）→ 人工逐字段裁决 → 写 data/car-overrides.json（含 evidence）
node scripts/dump-car-skills.mjs <车ID>        # 批量：--unaudited / --added

# 2) 重建数据库并同步静态 SEO 页
node scripts/extract-cars.js
node scripts/build-seo-pages.mjs               # 或 npm run build:seo

# 3) 图片 CDN 映射 + 静态页 + 百科同步
node scripts/upload-bili.mjs
node scripts/update.mjs --cdn-only
node scripts/sync-car-wiki.mjs --from <全量包full目录>/vehicles
node scripts/build-seo-pages.mjs

# 4) 验收门禁
node scripts/build-seo-pages.mjs --check
node scripts/verify-guide-formulas.mjs
python scripts/test-ace-core.py
git status --short
git diff --cached --stat
gitleaks detect --source . --verbose
```

**验收检查门禁（逐项打勾）**

- [ ] `dump-car-skills.mjs <车ID>` 归属自检不再报矛盾；
- [ ] `extract-cars.js` 打印 `Applied N human rulings`，且无「⚠ 有 N 辆已入库的新车还没有人工裁决记录」；
- [ ] 无「⚠ 读不到 JSONL 原始数据包」（否则 `nitro_duration` 失真，**不要提交**，回开发机重跑）；
- [ ] 该车 `id` 已出现在 `cdn-icons.js` 的 `_CAR_IMG`（`https://i0.hdslb.com/...`）且 `index.html` 加载 `cdn-icons.js`；
- [ ] 正式车已生成 `cars/<车ID>.html`，并检查 `cars/index.html`、`guide.html`、`sitemap.xml` 已包含该车；
- [ ] `UPCOMING_CARS` 预告车**没有**生成 `cars/<id>.html`、也没进入 `sitemap.xml`；
- [ ] 详情页故事卡分享图正常加载、四角无白边、点击可开灯箱；无图时单栏全宽无占位图；CSP `img-src` 放行 `https://h65.gdl.netease.com`；
- [ ] 技能区大招/SP 演示视频封面可点击原地播放、互斥暂停、失败可重试；CSP `media-src` 放行 `https://vod.cc.163.com` 与 `https://ali-video-wpjs.cc.netease.com`；
- [ ] 目录页即将上线卡片刷新即显示在顶部 `#metaUpcomingGroup`、无链接无属性、悬停与普通车卡一致；`hidden` 卡片不显示；恢复 `public` 时卡片无损回到原分组位置；
- [ ] `node scripts/build-seo-pages.mjs --check` 零差异退出；`verify-guide-formulas.mjs` 与 `python scripts/test-ace-core.py` 通过；
- [ ] 按影响面读取并递增 `sw.js` 的 `CACHE_NAME`（以实际 `sw.js` 为准，编写时实测 `calc-shell-v204`），不把视频、分享图或 `cars/*.html` 放入 `PRECACHE`；
- [ ] 完成推送前 3 项核查，按 `git status` 显式暂存目标文件（不 `git add -A`）。

---

## 常见误操作红线速记

- **不要直接手改 `car-database.js`**：它是重建产物，所有修正必须写进 `data/car-overrides.json`。
- **不要跳第 2 步 `dump-car-skills.mjs`**：不摊开原文（含灰色条件小字）就下结论，等于没裁决。
- **不要把多段技能文本 `join(' ')` 后搜索**：`nitro_charge` / `ult_charge_loop` 必须逐段独立搜索。
- **不要把「每 N 次触发」「氮气损失」当成普通自充能**：前者是 `custom_charge` + `custom_charge_every`，后者是负收益不填。
- **不要把有条件的大招充能填进 `ult_charge_loop`**：条件是「超越/被超越/随机/敌方放大招」等一律 `custom_charge`，除非每次放大招必然到手。
- **不要跳过 B 站 CDN 上传**：车身图必须同时进仓库并由 `upload-bili.mjs` 上传，无 cookie 就向用户索要，不能直接结束。
- **不要漏 `ADDED_AT`**：漏登记会导致排期缺失/同排期时排不到最前，并逃过「未裁决新车」对账。
- **不要漏跑 `build-seo-pages.mjs`**：`extract-cars.js` 只更新 `car-database.js`，静态页仍是旧值。
- **不要把 `cars/*.html` / 视频 / 分享图塞进 `sw.js` 的 `PRECACHE`**：只预缓存核心壳、首屏图标、`scroll-early.js` 与静态数据。
- **不要在公开仓写入未公开真实数据或 `git add -A`**：未公开对象只保留脱敏占位；提交前完成 3 项安全校验。

---

## 文件说明速查

- 完整文件职责表见 `references/extraction-and-formulas.md` §9；本 Skill 辅助文件：
  - `references/adjudication.md` — 全量包差分、六步更新、逐字段裁决与陷阱
  - `references/extraction-and-formulas.md` — 公式、提取规则、命令、Cookie、文件说明
  - `references/media-and-seo.md` — 车身图、分享图、技能视频、词条、滚动恢复、截图与静态页
  - `references/upcoming-placeholders.md` — 即将上线脱敏占位、三态显隐前端表现、目录页早期接管与防闪
