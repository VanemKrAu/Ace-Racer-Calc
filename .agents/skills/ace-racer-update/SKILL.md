---
name: ace-racer-update
description: "更新 Ace-Racer-Calc 项目的数据和 CDN。当用户说「更新网站」「加新车」「更新车辆数据」或需要运行 update workflow 时使用。"
allowed-tools: Read, Bash, Glob, Grep, Write, Edit
user-invocable: true
---

# Ace-Racer-Calc Update Workflow

项目路径: 仓库根目录 (clone 后进入项目目录)

> ⚠ **改了这个文件本身，记得保持双端同步。**
> 仓库内存档为 `Ace-Racer-Calc/.agents/skills/ace-racer-update/SKILL.md`；当前 Windows 工作区另有一份工作区级副本 `E:\WorkSpace\.agents\skills\ace-racer-update\SKILL.md`（两份必须保持完全一致）。`scripts/sync-skill.sh` 默认同步到 `${SKILLS_DIR:-/skills}/ace-racer-update`，在本机可显式设置 `SKILLS_DIR` 指向实际目录，或手动复制后校验两份哈希一致。

---

## 0 · 铁律：字段填到哪个格子，由 agent 读原文判定，脚本只负责搬数据

**脚本做不了语义判断。** 它读到什么字面就填什么，读不出字缝里的条件。

看一个真实翻车案例（兰博基尼 Revuelto）：

```
面板 skillPanelGroups.ultimate 里写着：
    「大招充能」        10%
      ✱ (超越/被超越)          ← 这一行是灰色小字 #a9a9a9，紧跟在上一条后面
```

脚本只看见「大招充能 10%」，看不见后面那行灰字，于是判定为「每次放大招都给 10%」，
填进 `ult_charge_loop`。结果循环模型每放一次大招就白送 10% 充能，**循环产出直接虚高**。

真相是这 10% 要靠超越或被超越才给 —— 它属于条件触发，该填 `custom_charge`。

**所以：每辆新车的每个字段，都要人（agent）读完原文、想清楚归属，再下结论。
结论写进 `data/car-overrides.json`。凡是不看原文、直接采信脚本提取值的，都算没做完。**

`car-database.js` 顶部写着 DO NOT EDIT MANUALLY，它是每次重建生成的 ——
手工改会在下次更新时被打回。**任何「提取值不对」的结论，都必须落到裁决表里才留得住。**

---

## 0.5 · 全量包差分更新（总入口：拿到全量包先排查变动）

> **用户提供全量导出包（而非 `single-*` 增量包）时，先执行本节逐项排查全量包中的全部变动，再按需进入第 1~6 节的裁决与入库流程。** 全量包不只是「多了一辆新车」，里边可能同时包含新增/转正车辆、平衡性调整、芯片变化、赋能变化与公共素材更新，不能只扫 `single-*` 目录了事。

### 全量包常见目录结构

以全量导出根的 `full/` 为例（例如 `.../community-export/<日期_版本_平台>/full/`）：

```
<PKG>/full/
├── vehicles/
│   ├── vehicles.json                 # 全量车辆索引（含 publication.state / releaseText 等）
│   ├── vehicles/<id>.json            # 每辆车一份明细
│   └── images/<车名>_<id>/            # 车身图（body/*_m.png）、技能/套件图标等
├── chips/
│   ├── chips.json                    # 全量芯片定义
│   └── images/                       # 全量芯片图标
├── talents/
│   ├── talents.json                  # 全量赋能定义
│   └── images/                       # 全量赋能图标
├── balance/
│   └── balance.json                  # 全量平衡性调整公告
└── packages/                         # 同内容分包 zip（通常无需单独处理）
```

外置全量素材库（如 `rk-assets/`，具体路径按本次提供位置确认）存放公共 UI 图：获取方式 `commonnew_*.png`、品级标签 `item_tag_icon_*.png` 等，按前端引用归位到 `data/icon/obtain/`（获取方式与品级标签）或 `data/icon/ui/`（其他公共背景/装饰 UI 图）。

### 必须逐项核查的 5 项全量差分检测（可并行执行）

1. **新增 / 转正车辆**
   - 读取全量包 `vehicles/vehicles.json`，过滤 `publication.state === 'released'`，与 `car-database.js`（以及 `scripts/extract-cars.js` 中的 `UPCOMING_CARS`）比对 ID 差集，列出缺失车辆；
   - 缺失车辆按第 1~6 节逐辆处理：人工逐句阅读原文 + `node scripts/dump-car-skills.mjs <车ID>` + 写 `data/car-overrides.json`（含 evidence）+ 在 `extract-cars.js` 的 `ADDED_AT` 登记时间 + 复制 `body/*_m.png` 并上传 B 站 CDN 后入库；
   - 若缺失车辆原本登记在 `UPCOMING_CARS` 中，则按 6.3 节正式上线转正（从 `UPCOMING_CARS` 移除，按正式车流程入库并重建静态页）。
2. **平衡性调整与参数核查**
   - 比对 `balance/balance.json` 最新公告与 `data/car-wiki.json` / 现有 `CAR_DATABASE`；
   - 同时核查是否有热更 / 平衡调整改动了车辆核心参数：`levels[0].stats.charge.ace_charge`、`skills.ultimate.init_ratio`、大招时长 / 阈值 / 芯片槽位（`chip_slots`）；
   - 受影响车辆更新 `data/car-overrides.json`，并重新执行 `node scripts/extract-cars.js` 与 `node scripts/sync-car-wiki.mjs`（同步 `balanceHistory` 与出厂时间）。
3. **芯片更新核查**
   - 比对 `chips/` 与前端 `csp-scripts/index-11.js` 的 `CHIP_REGISTRY` 及 `scripts/build-seo-pages.mjs` 的 `SPECIAL_CHIPS`；
   - 核查新增芯片、转正 `comingSoon` 芯片、属性数值修改，以及缺失的 `data/icon/chip_*.png`（随后按 CDN 上传流程补齐）。
4. **赋能更新核查**
   - 比对 `talents/` 与 `data/talents-data.js`（同时是首页与 `guide.html` 的自动生成数据源）；
   - 核查新增赋能、数值或分类/派系修改。
5. **全量素材与图文联动闭环**
   - 提取并同步车辆技能图标 `data/icon/skills/`、品牌图标 `data/icon/brands/`、获取方式与品级标签图 `data/icon/obtain/`（外置 `rk-assets/` 中的 `commonnew_*.png`、`item_tag_icon_*.png` 等归位到对应目录）；
   - 依次运行：
     ```bash
     node scripts/upload-bili.mjs
     node scripts/update.mjs --cdn-only
     node scripts/sync-car-wiki.mjs --from <全量包full目录>/vehicles
     node scripts/build-seo-pages.mjs
     ```
     说明：`sync-car-wiki.mjs --from <全量包full目录>/vehicles` 会读取 `vehicles.json` 的出厂时间，并自动向上查找 `../balance/balance.json`（也可显式加 `--balance <全量包full目录>/balance/balance.json`）；`build-seo-pages.mjs` 会重建 `guide.html`、`cars/index.html`、`cars/*.html`、`sitemap.xml` 与 `data/drawer-cars.js`（内容无实质变化的页面跳过写入并保留原 `dateModified`，可用 `--check` 做零差异校验）；
   - 若 `sync-car-wiki.mjs` 本次新增或更新了图标文件，完成后再补跑一次 `node scripts/upload-bili.mjs` 与 `node scripts/update.mjs --cdn-only`，确保新图写入 `cdn-icons.js`；
   - 车辆故事分享图同步：从车辆 JSON 读取 `item.media.shareImage.url`（优先）或 `item.media.shareImageAdvance.url`，仅接受 `https://h65.gdl.netease.com/` 官方图床直链（不需要转传自有图床），由 `node scripts/sync-car-wiki.mjs` 写入 `data/car-wiki.json` 的 `shareImage` 字段；查看日志 `[sync-car-wiki] share images: N cars` 确认新车已命中，如官方包暂无该车分享图则留空保持单栏全宽，不放占位图；
   - 按本次改动影响面读取并递增 `sw.js` 的 `CACHE_NAME`（当前最新为 `calc-shell-v176`），并完成第 8 节 Git 3 项核查。

> 本节与第 1~6 节的 `single-*` 增量流程兼容；只提供单辆车的 `single-*` 目录时，仍直接走第 1 节。

---

## 1 · 新车更新：六步

### 第 1 步 · 拉数据

```bash
node scripts/update.mjs [--from <导出根目录>] [车ID...]
```

不加 ID 就扫所有可见的 `single-*` 目录。这一步会自动完成：
复制车辆 JSON 与资源图 → 重建 `car-database.js` → 上传新图片到 B 站 CDN
（`scripts/upload-bili.mjs`，更新 `data/bili-url-mapping.json`）→
用 `scripts/cdn-code.mjs` 重新生成 `cdn-icons.js` 的 `_ICONS` / `_CAR_IMG` →
执行 **Step 4.5**：运行 `node scripts/build-seo-pages.mjs`，自动生成/更新
`guide.html`、`cars/index.html`、全部正式车的 `cars/<id>.html` 和 `sitemap.xml`。

- 候选源目录顺序：`--from <指定目录>` → 仓库根 `update/` → 仓库根 `updata/` → 仓库内
  `data/26-07-15_29734784_android/`；每处都支持再套一层批次子目录（如
  `updata/26-09-18_delta/single-10019`），名字含 `packages` 的目录会跳过。
- 车辆 JSON 兼容两种布局：`single-{id}/vehicles/{id}.json` 与
  `single-{id}/vehicles/vehicles/{id}.json`（新导出 schemaVersion 2）。
- 资源图兼容 `single-{id}/assets/` 与 `single-{id}/vehicles/images/`；只复制
  `body/*_m.png`（排除 `tz_` 前缀），其余子目录递归补齐且不覆盖已存在文件。
- `scripts/update.mjs --cdn-only` 会跳过第 1~3 步，仅执行第 4 步（重建 `cdn-icons.js`）、
  第 4.5 步（重建静态 SEO 页）与摘要输出。

⚠ 这一步重建出来的值是**脚本提取值**，还没有经过裁决，先别当成最终结果；
生成的静态 SEO 页此时也还是未裁决前的旧值。

### 第 2 步 · 摊开原文（必做，不许跳）

```bash
node scripts/dump-car-skills.mjs <车ID>
# 还没裁决过的车一次全看：
node scripts/dump-car-skills.mjs --unaudited
# ADDED_AT 里登记过的车一次全看：
node scripts/dump-car-skills.mjs --added
```

输出里包含：底子（品质/定位/专精/芯片槽）、面板数值（**灰色条件小字会单独标
`✱` 挑出来**）、大招一句话效果、指令表的时长与消耗、被动描述、SP 技能、特性简介，以及
**当前数据库里的值**和一份**归属自检**。

自检会把「`ult_charge_loop` 有值，但原文出现条件触发词」这类矛盾直接点名。

### 第 3 步 · 逐字段裁决

对着第 2 节的陷阱清单，把每个字段过一遍。**不要跳过任何一个字段**，
哪怕结论是「保持脚本提取值」也要过 —— 留下「我看过了」的痕迹。

### 第 4 步 · 写裁决表

把结论写进 `data/car-overrides.json`：

```json
"12079": {
  "name": "兰博基尼 Revuelto",
  "audited_at": "2026-10-03",
  "fields": { "ult_charge_loop": null, "custom_charge": 10 },
  "evidence": {
    "custom_charge": "面板写着「大招充能 10%」，紧挨着一条灰字「(超越/被超越)」……"
  }
}
```

- `fields` 只写**要改的**字段。结论是「脚本提取值正确」时，`fields` 留空对象 `{}` 也要留一条记录。
- `evidence` 必须写清依据 —— **引原文原句**，说明为什么这么归。不要只写「修正为 X」。
- 数值不许自己发明，写进去的数必须能在原文或面板里找到出处。

### 第 5 步 · 重建并核对

```bash
node scripts/extract-cars.js
node scripts/build-seo-pages.mjs   # 或 npm run build:seo；让裁决结果同步进静态 SEO 页
```

- `extract-cars.js` 生成时会打印 `Applied N human rulings`，确认条数对不对。
- 重建只更新 `car-database.js`，**不会自动重建静态 SEO 页**；裁决完成后必须再跑一次
  `build-seo-pages.mjs`（或 `npm run build:seo`），否则 `guide.html` / `cars/<id>.html` / `sitemap.xml`
  还会停留在第 1 步的未裁决版本。
- **如果打印出 `⚠ 有 N 辆已入库的新车还没有人工裁决记录`，说明第 3、4 步没做完，
  回去补。**这条关卡就是为了不让没审过的车悄悄混进数据库。
- **如果打印出 `⚠ 读不到 JSONL 原始数据包`**，说明当前机器没有
  `E:\AceRacer\AceRacing-Workbench\data\26-12-03_29938408_android`（或未设置 `ACE_RAWDATA_DIR`），
  `nitro_duration` 等字段会失真 —— **这种产物不要提交**，回开发机重跑。
- 如果前面动过 CDN 映射但还没写入 `cdn-icons.js`，先跑 `node scripts/update.mjs --cdn-only`
  （它会同时重建静态 SEO 页）。

### 第 6 步 · 验收

```bash
node -e "
eval(require('fs').readFileSync('car-database.js','utf-8').replace('const CAR_DATABASE','var CAR_DATABASE'));
var car = CAR_DATABASE.find(c => c.id === <车ID>);
console.log(JSON.stringify(car, null, 2));
"
```

逐项核对：

1. 再跑一次 `node scripts/dump-car-skills.mjs <车ID>`，确认**归属自检**不再报矛盾；
2. 确认该车 `id` 已出现在 `cdn-icons.js` 的 `_CAR_IMG` 中（值为 `https://i0.hdslb.com/...`），
   且 `index.html` 确实加载了 `<script src="cdn-icons.js"></script>`；
3. 确认正式车已生成 `cars/<车ID>.html`，并检查 `cars/index.html`、`guide.html`、`sitemap.xml`
   已包含该车；
4. 确认 `UPCOMING_CARS` 预告车**没有**生成 `cars/<id>.html`，也没有进入 `sitemap.xml`；
5. `git status` / `git diff` 确认只改动了预期文件；如改了前端核心资产，按第 6.3 节递增 `sw.js` 缓存版本；
6. 核对新车详情页 `cars/<id>.html` 故事卡片：右侧官方分享图（如官方包提供）正常加载、四角无白边露角，点击可打开灯箱查看大图；无官方分享图时保持单栏全宽无占位图；确认 `vercel.json` 的 CSP `img-src` 已放行 `https://h65.gdl.netease.com`。

---

## 2 · 逐字段裁决要点

### 2.1 看到灰色小字，就要停下来想

`skillPanelGroups` 里凡是名字长成 `参数 NNNN` 的条目，**它其实是紧挨在上一条后面的
条件说明**，内容是 `#a9a9a9(...)` 这种灰色小字。这是判断归属最关键的一行，
也是最容易漏读的一行。

```
「大招充能」   10%
  ✱ (超越/被超越)          → 条件触发 → custom_charge
「自动充能」   每秒2%      → 按秒走 → per_sec_charge
「加速时长」   8秒         → ult_duration = 8
```

截至 2026-12-15 实测：大招面板（`skillPanelGroups.ultimate`）里条目名**恰好**为「大招充能」
的共有 6 辆车，**每一辆都带条件，没有一辆是「每次放大招必给」**：

| 车 | 面板值 | 真实条件（去原文里找） | 归属 |
|---|---|---|---|
| Revuelto | 10% | 灰字「(超越/被超越)」 | `custom_charge` |
| 狻猊 | 100% | 随机 3 台里要正好照亮自身 | `custom_charge` |
| 狄安娜 | 50% | 每成功清除一个召唤物 | `custom_charge` |
| 大买特买号 | 100% | 大招结束时要已集齐鸡蛋鸡腿蛋糕 | `custom_charge` |
| 魔王 | 50% | 开局随机装备到狂魔镰才给 | `custom_charge` |
| 布加迪 Veyron | 5% | 敌方车辆每次使用大招才给 | `custom_charge` |

注意：被动 / SP / 其他面板里还有带前缀或后缀的充能条目（例如「自身大招充能」「圣印大招充能」
「游龙大招充能」「大招充能 1.5%每秒」「大招充能 10%」等），以及「大招充能次数 +1」这种
通用存两管措辞。**不要只按名字命中就下结论，必须逐车通读原文。**

看到这个名字，默认它要进 `custom_charge`，再去原文里把条件找出来写进 evidence。
**永远不要把它当「每次放大招 100%」填进 `ult_charge_loop`** —— 那等于无限连发。

### 2.2 语义陷阱清单

| 陷阱 | 长什么样 | 怎么填 | 真实例子 |
|---|---|---|---|
| **条件触发充能** | 面板有灰字条件，或原文带「超越 / 漂移 / 涡轮 / 受到 / 每 N 秒 / 第 N 名 / 合体失败」 | 填 `custom_charge`，**不要填 `ult_charge_loop`** | Revuelto「超越/被超越 10%」 |
| **每 N 次触发** | 「每 2 次进入漂移时自充能 6%」 | `custom_charge` + `custom_charge_every = N` | 布加迪 LVN（N=2） |
| **敌方 / 队友依赖** | 要看别人做什么才给 | 分两类：别人**数得清的行为**（放大招、用氮气、撞击）→ `custom_charge`；**站位 / 数量**这类持续条件 → `ult_charge_loop` 置 `null` 不填 | Veyron「敌方车辆每次使用大招为自身提供 5%」→ custom_charge；奥迪 RS 3 的 13% 是给队友的 → null |
| **通用模板句** | 「XX 可以充能两次」 | **哪个字段都不填**。截至 2026-12-15 实测 200 辆车中有 188 辆的 `ace_time_effect` 都有这句，指能量槽能存两管，不是这辆车的机制 | 911 GT2 RS、EP9、M8 GTE、货拉拉多拉…面板上都没有对应条目 |
| **「解锁」不等于一次性** | 「第 N 次使用大招时**解锁**，获得 X%」 | 回头看大招本身写的是不是「**触发已解锁的 X 效果**」。是 → 解锁之后每次放大招都会触发 → `ult_charge_loop` | 圣骑士：圣印-充能「第 1 次使用大招时解锁，获得22%」，大招「触发已解锁的圣印效果」→ 每次都给 |
| **辅助车不会给自己充能** | 面板条目叫「友方充能」 | **辅助位**的大招只发给非辅助位队友，自己（辅助位）不在受益范围，所以**不填**。辅助位中描述写成「使**自身和**…非辅助位队友」或「为**自身和**…」的目前只有 3 辆：幻蝶、奥迪 TT RS、爱玛 晴天 —— 看句式里有没有那个「**自身和**」。**竞速位 / 天平位 / 干扰位**不受这条约束，它们写「友方全体」时是含自己的 | 催化剂「给友方**非辅助**车辆提供30%」不含自己；幻蝶「每3秒**为自身和**300米内非辅助位队友充能7.5%」含自己；萌星凯蒂（竞速位）「**友方全体**获得50%」含自己 |
| **召唤物 / 投射物往往不作用自己** | 技能描述是「派出 X 跳向范围内的车辆」这类 | 先看它作用的**目标范围**说的是谁，别默认自己也吃 | 月宫圣使「雌仙兔**只以友方为目标**」，用户确认兔子不对自己生效 |
| **芯片槽可能写错** | 游戏数据包 `report.sections` 的「扩展芯片类型」 | 以实测为准，登记进裁决表（`chip_slots` 也在可裁决字段里）。芯片槽编号 = **形状的边数**：3 三角形、4 菱形、6 六边形；最前面固定三位通常是「两圆形一V形」 | 春风 450SR 实测 446（两菱一六边）→ `○○◇◇◣V`，数据包却写成 `○○△◇◣V`；大众 ID.R 实测 366 → `○○△◣◣V` |
| **氮气损失充能** | 「氮气损失时获得充能」 | 是负收益，**不填** `nitro_charge` | 丰田 86（脚本提到 7，是错的） |
| **大招连发两段** | 「大招结束后自动释放一次无消耗的大招」 | `ult_duration` 按**两段累计**，`ult_chain: true` | 柯尼塞格 One:1（6 秒 → 12 秒） |
| **一次性充能** | 「第 1 次使用大招时解锁获得 X%」 | 先按上一条区分「永久解锁后每次触发」与真正只给一次；确实只给一次才是 `custom_charge`，触发次数由用户按跑法填 | 圣骑士最终按上条归入 `ult_charge_loop`（2026-10-06 已纠正） |
| **init_ratio 重复计** | 车有 RECU 变体技能 | `init_ratio` **只取基础技能**（`particular_skill` 指向的那个） | — |
| **跨段误匹配** | 「使用氮气」在被动里、「获得 X%」在大招里 | 逐段独立搜索，**绝不能把多段文本 join 后统一搜索** | — |

**判断口径一句话**：这份充能**是不是每次放大招都必然到手**？
是 → `ult_charge_loop`；要靠条件、看名次、看运气 → `custom_charge`。

### 2.3 前端绿框是免费的自检器

选车之后，车辆图片下方那个提示框（`carPreviewAutoMsg`）由代码根据字段**自动拼出来**，
里面会写「✓ 已自动填充：大招时长、起步额外充能、自定义触发自充能…」，并按情况追加提示：

- 填了 `custom_charge` → 弹出「该车自充能不是『每次放大招必给』，而是条件触发
  （每 N 次触发记 1 次 / 每次触发均生效），触发次数请按跑法手动填写」
- 填了 `ult_chain` → 弹出「该车大招连发：大招时长已按两段累计填入」
- `ult_duration` 为空 → 弹出「该车无固定大招时长，请手动填写」

**这些提示是字段归属的一次公开检验。** 填完裁决表，去界面上选一次这辆车看看绿框说了什么：

- 明明是条件触发，绿框却什么都没提 → 你八成把它填进 `ult_charge_loop` 了
- 明明每次大招必给，绿框却提示「条件触发」 → 你归错了，该放 `ult_charge_loop`
- `custom_charge_every` 忘了填 → 绿框会说成「每次触发均生效」，与实际不符

### 2.4 裁决表就是人机接口

agent 的经验只有落进 `data/car-overrides.json` 才不会丢。这张表的三个作用：

1. **留得住** —— `car-database.js` 每次重建，手改会被打回；表里的裁决优先级最高，不会被覆盖
2. **说得清** —— 每条 `evidence` 都是「引原文 + 讲理由」，下一个人看得懂为什么这么填
3. **拦得住** —— 生成脚本会检查「已入库的新车有没有裁决记录」，没审过的车会被点名

> ⚠ `scripts/extract-cars.js` 顶部还有一张内建的 `FIELD_OVERRIDE`，那是早期条目的存档。
> **不要再往那里加新条目**，新裁决一律写 JSON。`ASSIST_OVERRIDE` 是辅助充能补充表，
> 只在面板读不到/需要补充说明时登记。

---

## 3 · 起步能量计算公式 (核心逻辑)

```
起步能量 = ace_charge + init_ratio + 额外起步充能
         (万分比)    (万分比)     (百分比)
```

三部分来源各自独立，前端在 `pickCar()` 中分两步填入：
1. `startCharge = (ace_charge + init_ratio) / 100` → 起步基础充能
2. `valExtraUltFirst = ult_charge_first` → 起步额外充能 (额外模块)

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
**注意：这些规则只管字面，语义归属一律以第 2 节的裁决为准。**

### 数据来源

| 来源 | 路径 | 用途 |
|------|------|------|
| 车辆 JSON | `data/26-07-15_29734784_android/full/vehicles/{id}.json` | 主数据源，每辆车一个文件 |
| JSONL 原始数据 (可选) | 默认按脚本位置推算 `<仓库>/../../../AceRacer/AceRacing-Workbench/data/<RAW_PACKAGE>`（当前 `RAW_PACKAGE = '26-12-03_29938408_android'`，本机即 `E:\AceRacer\AceRacing-Workbench\data\26-12-03_29938408_android`）；可用环境变量 `ACE_RAWDATA_DIR` 覆盖 | 补充 `nitro_duration`、`额外起步充能` 等（**仅开发机上有**，缺了会在生成时告警且相关字段失真） |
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

### ⚠️ 官方分享图同步（车辆故事配图）

- 数据源：新车 JSON 的 `item.media.shareImage.url`（优先）或 `item.media.shareImageAdvance.url`；仅接受 `https://h65.gdl.netease.com/` 官方图床直链，不需要转传自有图床；
- 运行 `node scripts/sync-car-wiki.mjs`（`--from <车辆 JSON 目录>` 按现场数据源传入）自动写入 `data/car-wiki.json` 的 `shareImage` 字段，注意查看日志 `[sync-car-wiki] share images: N cars` 确认新车已命中；
- 如官方包暂无该车分享图，`shareImage` 留空，详情页故事卡片保持单栏全宽，不放占位图；
- 验收时核对新车详情页 `cars/<id>.html` 故事卡片右侧分享图正常加载、四角无白边露角、点击灯箱可查看大图，并确认 `vercel.json` CSP `img-src` 已放行 `https://h65.gdl.netease.com`。

### 验证数据是否提取正确

```bash
node -e "
eval(require('fs').readFileSync('car-database.js', 'utf-8').replace('const CAR_DATABASE', 'var CAR_DATABASE'));
var car = CAR_DATABASE.find(c => c.id === 12099);
console.log(JSON.stringify(car, null, 2));
"
```

---

## 6 · 即将上线预告（脱敏占位，不可选中）

当用户提供尚未正式上线的新车、新芯片或其他未公开模块包，要求「放进列表预告、不可选中、前端不泄露数据、标即将上线徽章」时，**严禁走正式数据提取流程**，一律按以下脱敏占位规范处理：

### 核心铁律（零泄露 + 物理不可选）

1. **禁止入库源文件**：绝不可把未公开车辆/芯片的源 JSON 复制进 git 跟踪目录（如 `data/.../full/vehicles/`），也不得登记进 `CAR_DATABASE`、`ADDED_AT` 或 `data/car-overrides.json`。
2. **禁止泄露属性与数值**：前端任何文件（`car-database.js`、`index-08.js`、`index-11.js`、`v4.js`、`community-plans.js`、`LOG.md` 等）严禁写入未公开的定位、专精、品质、充能、时长、槽位、排期时间戳、专属车辆限制或效果数值文本。
3. **检查历史残留**：接入未上线芯片时，同步核查 `community-plans.js` 的 `OFFICIAL_CHIP_META` 中是否已有对应编号的早期条目。
4. **必须同步两个静态页占位**：所有即将上线的车辆与其他物品（芯片等）除主站占位外，**必须同时在静态页「赛车目录（`cars/index.html`）」与「使用指南（`guide.html`）」的「即将上线」占位区展示**（脱敏、无详情链接、不进 `sitemap.xml` 与 `data/drawer-cars.js`）：车辆走 `UPCOMING_CARS` → `build-seo-pages.mjs` 的 `loadUpcomingCars()` → `cars/index.html` 顶部 `.car-group-soon` / `.car-card.is-coming-soon` 占位卡；物品走 `UPCOMING_CHIPS` → `guide.html` 特殊芯片区下方 `.chip-soon-head` + `.item-card.is-coming-soon` 占位网格；统一复用 `.badge.is-soon` 与现有卡片样式，**占位卡片悬停动效（车卡轻微抬起 + 车身图缩放、芯片/赋能 `item-card` 抬起 `translateY(-2px)`）必须与同页普通卡片保持一致，严禁额外写 `transform: none` 之类的覆盖规则把 hover 动效关掉**。修改后必须重跑 `node scripts/build-seo-pages.mjs`（或 `node scripts/update.mjs --cdn-only`）并提交生成的 `cars/index.html`、`guide.html`。

### 6.1 即将上线车辆

1. **展示图片**：仅提取车身 `_m.png` 放至 `data/icon/upcoming_<id>.png`（同步上传 B 站图床进 `_CAR_IMG[<id>]`，保留本地文件作兜底），严禁放进 `full/vehicles/`。
2. **脱敏数据**：以 `scripts/extract-cars.js` 中的 `const UPCOMING_CARS = [...]` 为准维护（重建时会写入 `car-database.js` 末尾的 `UPCOMING_CARS`），只放 `id`、`name`、`name_en`、`search_text`、`img`、`comingSoon: true`（`CAR_DATABASE` 保持不变）。不要只手改 `car-database.js` —— 下次重建会被覆盖。`scripts/build-seo-pages.mjs` 的 `loadCars()` 在 `const UPCOMING_CARS` 前截断 `CAR_DATABASE`，另由 `loadUpcomingCars()` 白名单校验 `UPCOMING_CARS`，仅用于 `cars/index.html` 顶部「即将上线」脱敏占位区（`.car-card.is-coming-soon`）；**预告车绝不生成 `cars/<id>.html`，也不进入 `sitemap.xml` 与 `data/drawer-cars.js`**。
3. **列表渲染与拦截**：
   - `csp-scripts/index-08.js` 在 `populateCarGrid()` 的「未上线车辆（手动填写）」正下方渲染 `UPCOMING_CARS`，使用 `data-upcoming-id="<id>"`（**不设 `data-id`**）与 `.is-coming-soon`、`aria-disabled="true"`，右侧展示 `.pv-soon-badge`（`即将上线 / Coming Soon`），不渲染定位/专精图标和右侧数值。
   - 点击监听与 `pickCar()` 均拦截不可选；且**不得加入 `#mateDropdown` 队友辅助车列表**。
   - `filterCarList()` 与 `v4.js`（`decorateList` / `applyQual` / `fixCount`）负责挂缩略图与筛选显示：对未标注定位的占位车，在「团魂获能」自动设置的 `!辅助位` 排除筛选下保持展示；仅当用户正向选定冲突定位、专精，或选中具体品质（`qualFilter !== ''`）时才隐藏；按名称/拼音搜索时正常命中展示、不误报空列表提示、且不计入可选实车数量。

### 6.2 即将上线芯片（或其他扩展项）

1. **展示图标**：仅提取芯片小图标放至 `data/icon/chip_<key>.png`（并执行 `upload-bili.mjs` 与 `update.mjs --cdn-only` 写入 `cdn-icons.js` 的 `_ICONS`；注意 `--cdn-only` 也会重跑 `build-seo-pages.mjs`；保留本地文件作兜底）。
2. **注册表占位**：在 `csp-scripts/index-11.js` 的 `CHIP_REGISTRY` 对应分类下新增 `comingSoon: true` 条目（分类 id：`core` / `heroine` / `supreme` / `overclock`），仅保留 `id`、`category`、`icon`、`name` 与占位 `desc`（`该芯片即将上线，敬请期待。` / `This chip is coming soon. Stay tuned.`），不写 `allowLabel`、`canEquip`、`stats` 或任何能量/阈值字段；同时在 `scripts/build-seo-pages.mjs` 的 `UPCOMING_CHIPS` 登记同名条目，供 `guide.html`「即将上线芯片」脱敏占位区渲染（不写 limit/属性/数值）。现有占位示例：`id: 'zhulong'`（烛龙之芯）、`id: 'chenyu'`（至美：沉鱼）、`id: 'biyue'`（至美：闭月）。
3. **禁用与拦截**：
   - 卡片带有 `.is-coming-soon` 与原生 `disabled`，头部标注 `.chip-tile-lock.is-soon`（`即将上线 / Coming Soon`），副标题仅显示 `敬请期待 / Stay tuned`。
   - `_chipCanEquip`、`chipEquip`、`chipRestore` 全链路拦截（含 `?chips=` 分享参数）。

### 6.3 缓存更新与上线转正

- 当前 `sw.js` 的 `CACHE_NAME = 'calc-shell-v176'`。每次改动前端核心资产（`index.html`、`style.css`、`community-plans.*`、`seo-pages.*`、`site-drawer.*`、`csp-scripts/*`、`v4.js`、`view.js`、`community-plans.js`、`liquid-theme.js`、`desk.js`、`profile.js`、预缓存清单等）需读取实际值并递增 `CACHE_NAME`；新图标如属于离线首屏核心资源则加入 `PRECACHE`（`data/drawer-cars.js` 为静态页抽屉数据，当前已在 `PRECACHE` 中）。
- **不要把 200+ 个 `cars/*.html`（以及 `guide.html`、`cars/index.html`）塞进 `sw.js` 的 `PRECACHE`**：它们不是核心计算器壳；`sw.js` 对同源 GET 采用网络优先 + 成功回写策略，导航离线时才回退 `/index.html` 或 `OFFLINE_HTML`，静态 SEO 页在访问后按需运行时缓存即可。
- `vercel.json` 已为 `/sw.js` 设置 `no-cache, must-revalidate`，为 `/(robots\.txt|sitemap\.xml|llms\.txt)` 设置 `public, max-age=0, must-revalidate`；如新增 `data/` 下非 `vehicles/` 静态图片，确认 `.vercelignore` 未意外排除该路径（`data/icon/` 及子目录 `data/icon/skills/`、`data/icon/brands/`、`data/icon/obtain/`、`data/icon/ui/` 未被排除；`data/*/full/vehicles/`、`full/assets` 下 skins/skill-icons/small body、`data/*/full/*.json` 等被排除）。
- 全站所有图片遵循「优先 B 站 CDN，CDN 失效自动回退仓库本地」两层防范：
  - `cdn-icons.js` 提供 `_ICONS`（`data/icon/<key>` → CDN URL，含 `skills/*.png`）与 `_CAR_IMG`（车辆 ID → CDN URL），`index.html` 引入；
  - `csp-scripts/index-bindings.js` 在 `<head>` 阶段挂全局捕获 `error` 监听：按 `img.dataset.localSrc` → 增益装置/品牌静态兜底表 → `_ICONS` URL 反查 `data/icon/<key>` 解析本地路径并切回，随后 `stopPropagation` 阻止同轮失败事件继续传播导致容器私有处理器误删；`#carImage` 自带的 `onerror` 在 `index-08.js` 按 CDN → 本地 → 占位图逐级回退；
  - `seo-pages.js` 在静态页全局捕获 `<img>` 加载失败事件并依据 `data-local-src` 回退本地 `data/icon/`（含 `data/icon/skills/`）；`index-11.js` 的芯片/队友下拉、`community-plans.js` 的卡片图标等局部动态节点写 `data-local-src` 并配合自身 error 处理兜底。
- 只刷新 CDN 映射（不重建数据库）时，可运行 `node scripts/upload-bili.mjs` 后执行 `node scripts/update.mjs --cdn-only`（会同时重写 `cdn-icons.js` 并重建静态 SEO 页）。
- 正式上线转正时：从 `UPCOMING_CARS`（在 `scripts/extract-cars.js` 中）、`CHIP_REGISTRY` 的 `comingSoon` 条目与 `scripts/build-seo-pages.mjs` 的 `UPCOMING_CHIPS` 移除，再按本 skill 第 1~5 节正式入库、完成人工裁决、重建 `car-database.js` 与静态 SEO 页，并一并提交生成的 `cars/*.html`、`cars/index.html`、`guide.html`、`sitemap.xml`。

---

## 7 · B 站 Cookie 维护

`scripts/upload-bili.mjs` 从环境变量或 `.agent_tmp/bili-cookies.json` 读取 cookie:
- 环境变量: `BILI_SESSDATA` + `BILI_JCT`
- 配置文件: `.agent_tmp/bili-cookies.json` → `{"SESSDATA": "...", "bili_jct": "..."}`

获取 cookie: 登录 `bilibili.com` → F12 → Application → Cookies → 复制 `SESSDATA` 和 `bili_jct`

⚠️ **没有 cookie = 流程无法完成**。upload-bili.mjs 在缺少 cookie 时会报错退出，
必须向用户索要 cookie 后继续，**不允许以"图片已提交仓库"为由跳过 CDN 上传**。

---

## 8 · Git 检查与提交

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

- 与 `Ace-Racer-Calc/AGENTS.md` 保持一致：站长已在 `2026-12-09` 授予长期直接推送授权，**改动完成并通过本地校验后可直接 `git commit` 并 `git push origin main`**；推送前必须完成 3 项核查：`gitleaks` 扫描、`git status` / `git diff` 检查无私有或多余未跟踪文件误入、通过公开仓库防呆校验（`.github/workflows/public-safety-guard.yml`）。
- **不要盲目执行 `git add -A`**（`scripts/update.mjs` 末尾的示例命令也仅是旧提示）：工作区可能含本地未跟踪文件（如 `.local/` 备份、`video/`、`video-community/`、`Claude outputs/`、`.agent_tmp/` 等），一律按 `git status` 显式暂存目标文件（含生成的 `cars/*.html`、`cars/index.html`、`guide.html`、`sitemap.xml`）。
- 公开仓库防呆校验禁止提交后端源码目录、内部交接/管理文档、环境配置、密钥证书以及任何令牌/cookie 数据（具体规则见 `.github/workflows/public-safety-guard.yml`）。
- 推送前核对暂存区清单，确认没有 `.env` / `.pem` / `.key` / `credentials.json` / 后端私有路径或敏感信息。
- ★ 如本次修改了 `SKILL.md` 本身，务必确保 `E:\WorkSpace\.agents\skills\ace-racer-update\SKILL.md` 与 `Ace-Racer-Calc\.agents\skills\ace-racer-update\SKILL.md` 两份内容保持同步一致。

---

## 9 · 文件说明

| 文件 | 作用 |
|------|------|
| `scripts/update.mjs` | 主工作流脚本：扫描/复制 `single-*` 数据（`--from` 指定源目录、`--cdn-only` 仅重建 CDN 与 SEO 映射与静态页）→ 重建数据库 → 上传图片 → 生成 `cdn-icons.js` → Step 4.5 运行 `build-seo-pages.mjs` |
| `scripts/extract-cars.js` | 从 `full/vehicles/*.json`（+ 可选 JSONL）提取数据生成 `car-database.js`；顶部 `ADDED_AT` 登记入库时间、`RELEASE_PATCH` 补排期、`FIELD_OVERRIDE` 为早期覆盖存档（**不要再往里加条目**）、`ASSIST_OVERRIDE` 辅助充能补充表；输出块维护 `UPCOMING_CARS` |
| `scripts/cdn-code.mjs` | `generateCDNBlock(icons, carImages)`：根据 `data/bili-url-mapping.json` 生成 `cdn-icons.js`（`_ICONS` / `_CAR_IMG`，车辆 ID 按数字降序），由 `update.mjs` 调用 |
| `scripts/build-seo-pages.mjs` | SEO / GEO 静态页生成器：只读 `CAR_DATABASE` 正式车、`data/talents-data.js` 与 `data/car-wiki.json`，生成 `guide.html`、`cars/index.html`、`cars/<id>.html`、`sitemap.xml` 与 `data/drawer-cars.js`；车辆故事卡片读取 `car-wiki.json` 的 `shareImage`，有则渲染左文右图 + 大图灯箱，无则保持单栏全宽；含数据合法性校验；`UPCOMING_CARS` 仅经字段白名单校验后在 `cars/index.html` 顶部渲染脱敏占位，`UPCOMING_CHIPS` 仅在 `guide.html` 渲染即将上线芯片占位，均不生成详情页、不进入 `sitemap.xml`；仅在内容有实质变化时写入并保留原 `dateModified`，支持 `--check` 只读校验（`npm run build:seo` 可单独运行） |
| `scripts/verify-guide-formulas.mjs` | 只读校验脚本：从 `csp-scripts/index-11.js` 提取装置/辅助核心/拒绝溢出/赋能等常量，重算 `guide.html` 全部示例数字并断言旧错误值与旧用词不再出现 |
| `scripts/sync-car-wiki.mjs` | 从全量导出包抽取 200 辆正式车的全量技能、被动、SP、面板、档案、克制、故事、出厂日期、平衡性调整历史（`balanceHistory`）、获取方式与品级标签、官方分享图 `shareImage`（优先 `media.shareImage.url`、其次 `media.shareImageAdvance.url`，仅放行 `https://h65.gdl.netease.com/` 官方图床直链；日志 `[sync-car-wiki] share images: N cars`）及技能/套件图标（拷贝去重 PNG 至 `data/icon/skills/`）写入 `data/car-wiki.json`（严格跳过预告车）；支持 `--from <车辆 JSON 目录>`（默认 `E:\AceRacer\RECA-private\deploy\community-export\26-12-11_29949296_android\full\vehicles`，兜底本地 `data/26-07-15_29734784_android/full/vehicles`）与 `--balance <balance.json>` |
| `data/car-wiki.json` | 200 辆正式车结构化全量百科数据（技能/被动/SP/面板/档案/故事、出厂时间、平衡历史、获取方式与品级标签；仅构建期使用，已列入 `.vercelignore`） |
| `seo-pages.css` | 静态 SEO 页共享样式（`Noto Sans SC`、统一 14px 按钮圆角、目录卡片景深与车头清晰浮现、固定透明无横框顶栏 → 滚动居中 `780px` 毛玻璃悬浮胶囊及手机两字短标签、`.guide-toc` / `.car-quick-nav` 清透毛玻璃、手电筒鼠标高光、详情页整页 `.seo-ambient` + 桌面宽展厅 `.seo-car-stage`、品级角标与获取途径胶囊、S 型平衡历史曲线时间线、原技能置顶无胶囊标眉排版与移动端栈表） |
| `seo-pages.js` | 静态 SEO 页无内联 CSP 交互脚本（图床失效本地兜底、滚动揭露、顶栏 `44/20px` 滞回悬浮态切换、WAAPI 折叠与目录筛选抽屉、Sticky 目录跟踪、详情页 `#seoAmbientCanvas` 与 PC 手电筒打光、`.seo-tip-popover` 词条释义气泡、S 型平衡曲线描边绘制） |
| `site-drawer.js` | 全站左侧滑出抽屉交互（主站与静态 SEO 页共用；主站接管顶部个人信息卡片与底部固定语言切换并同步红点提示，共享偏好与链接、计算器直达、赛车目录搜索/定位筛选、使用指南章节，支持遮罩/Esc 关闭与桌面指针打光坐标） |
| `site-drawer.css` | 全站抽屉样式（340px 毛玻璃面板与深浅主题变量；包含顶部个人信息卡、底部固定语言栏及 `.sd-section` 独立坐标系指针柔光与 1.5px 镜面边框高光，性能模式/减弱动效自动关闭） |
| `data/drawer-cars.js` | 由 `build-seo-pages.mjs` 生成的抽屉赛车索引（`window.__DRAWER_CARS`：id/name/pos/q/py），供静态页 `site-drawer.js` 搜索与按定位筛选 |
| `data/icon/obtain/` | 获取方式（`commonnew_*.png`）与官方品级标签（`item_tag_icon_*.png`）公共 UI 图，供详情页品级角标与获取途径胶囊使用 |
| `data/icon/ui/` | 静态 SEO 页公共背景与装饰素材（`hero-cars-bg.jpg`、`hero-guide-bg.jpg`、`rk-*.webp` 等） |
| `cdn-icons.js` | 自动生成的 CDN 映射脚本（`var _BILI_CDN = true; var _ICONS = {...}; var _CAR_IMG = {...};`），由 `index.html` 引入；不要手改，由 `update.mjs` 重建 |
| `scripts/dump-car-skills.mjs` | **证据包生成器** —— 把一辆车的技能原文摊开（含灰色条件小字）+ 打印当前库值 + 归属自检。`--added` / `--unaudited` 可批量 |
| `scripts/upload-bili.mjs` | 上传新图片到 B站 CDN，保存 `data/bili-url-mapping.json`（已存在映射会 SKIP） |
| `scripts/sync-skill.sh` | 把仓库 `.agents/skills/ace-racer-update/` 复制到 `${SKILLS_DIR:-/skills}/ace-racer-update` 并校验字节一致；默认目标为旧容器 `/skills`，本机工作区请显式设 `SKILLS_DIR`（如 `E:/WorkSpace/.agents/skills`）或手动同步至 `E:\WorkSpace\.agents\skills\ace-racer-update\SKILL.md` |
| `scripts/test-ace-core.py` | 离线 Playwright 核心回归（王牌核心固定满级、旧配装兼容、倍率、独立槽位、分享链接、开局连发；使用本机 Chrome，不访问线上服务） |
| `scripts/test-identity-sync.py` | 离线 Playwright 回归（本人方案同步、通知隔离、并发与旧身份回落、离线身份隔离、昵称提示频率、配置链接解析） |
| `scripts/render-screenshots.py` | Playwright 渲染 PWA 截图（默认截线上站点，支持 `--url` / `--out` / `--chrome`；输出 PNG，尺寸与 `manifest.json` 声明对应） |
| `data/car-overrides.json` | **人工裁决表** —— agent 读原文后的结论与依据，生成时优先级最高 |
| `data/bili-url-mapping.json` | 本地路径 → CDN URL 映射表（`data/icon/...` 与 `full/...` 两类键） |
| `data/talents-data.js` | 全量 24 项赋能数据字典（`window.TALENTS_DATA`，4 派系各 6 项，含 `is_sp` / `is_calc`），供首页与 `build-seo-pages.mjs` 读取 |
| `car-database.js` | 全部车辆数据（生成物，勿手改）；含 `CAR_DATABASE` 与末尾 `UPCOMING_CARS` |
| `data/26-07-15_29734784_android/full/vehicles/` | 车辆 JSON 源文件（主数据源） |
| `data/26-07-15_29734784_android/full/assets/` | 车辆图片源文件（站点只用 `body/*_m.png`） |
| `sw.js` | Service Worker（当前 `CACHE_NAME = 'calc-shell-v176'`），预缓存核心壳、首屏图标与静态数据；不预缓存 `cars/*.html`；每次修改前端核心壳资源后须读取实际值并顺延递增 |
| `vercel.json` | 重写 `/api/plans`、`/api/vote`、`/v1`、`/v2`；配置 CSP/安全头（CSP `img-src` 已放行 `https://h65.gdl.netease.com` 官方分享图）与静态资源缓存策略（`scripts/` 与 `*.md` 由 `.vercelignore` 排除） |
| `.github/workflows/public-safety-guard.yml` | 公开前端仓库安全守卫：拒绝非前端/凭据路径并执行 gitleaks 扫描 |
| `package.json` | 依赖 `pinyin`；脚本 `build:seo` → `node scripts/build-seo-pages.mjs` |
