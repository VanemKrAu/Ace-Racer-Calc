/**
 * 王牌竞速计算器 · 车辆百科数据同步脚本
 * 用法：node scripts/sync-car-wiki.mjs [--from <车辆 JSON 目录>]
 *
 * 只处理 car-database.js 中 CAR_DATABASE 的正式上线车辆；
 * 严格在 const UPCOMING_CARS 之前截断源码，绝不读取或写入任何预告车 / 未公开 ID。
 */

import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const DEFAULT_PRIMARY_DIR = 'E:\\AceRacer\\RECA-private\\deploy\\community-export\\26-12-11_29949296_android\\full\\vehicles\\vehicles';
const FALLBACK_DIR = join(ROOT, 'data', '26-07-15_29734784_android', 'full', 'vehicles');
const OUT_FILE = join(ROOT, 'data', 'car-wiki.json');
const PANEL_KEYS = ['ultimate', 'sp', 'passive', 'other'];
const REPORT_SKIP_LABELS = new Set(['检测车辆', '定位', '赛道专精', '扩展芯片类型']);
const REPORT_SKIP_VALUES = new Set(['未选装', '工作正常', '合格', '已获取', '合格，可参加速度节赛事']);

function parseArgs(argv) {
  let from = DEFAULT_PRIMARY_DIR;
  for (let i = 0; i < argv.length; i += 1) {
    if (argv[i] === '--from' && argv[i + 1]) {
      from = argv[i + 1];
      i += 1;
    }
  }
  return { from: resolve(from) };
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
    .replace(/#[0-9a-fA-F]{6,8}/g, '')
    .replace(/\s+/g, ' ')
    .trim();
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
    out.push({ label, desc: cleanPlain(entry?.desc) });
  }
  return out;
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

function extractUlt(item, car, lvFirst, lvLast, panelMap) {
  const ultimate = item.skills?.ultimate || {};
  const minChargePct = round1(car.ult_threshold);

  const descRaw = firstRealText(
    item.richText?.feature_desc,
    lvLast?.ace_time_effect_rich_desc,
    lvLast?.ace_time_effect,
    item.description,
    item.summary
  );

  return {
    name: cleanPlain(ultimate.name),
    minChargePct,
    desc: cleanRich(descRaw, panelMap),
    lvTitle: cleanPlain(lvLast?.level_title),
    lvGrowth: computeLvGrowth(lvFirst, lvLast),
    slipstream: cleanRich(firstRealText(lvLast?.slipstream), panelMap),
    trackSpec: cleanRich(firstRealText(lvLast?.ace_time_charge_condition), panelMap),
    unlockNitro: cleanRich(firstRealText(lvLast?.unlock_nitro_3), panelMap),
    recuUnlock: cleanRich(firstRealText(lvLast?.ace_time_effect_rich_desc, lvLast?.ace_time_effect), panelMap)
  };
}

function extractSp(item, panelMap) {
  if (!item.skills?.sp) return null;
  const descRaw = toText(item.richText?.sp_skill_desc);
  return {
    name: cleanPlain(item.skills.sp.name),
    desc: cleanRich(descRaw, panelMap)
  };
}

function extractPassive(item, lvLast, panelMap) {
  const descSource = firstRealText(
    item.richText?.special_passive_skill_desc,
    lvLast?.special_passive_skill_desc,
    lvLast?.passive_skill_rich_desc
  );
  const title = cleanPlain(lvLast?.special_passive_skill_title || item.richText?.special_passive_skill_title);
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
    desc: cleanRich(descSource, panelMap),
    extraNames
  };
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

function buildWikiEntry(car, item, officialIds) {
  const panelMap = buildPanelResolver(item);
  const levels = Array.isArray(item.levels) ? item.levels : [];
  const lvFirst = levels[0]?.rich_text || {};
  const lvLast = levels[levels.length - 1]?.rich_text || {};
  const restraints = item.restraints || {};
  return {
    id: car.id,
    manufacturer: cleanPlain(item.manufacturer),
    season: item.seasonCode ? cleanPlain(item.seasonCode) : null,
    summary: cleanPlain(item.summary),
    maxDurability: item.maxDurability ?? null,
    speedLimit: round1(item.stats?.speed_limit),
    speedupRatio: item.stats?.speedup_ratio ?? null,
    tags: extractTags(item),
    ult: extractUlt(item, car, lvFirst, lvLast, panelMap),
    sp: extractSp(item, panelMap),
    passive: extractPassive(item, lvLast, panelMap),
    panels: extractPanels(item, panelMap),
    report: extractReport(item),
    obtain: extractObtain(item),
    restraints: {
      match: filterRestraintIds(restraints.match, officialIds),
      beRestraint: filterRestraintIds(restraints.be_restraint, officialIds)
    },
    story: extractStory(item, panelMap)
  };
}

function main() {
  const { from } = parseArgs(process.argv.slice(2));
  const cars = loadOfficialCars();
  const officialIds = new Set(cars.map((car) => car.id));
  const wiki = {};
  const fallbackUsed = [];
  let spCount = 0;

  for (const car of cars) {
    const sourceFile = findSourceFile(car.id, from);
    if (sourceFile.startsWith(FALLBACK_DIR)) fallbackUsed.push(car.id);
    const parsed = JSON.parse(readFileSync(sourceFile, 'utf8'));
    const item = parsed?.item;
    if (!item || Number(item.id) !== car.id) {
      throw new Error(`数据源车辆记录异常：期望 ${car.id}，实际 ${item?.id}`);
    }
    const entry = buildWikiEntry(car, item, officialIds);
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
  console.log(`[sync-car-wiki] fallback used (${fallbackUsed.length}): ${fallbackUsed.join(', ') || 'none'}`);
  console.log(`[sync-car-wiki] SP cars: ${spCount}`);
}

main();
