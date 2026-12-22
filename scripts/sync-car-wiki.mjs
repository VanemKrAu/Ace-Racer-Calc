/**
 * 王牌竞速计算器 · 车辆百科数据同步脚本
 * 用法：node scripts/sync-car-wiki.mjs [--from <车辆 JSON 目录>] [--balance <平衡性调整 JSON>]
 *
 * 只处理 car-database.js 中 CAR_DATABASE 的正式上线车辆；
 * 严格在 const UPCOMING_CARS 之前截断源码，绝不读取或写入任何预告车 / 未公开 ID。
 */

import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const FALLBACK_ASSETS_DIR = join(ROOT, 'data', '26-07-15_29734784_android', 'full');
const FALLBACK_DIR = join(FALLBACK_ASSETS_DIR, 'vehicles');
const DEFAULT_PRIMARY_DIR = process.env.ACE_VEHICLES_DIR || FALLBACK_DIR;
const DEFAULT_BALANCE_FILE = process.env.ACE_BALANCE_FILE || join(FALLBACK_ASSETS_DIR, 'balance', 'balance.json');
const DEFAULT_IMAGES_DIR = process.env.ACE_IMAGES_DIR || join(FALLBACK_ASSETS_DIR, 'assets');
const DEFAULT_VEHICLES_FILE = process.env.ACE_VEHICLES_FILE || join(FALLBACK_ASSETS_DIR, 'vehicles', 'vehicles.json');
const ICON_ROOT = join(ROOT, 'data', 'icon');
const SKILL_ICON_OUT = join(ICON_ROOT, 'skills');
const OUT_FILE = join(ROOT, 'data', 'car-wiki.json');
const PANEL_KEYS = ['ultimate', 'sp', 'passive', 'other'];
const REPORT_SKIP_LABELS = new Set(['检测车辆', '定位', '赛道专精', '扩展芯片类型']);
const REPORT_SKIP_VALUES = new Set(['未选装', '工作正常', '合格', '已获取', '合格，可参加速度节赛事']);
const BALANCE_GROUP_DEFS = [
  ['content', '综合调整'],
  ['particular_skill_change', '大招调整'],
  ['sp_skill_change', 'SP 技能'],
  ['passive_skill_change', '被动技能']
];
const OBTAIN_TAG_LABELS = {
  item_tag_icon_14: '首发限定',
  item_tag_icon_heijin: '黑金会员',
  item_tag_icon_manghe: '盲盒限定',
  item_tag_icon_xishizhenbao: '稀世珍宝',
  item_tag_icon_pinpaihaoche: '品牌豪车',
  item_tag_icon_gongfanghaoche: '工坊豪车',
  item_tag_icon_xinyuan: '心愿专属',
  item_tag_icon_17: '耀世',
  item_tag_icon_35: '俱乐部专属',
  item_tag_icon_34: '马年限定',
  item_tag_icon_hunianxianding: '虎年限定',
  item_tag_icon_tunianxianding: '兔年限定',
  item_tag_icon_12: '龙年限定',
  item_tag_icon_16: '蛇年限定'
};

function parseArgs(argv) {
  let from = DEFAULT_PRIMARY_DIR;
  let balance = '';
  for (let i = 0; i < argv.length; i += 1) {
    if (argv[i] === '--from' && argv[i + 1]) {
      from = argv[i + 1];
      i += 1;
    } else if (argv[i] === '--balance' && argv[i + 1]) {
      balance = argv[i + 1];
      i += 1;
    }
  }
  return {
    from: resolve(from),
    balance: balance ? resolve(balance) : ''
  };
}

function loadOfficialCars() {
  const fullSrc = readFileSync(join(ROOT, 'car-database.js'), 'utf8');
  const upcomingAt = fullSrc.indexOf('const UPCOMING_CARS');
  const src = upcomingAt >= 0 ? fullSrc.slice(0, upcomingAt) : fullSrc;
  const cars = vm.runInNewContext(`${src}\n;CAR_DATABASE`, Object.create(null), { timeout: 1000 });
  if (!Array.isArray(cars)) throw new Error('car-database.js 中未找到 CAR_DATABASE 数组');
  const seen = new Set();
  for (const car of cars) {
    if (!car || typeof car.id !== 'number') throw new Error('CAR_DATABASE 存在非法车辆记录');
    if (seen.has(car.id)) throw new Error(`CAR_DATABASE 存在重复车辆 ID: ${car.id}`);
    seen.add(car.id);
  }
  return cars;
}

function findSourceFile(id, primaryDir) {
  const candidates = [
    join(primaryDir, `${id}.json`),
    join(primaryDir, 'vehicles', 'vehicles', `${id}.json`),
    join(primaryDir, 'full', 'vehicles', 'vehicles', `${id}.json`),
    join(primaryDir, 'vehicles', `${id}.json`),
    join(FALLBACK_DIR, `${id}.json`)
  ];
  for (const file of candidates) {
    if (existsSync(file)) return file;
  }
  throw new Error(`正式车辆 ${id} 在主数据源与兜底数据源中均未找到 JSON`);
}

function round1(value) {
  if (value === null || value === undefined || value === '' || Number.isNaN(Number(value))) return null;
  return Math.round(Number(value) * 10) / 10;
}

function toText(raw) {
  if (raw === null || raw === undefined) return '';
  if (typeof raw === 'string') return raw;
  if (typeof raw === 'object' && typeof raw.raw === 'string') return raw.raw;
  return '';
}

function firstRealText(...candidates) {
  for (const cand of candidates) {
    const s = toText(cand).trim();
    if (!s || /^\d+$/.test(s)) continue;
    return s;
  }
  return '';
}

function cleanPlain(raw) {
  return toText(raw)
    .replace(/\r\n?/g, '\n')
    .replace(/#tips(?:noicon)?\[([^\]]+)\]/g, '$1')
    .replace(/#desc\[\d+\]/g, '')
    .replace(/#[0-9a-fA-F]{6}/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function resolveVehiclesFile(from) {
  const candidates = [];
  if (from) {
    candidates.push(join(from, 'vehicles.json'));
    candidates.push(join(from, '..', 'vehicles.json'));
    candidates.push(join(from, '..', '..', 'vehicles.json'));
  }
  candidates.push(DEFAULT_VEHICLES_FILE);
  candidates.push(join(FALLBACK_ASSETS_DIR, 'vehicles', 'vehicles.json'));
  for (const file of candidates) {
    if (existsSync(file)) return file;
  }
  return '';
}

function formatReleaseDate(raw) {
  const text = String(raw ?? '').trim();
  if (!text) return '';
  if (text === '已上线') return '开服首发';
  const m = text.match(/(\d{4})[-/.年](\d{1,2})[-/.月](\d{1,2})/);
  if (!m) return '';
  return `${m[1]}-${String(m[2]).padStart(2, '0')}-${String(m[3]).padStart(2, '0')}`;
}

function loadReleaseData(vehiclesFile) {
  if (!vehiclesFile) {
    console.warn('[sync-car-wiki] warning: vehicles.json not found; releaseDate/releaseTimestamp will be null/0');
    return new Map();
  }
  try {
    const parsed = JSON.parse(readFileSync(vehiclesFile, 'utf8'));
    const items = Array.isArray(parsed?.items) ? parsed.items : [];
    const map = new Map();
    for (const item of items) {
      const id = Number(item?.id);
      if (!Number.isFinite(id)) continue;
      const publication = item?.publication || {};
      const releaseDate = formatReleaseDate(publication.releaseText);
      const rawTimestamp = Number(publication.releaseTimestamp);
      map.set(id, {
        releaseDate: releaseDate || null,
        releaseTimestamp: Number.isFinite(rawTimestamp) && rawTimestamp > 0 ? rawTimestamp : 0
      });
    }
    return map;
  } catch (err) {
    console.warn(`[sync-car-wiki] warning: failed to read vehicles.json (${err.message}); releaseDate/releaseTimestamp will be null/0`);
    return new Map();
  }
}

function resolveBalanceFile(balanceArg, from) {
  if (balanceArg) return existsSync(balanceArg) ? balanceArg : '';
  const candidates = [];
  candidates.push(DEFAULT_BALANCE_FILE);
  if (from) {
    candidates.push(join(from, 'balance', 'balance.json'));
    candidates.push(join(from, '..', 'balance', 'balance.json'));
    candidates.push(join(from, '..', '..', 'balance', 'balance.json'));
  }
  candidates.push(join(FALLBACK_ASSETS_DIR, 'balance', 'balance.json'));
  for (const file of candidates) {
    if (existsSync(file)) return file;
  }
  return '';
}

function balanceRawText(value) {
  if (!value) return '';
  if (typeof value === 'string') return value;
  if (typeof value === 'object') {
    if (typeof value.text === 'string' && value.text.trim()) return value.text;
    if (typeof value.html === 'string' && value.html.trim()) return value.html;
    if (typeof value.raw === 'string') return value.raw;
  }
  return '';
}

function cleanBalanceLines(rawValue) {
  const raw = balanceRawText(rawValue);
  if (!raw) return [];
  return raw
    .replace(/\r\n?/g, '\n')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/?[a-zA-Z][^>]*>/g, '')
    .replace(/#tips(?:noicon)?\[([^\]]+)\]/g, '$1')
    .replace(/#desc\[\d+\]/g, '')
    .replace(/#[0-9a-fA-F]{6}/g, '')
    .split('\n')
    .map((line) => line.replace(/[ \t\u3000]+/g, ' ').trim())
    .filter((line) => line && /[A-Za-z0-9\u4e00-\u9fff]/.test(line));
}

function extractBalanceGroups(change) {
  const groups = [];
  for (const [key, label] of BALANCE_GROUP_DEFS) {
    const raw = key === 'content' ? change?.content : change?.details?.[key];
    const lines = cleanBalanceLines(raw);
    if (lines.length) groups.push({ label, lines });
  }
  return groups;
}

function parseBalanceDate(label) {
  const m = String(label || '').match(/(\d{4})[-/.年](\d{1,2})[-/.月](\d{1,2})/);
  if (!m) return '';
  return `${m[1]}-${String(m[2]).padStart(2, '0')}-${String(m[3]).padStart(2, '0')}`;
}

function balanceTimestamp(item, date) {
  const ts = Number(item?.beginTime?.timestamp);
  if (Number.isFinite(ts) && ts > 0) return ts;
  if (date) {
    const parsed = Date.parse(`${date}T00:00:00Z`);
    if (Number.isFinite(parsed)) return Math.floor(parsed / 1000);
  }
  return Number(item?.id) || 0;
}

function balanceTitle(item, date) {
  const entries = item?.sumChange?.entries;
  if (Array.isArray(entries)) {
    for (const entry of entries) {
      const title = cleanPlain(entry?.title || '');
      if (title) return title;
    }
  }
  return `${date ? date.replace(/-/g, '.') : ''}平衡性调整公告`;
}

function loadBalanceData(balanceFile) {
  if (!balanceFile) {
    console.warn('[sync-car-wiki] warning: balance.json not found; every car gets an empty balanceHistory');
    return { items: [] };
  }
  try {
    const parsed = JSON.parse(readFileSync(balanceFile, 'utf8'));
    const items = Array.isArray(parsed?.items) ? parsed.items : [];
    return { items };
  } catch (err) {
    console.warn(`[sync-car-wiki] warning: failed to read balance.json (${err.message}); every car gets an empty balanceHistory`);
    return { items: [] };
  }
}

function buildBalanceHistory(officialIds, balanceData) {
  const byCar = new Map();
  const items = Array.isArray(balanceData?.items) ? balanceData.items : [];
  for (const item of items) {
    const version = cleanPlain(item?.showId);
    const date = parseBalanceDate(item?.beginTime?.label);
    const timestamp = balanceTimestamp(item, date);
    const title = balanceTitle(item, date);
    for (const change of item?.carChanges || []) {
      const carId = Number(change?.vehicleId);
      if (!Number.isFinite(carId) || !officialIds.has(carId)) continue;
      const groups = extractBalanceGroups(change);
      const isNew = Boolean(change?.isNew);
      if (!groups.length && !isNew) continue;
      if (!byCar.has(carId)) byCar.set(carId, []);
      byCar.get(carId).push({
        id: Number.isFinite(Number(change?.id)) ? Number(change.id) : null,
        version,
        date,
        timestamp,
        title,
        isNew,
        groups,
        sortId: Number(change?.id) || 0
      });
    }
  }
  const result = new Map();
  for (const [carId, list] of byCar) {
    list.sort((a, b) => (a.timestamp - b.timestamp) || (a.sortId - b.sortId));
    list.forEach((entry, index) => {
      entry.seq = index + 1;
    });
    result.set(carId, list.slice().reverse().map((entry) => ({
      id: entry.id,
      seq: entry.seq,
      version: entry.version,
      date: entry.date,
      timestamp: entry.timestamp,
      title: entry.title,
      isNew: entry.isNew,
      groups: entry.groups
    })));
  }
  return result;
}

function buildPanelResolver(item) {
  const map = new Map();
  for (const key of PANEL_KEYS) {
    for (const entry of item.skillPanelGroups?.[key] || []) {
      const id = entry && entry.id !== undefined && entry.id !== null ? String(entry.id) : '';
      if (!id) continue;
      const value = cleanPlain(entry.value_rich?.raw ?? entry.value_text ?? '');
      const label = cleanPlain(entry.name_rich?.raw ?? entry.name ?? '');
      map.set(id, value || label);
    }
  }
  return map;
}

function cleanRich(raw, panelMap) {
  let text = toText(raw).replace(/\r\n?/g, '\n');
  text = text.replace(/#desc\[(\d+)\]/g, (_, id) => panelMap.get(id) || '');
  text = text.replace(/#tipsnoicon\[([^\]]+)\]/g, '#tips[$1]');
  text = text.replace(/<br\s*\/?>/gi, '\n');
  text = text.replace(/<\/?[a-zA-Z][^>]*>/g, '');
  return text.replace(/[ \t]+$/gm, '').trim();
}

function extractTags(item) {
  const out = [];
  const seen = new Set();
  for (const tag of item.tags || []) {
    const text = cleanPlain(tag?.text);
    if (!text || seen.has(text)) continue;
    seen.add(text);
    out.push({
      text,
      desc: toText(tag?.desc).replace(/\r\n?/g, '\n').trim()
    });
  }
  return out;
}

function extractPanels(item, panelMap) {
  const out = {};
  for (const key of PANEL_KEYS) {
    const list = [];
    for (const raw of item.skillPanelGroups?.[key] || []) {
      const rawLabel = raw?.name_rich?.raw ?? raw?.name ?? '';
      const rawValue = raw?.value_rich?.raw ?? raw?.value_text ?? '';
      if (/^参数\s*\d+$/.test(String(rawLabel).trim())) {
        const cond = cleanPlain(rawValue);
        if (cond && list.length) {
          const prev = list[list.length - 1];
          prev.cond = prev.cond ? `${prev.cond}　${cond}` : cond;
        }
        continue;
      }
      const label = cleanPlain(rawLabel);
      const value = cleanRich(rawValue, panelMap);
      if (!label && !value) continue;
      list.push({ label, value });
    }
    out[key] = list;
  }
  return out;
}

function extractReport(item) {
  const rows = [];
  const seen = new Set();
  for (const section of item.report?.sections || []) {
    for (const entry of section.items || []) {
      const label = cleanPlain(entry?.label);
      const value = cleanPlain(entry?.value);
      if (!label || !value) continue;
      if (REPORT_SKIP_LABELS.has(label) || REPORT_SKIP_VALUES.has(value)) continue;
      if (/\{[^}]*\}/.test(label) || /\{[^}]*\}/.test(value)) continue;
      const key = `${label}\u0000${value}`;
      if (seen.has(key)) continue;
      seen.add(key);
      rows.push({ label, value });
    }
  }
  return rows;
}

function extractObtain(item) {
  const out = [];
  const seen = new Set();
  for (const entry of item.obtain?.obtain_types || []) {
    const label = cleanPlain(entry?.label);
    if (!label || seen.has(label)) continue;
    seen.add(label);
    out.push({ label, desc: cleanPlain(entry?.desc), icon: cleanPlain(entry?.icon) || '' });
  }
  return out;
}

function extractObtainTag(item) {
  const raw = item.obtain?.tag_img;
  if (!raw) return null;
  const img = cleanPlain(raw);
  if (!img) return null;
  return {
    img,
    label: OBTAIN_TAG_LABELS[raw] || cleanPlain(raw)
  };
}

function filterRestraintIds(list, officialIds) {
  const out = [];
  const seen = new Set();
  for (const raw of list || []) {
    const id = Number(raw);
    if (!Number.isFinite(id) || !officialIds.has(id) || seen.has(id)) continue;
    seen.add(id);
    out.push(id);
  }
  return out;
}

function computeLvGrowth(lvFirst, lvLast) {
  const eff1 = Array.isArray(lvFirst?.passive_skill_effect) ? lvFirst.passive_skill_effect : [];
  const effL = Array.isArray(lvLast?.passive_skill_effect) ? lvLast.passive_skill_effect : [];
  const val1 = Array.isArray(lvFirst?.passive_skill_effect_value) ? lvFirst.passive_skill_effect_value : [];
  const valL = Array.isArray(lvLast?.passive_skill_effect_value) ? lvLast.passive_skill_effect_value : [];
  const ace1 = toText(lvFirst?.ace_time_effect);
  const aceL = toText(lvLast?.ace_time_effect);
  const changed = JSON.stringify(eff1) !== JSON.stringify(effL)
    || JSON.stringify(val1) !== JSON.stringify(valL)
    || ace1 !== aceL;
  if (!changed) return null;
  const len = Math.max(eff1.length, effL.length, val1.length, valL.length);
  const labels = [];
  const lv1Values = [];
  const lv10Values = [];
  for (let i = 0; i < len; i += 1) {
    const label = cleanPlain(effL[i] || eff1[i] || '');
    const first = cleanPlain(val1[i] ?? '');
    const last = cleanPlain(valL[i] ?? '');
    if (!label && !first && !last) continue;
    labels.push(label);
    lv1Values.push(first);
    lv10Values.push(last);
  }
  return { labels, lv1Values, lv10Values };
}

function buildImageDirMap(imagesRoot) {
  const map = new Map();
  if (!existsSync(imagesRoot)) return map;
  for (const name of readdirSync(imagesRoot)) {
    const m = name.match(/_(\d+)$/);
    if (!m) continue;
    const skillDir = join(imagesRoot, name, 'skill-icons');
    if (existsSync(skillDir)) map.set(Number(m[1]), skillDir);
  }
  return map;
}

function resolveSkillIcon(rawName, car, imageDirMap, stats) {
  const clean = toText(rawName).trim();
  if (!clean) return null;
  const fn = clean.endsWith('.png') ? clean : `${clean}.png`;
  if (existsSync(join(ICON_ROOT, fn))) {
    stats.seen.add(fn);
    return fn;
  }
  const primarySkillDir = imageDirMap.get(car.id);
  const fallbackSkillDir = car.asset_dir ? join(FALLBACK_ASSETS_DIR, car.asset_dir, 'skill-icons') : '';
  const srcPath = (primarySkillDir && existsSync(join(primarySkillDir, fn)))
    ? join(primarySkillDir, fn)
    : (fallbackSkillDir && existsSync(join(fallbackSkillDir, fn)) ? join(fallbackSkillDir, fn) : '');
  const relKey = `skills/${fn}`;
  if (!srcPath) {
    return existsSync(join(SKILL_ICON_OUT, fn)) ? relKey : null;
  }
  mkdirSync(SKILL_ICON_OUT, { recursive: true });
  const destPath = join(SKILL_ICON_OUT, fn);
  if (!existsSync(destPath) || statSync(destPath).size !== statSync(srcPath).size) {
    copyFileSync(srcPath, destPath);
    stats.copied += 1;
  }
  stats.seen.add(relKey);
  return relKey;
}

function extractUlt(item, car, lvFirst, lvLast, panelMap, iconResolver) {
  const ultimate = item.skills?.ultimate || {};
  const minChargePct = round1(car.ult_threshold);
  const ultIconRaw = ultimate.icon_static || ultimate.icons?.static || ultimate.icons?.normal || ultimate.icon;

  const descRaw = firstRealText(
    item.richText?.feature_desc,
    lvLast?.ace_time_effect_rich_desc,
    lvLast?.ace_time_effect,
    item.description,
    item.summary
  );

  return {
    name: cleanPlain(ultimate.name),
    icon: iconResolver(ultIconRaw),
    minChargePct,
    video: extractSkillVideoUrl(item?.media?.skillVideo?.ultimate?.url, item?.id ?? car.id, 'ultimate'),
    desc: cleanRich(descRaw, panelMap),
    lvTitle: cleanPlain(lvLast?.level_title),
    lvGrowth: computeLvGrowth(lvFirst, lvLast),
    slipstream: cleanRich(firstRealText(lvLast?.slipstream), panelMap),
    slipstreamIcon: iconResolver(lvLast?.icon_slipstream),
    trackSpec: cleanRich(firstRealText(lvLast?.ace_time_charge_condition), panelMap),
    trackSpecIcon: iconResolver(lvLast?.icon_ace_time_charge_condition),
    unlockNitro: cleanRich(firstRealText(lvLast?.unlock_nitro_3), panelMap),
    unlockNitroIcon: iconResolver(lvLast?.icon_unlock_nitro_3),
    recuUnlock: cleanRich(firstRealText(lvLast?.ace_time_effect_rich_desc, lvLast?.ace_time_effect), panelMap),
    recuUnlockIcon: iconResolver(lvLast?.icon_ace_time_effect)
  };
}

function extractSp(item, panelMap, iconResolver) {
  if (!item.skills?.sp) return null;
  const sp = item.skills.sp;
  const descRaw = toText(item.richText?.sp_skill_desc);
  const spIconRaw = sp.icon_static || sp.icons?.static || sp.icons?.normal || sp.icon;
  return {
    name: cleanPlain(sp.name),
    icon: iconResolver(spIconRaw),
    video: extractSkillVideoUrl(item?.media?.skillVideo?.sp?.url, item?.id, 'sp'),
    desc: cleanRich(descRaw, panelMap)
  };
}

function extractPassive(item, lvLast, panelMap, iconResolver) {
  const descSource = firstRealText(
    item.richText?.special_passive_skill_desc,
    lvLast?.special_passive_skill_desc,
    lvLast?.passive_skill_rich_desc
  );
  const title = cleanPlain(lvLast?.special_passive_skill_title || item.richText?.special_passive_skill_title);
  const passiveIconRaw = lvLast?.special_passive_skill_icon || item.richText?.special_passive_skill_icon;
  const extraNames = [];
  const seen = new Set();
  for (const entry of item.skills?.passive || []) {
    const name = cleanPlain(entry?.name);
    if (!name || name === title || seen.has(name)) continue;
    seen.add(name);
    extraNames.push(name);
  }
  return {
    title,
    icon: iconResolver(passiveIconRaw),
    desc: cleanRich(descSource, panelMap),
    extraNames
  };
}

const SHARE_IMAGE_ALLOWED_PREFIX = 'https://h65.gdl.netease.com/';
const SKILL_VIDEO_ALLOWED_PREFIX = 'https://vod.cc.163.com/';

function extractSkillVideoUrl(raw, carId, kind) {
  const url = String(raw ?? '').trim();
  if (!url) return '';
  if (!url.startsWith(SKILL_VIDEO_ALLOWED_PREFIX)) {
    console.warn(`[sync-car-wiki] warning: skipped non-whitelisted ${kind} skill video url for car ${carId}: ${url}`);
    return '';
  }
  return url;
}

function extractShareImage(item) {
  const candidates = [
    item?.media?.shareImage?.url,
    item?.media?.shareImageAdvance?.url
  ];
  for (const raw of candidates) {
    const url = String(raw ?? '').trim();
    if (!url) continue;
    if (!url.startsWith(SHARE_IMAGE_ALLOWED_PREFIX)) {
      console.warn(`[sync-car-wiki] warning: skipped non-whitelisted share image url for car ${item?.id}: ${url}`);
      continue;
    }
    return url;
  }
  return '';
}

function extractStory(item, panelMap) {
  const title = cleanPlain(item.richText?.story_title || item.story?.story_title);
  const contentSource = toText(item.richText?.story)
    || toText(item.story?.story_content)
    || toText(item.story?.content);
  return {
    title,
    content: cleanRich(contentSource, panelMap)
  };
}

function buildWikiEntry(car, item, officialIds, imageDirMap, iconStats, releaseInfo) {
  const panelMap = buildPanelResolver(item);
  const levels = Array.isArray(item.levels) ? item.levels : [];
  const lvFirst = levels[0]?.rich_text || {};
  const lvLast = levels[levels.length - 1]?.rich_text || {};
  const restraints = item.restraints || {};
  const iconResolver = (raw) => resolveSkillIcon(raw, car, imageDirMap, iconStats);
  return {
    id: car.id,
    manufacturer: cleanPlain(item.manufacturer),
    season: item.seasonCode ? cleanPlain(item.seasonCode) : null,
    releaseDate: releaseInfo?.releaseDate ?? null,
    releaseTimestamp: releaseInfo?.releaseTimestamp ?? 0,
    summary: cleanPlain(item.summary),
    maxDurability: item.maxDurability ?? null,
    speedLimit: round1(item.stats?.speed_limit),
    speedupRatio: item.stats?.speedup_ratio ?? null,
    tags: extractTags(item),
    ult: extractUlt(item, car, lvFirst, lvLast, panelMap, iconResolver),
    sp: extractSp(item, panelMap, iconResolver),
    passive: extractPassive(item, lvLast, panelMap, iconResolver),
    panels: extractPanels(item, panelMap),
    report: extractReport(item),
    obtain: extractObtain(item),
    obtainTag: extractObtainTag(item),
    restraints: {
      match: filterRestraintIds(restraints.match, officialIds),
      beRestraint: filterRestraintIds(restraints.be_restraint, officialIds)
    },
    story: extractStory(item, panelMap),
    shareImage: extractShareImage(item)
  };
}

function main() {
  const { from, balance } = parseArgs(process.argv.slice(2));
  const cars = loadOfficialCars();
  const officialIds = new Set(cars.map((car) => car.id));
  const balanceFile = resolveBalanceFile(balance, from);
  const balanceData = loadBalanceData(balanceFile);
  const balanceByCar = buildBalanceHistory(officialIds, balanceData);
  const vehiclesFile = resolveVehiclesFile(from);
  const releaseByCar = loadReleaseData(vehiclesFile);
  const imageDirMap = buildImageDirMap(DEFAULT_IMAGES_DIR);
  const iconStats = { copied: 0, seen: new Set() };
  const wiki = {};
  const fallbackUsed = [];
  let spCount = 0;
  let balanceCarCount = 0;
  let balanceRecordCount = 0;

  for (const car of cars) {
    const sourceFile = findSourceFile(car.id, from);
    if (sourceFile.startsWith(FALLBACK_DIR)) fallbackUsed.push(car.id);
    const parsed = JSON.parse(readFileSync(sourceFile, 'utf8'));
    const item = parsed?.item;
    if (!item || Number(item.id) !== car.id) {
      throw new Error(`数据源车辆记录异常：期望 ${car.id}，实际 ${item?.id}`);
    }
    const entry = buildWikiEntry(car, item, officialIds, imageDirMap, iconStats, releaseByCar.get(car.id));
    const history = balanceByCar.get(car.id) || [];
    entry.balanceHistory = history;
    if (history.length) {
      balanceCarCount += 1;
      balanceRecordCount += history.length;
    }
    if (entry.sp) spCount += 1;
    wiki[String(car.id)] = entry;
  }

  const sorted = {};
  for (const key of Object.keys(wiki).sort((a, b) => Number(a) - Number(b))) {
    sorted[key] = wiki[key];
  }

  mkdirSync(dirname(OUT_FILE), { recursive: true });
  writeFileSync(OUT_FILE, `${JSON.stringify(sorted, null, 2)}\n`, 'utf8');

  console.log(`[sync-car-wiki] wrote ${Object.keys(sorted).length} official cars -> data/car-wiki.json`);
  console.log(`[sync-car-wiki] primary: ${from}`);
  console.log(`[sync-car-wiki] icons referenced: ${iconStats.seen.size}, newly copied to data/icon/skills/: ${iconStats.copied}`);
  console.log(`[sync-car-wiki] fallback used (${fallbackUsed.length}): ${fallbackUsed.join(', ') || 'none'}`);
  console.log(`[sync-car-wiki] SP cars: ${spCount}`);
  console.log(`[sync-car-wiki] balance source: ${balanceFile || 'none'}, balance histories: ${balanceCarCount} cars / ${balanceRecordCount} entries (total official ${cars.length})`);
  console.log(`[sync-car-wiki] release source: ${vehiclesFile || 'none'}, release dates: ${Object.values(sorted).filter((entry) => entry.releaseDate).length} cars (launch: ${Object.values(sorted).filter((entry) => entry.releaseDate === '开服首发').length})`);
  const obtainCars = Object.values(sorted).filter((entry) => Array.isArray(entry.obtain) && entry.obtain.length).length;
  const obtainTagCars = Object.values(sorted).filter((entry) => entry.obtainTag?.img).length;
  const obtainIconEntries = Object.values(sorted).reduce((sum, entry) => sum + (Array.isArray(entry.obtain) ? entry.obtain.filter((item) => item.icon).length : 0), 0);
  console.log(`[sync-car-wiki] obtain: ${obtainCars} cars, obtain tags: ${obtainTagCars} cars, obtain icons: ${obtainIconEntries} entries`);
  const shareImageCars = Object.values(sorted).filter((entry) => entry.shareImage).length;
  console.log(`[sync-car-wiki] share images: ${shareImageCars} cars`);
  const ultVideoCars = Object.values(sorted).filter((entry) => entry.ult?.video).length;
  const spVideoCars = Object.values(sorted).filter((entry) => entry.sp?.video).length;
  console.log(`[sync-car-wiki] skill videos: ult=${ultVideoCars} cars, sp=${spVideoCars} cars`);
}

main();
