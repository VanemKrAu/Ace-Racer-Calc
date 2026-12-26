# 提取与公式：起步能量、脚本提取规则、机械步骤、Cookie 与文件说明

> 本文件承载原 `SKILL.md` 的 §3、§4、§5、§7、§9，内容无损迁移并整理排版。语义归属仍以 `references/adjudication.md` 与 `SKILL.md` 核心铁律为准。

---

## 3 · 起步能量计算公式 (核心逻辑)

```
起步能量 = ace_charge + init_ratio + 额外起步充能
         (万分比)    (万分比)     (百分比)
```

三部分来源各自独立，前端在 `pickCar()` 中分两步填入：
1. `startCharge = (ace_charge + init_ratio) / 100` → 起步基础充能
2. `valExtraUltFirst = ult_charge_first` → 起步额外充能 (额外模块)
3. 页面展示口径（`scripts/build-seo-pages.mjs` 的 `carMetrics()` 与 `desk.js`）：详情页核心充能卡片、目录卡片、主站桌面「出厂数据」及 SEO 描述中的「起步能量」= `min(100, (ace_charge + init_ratio) / 100) + ult_charge_first`（无额外充能时即基础起步充能；有额外充能时详情页小字显示 `起步充能 X% + 额外充能 Y%`）。`ult_charge_first` 必须按第 2 节语义裁决正确填写，生成脚本会自动汇总，无需手改静态页。

### init_ratio 的提取规则

`init_ratio` 只取 **基础技能**（`particular_skill` 指向的技能）的值。RECU 变体技能的 `init_ratio`
与 `ult_charge_first` 中的加成是同一份，不加重复。

当前实现：`v.skills?.ultimate?.init_ratio`（截至 2026-12-15，`car-database.js` 中 `init_ratio` 非空的车辆共 **25** 辆，含裁决表补值）。未来需改为从 `vehicle_data.jsonl`
中按 `particular_skill` 再取 `init_ratio`。

### ult_charge_first (起步额外充能) 的 5 数据源

| 优先级 | 来源 | 提取方式 | 备注 |
|--------|------|----------|------|
| 1 | `skillPanelGroups.ultimate` | 查找 `name_rich.raw` 包含"额外起步充能" | 需通过自身充能有效性过滤（排除损失/消耗等词、数值 ≤100） |
| 2 | `skill_value_details_data.jsonl` | `vehicle_id === carId`，`skill_value_name` 包含"额外起步充能"，且 `skill_value_text` 精确匹配 `^(\d+(?:\.\d+)?)\s*%$` | |
| 3 | `ace_time_effect` 文本 | 正则 `/开局(?:时)?获得\s*(\d+(?:\.\d+)?)\s*%\s*(?:大招能量\|能量)/` | 纯文本兜底 |
| 4 | `special_passive_skill_desc` 文本 | 按行搜索：含"起步"+"%"，排除含 队友/全体/km/h 的行，正则 `/获得[^%]*?(\d+(?:\.\d+)?)\s*%/` | 仅接受 1-200% 合理范围 |
| 5 | `levels[最高级→最低级].rich_text.passive_skill_effect` | 标签同时含"开局"与"能量"/"充能"，取对应 value 中的百分比（>0） | 覆盖 10 级才有的起步充能 |

---

## 4 · 脚本提取规则（参考 · 判断归属不靠它）

以下是 `scripts/extract-cars.js` 怎么提数，供你核对「脚本会提成什么样」用。
**注意：这些规则只管字面，语义归属一律以第 2 节（见 `references/adjudication.md`）的裁决为准。**

### 数据来源

| 来源 | 路径 | 用途 |
|------|------|------|
| 车辆 JSON | `data/26-07-15_29734784_android/full/vehicles/{id}.json` | 主数据源，每辆车一个文件 |
| JSONL 原始数据 (可选) | 默认按脚本位置推算 `<仓库>/data/raw/<RAW_PACKAGE>`（当前 `RAW_PACKAGE = '26-12-03_29938408_android'`）；可用环境变量 `ACE_RAWDATA_DIR` 指向实际数据包目录覆盖 | 补充 `nitro_duration`、`额外起步充能` 等（**仅开发机上有**，缺了会在生成时告警且相关字段失真） |
| 百度 pinyin 包 | `npm install` 后位于 `node_modules/` | 中文→拼音，用于搜索 |

### 字段解析规则

```
vehicle JSON → data.item（v）
  ├── id           → v.id（回退文件名去掉 .json）
  ├── name         → v.name
  ├── name_en      → 品牌翻译 + 保留型号 / 手动覆盖 / 中文名拼音首字
  ├── position     → v.positionLabel（把「天平位（干扰）」「天平位（竞速）」归一为「天平位」）
  ├── specialization → v.specialization
  ├── quality      → v.quality
  ├── ace_charge   → v.levels[0].stats.charge.ace_charge (万分比)
  │                  → 前端 baseNitro = ace_charge / 100
  ├── init_ratio   → v.skills.ultimate.init_ratio (万分比)
  │                  → 前端 startCharge = min(100, (ace_charge + init_ratio)/100)
  │                  ★ 没有 init_ratio 的车 → startCharge = ace_charge/100
  ├── ult_duration →
  │     Source 1: v.levels[最高级→最低级].rich_text.passive_skill_effect 标签含"持续时间"/"时长" → 对应 value 首个数字
  │     Source 2: v.skills.ultimate.instructions 中最先找到的 1-30s 合理 duration
  │     (前端填入 baseUltDuration, 无值填 0)
  │     ★ 大招连发（技能描述含「大招结束后自动释放一次无大招」这类，一管能量实得两段）
  │       面板只给单段值 → 在裁决表里按两段登记，并标 ult_chain: true
  │       例：柯尼塞格 One:1 面板 6 秒 → 登记 12 秒（改前它被填成 6 秒，少算一段）
  ├── ult_type     → v.skills.ultimate.type
  ├── ult_threshold→ v.richText.ace_time_effect 文本 /达到(\d+)%/ 提取
  │                  → 失败时从 ultimate.value_texts 取 key === 'min_charge'，按 /100 四舍五入（1-10000 范围内）
  ├── cost_ratio   → v.skills.ultimate.instructions 中 cost_ratio 字段
  ├── has_sp       → v.skills.sp 是否存在
  ├── chip_slots   → v.report.sections 中 title === '芯片模块' 的 items 里 label === '扩展芯片类型' 的 value (如 "○○△◇◇V")
  ├── nitro_duration→ JSONL vehicle_data.jsonl → v.n2o_skill → vehicle_skill_v2_data.jsonl 的 insts
  │                  → vehicle_skill_instruction_data.jsonl 中首个 0 < duration < 100 的 instruction → duration * 2
  │                  (前端填入 time_1x6)
  ├── nitro_charge (氮气自充能) →
  │     skillPanelGroups.ultimate / passive 中 name 含 "氮气"+"充能"
  │     （排除含 损失/消耗/扣除/降低/减少/削减/上限/范围 等 BAD_CHARGE 词、每秒项、数值 >100）
  │     → 失败时逐段搜索文本（special_passive / feature_desc / sp_skill_desc / ace_time_effect 分块）
  │       正则 /使用氮气[^。；;]{0,30}?获得(\d+(?:\.\d+)?)\s*%/，
  │       若命中片段含 每次修复|修复完成|超越|漂移|命中|开局|受到|被干扰|撞击|碰撞|集气|损失|消耗 或数值越界则丢弃
  │     (前端填入 valExtraNitro)
  │     ★ 提到「氮气损失」的是负收益，不要填
  ├── ult_charge_first (起步额外充能) → 见上方 5 数据源
  │     (前端填入 valExtraUltFirst)
  ├── ult_charge_loop (大招自充能) →
  │     skillPanelGroups.ultimate / passive 中 (name 含 "大招" 或 "自身") + "充能"
  │     （排除 友方、敌方、每秒、BAD_CHARGE 词、>100、每 N 次触发；且 chargeSentences 不含「敌方」）
  │     → 失败时逐段搜索文本 /自充能(\d+(?:\.\d+)?)%/，
  │       跳过「每秒」前缀与「每 N 次…」片段，数值 0<X≤100
  │     (前端填入 valExtraUltLoop)
  │     ★ 敌方依赖：只看「含充能 / 大招能量」的那些句子（2026-10-05 收窄）。
  │         原先只要全车文本出现「敌方」二字就把整条丢弃，结果把狻猊的 100%
  │         （「若照亮敌方则…」只是三个分支之一）、狄安娜、大买特买号、魔王的
  │         自身充能一起误伤了 —— 这 4 辆的面板「大招充能」此前任何字段都没留。
  │     ★★ 但脚本这套排除词还是不够用 —— 面板上的灰色条件小字它读不懂，
  │         所以「条件触发 vs 每次必给」必须由裁决表拍板（见第 2.2 节）
  ├── per_sec_charge (每秒自充能) →
  │     skillPanelGroups.ultimate / passive 中 name 或 value 含 "每秒" + "充能"
  │     （排除 友方、敌方、BAD_CHARGE 词、>100）
  │     (前端填入 valExtraPerSec)
  ├── sp_charge (SP自充能) →
  │     skillPanelGroups.sp 中 name 含 "充能"（排除 友方、冷却、集气、自动、压缩；且 sp_skill_desc 不含「效率」）
  │     → 失败时从 sp_skill_desc（且不含「每次」）取
  │       /获得(\d+)集气量[和同]*(\d+(?:\.\d+)?)\s*%/，数值 0<X≤100
  │     (前端填入 valCustomTrig 并写 customTrigFirstCount=0、customTrigLoopCount=1；
  │      **首发不计、循环计 1 次** —— SP 技能要先用过大招才就绪，开局那一发按不出来)
  ├── custom_charge (条件触发自充能) →
  │     逐段文本搜索 /每\s*(\d+(?:\.\d+)?)\s*次[^。；\n]{0,24}?自充能\s*(\d+(?:\.\d+)?)\s*%/
  │     → custom_charge = X, custom_charge_every = N（0<X≤100）
  │     ★ 「每 N 次触发一次」的条件充能**不是**大招自充能，绝不能让 ult_charge_loop 收走
  │     (前端填入 valCustomTrig；两个触发次数写 0，留用户按跑法手填)
  │     例：布加迪 LVN 大招「加速期间每 2 次进入漂移时自充能 6%」
  ├── assist_*     → 辅助位 ultimate 面板「友方充能」由 extractAssist(v) 读取：
  │                   「X%」→ once、「X%每秒」→ per_sec、「充满一管」→ full(100)；
  │                   旗舰支援类按 feature_desc 含「每次使用氮气」→ per_nitro；
  │                   读不到或有补充说明时用顶部 ASSIST_OVERRIDE 覆盖（含 assist_note/assist_note_en）
  │                   （截至 2026-12-15：48 辆辅助位全部有 assist_charge；非辅助位 0 辆）
  ├── search_text  → 中文转拼音 + 拼音首字母 + 常用别名（aliases 字典；截至 2026-12-15 共 98 条，均命中当前数据库车名）
  ├── added_at     → ADDED_AT 登记表 (extract-cars.js 顶部，当前 10 条)
  │                  → 无登记的车为 null
  │                  → 前端 sortCarsByAdded() 排序主键是 release_at，次键 added_at，最后 ID 降序
  ├── release_at   → publication.releaseTimestamp / releaseTimestamp（秒）→ ×1000 毫秒；
  │                  都没有时用 RELEASE_PATCH 补丁表，仍无则为 null
  └── asset_dir    → 'assets/' + name（替换 Windows 非法文件名字符 `<>:"/\|?*` 为 `_`，如 `柯尼塞格 One:1` → `柯尼塞格 One_1`）+ '_' + id
```

> 当前仓库实测（2026-12-23）：`ADDED_AT` 共 11 条（原文档快照 10 条），`car-database.js` 与 `data/car-wiki.json` 为 201 辆正式车（原文档快照 200 辆）。

### 文本提取的跨段误匹配防护

`nitro_charge` 和 `ult_charge_loop` 的文本 fallback 需要逐段独立搜索，不能将多段文本
`join(' ')` 后统一搜索。否则会出现"使用氮气"在被动描述中匹配、"获得X%"在大招效果中匹配的跨段误匹配。

---

## 5 · 添加新车的机械步骤

### 手动复制数据

`scripts/update.mjs` 已兼容以下新旧导出布局（手工投放时保持一致即可）：

```
旧布局：single-{ID}/vehicles/{ID}.json   → data/26-07-15_29734784_android/full/vehicles/{ID}.json
        single-{ID}/assets/*             → data/26-07-15_29734784_android/full/assets/
新布局：single-{ID}/vehicles/vehicles/{ID}.json
        single-{ID}/vehicles/images/*
```

`single-{ID}` 可放在 `--from <导出根目录>`、仓库根 `update/`、仓库根 `updata/` 或
`data/26-07-15_29734784_android/` 下（支持再套一层批次目录，如
`updata/26-09-18_delta/single-10019`）。`update/`、`updata/`、`data/*/single-*/` 已在 `.gitignore` 中忽略。

### 一键更新

```bash
node scripts/update.mjs [--from <导出根目录>] [车ID...]
```

- 不加 ID: 自动扫描所有 `single-*` 目录
- 加 ID: 只处理指定车辆 (如 `node scripts/update.mjs 10037 12099`)
- 自动完成: 复制数据 → 重建 `car-database.js` → 上传新图到 B站 CDN →
  重建 `cdn-icons.js`（`_ICONS` / `_CAR_IMG`）→ 运行 `scripts/build-seo-pages.mjs`
  重建 `guide.html`、`cars/index.html`、正式车 `cars/<id>.html`、`sitemap.xml`

⚠ 注意顺序：`update.mjs` 会先重建一次数据库并生成静态 SEO 页。**裁决流程（第 1~5 步）要在它之后做**，
最后再单独跑一次 `node scripts/extract-cars.js` 和 `node scripts/build-seo-pages.mjs`
把裁决结果同时应用到 `car-database.js` 与静态 SEO 页。

### ⚠️ 图片必须上传 B站 CDN (硬性要求)

新车的车身图（`full/assets/{车名}_{ID}/body/{ID}_m.png`）**必须上传 B站图床**：

1. 图片文件**同时必须提交进仓库**（前端兜底路径，`update.mjs` 已自动复制）
2. **必须**执行 `node scripts/upload-bili.mjs` 上传到 B站 CDN（需要 cookie），
   映射写入 `data/bili-url-mapping.json`
3. 上传成功后运行 `node scripts/update.mjs` 或 `node scripts/update.mjs --cdn-only`，
   由 `scripts/cdn-code.mjs` 生成 `cdn-icons.js`，把 `_CAR_IMG` / `_ICONS` 指向 CDN URL
   （`update.mjs` 会先校验 `index.html` 是否加载了 `cdn-icons.js`）
4. **无 cookie 时流程会中断**（`upload-bili.mjs` 直接 `exit(1)`），此时必须向用户索要 cookie
   （`SESSDATA` + `bili_jct`，见下方 Cookie 维护），**不允许跳过上传直接结束**
5. 上传完成后再用 `curl -sI <CDN_URL>` 验证返回 200 且 `content-type: image/png`

**判定标准**：新车在 `cdn-icons.js` 的 `_CAR_IMG` 中必须能查到对应的 `i0.hdslb.com` URL
（同时 `index.html` 确实加载 `cdn-icons.js`），查不到 = 流程未完成。

### ⚠️ 新车登记 ADDED_AT (必须，否则同排期时不能靠最前)

前端 `sortCarsByAdded()` 按**游戏排期 `release_at` 降序**为主键（缺失为 0），
**加入网站时间 `added_at` 降序**为次键，最后按 ID 降序。`release_at` 来自游戏数据包
（缺失才用 `RELEASE_PATCH`），`added_at` 来自 `ADDED_AT`。

每加一批新车，必须在 `scripts/extract-cars.js` 顶部的 `ADDED_AT` 表中登记：

```js
const ADDED_AT = {
  12086: 1796732535419, // 奥迪 RS e-tron GT (2026-12-08)
  12101: 1792515865886, // 丰田 GR SUPRA
};
```

时间戳获取：`node -e "console.log(Date.now())"`
同批车用同一时间戳即可（同批先按排期，再按 `added_at`，仍相同按 ID 降序）。
**漏登记后果**：新车数据正常，但 `added_at` 为 null，在排期缺失或同排期时可能排不到列表最前。

★ `ADDED_AT` 还有第二个作用：**它是「哪些车属于新入库、必须审过」的名单**。
生成脚本会拿它跟 `data/car-overrides.json` 对账，没裁决记录的新车会被点名警告。

### 单独重建数据库与静态页

```bash
node scripts/extract-cars.js
node scripts/build-seo-pages.mjs   # 或 npm run build:seo
```

---

## 7 · B 站 Cookie 维护

`scripts/upload-bili.mjs` 从环境变量或 `.agent_tmp/bili-cookies.json` 读取 cookie:
- 环境变量: `BILI_SESSDATA` + `BILI_JCT`
- 配置文件: `.agent_tmp/bili-cookies.json` → `{"SESSDATA": "...", "bili_jct": "..."}`

获取 cookie: 登录 `bilibili.com` → F12 → Application → Cookies → 复制 `SESSDATA` 和 `bili_jct`

⚠️ **没有 cookie = 流程无法完成**。upload-bili.mjs 在缺少 cookie 时会报错退出，
必须向用户索要 cookie 后继续，**不允许以"图片已提交仓库"为由跳过 CDN 上传**。

---

## 9 · 文件说明

| 文件 | 作用 |
|------|------|
| `scripts/update.mjs` | 主工作流脚本：扫描/复制 `single-*` 数据（`--from` 指定源目录、`--cdn-only` 仅重建 CDN 与 SEO 映射与静态页）→ 重建数据库 → 上传图片 → 生成 `cdn-icons.js` → Step 4.5 运行 `build-seo-pages.mjs` |
| `scripts/extract-cars.js` | 从 `full/vehicles/*.json`（+ 可选 JSONL）提取数据生成 `car-database.js`；顶部 `ADDED_AT` 登记入库时间、`RELEASE_PATCH` 补排期、`FIELD_OVERRIDE` 为早期覆盖存档（**不要再往里加条目**）、`ASSIST_OVERRIDE` 辅助充能补充表；输出块维护 `UPCOMING_CARS` |
| `scripts/cdn-code.mjs` | `generateCDNBlock(icons, carImages)`：根据 `data/bili-url-mapping.json` 生成 `cdn-icons.js`（`_ICONS` / `_CAR_IMG`，车辆 ID 按数字降序），由 `update.mjs` 调用 |
| `scripts/build-seo-pages.mjs` | SEO / GEO 静态页生成器：只读 `CAR_DATABASE` 正式车、`data/talents-data.js`、`data/car-wiki.json`、`data/wiki-tips.json` 与 `data/wiki-tips-meta.json`，生成 `guide.html`、`cars/index.html`、`cars/<id>.html`、`sitemap.xml` 与 `data/drawer-cars.js`；车辆故事卡片读取 `car-wiki.json` 的 `shareImage`，有则渲染左文右图 `.story-card--with-share` + 大图灯箱，无则保持单栏全宽；大招 / SP 存在 `ult.video` / `sp.video` 时输出封面触发式 `.skill-video-btn`（封面优先分享图、无分享图降级车身展台图）；`#tips[词条]` 生成 `.wiki-tip`（缺 `wiki-tips-meta.json` 元数据直接报错）；含数据合法性校验；`UPCOMING_CARS` 仅经字段白名单校验后在 `cars/index.html` 顶部渲染脱敏占位，`UPCOMING_CHIPS` 仅在 `guide.html` 渲染即将上线芯片占位，均不生成详情页、不进入 `sitemap.xml`；仅在内容有实质变化时写入并保留原 `dateModified`，支持 `--check` 只读校验（`npm run build:seo` 可单独运行） |
| `scripts/verify-guide-formulas.mjs` | 只读校验脚本：从 `csp-scripts/index-11.js` 提取装置/辅助核心/拒绝溢出/赋能等常量，重算 `guide.html` 全部示例数字并断言旧错误值与旧用词不再出现 |
| `scripts/sync-car-wiki.mjs` | 从全量导出包抽取正式车的全量技能、被动、SP、面板、档案、克制、故事、出厂日期、平衡性调整历史（`balanceHistory`）、获取方式与品级标签、官方分享图 `shareImage`（优先 `media.shareImage.url`、其次 `media.shareImageAdvance.url`，仅放行 `https://h65.gdl.netease.com/` 官方图床直链；日志 `[sync-car-wiki] share images: N cars`）、官方技能演示视频 `ult.video` / `sp.video`（`media.skillVideo.ultimate.url` / `media.skillVideo.sp.url`，仅放行 `https://vod.cc.163.com/` 官方直链；`thumbnail` 不是 URL；日志 `[sync-car-wiki] skill videos: ult=X cars, sp=Y cars`）及技能/套件图标（拷贝去重 PNG 至 `data/icon/skills/`）写入 `data/car-wiki.json`（严格跳过预告车）；支持 `--from <车辆 JSON 目录>` 与 `--balance <balance.json>`，也可用环境变量 `ACE_VEHICLES_DIR` / `ACE_BALANCE_FILE` / `ACE_IMAGES_DIR` / `ACE_VEHICLES_FILE`；未指定时默认回退仓库 `data/26-07-15_29734784_android/full/` 兜底（原文档快照 200 辆，2026-12-23 实测 201 辆） |
| `data/car-wiki.json` | 正式车结构化全量百科数据（技能/被动/SP/面板/档案/故事、出厂时间、平衡历史、获取方式与品级标签、官方分享图与技能演示视频；截至 2026-12-22 原记录 200 辆/分享图 167/大招视频 200/SP 视频 20；2026-12-23 实测 201 辆/分享图 168/大招视频 201/SP 视频 20；仅构建期使用，已列入 `.vercelignore`） |
| `seo-pages.css` | 静态 SEO 页共享样式（`Noto Sans SC`、统一 14px 按钮圆角、目录卡片景深与车头清晰浮现、固定透明无横框顶栏 → 滚动居中 `780px` 毛玻璃悬浮胶囊及手机两字短标签、`.guide-toc` / `.car-quick-nav` 清透毛玻璃、手电筒鼠标高光、详情页整页 `.seo-ambient` + 桌面宽展厅 `.seo-car-stage`、品级角标与获取途径胶囊、S 型平衡历史曲线时间线、原技能置顶无胶囊标眉排版与移动端栈表、车厂故事 `.story-card--with-share` + `.story-share-img` 的 `scale(1.035)` 去白边与 `.share-lightbox` 灯箱、大招/SP 技能演示视频封面 Facade 及全断点响应（桌面/平板左文右视频，手机 `≤767px` 说明 → 成长 → 视频 → 子卡片，SP 说明 → 视频 → 面板）、`.wiki-tip` 5 色系词条气泡与浅色/减弱动效适配） |
| `seo-pages.js` | 静态 SEO 页无内联 CSP 交互脚本（图床失效本地兜底、滚动揭露、顶栏 `44/20px` 滞回悬浮态切换、WAAPI 折叠与目录筛选抽屉、Sticky 目录跟踪、详情页 `#seoAmbientCanvas` 与 PC 手电筒打光、`.seo-tip-popover` 词条释义气泡、S 型平衡曲线描边绘制、官方分享图灯箱、技能演示视频点击原地加载/互斥暂停/失败重试、短时刷新单次原生 smooth 滚动恢复与用户输入立即取消） |
| `site-drawer.js` | 全站左侧滑出抽屉交互（主站与静态 SEO 页共用；主站接管顶部个人信息卡片与底部固定语言切换并同步红点提示，共享偏好与链接、计算器直达、赛车目录搜索/定位筛选、使用指南章节，支持遮罩/Esc 关闭与桌面指针打光坐标） |
| `site-drawer.css` | 全站抽屉样式（340px 毛玻璃面板与深浅主题变量；包含顶部个人信息卡、底部固定语言栏及 `.sd-section` 独立坐标系指针柔光与 1.5px 镜面边框高光，性能模式/减弱动效自动关闭） |
| `data/drawer-cars.js` | 由 `build-seo-pages.mjs` 生成的抽屉赛车索引（`window.__DRAWER_CARS`：id/name/pos/q/py），供静态页 `site-drawer.js` 搜索与按定位筛选 |
| `data/icon/obtain/` | 获取方式（`commonnew_*.png`）与官方品级标签（`item_tag_icon_*.png`）公共 UI 图，供详情页品级角标与获取途径胶囊使用 |
| `data/icon/ui/` | 静态 SEO 页公共背景与装饰素材（`hero-cars-bg.jpg`、`hero-guide-bg.jpg`、`noise-170.webp`、`rk-*.webp` 等；`noise-170.webp` 为静态页全局噪点纹理，已列入 `sw.js` `PRECACHE`） |
| `cdn-icons.js` | 自动生成的 CDN 映射脚本（`var _BILI_CDN = true; var _ICONS = {...}; var _CAR_IMG = {...};`），由 `index.html` 引入；不要手改，由 `update.mjs` 重建 |
| `scripts/dump-car-skills.mjs` | **证据包生成器** —— 把一辆车的技能原文摊开（含灰色条件小字）+ 打印当前库值 + 归属自检。`--added` / `--unaudited` 可批量 |
| `scripts/upload-bili.mjs` | 上传新图片到 B站 CDN，保存 `data/bili-url-mapping.json`（已存在映射会 SKIP） |
| `scripts/sync-skill.sh` | 用于把公开安全版仓库 `.agents/skills/ace-racer-update/` 同步到纯公开环境 `${SKILLS_DIR:-/skills}/ace-racer-update` 并校验字节一致；若目标目录含仓库外额外文件（如工作区级完整副本的私有 references），脚本会拒绝覆盖（除非设置 `ALLOW_PUBLIC_OVERWRITE=1`）；默认目标为旧容器 `/skills`，工作区级完整副本请单独维护 |
| `scroll-early.js` | `<head>` 极早期滚动恢复控制：写入 `window.__arcNavType`，非 `back_forward` 将 `history.scrollRestoration` 设为 `manual`，避免浏览器原生恢复与站内恢复双触发；由 `index.html` 与 `build-seo-pages.mjs` 生成页 `<head>` 同步加载，已列入 `sw.js` `PRECACHE`；另含详情页非公开车辆极早期遮罩（见 `references/upcoming-placeholders.md`） |
| `scripts/test-ace-core.py` | 离线 Playwright 核心回归（王牌核心固定满级、旧配装兼容、倍率、独立槽位、分享链接、开局连发；使用本机 Chrome，不访问线上服务） |
| `scripts/test-identity-sync.py` | 离线 Playwright 回归（本人方案同步、通知隔离、并发与旧身份回落、离线身份隔离、昵称提示频率、配置链接解析） |
| `scripts/render-screenshots.py` | Playwright 渲染 PWA 截图（不传 `--url` 时默认起本地服务截当前工作区，支持 `--url` / `--out` / `--chrome` / `--quality`；输出 `.webp`：`screenshot-desktop-1..3.webp` 2560×1516、`screenshot-mobile-1..3.webp` 1440×3200，与 `manifest.json` 声明一致） |
| `data/wiki-tips.json` | 技能 `#tips` 词条全局兜底释义（截至 2026-12-22 共 13 条补齐词条）：`词条名 -> 释义`，构建期读取（`build-seo-pages.mjs`），车辆 `tagMap`/`globalTagMap` 优先于本表 |
| `data/car-overrides.json` | **人工裁决表** —— agent 读原文后的结论与依据，生成时优先级最高 |
| `data/bili-url-mapping.json` | 本地路径 → CDN URL 映射表（`data/icon/...` 与 `full/...` 两类键） |
| `data/talents-data.js` | 全量 24 项赋能数据字典（`window.TALENTS_DATA`，4 派系各 6 项，含 `is_sp` / `is_calc`），供首页与 `build-seo-pages.mjs` 读取 |
| `data/wiki-tips-meta.json` | 词条视觉元数据（截至 2026-12-22 共 27 个词条）：`词条名 -> { cat, icon }`，`cat` 为 `hit` / `control` / `speed` / `charge` / `state` 5 个语义色系，`icon` 为 `seo-pages.js` 内置 `16×16` SVG 图标名；与 `#tips` 同名词条缺失时 `build-seo-pages.mjs` 直接报错 |
| `car-database.js` | 全部车辆数据（生成物，勿手改）；含 `CAR_DATABASE` 与末尾 `UPCOMING_CARS` |
| `data/26-07-15_29734784_android/full/vehicles/` | 车辆 JSON 源文件（主数据源） |
| `data/26-07-15_29734784_android/full/assets/` | 车辆图片源文件（站点只用 `body/*_m.png`） |
| `sw.js` | Service Worker（编写时实测 `CACHE_NAME = 'calc-shell-v205'`，以实际 `sw.js` 为准），预缓存核心壳、首屏图标、`scroll-early.js` 与静态数据；不预缓存 `cars/*.html`、分享图与任何视频；每次修改前端核心壳资源后须读取实际值并顺延递增 |
| `vercel.json` | 重写 `/api/plans`、`/api/vote`、`/v1`、`/v2`；配置 CSP/安全头（CSP `img-src` 已放行 `https://h65.gdl.netease.com` 官方分享图，`media-src` 已放行 `https://vod.cc.163.com` 与 `https://ali-video-wpjs.cc.netease.com` 官方演示视频）与静态资源缓存策略（`scripts/` 与 `*.md` 由 `.vercelignore` 排除） |
| `.github/workflows/public-safety-guard.yml` | 公开前端仓库安全守卫：拒绝非前端/凭据路径并执行 gitleaks 扫描 |
| `package.json` | 依赖 `pinyin`；脚本 `build:seo` → `node scripts/build-seo-pages.mjs` |
