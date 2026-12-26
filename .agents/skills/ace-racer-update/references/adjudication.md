# 裁决与引擎：全量包差分、六步更新、逐字段裁决

> 本文件承载原 `SKILL.md` 的 §0、§0.5、§1、§2，内容无损迁移并整理排版。更新前先读 `SKILL.md` 的铁律与路由表。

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
   - 车辆故事分享图同步：从车辆 JSON 读取 `item.media.shareImage.url`（优先）或 `item.media.shareImageAdvance.url`，仅接受 `https://h65.gdl.netease.com/` 官方图床直链（不需要转传自有图床），由 `node scripts/sync-car-wiki.mjs` 写入 `data/car-wiki.json` 的 `shareImage` 字段；查看日志 `[sync-car-wiki] share images: N cars` 确认新车已命中，如官方包暂无该车分享图则留空保持单栏全宽，不放占位图；完整图文与视频链路见 `references/media-and-seo.md`（原第 5.1 节）；
   - 技能演示视频同步：从车辆 JSON 读取 `item.media.skillVideo.ultimate.url` 与 `item.media.skillVideo.sp.url`，仅接受 `https://vod.cc.163.com/` 官方直链（非法域名告警并跳过；`thumbnail` 只是资源键不是 URL；播放重定向域 `ali-video-wpjs.cc.netease.com` 见 CSP），由 `node scripts/sync-car-wiki.mjs` 写入 `data/car-wiki.json` 的 `ult.video` / `sp.video` 字段；查看日志 `[sync-car-wiki] skill videos: ult=X cars, sp=Y cars` 确认新车已命中（无视频时大招为空字符串、无 SP 时 `sp` 保持 null，详情页不留空框）；详情页大招与 SP 技能卡片在存在视频时自动渲染封面触发式官方演示播放器（零首屏流量，无分享图时封面自动降级为车身展台图；完整说明见 `references/media-and-seo.md` 原第 5.1 节 C）；
   - 按本次改动影响面读取实际 `sw.js` 的 `CACHE_NAME` 并递增（编写时实测为 `calc-shell-v205`；绝不把视频或 `cars/*.html` 加入 `PRECACHE`），并完成第 8 节（见 `SKILL.md` 0.3）Git 3 项核查。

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
- **如果打印出 `⚠ 读不到 JSONL 原始数据包`**，说明当前机器没有该版本 JSONL 数据包
  （`<RAW_PACKAGE>`，或未设置 `ACE_RAWDATA_DIR` 环境变量），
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
5. `git status` / `git diff` 确认只改动了预期文件；如改了前端核心资产，按 6.3 节（见 `references/upcoming-placeholders.md`）递增 `sw.js` 缓存版本；
6. 核对新车详情页 `cars/<id>.html` 故事卡片：右侧官方分享图（如官方包提供）正常加载、四角无白边露角，点击可打开灯箱查看大图；无官方分享图时保持单栏全宽无占位图；确认 `vercel.json` 的 CSP `img-src` 已放行 `https://h65.gdl.netease.com`。
7. 核对新车详情页 `cars/<id>.html` 技能区：若官方包提供大招 / SP 演示视频，对应技能卡片渲染「官方演示 · 点击播放」封面；实际点击后原地加载真实 `<video>` 并播放，与页内其他视频互斥暂停，加载失败出现友好提示 +「重试」与「新窗口打开」；并确认 `vercel.json` CSP `media-src` 已放行 `https://vod.cc.163.com` 与 `https://ali-video-wpjs.cc.netease.com`。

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
