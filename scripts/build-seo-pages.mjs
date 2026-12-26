/**
 * 王牌竞速计算器 · SEO / GEO 静态长尾页面生成器
 * 用法：node scripts/build-seo-pages.mjs（或 npm run build:seo）
 *
 * 只读取 car-database.js 的 CAR_DATABASE（正式车辆）、末尾 UPCOMING_CARS（预告车脱敏占位）与 data/talents-data.js 的 TALENTS_DATA；
 * 预告车与预告芯片仅以脱敏占位出现在赛车目录与使用指南，绝不生成详情页，也不写入 sitemap.xml 或抽屉索引。
 */

import { existsSync, readFileSync, writeFileSync, mkdirSync, statSync } from 'node:fs';
import { join, dirname, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
import { pinyin } from 'pinyin';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const SITE = 'https://aceracercalc.top';
const SHARE_IMAGE = `${SITE}/share-icon.png`;
const AUTHOR_URL = 'https://v.douyin.com/AEe8wPEHZp0/';
const CHECK_ONLY = process.argv.includes('--check');

function cstDate(ms = Date.now()) {
  return new Date(ms + 8 * 3600 * 1000).toISOString().slice(0, 10);
}

const LAST_MOD = cstDate();
const changedFiles = [];
const writtenFiles = [];

function readDateField(filePath, field) {
  if (!existsSync(filePath)) return null;
  const match = readFileSync(filePath, 'utf8').match(new RegExp(`"${field}"\\s*:\\s*"(\\d{4}-\\d{2}-\\d{2})"`));
  return match ? match[1] : null;
}

function normalizeDateModified(content) {
  return content.replace(/"dateModified"\s*:\s*"\d{4}-\d{2}-\d{2}"/g, '"dateModified": "__DATE_MODIFIED__"');
}

function writeIfChanged(filePath, nextContent, { ignoreDateModified = true } = {}) {
  const prevContent = existsSync(filePath) ? readFileSync(filePath, 'utf8') : null;
  if (prevContent !== null) {
    const same = ignoreDateModified
      ? normalizeDateModified(prevContent) === normalizeDateModified(nextContent)
      : prevContent === nextContent;
    if (same) return false;
  }
  if (CHECK_ONLY) {
    changedFiles.push(relative(ROOT, filePath).replace(/\\/g, '/'));
    return true;
  }
  writeFileSync(filePath, nextContent, 'utf8');
  writtenFiles.push(relative(ROOT, filePath).replace(/\\/g, '/'));
  return true;
}
const CAR_POSITION_ORDER = ['竞速位', '辅助位', '干扰位', '天平位'];
const TALENT_TYPE_ORDER = ['创造', '防御', '战斗', '能量'];

function loadCars() {
  const fullSrc = readFileSync(join(ROOT, 'car-database.js'), 'utf8');
  const upcomingAt = fullSrc.indexOf('const UPCOMING_CARS');
  const src = upcomingAt >= 0 ? fullSrc.slice(0, upcomingAt) : fullSrc;
  const cars = vm.runInNewContext(`${src}\n;CAR_DATABASE`, Object.create(null), { timeout: 1000 });
  if (!Array.isArray(cars)) throw new Error('car-database.js 中未找到 CAR_DATABASE 数组');
  const validPositions = new Set(['竞速位', '辅助位', '干扰位', '天平位']);
  const validQualities = new Set(['传说', '史诗', '稀有', '普通']);
  const validSpecs = new Set(['城市', '山路', '场地']);
  const optionalNumberFields = [
    'init_ratio', 'nitro_charge', 'ult_charge_first', 'ult_charge_loop', 'per_sec_charge',
    'sp_charge', 'custom_charge', 'custom_charge_every', 'assist_charge', 'assist_hits',
    'ult_duration', 'nitro_duration', 'ult_threshold', 'ace_charge'
  ];
  const seenIds = new Set();
  for (const car of cars) {
    if (!car || typeof car.id !== 'number' || !car.name) throw new Error('CAR_DATABASE 存在非法车辆记录');
    if (seenIds.has(car.id)) throw new Error(`CAR_DATABASE 存在重复车辆 ID: ${car.id}`);
    seenIds.add(car.id);
    if (!validPositions.has(car.position)) throw new Error(`车辆 ${car.id} 定位非法: ${car.position}`);
    if (!validQualities.has(car.quality)) throw new Error(`车辆 ${car.id} 品质非法: ${car.quality}`);
    if (!validSpecs.has(car.specialization)) throw new Error(`车辆 ${car.id} 专精非法: ${car.specialization}`);
    if (!/^[○△◇◣V]+$/.test(String(car.chip_slots || ''))) throw new Error(`车辆 ${car.id} 芯片槽位非法: ${car.chip_slots}`);
    if (!Number.isFinite(car.ace_charge) || car.ace_charge <= 0) throw new Error(`车辆 ${car.id} ace_charge 非法: ${car.ace_charge}`);
    if (!Number.isFinite(car.ult_threshold) || car.ult_threshold <= 0) throw new Error(`车辆 ${car.id} ult_threshold 非法: ${car.ult_threshold}`);
    if (!Number.isFinite(car.nitro_duration) || car.nitro_duration <= 0) throw new Error(`车辆 ${car.id} nitro_duration 非法: ${car.nitro_duration}`);
    for (const field of optionalNumberFields) {
      const value = car[field];
      if (value !== null && value !== undefined && !Number.isFinite(Number(value))) {
        throw new Error(`车辆 ${car.id} 字段 ${field} 非数值: ${value}`);
      }
    }
  }
  return cars;
}

function loadUpcomingCars() {
  const fullSrc = readFileSync(join(ROOT, 'car-database.js'), 'utf8');
  const upcomingAt = fullSrc.indexOf('const UPCOMING_CARS');
  if (upcomingAt < 0) return [];
  const tail = fullSrc.slice(upcomingAt);
  const cars = vm.runInNewContext(`${tail}\n;UPCOMING_CARS`, Object.create(null), { timeout: 1000 });
  if (!Array.isArray(cars)) throw new Error('car-database.js 中未找到 UPCOMING_CARS 数组');
  const allowedKeys = new Set(['id', 'name', 'name_en', 'search_text', 'img', 'comingSoon']);
  for (const car of cars) {
    if (!car || typeof car.id !== 'number' || !car.name) throw new Error('UPCOMING_CARS 存在非法车辆记录');
    if (car.comingSoon !== true) throw new Error(`UPCOMING_CARS 车辆 ${car.id} 缺少 comingSoon: true`);
    const extra = Object.keys(car).filter((key) => !allowedKeys.has(key));
    if (extra.length) throw new Error(`UPCOMING_CARS 车辆 ${car.id} 含未脱敏字段: ${extra.join(', ')}`);
  }
  return cars;
}

function loadTalents() {
  const src = readFileSync(join(ROOT, 'data', 'talents-data.js'), 'utf8');
  const talents = vm.runInNewContext(`${src}\n;window.TALENTS_DATA`, { window: {} }, { timeout: 1000 });
  if (!Array.isArray(talents)) throw new Error('talents-data.js 中未找到 window.TALENTS_DATA 数组');
  return talents;
}

function loadMediaManifest() {
  const src = readFileSync(join(ROOT, 'cdn-icons.js'), 'utf8').replace(/\bconst\s+/g, 'var ');
  const ctx = {};
  vm.runInNewContext(src, ctx, { timeout: 1000 });
  return {
    icons: ctx._ICONS || {},
    carImgs: ctx._CAR_IMG || {}
  };
}

function loadCutoutChipIcons() {
  const src = readFileSync(join(ROOT, 'v4.js'), 'utf8');
  const m = src.match(/var\s+CHIP_IMG\s*=\s*(\{[\s\S]*?\});/);
  if (!m) return {};
  return vm.runInNewContext(`(${m[1]})`, Object.create(null), { timeout: 1000 });
}

function loadCarWiki() {
  const file = join(ROOT, 'data', 'car-wiki.json');
  if (!existsSync(file)) {
    throw new Error('缺少 data/car-wiki.json，请先运行 node scripts/sync-car-wiki.mjs');
  }
  const data = JSON.parse(readFileSync(file, 'utf8'));
  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    throw new Error('data/car-wiki.json 格式非法');
  }
  return data;
}

function loadWikiTips() {
  const file = join(ROOT, 'data', 'wiki-tips.json');
  if (!existsSync(file)) return Object.create(null);
  const data = JSON.parse(readFileSync(file, 'utf8'));
  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    throw new Error('data/wiki-tips.json 格式非法');
  }
  const tips = Object.create(null);
  for (const [word, value] of Object.entries(data)) {
    const text = String(value ?? '').replace(/\r\n?/g, '\n').trim();
    if (text) tips[word] = text;
  }
  return tips;
}

function loadWikiTipsMeta() {
  const file = join(ROOT, 'data', 'wiki-tips-meta.json');
  if (!existsSync(file)) throw new Error('缺少 data/wiki-tips-meta.json');
  const data = JSON.parse(readFileSync(file, 'utf8'));
  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    throw new Error('data/wiki-tips-meta.json 格式非法');
  }
  const meta = Object.create(null);
  for (const [word, value] of Object.entries(data)) {
    const cat = String(value?.cat ?? '').trim();
    const icon = String(value?.icon ?? '').trim();
    if (!cat || !icon) throw new Error(`data/wiki-tips-meta.json 缺少 cat 或 icon：${word}`);
    meta[word] = { cat, icon };
  }
  return meta;
}

const MEDIA = loadMediaManifest();
const CUTOUT_CHIP_ICONS = loadCutoutChipIcons();
const WIKI_TIPS = loadWikiTips();
const WIKI_TIPS_META = loadWikiTipsMeta();

function esc(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function htmlText(value) {
  return esc(value).replace(/\r?\n/g, '<br>');
}

function formatTipAttr(value) {
  return esc(String(value ?? '').replace(/\r\n?/g, '\n').trim()).replace(/\n/g, '&#10;');
}

function wikiRichHtml(raw, tagMap, globalTagMap) {
  const source = String(raw ?? '').replace(/\r\n?/g, '\n');
  if (!source) return '';
  let html = esc(source);
  const lookup = Object.create(null);
  function fillLookup(map) {
    if (!map) return;
    for (const key of Object.keys(map)) {
      if (!map[key]) continue;
      const escapedKey = esc(key);
      if (!lookup[escapedKey]) lookup[escapedKey] = map[key];
    }
  }
  fillLookup(tagMap);
  fillLookup(globalTagMap);
  fillLookup(WIKI_TIPS);
  html = html.replace(/#tips(?:noicon)?\[([^\]]+)\]/g, (_, word) => {
    const desc = lookup[word];
    if (!desc) return `<span class="wiki-kw">${word}</span>`;
    const meta = WIKI_TIPS_META[word];
    if (!meta) throw new Error(`缺少词条视觉元数据（data/wiki-tips-meta.json）：${word}`);
    return `<button type="button" class="wiki-tip" data-tip="${formatTipAttr(desc)}" data-tip-cat="${esc(meta.cat)}" data-tip-icon="${esc(meta.icon)}" aria-expanded="false">${word}</button>`;
  });
  function renderLine(line) {
    let out = '';
    let inCond = false;
    let last = 0;
    const re = /#desc\[\d+\]|#[0-9a-fA-F]{6}/g;
    let match;
    while ((match = re.exec(line))) {
      out += line.slice(last, match.index);
      const token = match[0];
      if (token === '#a9a9a9' || token === '#acacac') {
        if (!inCond) {
          out += '<span class="wiki-cond">';
          inCond = true;
        }
      } else if (/^#ffffff/i.test(token)) {
        if (inCond) {
          out += '</span>';
          inCond = false;
        }
      }
      last = re.lastIndex;
    }
    out += line.slice(last);
    if (inCond) out += '</span>';
    return out;
  }
  return html.split('\n').map(renderLine).join('<br>');
}

function kvTileHtml(label, valueHtml, cond = '') {
  const condHtml = cond ? `<div class="kv-cond">${esc(cond)}</div>` : '';
  return `<div class="kv-tile"><div class="kv-k">${esc(label)}</div><div class="kv-v">${valueHtml}</div>${condHtml}</div>`;
}

function renderSkillPanels(title, items, tagMap, globalTagMap) {
  if (!Array.isArray(items) || !items.length) return '';
  return `<div class="skill-panels-wrap">
      <h4 class="skill-panels-title">${esc(title)}</h4>
      <div class="panel-kv-grid">
        ${items.map((item) => kvTileHtml(item.label, wikiRichHtml(item.value, tagMap, globalTagMap), item.cond || '')).join('\n        ')}
      </div>
    </div>`;
}

function skillIconBox(iconKey, alt) {
  if (!iconKey) return '';
  return `<div class="skill-icon-wrap">${iconImgHtml(iconKey, { root: '../', cls: 'skill-icon-img', alt, decorative: false })}</div>`;
}

function skillVideoFacadeHtml({ videoUrl, title, ariaLabel, posterSrc = '', carStageHtml = '', kindLabel = '', kindClass = '', iconKey = '' }) {
  if (!videoUrl) return '';
  const hasCover = Boolean(posterSrc || carStageHtml);
  let mediaHtml;
  if (posterSrc) {
    mediaHtml = `<span class="skill-video-media has-share-poster" aria-hidden="true"><img class="skill-video-poster" src="${esc(posterSrc)}" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer"></span>`;
  } else if (carStageHtml) {
    mediaHtml = `<span class="skill-video-media is-car-stage" aria-hidden="true">${carStageHtml}</span>`;
  } else {
    mediaHtml = `<span class="skill-video-media is-fallback" aria-hidden="true">${iconKey ? iconImgHtml(iconKey, { root: '../', cls: 'skill-video-icon', decorative: true }) : ''}</span>`;
  }
  const kindHtml = kindLabel
    ? `<span class="skill-video-kind${kindClass ? ` ${kindClass}` : ''}">${esc(kindLabel)}</span>`
    : '';
  return `<div class="skill-video-box">
      <button type="button" class="skill-video-btn${hasCover ? ' has-poster' : ''}" data-video-url="${esc(videoUrl)}" data-video-title="${esc(title)}" aria-label="${esc(ariaLabel)}">
        ${mediaHtml}
        <span class="skill-video-scrim" aria-hidden="true"></span>
        <span class="skill-video-play" aria-hidden="true"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><polygon points="7.0 3.34 7.0 20.66 22.0 12.0"/></svg></span>
        ${kindHtml}
        <span class="skill-video-badge">官方演示 · 点击播放</span>
      </button>
    </div>`;
}

function buildSkillsSection(car, wiki, tagMap, globalTagMap) {
  const ult = wiki.ult || {};
  const sp = wiki.sp || null;
  const passive = wiki.passive || {};
  const panels = wiki.panels || {};
  const ultName = ult.name || `${car.name} 大招`;
  const shareImage = typeof wiki.shareImage === 'string' ? wiki.shareImage.trim() : '';
  const threshold = ult.minChargePct ?? car.ult_threshold;
  const growth = ult.lvGrowth;
  let growthHtml = '';
  if (growth && Array.isArray(growth.labels) && growth.labels.length) {
    const growthItems = growth.labels.map((label, index) => {
      const lv1 = growth.lv1Values?.[index] || '—';
      const lv10 = growth.lv10Values?.[index] || '—';
      return `<span>${label ? `${esc(label)}：` : ''}${esc(lv1)} → <strong>${esc(lv10)}</strong></span>`;
    }).join('');
    growthHtml = `<div class="skill-lv-diff"><strong>Lv.1 → Lv.10 成长</strong>${growthItems}</div>`;
  }
  const subDefs = [
    { lv: 'Lv.2', name: '空气动力学套件', desc: ult.slipstream, icon: ult.slipstreamIcon },
    { lv: 'Lv.3', name: '赛道专精', desc: ult.trackSpec, icon: ult.trackSpecIcon },
    { lv: 'Lv.6', name: '氮气支架', desc: ult.unlockNitro, icon: ult.unlockNitroIcon },
    { lv: 'Lv.8', name: 'RECU 限制解除', desc: ult.recuUnlock, icon: ult.recuUnlockIcon }
  ].filter((item) => item.desc);
  const subHtml = subDefs.length ? `<div class="skill-sub-grid">
      ${subDefs.map((item) => `<div class="skill-sub-item">
        ${item.icon ? iconImgHtml(item.icon, { root: '../', cls: 'skill-sub-icon', decorative: true }) : ''}
        <div class="skill-sub-main">
          <div class="skill-sub-head"><span class="skill-sub-lv">${esc(item.lv)}</span><span>${esc(item.name)}</span></div>
          <p class="skill-sub-desc">${wikiRichHtml(item.desc, tagMap, globalTagMap)}</p>
        </div>
      </div>`).join('\n      ')}
    </div>` : '';
  const spPanels = Array.isArray(panels.sp) ? panels.sp : [];
  const ultVideoUrl = typeof ult.video === 'string' ? ult.video.trim() : '';
  const spVideoUrl = sp && typeof sp.video === 'string' ? sp.video.trim() : '';
  const spName = sp?.name || 'SP 技能';
  const ultVideoHtml = ultVideoUrl
    ? skillVideoFacadeHtml({
      videoUrl: ultVideoUrl,
      title: ultName,
      ariaLabel: `播放${ultName}演示视频`,
      posterSrc: shareImage,
      carStageHtml: shareImage ? '' : carRenderImgHtml(car, { root: '../', cls: 'skill-video-car', decorative: true }),
      kindLabel: '大招演示',
      kindClass: 'is-ult',
      iconKey: ult.icon || ''
    })
    : '';
  const spVideoHtml = spVideoUrl
    ? skillVideoFacadeHtml({
      videoUrl: spVideoUrl,
      title: spName,
      ariaLabel: `播放${spName}演示视频`,
      posterSrc: shareImage,
      carStageHtml: shareImage ? '' : carRenderImgHtml(car, { root: '../', cls: 'skill-video-car', decorative: true }),
      kindLabel: 'SP 演示',
      kindClass: 'is-sp',
      iconKey: sp?.icon || ''
    })
    : '';
  const ultDescHtml = ult.desc ? `<p class="skill-desc">${wikiRichHtml(ult.desc, tagMap, globalTagMap)}</p>` : '';
  const ultOverviewHtml = ultVideoHtml
    ? `<div class="skill-overview skill-overview--with-video">
        <div class="skill-overview-text">
          ${ultDescHtml}
          ${growthHtml}
        </div>
        ${ultVideoHtml}
      </div>`
    : `${ultDescHtml}
      ${growthHtml}`;
  const spDescHtml = sp?.desc ? `<p class="skill-desc">${wikiRichHtml(sp.desc, tagMap, globalTagMap)}</p>` : '';
  const spOverviewHtml = spVideoHtml
    ? `<div class="skill-overview skill-overview--with-video">
        <div class="skill-overview-text">
          ${spDescHtml}
        </div>
        ${spVideoHtml}
      </div>`
    : spDescHtml;
  const spHtml = sp && (sp.name || sp.desc || spPanels.length) ? `<article class="skill-card">
    <div class="skill-card-head">
      <div class="skill-card-title">
        ${skillIconBox(sp.icon, `${spName} 图标`)}
        <div class="skill-title-stack">
          <span class="skill-kicker">SP SKILL · 特殊技能</span>
          <h3>${esc(spName)}</h3>
        </div>
      </div>
    </div>
    ${spOverviewHtml}
    ${renderSkillPanels('SP 面板数值', spPanels, tagMap, globalTagMap)}
  </article>` : '';
  const extraNames = Array.isArray(passive.extraNames) ? passive.extraNames : [];
  const extraHtml = extraNames.length ? `<div class="extra-passives-row">${extraNames.map((name) => `<span class="badge">${esc(name)}</span>`).join('')}</div>` : '';
  const ultPanelsHtml = renderSkillPanels('大招面板数值', panels.ultimate, tagMap, globalTagMap);
  const passivePanelsHtml = renderSkillPanels('被动面板数值', panels.passive, tagMap, globalTagMap);
  const otherPanelsHtml = renderSkillPanels('其他补充参数', panels.other, tagMap, globalTagMap);
  return `<section id="sec-skills" class="section" data-reveal>
  <div class="section-head">
    <h2>${esc(car.name)} 原技能与数值面板</h2>
  </div>
  <div class="skill-stack">
    <article class="skill-card">
      <div class="skill-card-head">
        <div class="skill-card-title">
          ${skillIconBox(ult.icon, `${ultName} 图标`)}
          <div class="skill-title-stack">
            <span class="skill-kicker">ULTIMATE · 大招</span>
            <h3>${esc(ultName)}</h3>
          </div>
        </div>
        <span class="skill-meta-note">释放阈值 ${esc(fmt(threshold))}%</span>
      </div>
      ${ultOverviewHtml}
      ${subHtml}
      ${ultPanelsHtml}
    </article>
    ${spHtml}
    <article class="skill-card">
      <div class="skill-card-head">
        <div class="skill-card-title">
          ${skillIconBox(passive.icon, `${passive.title || '被动特性'} 图标`)}
          <div class="skill-title-stack">
            <span class="skill-kicker">PASSIVE · 被动特性</span>
            <h3>${esc(passive.title || '被动特性')}</h3>
          </div>
        </div>
      </div>
      ${passive.desc ? `<p class="skill-desc">${wikiRichHtml(passive.desc, tagMap, globalTagMap)}</p>` : ''}
      ${extraHtml}
      ${passivePanelsHtml}
      ${otherPanelsHtml}
    </article>
  </div>
</section>`;
}

function buildSpecsSection(car, wiki, tagMap, carById) {
  const report = Array.isArray(wiki.report) ? wiki.report : [];
  const restraints = wiki.restraints || {};
  const matchIds = (Array.isArray(restraints.match) ? restraints.match : []).filter((id) => carById.has(id));
  const beIds = (Array.isArray(restraints.beRestraint) ? restraints.beRestraint : []).filter((id) => carById.has(id));
  const linksHtml = (ids) => `<div class="restraint-car-grid"${ids.length ? '' : ' hidden'}>
        ${ids.map((id) => {
      const target = carById.get(id);
      return `<a class="restraint-car-card" href="${id}.html" data-car-id="${esc(id)}">
          ${carRenderImgHtml(target, { root: '../', cls: 'restraint-car-img', eager: false, decorative: true })}
          <div class="restraint-car-info">
            <span class="restraint-car-name">${esc(target?.name || `车辆 ${id}`)}</span>
            <span class="restraint-car-meta">${esc(target?.position || '')}${target?.quality ? ` · ${esc(target.quality)}` : ''}</span>
          </div>
        </a>`;
    }).join('\n        ')}
      </div>
      <span class="muted restraint-empty" data-restraint-empty${ids.length ? ' hidden' : ''}>暂无记录</span>`;
  const chassisTiles = [
    kvTileHtml('基础极速', wiki.speedLimit !== null && wiki.speedLimit !== undefined ? esc(`${fmt(wiki.speedLimit)} km/h`) : '—'),
    kvTileHtml('初始耐久', wiki.maxDurability !== null && wiki.maxDurability !== undefined ? esc(fmt(wiki.maxDurability)) : '—'),
    kvTileHtml('加速倍率', wiki.speedupRatio !== null && wiki.speedupRatio !== undefined ? esc(String(wiki.speedupRatio)) : '—'),
    kvTileHtml('芯片槽位', esc(car.chip_slots || '—')),
    ...(wiki.obtainTag?.label ? [kvTileHtml('品级限定', esc(wiki.obtainTag.label))] : []),
    ...report.map((item) => `<div class="kv-tile"><div class="kv-k">${esc(item.label)}</div><div class="kv-v">${esc(item.value)}</div></div>`)
  ].join('\n        ');
  return `<section id="sec-specs" class="section" data-reveal>
  <div class="section-head">
    <h2>底盘规格、车辆档案与配合克制</h2>
  </div>
  <div class="grid-2 specs-grid">
    <article class="card">
      <div class="card-title-row">${ICONS.search}<h3>底盘性能与基本规格</h3></div>
      <div class="dossier-kv-list">
        ${chassisTiles}
      </div>
    </article>
    <article class="card specs-restraint-card">
      <div class="card-title-row">${ICONS.shield}<h3>配合与被克制关系</h3></div>
      <div class="restraint-scroll-body">
        <div class="restraint-block" data-restraint-block="match">
          <div class="restraint-label"><span>可相互配合</span>（<span data-restraint-count>${matchIds.length}</span> 辆）</div>
          ${linksHtml(matchIds)}
        </div>
        <div class="restraint-block" data-restraint-block="be-restraint">
          <div class="restraint-label"><span>被克制车辆</span>（<span data-restraint-count>${beIds.length}</span> 辆）</div>
          ${linksHtml(beIds)}
        </div>
      </div>
    </article>
  </div>
</section>`;
}

function buildStorySection(car, wiki, tagMap, globalTagMap) {
  const story = wiki.story || {};
  if (!story.content) return '';
  const rawTitle = String(story.title || '').trim();
  const makerName = wiki.manufacturer || rawTitle.replace(/^厂商[:：]\s*/, '') || car.name;
  const brandHtml = wiki.manufacturer
    ? brandImgHtml(wiki.manufacturer, { root: '../', cls: 'story-brand-logo', decorative: true })
    : '';
  const kickerText = (rawTitle && !/^厂商[:：]/.test(rawTitle) && rawTitle !== makerName) ? rawTitle : '制造厂商';
  const shareImage = typeof wiki.shareImage === 'string' ? wiki.shareImage.trim() : '';
  const storyTextHtml = `<div class="story-text">${wikiRichHtml(story.content, tagMap, globalTagMap)}</div>`;
  const storyCardHtml = shareImage
    ? `<article class="card story-card story-card--with-share">
    ${storyTextHtml}
    <div class="story-share-wrap">
      <button type="button" class="story-share-btn" data-share-img="${esc(shareImage)}" data-share-title="${esc(car.name)}" aria-label="查看${esc(car.name)}官方分享图大图">
        <img class="story-share-img" src="${esc(shareImage)}" alt="${esc(car.name)}官方分享图" width="1390" height="782" loading="lazy" decoding="async" referrerpolicy="no-referrer">
        <span class="story-share-badge"><svg class="story-share-zoom" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="m20 20-3.8-3.8M11 8.2v5.6M8.2 11h5.6"/></svg>查看大图</span>
      </button>
    </div>
  </article>`
    : `<article class="card">
    ${storyTextHtml}
  </article>`;
  return `<section id="sec-story" class="section" data-reveal>
  <div class="story-hero-head">
    ${brandHtml ? `<div class="story-emblem">${brandHtml}</div>` : ''}
    <div class="story-title-stack">
      <span class="story-kicker">${esc(kickerText)}</span>
      <h2 class="story-brand-title">${esc(makerName)}</h2>
    </div>
  </div>
  ${storyCardHtml}
</section>`;
}

function buildBalanceLineHtml(line) {
  const text = String(line ?? '');
  const arrowCount = (text.match(/→/g) || []).length;
  if (!arrowCount) return esc(text);
  if (arrowCount > 1) {
    return esc(text).split('→').join('<span class="bal-arrow" aria-hidden="true">→</span>');
  }
  const arrowAt = text.indexOf('→');
  const left = text.slice(0, arrowAt);
  const right = text.slice(arrowAt + 1);
  const colonAt = left.indexOf('：');
  const prefix = colonAt >= 0 ? left.slice(0, colonAt + 1) : '';
  const oldText = colonAt >= 0 ? left.slice(colonAt + 1) : left;
  const parts = [];
  if (prefix) parts.push(`<span class="bal-prefix">${esc(prefix)}</span>`);
  if (oldText) parts.push(`<span class="bal-old">${esc(oldText)}</span>`);
  parts.push('<span class="bal-arrow" aria-hidden="true">→</span>');
  if (right) parts.push(`<span class="bal-new">${esc(right)}</span>`);
  return parts.join('');
}

function shortBalanceTitle(raw) {
  const title = String(raw ?? '').trim().replace(/[！!。]+$/, '').trim()
    .replace(/(?:平衡性调整)?公告$/, '').trim();
  const withoutDate = title.replace(/^\d{4}[.\-/年]\s*\d{1,2}[.\-/月]\s*\d{1,2}日?/, '').trim();
  if (!withoutDate) return '';
  if (/^(?:版本|开放)?更新(?:内容|公告|说明)?[:：]?$/.test(withoutDate)) return '';
  if (/^\d{4}[.\-/年]/.test(title) && /更新/.test(withoutDate)) return '';
  return title;
}

function buildBalanceStageHtml(entry, { car, index, isLatest }) {
  const groups = Array.isArray(entry.groups) ? entry.groups : [];
  const groupsHtml = groups.length ? `<div class="balance-groups">
    ${groups.map((group) => `<div class="balance-group">
      <div class="balance-group-label">${esc(group.label)}</div>
      <ul class="balance-group-lines">
        ${(Array.isArray(group.lines) ? group.lines : []).map((line) => `<li>${buildBalanceLineHtml(line)}</li>`).join('\n        ')}
      </ul>
    </div>`).join('\n    ')}
  </div>` : '';
  const version = String(entry.version || '').trim();
  const title = shortBalanceTitle(entry.title);
  const stageNo = String(index + 1).padStart(2, '0');
  const sideClass = index % 2 === 0 ? 'is-left' : 'is-right';
  const classes = ['balance-stage', sideClass, isLatest ? 'is-latest' : ''].filter(Boolean).join(' ');
  const latestTag = isLatest ? '<span class="balance-tag is-latest">最新</span>' : '';
  return `<article class="${classes}" data-reveal>
  <div class="balance-stage-head">
    <div class="balance-stage-meta">
      <span class="balance-stage-no">阶段 ${stageNo}</span>
      <span class="balance-date">${esc(entry.date || '')}</span>
      ${version ? `<span class="balance-version">v${esc(version)}</span>` : ''}
      ${title ? `<span class="balance-stage-title">${esc(title)}</span>` : ''}
    </div>
    ${latestTag}
  </div>
  ${groupsHtml}
</article>`;
}

function buildBalanceHistorySection(car, wiki) {
  const rawHistory = Array.isArray(wiki.balanceHistory) ? wiki.balanceHistory : [];
  const count = rawHistory.length;
  const releaseDate = typeof wiki.releaseDate === 'string' ? wiki.releaseDate.trim() : '';
  const isLaunch = releaseDate === '开服首发';
  const originCarHtml = carRenderImgHtml(car, { root: '../', cls: 'balance-origin-car', eager: false, decorative: false });
  function originBarHtml(title, span) {
    return `<div class="balance-origin-bar" data-reveal>
    <div class="balance-origin-stage">
      ${originCarHtml}
    </div>
    <div class="balance-origin-info">
      <div class="balance-origin-count">${esc(title)}</div>
      <div class="balance-origin-span">${esc(span)}</div>
    </div>
  </div>`;
  }
  if (!count) {
    const originTitle = isLaunch
      ? '开服首发至今保持初版参数未调整'
      : releaseDate
        ? `${releaseDate} 出厂至今未调整`
        : '自正式上线至今暂无平衡性调整记录';
    const originSpan = isLaunch || releaseDate
      ? '保持初版参数 · 暂无平衡性调整记录'
      : '出厂时间未登记';
    return `<section id="sec-balance" class="section" data-reveal>
  <div class="section-head">
    <h2>历史平衡性调整</h2>
  </div>
  ${originBarHtml(originTitle, originSpan)}
</section>`;
  }
  const history = rawHistory.slice().sort((a, b) => {
    const seqDiff = (Number(a.seq) || 0) - (Number(b.seq) || 0);
    if (seqDiff !== 0) return seqDiff;
    const timeA = Number(a.timestamp) || Date.parse(a.date) || 0;
    const timeB = Number(b.timestamp) || Date.parse(b.date) || 0;
    return timeA - timeB;
  });
  const oldest = history[0];
  const newest = history[history.length - 1];
  const firstDate = oldest.date || '';
  const lastDate = newest.date || '';
  const spanText = count === 1
    ? esc(firstDate)
    : `${esc(firstDate)} 至 ${esc(lastDate)}`;
  const originTitle = isLaunch
    ? `开服首发至今共 ${count} 次平衡调整`
    : `出厂至今共 ${count} 次平衡调整`;
  let originSpan;
  if (isLaunch) {
    originSpan = count === 1
      ? `开服首发至今 · ${firstDate} 首次调整`
      : `开服首发至今 · 调整跨度 ${firstDate} 至 ${lastDate}`;
  } else if (releaseDate && lastDate) {
    originSpan = `${releaseDate} 出厂 → ${lastDate} 最新调整`;
  } else if (releaseDate) {
    originSpan = `自 ${releaseDate} 出厂起 · 共 ${count} 次平衡调整`;
  } else {
    originSpan = count === 1 ? firstDate : `${firstDate} 至 ${lastDate}`;
  }
  const stagesHtml = history.map((entry, index) => buildBalanceStageHtml(entry, {
    car,
    index,
    isLatest: index === count - 1
  })).join('\n  ');
  return `<section id="sec-balance" class="section" data-reveal>
  <div class="section-head">
    <h2>历史平衡性调整</h2>
  </div>
  ${originBarHtml(originTitle, originSpan)}
  <div class="balance-flow">
    <svg class="balance-flow-svg" aria-hidden="true"></svg>
  ${stagesHtml}
  </div>
</section>`;
}

function fmt(value) {
  if (value === null || value === undefined || value === '' || Number.isNaN(Number(value))) return '—';
  return String(Math.round(Number(value) * 10) / 10);
}

function pct(value) {
  if (value === null || value === undefined || value === '' || Number.isNaN(Number(value))) return '—';
  return `${fmt(value)}%`;
}

function plusPct(value) {
  if (value === null || value === undefined || value === '' || Number.isNaN(Number(value))) return '—';
  return `+${fmt(value)}%`;
}

function sec(value) {
  if (value === null || value === undefined || value === '' || Number.isNaN(Number(value))) return '—';
  return `${fmt(value)} s`;
}

function carMetrics(car) {
  const ace = car.ace_charge;
  const startChargeNum = ace ? Math.min(100, (ace + (car.init_ratio || 0)) / 100) : null;
  const startCharge = startChargeNum === null ? null : fmt(startChargeNum);
  const nitroCharge = ace ? fmt(ace / 100) : null;
  const extraFirstRaw = Number(car.ult_charge_first);
  const hasExtraFirst = car.ult_charge_first !== null && car.ult_charge_first !== undefined && Number.isFinite(extraFirstRaw) && extraFirstRaw > 0;
  const startEnergyNum = startChargeNum === null ? null : startChargeNum + (hasExtraFirst ? extraFirstRaw : 0);
  return {
    startCharge: startCharge === null ? '—' : `${startCharge}%`,
    startEnergy: startEnergyNum === null ? '—' : `${fmt(startEnergyNum)}%`,
    startEnergyNote: startCharge !== null && hasExtraFirst
      ? `起步充能 ${startCharge}% + 额外充能 ${fmt(extraFirstRaw)}%`
      : '',
    nitroCharge: nitroCharge === null ? '—' : `${nitroCharge}%`
  };
}

const SLOT_MAP = {
  '○': '圆形',
  '△': '三角形',
  '◇': '菱形',
  '◣': '六边形',
  'V': 'V 型',
  'v': 'V 型'
};

const SLOT_ICON_NUM = {
  '○': '1',
  'V': '2',
  'v': '2',
  '◣': '3',
  '△': '4',
  '◇': '5'
};

const POS_ICON_KEY = {
  '竞速位': 'commonnew_icon_racing1.png',
  '辅助位': 'commonnew_icon_auxiliary1.png',
  '干扰位': 'commonnew_icon_interference1.png',
  '天平位': 'commonnew_icon_auncel1.png'
};

const SPEC_ICON_KEY = {
  '山路': 'new_carport_icon_mountainroad.png',
  '场地': 'new_carport_icon_court.png',
  '城市': 'new_carport_icon_city.png'
};

const FACTION_SLUG = {
  '创造': 'create',
  '防御': 'defense',
  '战斗': 'combat',
  '能量': 'energy'
};

const BRAND_ICON_MAP = {
  '保时捷': { key: 'brands/brand_02.png', mode: 'color' },
  '福特': { key: 'brands/brand_18.png', mode: 'color' },
  '宝马': { key: 'brands/brand_19.png', mode: 'color' },
  'MINI': { key: 'brands/brand_24.png', mode: 'mono-dark' },
  '布加迪': { key: 'brands/brand_22.png', mode: 'color' },
  '蔚来': { key: 'brands/brand_46.png', mode: 'mono-dark' },
  '领克': { key: 'brands/brand_17.png', mode: 'mono-dark' },
  'MG': { key: 'brands/brand_10.png', mode: 'mono-dark' },
  '大众': { key: 'brands/brand_12.png', mode: 'color' },
  '比亚迪': { key: 'brands/brand_28.png', mode: 'mono-dark' },
  '丰田': { key: 'brands/brand_34.png', mode: 'mono-dark' },
  '混沌': { key: 'brands/brand_44.png', mode: 'color' },
  '平行世界': { key: 'brands/brand_38.png', mode: 'color' },
  '元素': { key: 'brands/brand_40.png', mode: 'color' },
  '创世纪': { key: 'brands/brand_41.png', mode: 'color' },
  '阿斯顿·马丁': { key: 'brands/brand_01.png', mode: 'mono-dark' },
  '迈凯伦': { key: 'brands/brand_07.png', mode: 'mono-dark' },
  '日产': { key: 'brands/brand_33.png', mode: 'mono-dark' },
  '莲花': { key: 'brands/brand_15.png', mode: 'color' },
  '路虎': { key: 'brands/brand_29.png', mode: 'color' },
  '帕加尼': { key: 'brands/brand_04.png', mode: 'color' },
  '玛莎拉蒂': { key: 'brands/brand_03.png', mode: 'mono-dark' },
  '进化': { key: 'brands/brand_37.png', mode: 'color' },
  '英菲尼迪': { key: 'brands/brand_36.png', mode: 'mono-dark' },
  '柯尼塞格': { key: 'brands/brand_25.png', mode: 'mono-dark' },
  '深渊': { key: 'brands/brand_39.png', mode: 'color' },
  '小鹏': { key: 'brands/brand_13.png', mode: 'mono-dark' },
  '五菱': { key: 'brands/brand_20.png', mode: 'color' },
  '坦克': { key: 'brands/brand_14.png', mode: 'color' },
  '开拓者': { key: 'brands/brand_43.png', mode: 'color' },
  '道奇': { key: 'brands/brand_30.png', mode: 'color' },
  '奥迪': { key: 'brands/brand_32.png', mode: 'mono-dark' },
  '曙光': { key: 'brands/brand_42.png', mode: 'color' },
  '未知空间': { key: 'brands/brand_45.png', mode: 'color' },
  '雪佛兰': { key: 'brands/brand_27.png', mode: 'color' },
  '梅赛德斯-奔驰': { key: 'brands/brand_06.png', mode: 'color' },
  'AITO': { key: 'brands/brand_23.png', mode: 'mono-dark' },
  '极狐': { key: 'brands/brand_11.png', mode: 'color' },
  '春风': { key: 'brands/brand_31.png', mode: 'mono-dark' },
  '爱玛': { key: 'brands/brand_26.png', mode: 'color' },
  '兰博基尼': { key: 'brands/brand_08.png', mode: 'color' },
  '捷豹': { key: 'brands/brand_35.png', mode: 'color' },
  'W Motors': { key: 'brands/brand_05.png', mode: 'color' },
  '广汽传祺': { key: 'brands/brand_16.png', mode: 'color' },
  '法拉利': { key: 'brands/brand_09.png', mode: 'color' },
  '腾势': { key: 'brands/brand_48.png', mode: 'color' },
  '乐道': { key: 'brands/brand_50.png', mode: 'color' },
  '极氪': { key: 'brands/brand_49.png', mode: 'mono-dark' },
  '讴歌': { key: 'brands/brand_51.png', mode: 'mono-dark' },
  '宾利': { key: 'brands/brand_bentley.png', mode: 'mono-dark' },
  '本田': { key: 'brands/brand_honda.png', mode: 'mono-dark' }
};

function brandImgHtml(maker, { root = '', cls = '', decorative = true } = {}) {
  const info = BRAND_ICON_MAP[maker];
  if (!info) return '';
  const modeCls = info.mode === 'mono-dark' ? 'is-brand-mono' : 'is-brand-color';
  return iconImgHtml(info.key, {
    root,
    cls: [cls, modeCls].filter(Boolean).join(' '),
    alt: decorative ? '' : `${maker} 标志`,
    decorative
  });
}

function iconImgHtml(key, { root = '', cls = '', alt = '', decorative = true, eager = false } = {}) {
  const localRel = `${root}data/icon/${key}`;
  const cdnUrl = MEDIA.icons[key];
  const primary = cdnUrl || localRel;
  const fallbackAttr = cdnUrl ? ` data-local-src="${esc(localRel)}"` : '';
  const altAttr = decorative ? ' alt="" aria-hidden="true"' : ` alt="${esc(alt)}"`;
  const classAttr = cls ? ` class="${esc(cls)}"` : '';
  const loadAttr = eager ? ' loading="eager" fetchpriority="high"' : ' loading="lazy"';
  return `<img${classAttr} src="${esc(primary)}"${fallbackAttr}${altAttr}${loadAttr} decoding="async">`;
}

function carRenderImgHtml(car, { root = '', cls = '', eager = false, decorative = false } = {}) {
  const placeholderKey = 'icon_mhyck_m.png';
  const placeholderUrl = MEDIA.icons[placeholderKey] || `${root}data/icon/${placeholderKey}`;
  const localCarSrc = car.asset_dir
    ? `${root}data/26-07-15_29734784_android/full/${encodeURI(`${car.asset_dir}/body/${car.id}_m.png`)}`
    : placeholderUrl;
  const cdnCarSrc = MEDIA.carImgs[car.id] || '';
  const primary = cdnCarSrc || localCarSrc;
  const fallbackAttr = cdnCarSrc ? ` data-local-src="${esc(localCarSrc)}"` : '';
  const altAttr = decorative ? ' alt="" aria-hidden="true"' : ` alt="王牌竞速 ${esc(car.name)} 外观"`;
  const loadAttr = eager ? 'loading="eager" fetchpriority="high"' : 'loading="lazy"';
  const classAttr = cls ? ` class="${esc(cls)}"` : '';
  return `<img${classAttr} src="${esc(primary)}"${fallbackAttr}${altAttr} ${loadAttr} decoding="async">`;
}

function slotIconsHtml(slots, { root = '', cls = 'slot-mini-img', interactive = false } = {}) {
  return [...String(slots || '')].map((ch) => {
    const num = SLOT_ICON_NUM[ch] || '1';
    const label = SLOT_MAP[ch] || ch;
    const cutout = CUTOUT_CHIP_ICONS[`${num}d`];
    if (cutout) {
      const altAttr = interactive ? ` alt="${esc(`${label}芯片槽`)}"` : ' alt="" aria-hidden="true"';
      return `<img class="${esc(cls)}" src="${cutout}"${altAttr} decoding="async">`;
    }
    const key = `carport_new_skill_chip_none_icon_${num}.png`;
    return iconImgHtml(key, {
      root,
      cls,
      alt: interactive ? `${label}芯片槽` : '',
      decorative: !interactive
    });
  }).join('');
}

function slotSummary(slots) {
  const raw = String(slots || '');
  if (!raw) return '未登记';
  const counts = new Map();
  for (const ch of raw) {
    const name = SLOT_MAP[ch];
    if (!name) continue;
    counts.set(name, (counts.get(name) || 0) + 1);
  }
  const parts = [];
  for (const name of ['圆形', '三角形', '菱形', '六边形', 'V 型']) {
    if (counts.get(name)) parts.push(`${counts.get(name)} 个${name}`);
  }
  if (!parts.length) return `槽位字符：${raw}`;
  const vCount = counts.get('V 型') || 0;
  return parts.join('、') + (vCount >= 2 ? '（含双 V 型特殊芯片槽）' : '');
}

function assistHits(car) {
  if (!car.assist_charge) return 1;
  if (car.assist_hits) return car.assist_hits;
  if (car.assist_kind === 'per_sec') return car.ult_duration ? Math.floor(car.ult_duration + 0.000001) : 1;
  return 1;
}

function assistDescription(car) {
  if (car.assist_charge === null || car.assist_charge === undefined) return null;
  const kind = car.assist_kind || 'once';
  const value = fmt(car.assist_charge);
  let text;
  if (kind === 'full') {
    text = '大招直接为队友补满一管能量';
  } else if (kind === 'per_sec') {
    text = `大招期间每秒给队友 ${value}%（大招 ${car.ult_duration ? fmt(car.ult_duration) + ' 秒' : '时长未知'}，按 ${assistHits(car)} 次计）`;
  } else if (kind === 'per_nitro') {
    text = `大招状态下自己每用一次氮气给队友 ${value}%（次数按大招内用氮次数填）`;
  } else {
    const hits = assistHits(car);
    text = `给非辅助位队友 ${value}%` + (hits > 1 ? `，一次大招 ${hits} 次` : '（大招开始时一次）');
  }
  if (car.assist_note) text += `；补充说明：${car.assist_note}`;
  return text;
}

function carTraits(car) {
  const list = [];
  if (car.init_ratio) {
    list.push(`起步充能加成：+${fmt(car.init_ratio / 100)}%（在起步与氮气基础充能上合并计算，起步充能封顶 100%）`);
  }
  if (car.ult_charge_first !== null && car.ult_charge_first !== undefined) {
    list.push(`起步额外充能：+${fmt(car.ult_charge_first)}%（起步一大前获得）`);
  }
  if (car.nitro_charge !== null && car.nitro_charge !== undefined) {
    list.push(`氮气自充能：+${fmt(car.nitro_charge)}%（每次释放氮气时）`);
  }
  if (car.ult_charge_loop !== null && car.ult_charge_loop !== undefined) {
    list.push(`大招自充能：+${fmt(car.ult_charge_loop)}%（每次释放大招时）`);
  }
  if (car.per_sec_charge !== null && car.per_sec_charge !== undefined) {
    list.push(`每秒自充能：+${fmt(car.per_sec_charge)}%/s`);
  }
  if (car.sp_charge !== null && car.sp_charge !== undefined) {
    list.push(`SP 技能充能：+${fmt(car.sp_charge)}%（计算器按首发 0 次、循环 1 次填入自定义触发自充能）`);
  } else if (car.has_sp) {
    list.push('自带 SP 技能（当前数据中未登记固定 SP 自充能数值）');
  }
  if (car.custom_charge !== null && car.custom_charge !== undefined) {
    const every = car.custom_charge_every ? `每 ${car.custom_charge_every} 次触发记 1 次` : '每次触发均生效';
    list.push(`条件触发自充能：${fmt(car.custom_charge)}%（${every}；需按跑法手填首发/循环触发次数）`);
  }
  if (car.ult_chain) {
    list.push(`大招连发：一管能量实得两段大招，大招时长已按两段累计（${sec(car.ult_duration)}）`);
  }
  const assist = assistDescription(car);
  if (assist) list.push(`辅助给能：${assist}`);
  return list;
}

function makeCarFaqs(car) {
  const m = carMetrics(car);
  const traits = carTraits(car);
  let third = traits.join('；');
  if (!third) {
    third = `${car.name} 主打基础面板与主动大招充能，无额外固定被动自充能词条；可在计算器内按槽位与芯片配比测算大招周期。`;
  }
  if (!third.endsWith('。')) third += '。';
  const nitroDurText = car.nitro_duration ? `${sec(car.nitro_duration)} 氮气时长` : '氮气时长未登记';
  const ultDurText = car.ult_duration ? `${sec(car.ult_duration)} 大招时长` : '无固定大招时长（需手动填写）';
  return [
    {
      q: `${car.name} 怎么在王牌竞速计算器里测算芯片和大招能量？`,
      a: `在首页选择「${car.name}」后，计算器会自动填入 ${pct(car.ult_threshold)} 大招阈值、${m.startCharge} 起步充能、${m.nitroCharge} 单次氮气充能、${nitroDurText}与${ultDurText}；随后按「${car.position} / ${car.specialization} / ${car.quality}」调整芯片、赋能与反制干扰，即可测算首发一大、后续循环与三大连发。`
    },
    {
      q: `${car.name} 的芯片槽位和品质定位是什么？`,
      a: `${car.name} 是${car.quality}品质${car.position}赛车，专精为${car.specialization}，芯片槽位为 ${car.chip_slots || '—'}（${slotSummary(car.chip_slots)}）。`
    },
    {
      q: `${car.name} 自带哪些充能特性？`,
      a: third
    }
  ];
}

const ICONS = {
  book: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 5.5A1.5 1.5 0 0 1 5.5 4H11v15H5.5A1.5 1.5 0 0 0 4 20.5z"/><path d="M20 5.5A1.5 1.5 0 0 0 18.5 4H13v15h5.5a1.5 1.5 0 0 1 1.5 1.5z"/></svg>',
  car: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 16.5V10l2.2-4h11.6l2.2 4v6.5"/><path d="M3 16.5h18v2.5H3z"/><circle cx="7.5" cy="16.5" r="1.3"/><circle cx="16.5" cy="16.5" r="1.3"/></svg>',
  calc: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="3" width="14" height="18" rx="2.5"/><path d="M8.5 7h7M8.5 11h2M13.5 11h2M8.5 15h2M13.5 15h2M8.5 18h7"/></svg>',
  chip: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="7" y="7" width="10" height="10" rx="2"/><path d="M9.5 3v4M14.5 3v4M9.5 17v4M14.5 17v4M3 9.5h4M3 14.5h4M17 9.5h4M17 14.5h4"/></svg>',
  energy: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 3 4 12.5h4.6L7.6 21 14 11.4H9.4z"/><path d="M15.5 16.5h5.5M18.5 14l2.5 2.5-2.5 2.5"/></svg>',
  check: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12.5 4.2 4.2L19 6.8"/></svg>',
  shield: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3 5 6v5c0 4.5 3 8.2 7 9.5 4-1.3 7-5 7-9.5V6z"/><path d="m9 12 2.2 2.2L15.5 10"/></svg>',
  search: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',
  filter: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 6h16M7 12h10M10 18h4"/></svg>',
  menu: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h10"/></svg>',
  chevron: '<svg class="seo-acc-chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>',
  clock: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3.2 2"/></svg>'
};

function jsonLdScript(data) {
  const raw = JSON.stringify(data, null, 2).replace(/</g, '\\u003c');
  return `<script type="application/ld+json">\n${raw}\n</script>`;
}

function breadcrumbHtml(items) {
  const parts = [];
  items.forEach((item, index) => {
    if (index > 0) parts.push('<span class="crumb-sep" aria-hidden="true">/</span>');
    if (item.href) parts.push(`<a href="${esc(item.href)}">${esc(item.name)}</a>`);
    else parts.push(`<span aria-current="page">${esc(item.name)}</span>`);
  });
  return `<nav class="crumb" aria-label="面包屑导航">${parts.join('')}</nav>`;
}

function breadcrumbSchema(items) {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: item.url
    }))
  };
}

function renderPage({
  title,
  description,
  keywords,
  canonical,
  ogType = 'website',
  quality = '',
  navActive = '',
  root = '',
  topCar = null,
  body
}) {
  const homeHref = `${root}index.html`;
  const guideHref = `${root}guide.html`;
  const carsHref = `${root}cars/index.html`;
  const navItems = [
    { key: 'home', href: homeHref, label: '计算器', shortLabel: '计算', icon: ICONS.calc },
    { key: 'guide', href: guideHref, label: '使用指南', shortLabel: '指南', icon: ICONS.book },
    { key: 'cars', href: carsHref, label: '赛车目录', shortLabel: '目录', icon: ICONS.car }
  ];
  const hasCarMorph = Boolean(topCar);
  const bodyClasses = [hasCarMorph ? 'seo-has-car-morph' : ''].filter(Boolean).join(' ');
  const bodyAttr = (quality ? ` data-quality="${esc(quality)}"` : '') + (bodyClasses ? ` class="${bodyClasses}"` : '');
  const topCarHtml = topCar
    ? `<span class="seo-top-divider" aria-hidden="true"></span><div class="seo-top-car-slot"><button type="button" id="seoTopCarBtn" class="seo-top-car" aria-label="点击回到顶部 · ${esc(topCar.name)}" title="点击回到顶部">${carRenderImgHtml(topCar, { root, cls: 'seo-top-car-img', eager: true, decorative: true })}<span class="seo-top-car-name">${esc(topCar.name)}</span></button></div>`
    : '';
  const themeColor = quality ? '#000000' : '#05060a';
  const ambientHtml = quality ? '\n  <div class="seo-ambient" aria-hidden="true"><canvas id="seoAmbientCanvas"></canvas></div>' : '';
  const globalBgHtml = quality
    ? ''
    : `\n  <div class="seo-global-bg" aria-hidden="true">${iconImgHtml('ui/rk-stage-bg.webp', { root, cls: 'seo-global-bg-img', eager: true, decorative: true })}</div>`;
  const cornerHtml = `\n  <div class="seo-global-corner" aria-hidden="true">${iconImgHtml('ui/rk-corner-mark.webp', { root, cls: 'seo-global-corner-img', eager: false, decorative: true })}</div>`;
  return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover">
  <meta name="referrer" content="no-referrer">
  <script src="${root}scroll-early.js"></script>
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(description)}">
  <meta name="keywords" content="${esc(keywords)}">
  <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1">
  <link rel="canonical" href="${esc(canonical)}">
  <meta property="og:type" content="${esc(ogType)}">
  <meta property="og:site_name" content="王牌竞速计算器">
  <meta property="og:locale" content="zh_CN">
  <meta property="og:title" content="${esc(title)}">
  <meta property="og:description" content="${esc(description)}">
  <meta property="og:url" content="${esc(canonical)}">
  <meta property="og:image" content="${SHARE_IMAGE}">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:type" content="image/png">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${esc(title)}">
  <meta name="twitter:description" content="${esc(description)}">
  <meta name="twitter:image" content="${SHARE_IMAGE}">
  <meta name="theme-color" content="${themeColor}">
  <link rel="shortcut icon" href="${root}favicon.ico">
  <link rel="icon" type="image/png" href="${root}icon.png">
  <link rel="preconnect" href="https://registry.npmmirror.com" crossorigin>
  <link rel="preconnect" href="https://i0.hdslb.com" crossorigin>
  <link rel="stylesheet" href="https://registry.npmmirror.com/@fontsource/noto-sans-sc/5.3.0/files/400.css" media="print" data-async-font>
  <link rel="stylesheet" href="https://registry.npmmirror.com/@fontsource/noto-sans-sc/5.3.0/files/500.css" media="print" data-async-font>
  <link rel="stylesheet" href="https://registry.npmmirror.com/@fontsource/noto-sans-sc/5.3.0/files/700.css" media="print" data-async-font>
  <noscript>
    <link rel="stylesheet" href="https://registry.npmmirror.com/@fontsource/noto-sans-sc/5.3.0/files/400.css">
    <link rel="stylesheet" href="https://registry.npmmirror.com/@fontsource/noto-sans-sc/5.3.0/files/500.css">
    <link rel="stylesheet" href="https://registry.npmmirror.com/@fontsource/noto-sans-sc/5.3.0/files/700.css">
  </noscript>
  <link rel="stylesheet" href="${root}seo-pages.css">
  <link rel="stylesheet" href="${root}site-drawer.css">
  <script defer src="${root}seo-pages.js"></script>
  <script defer src="${root}data/drawer-cars.js"></script>
  <script defer src="${root}site-drawer.js"></script>
${body.jsonLd}
</head>
<body${bodyAttr}>${ambientHtml}${globalBgHtml}
  <header class="seo-topbar">
    <div class="seo-topbar-inner">
      <div class="seo-topbar-left">
        <button id="seoDrawerBtn" class="seo-drawer-btn" type="button" data-drawer-trigger data-root="${esc(root || './')}" data-current-car="${quality && navActive === 'cars' ? '1' : ''}" aria-label="打开导航菜单" aria-expanded="false" aria-controls="siteDrawer">${ICONS.menu}</button>
        <a class="seo-brand" href="${homeHref}"><span class="seo-brand-clip"><img class="seo-brand-logo" src="https://i0.hdslb.com/bfs/openplatform/98b8c12bc7177aa56b9b3c75b3a5b1cda3fad086.jpg" data-local-src="${root}icon-192.png" alt="" width="28" height="28"><span class="seo-brand-text">王牌<span class="seo-brand-mid">竞速</span>计算器</span></span></a>
        ${topCarHtml}
      </div>
      <nav class="seo-nav" aria-label="站内导航">
        ${navItems.map((item) => `<a href="${item.href}"${item.key === navActive ? ' aria-current="page"' : ''} aria-label="${esc(item.label)}" title="${esc(item.label)}">${item.icon}<span class="seo-nav-label-wrap"><span class="seo-nav-label"><span class="seo-label-full">${esc(item.label)}</span><span class="seo-label-short">${esc(item.shortLabel)}</span></span></span></a>`).join('\n        ')}
      </nav>
    </div>
  </header>
  <main>
    <div class="wrap">
${body.html}
    </div>
  </main>
  <footer class="seo-footer">
    <div class="wrap seo-footer-inner">
      <div>王牌竞速计算器 · 由 Vanem 设定交互逻辑与计算公式，AI 辅助开发。游戏内赛车、芯片与数据版权归网易《王牌竞速》官方所有，本站仅供玩家交流参考。</div>
      <div class="seo-footer-links">
        <a href="${homeHref}">在线计算器</a>
        <a href="${guideHref}">使用指南与百科</a>
        <a href="${carsHref}">赛车目录</a>
      </div>
    </div>
  </footer>${cornerHtml}
</body>
</html>
`.replace(/[ \t]+$/gm, '');
}

function statTile(label, value, { highlight = false, note = '', className = '' } = {}) {
  const none = value === null || value === undefined || value === '' || value === '—';
  return `<div class="stat${highlight ? ' is-highlight' : ''}${className ? ' ' + className : ''}"><div class="stat-k">${esc(label)}</div><div class="stat-v">${esc(none ? '—' : value)}</div>${note ? `<div class="stat-note">${esc(note)}</div>` : ''}</div>`;
}

function qualityClass(quality) {
  if (quality === '传说') return 'legend';
  if (quality === '史诗') return 'epic';
  if (quality === '稀有') return 'rare';
  if (quality === '普通') return 'common';
  return '';
}

function recentValue(car) {
  return Number(car.added_at || car.release_at || car.id || 0);
}

function sortCars(cars) {
  return [...cars].sort((a, b) => {
    const ra = a.release_at || 0;
    const rb = b.release_at || 0;
    if (ra !== rb) return rb - ra;
    const ta = a.added_at || 0;
    const tb = b.added_at || 0;
    if (ta !== tb) return tb - ta;
    return (b.id || 0) - (a.id || 0);
  });
}

function searchTermsForCar(car, wiki) {
  let pyFull = '';
  let pyInit = '';
  try {
    const syllables = pinyin(car.name, { style: pinyin.STYLE_NORMAL }).map((item) => item[0] || '');
    pyFull = syllables.join('');
    pyInit = syllables.map((s) => s[0] || '').join('');
  } catch {
    pyFull = '';
    pyInit = '';
  }
  const obtainTagLabel = wiki?.obtainTag?.label || '';
  const obtainLabels = (Array.isArray(wiki?.obtain) ? wiki.obtain : []).map((item) => item?.label).filter(Boolean);
  return [
    car.name,
    car.name_en,
    car.id,
    car.position,
    car.quality,
    car.specialization,
    pyFull,
    pyInit,
    obtainTagLabel,
    ...obtainLabels
  ].filter(Boolean).join(' ').toLowerCase();
}

function buildDrawerCarsScript(cars) {
  const rows = cars.map((car) => {
    let pyFull = '';
    let pyInit = '';
    try {
      const syllables = pinyin(car.name, { style: pinyin.STYLE_NORMAL }).map((item) => item[0] || '');
      pyFull = syllables.join('');
      pyInit = syllables.map((s) => s[0] || '').join('');
    } catch {
      pyFull = '';
      pyInit = '';
    }
    return {
      id: car.id,
      name: car.name,
      pos: car.position,
      q: car.quality,
      py: [pyInit, pyFull, car.name_en || ''].filter(Boolean).join(' ')
    };
  });
  return `window.__DRAWER_CARS = ${JSON.stringify(rows)};\n`;
}

function carCardHtml(car, { root = '../', wiki = null } = {}) {
  const m = carMetrics(car);
  const vCount = (String(car.chip_slots || '').match(/V/gi) || []).length;
  const posKey = POS_ICON_KEY[car.position];
  const specKey = SPEC_ICON_KEY[car.specialization];
  const qCls = qualityClass(car.quality);
  return `<article class="car-card" data-car-id="${esc(car.id)}" data-quality="${esc(qCls)}" data-pos="${esc(car.position)}" data-spec="${esc(car.specialization)}" data-vcount="${vCount >= 2 ? '2' : '1'}" data-search="${esc(searchTermsForCar(car, wiki))}">
  <div class="car-card-ghost" aria-hidden="true">
    ${carRenderImgHtml(car, { root, cls: 'car-card-ghost-img', decorative: true })}
  </div>
  <div class="car-card-scrim" aria-hidden="true"></div>
  <div class="car-card-top">
    <h3 class="car-card-name"><a href="${root}cars/${car.id}.html">${esc(car.name)}</a></h3>
    <p class="car-card-en">${esc(car.name_en || `车辆 ID ${car.id}`)}</p>
    <div class="car-card-tags">
      <span class="badge is-acc">${esc(car.quality)}</span>
      <span class="badge">${posKey ? iconImgHtml(posKey, { root, cls: 'badge-icon-img' }) : ''}${esc(car.position)}</span>
      <span class="badge">${specKey ? iconImgHtml(specKey, { root, cls: 'badge-icon-img' }) : ''}${esc(car.specialization)}</span>
    </div>
  </div>
  <div class="car-card-mid">
    <div class="car-card-slots" title="${esc(slotSummary(car.chip_slots))}" aria-label="芯片槽位 ${esc(car.chip_slots || '—')}">
      ${slotIconsHtml(car.chip_slots, { root, cls: 'slot-mini-img' })}
    </div>
    <div class="car-card-stats">
      <div class="car-stat"${m.startEnergyNote ? ` title="${esc(m.startEnergyNote)}"` : ''}><div class="car-stat-k">起步能量</div><div class="car-stat-v">${esc(m.startEnergy)}</div></div>
      <div class="car-stat"><div class="car-stat-k">单次氮气</div><div class="car-stat-v">${esc(m.nitroCharge)}</div></div>
      <div class="car-stat"><div class="car-stat-k">大招阈值</div><div class="car-stat-v">${esc(pct(car.ult_threshold))}</div></div>
      <div class="car-stat"><div class="car-stat-k">大招时长</div><div class="car-stat-v">${esc(sec(car.ult_duration))}</div></div>
    </div>
  </div>
  <div class="car-card-actions">
    <a href="${root}cars/${car.id}.html">车型详情</a>
    <a class="is-primary" href="${root}index.html?car=${car.id}">直达测算</a>
  </div>
</article>`;
}

function upcomingSearchTermsForCar(car) {
  return [
    car.name,
    car.name_en,
    car.id,
    car.search_text,
    '即将上线',
    'coming soon'
  ].filter(Boolean).join(' ').toLowerCase();
}

function upcomingCarImgHtml(car, { root = '../', cls = '', eager = false, decorative = true } = {}) {
  const key = `upcoming_${car.id}.png`;
  const localRel = `${root}data/icon/${key}`;
  const cdnUrl = MEDIA.icons[key] || MEDIA.carImgs[car.id] || '';
  const primary = cdnUrl || localRel;
  const fallbackAttr = cdnUrl ? ` data-local-src="${esc(localRel)}"` : '';
  const altAttr = decorative ? ' alt="" aria-hidden="true"' : ` alt="王牌竞速 ${esc(car.name)} 外观"`;
  const loadAttr = eager ? ' loading="eager" fetchpriority="high"' : ' loading="lazy"';
  const classAttr = cls ? ` class="${esc(cls)}"` : '';
  return `<img${classAttr} src="${esc(primary)}"${fallbackAttr}${altAttr}${loadAttr} decoding="async">`;
}

function upcomingCarCardHtml(car, { root = '../' } = {}) {
  return `<article class="car-card is-coming-soon" data-coming-soon="1" data-search="${esc(upcomingSearchTermsForCar(car))}">
  <div class="car-card-ghost" aria-hidden="true">
    ${upcomingCarImgHtml(car, { root, cls: 'car-card-ghost-img' })}
  </div>
  <div class="car-card-scrim" aria-hidden="true"></div>
  <div class="car-card-top">
    <h3 class="car-card-name"><span>${esc(car.name)}</span></h3>
    <p class="car-card-en">${esc(car.name_en || `车辆 ID ${car.id}`)}</p>
    <div class="car-card-tags">
      <span class="badge is-soon">即将上线</span>
    </div>
  </div>
  <div class="car-card-mid">
    <p class="car-card-soon-note">车型参数即将公布，敬请期待。</p>
  </div>
</article>`;
}

function faqListHtml(faqs) {
  return `<div class="faq-list">${faqs.map((item, idx) => `<details class="seo-acc"${idx === 0 ? ' open' : ''}>
    <summary><span>${esc(item.q)}</span>${ICONS.chevron}</summary>
    <div class="seo-acc-body">${esc(item.a)}</div>
  </details>`).join('\n  ')}</div>`;
}

const SPECIAL_CHIPS = [
  {
    id: 'acecore',
    icon: 'chip_wphx.png',
    category: '核心芯片',
    name: '王牌核心',
    en: 'Ace Core',
    limit: '独立核心槽',
    cars: [],
    desc: '每次点击大招时立即结束漂移，并在扣除本次大招能量后获得 5% 大招能量（按 10 级计算，受反制和充能效率影响）。'
  },
  {
    id: 'hunter',
    icon: 'chip_hunter.png',
    category: '车姬芯片',
    name: '隐匿猎手之芯',
    en: 'Hidden Hunter Chip',
    limit: '无车辆专属限制',
    cars: [],
    desc: '极速 +18 km/h，但每次使用涡轮 −0.5 km/h（上限减少 30 次；加速不会被驱散，减速无法净化）。每 2 次使用大招时充能 16%（隐匿猎手装备时同时清空芯片减速）。'
  },
  {
    id: 'catnap',
    icon: 'chip_catnap.png',
    category: '车姬芯片',
    name: '猫眠梦之芯',
    en: 'Catnap Dream Chip',
    limit: '无车辆专属限制',
    cars: [],
    desc: '每 6 秒获得 1200 集气量并恢复 6 点耐久值，大招达到 90% 能量即可使用（猫眠梦装备时改为 66%）。降低阈值只影响释放门槛，每次开大仍固定清空 100% 能量。'
  },
  {
    id: 'hardman',
    icon: 'chip_hardman.png',
    category: '超频芯片',
    name: '超频：硬汉模式',
    en: 'Overclock: Hardman Mode',
    limit: '限战神 / 道奇 SRT 392',
    cars: [10021, 10065],
    desc: '大招期间不会受到减速或干扰效果影响；大招结束时，若期间未受撞击则回复 45% 大招能量（受反制与充能效率影响）。'
  },
  {
    id: 'triple',
    icon: 'chip_triple.png',
    category: '超频芯片',
    name: '超频：三重推进',
    en: 'Overclock: Triple Boost',
    limit: '限神剑号',
    cars: [10022],
    desc: '使用大招后可额外触发最多 3 次推进；每触发 1 次推进，大招结束时回复 10% 大招能量（满 3 次共 +30%，受反制与充能效率影响）。'
  },
  {
    id: 'qinglong',
    icon: 'chip_qinglong.png',
    category: '至尊芯片',
    name: '至尊：翔宇青龙',
    en: 'Supreme: Azure Dragon',
    limit: '限烛龙',
    cars: [12006],
    desc: '开局获得 13% 大招能量（受反制与充能效率影响），并激活龙魂强化效果。'
  },
  {
    id: 'aomei',
    icon: 'chip_aomei.png',
    category: '至尊芯片',
    name: '墨染：傲梅',
    en: 'Ink: Proud Plum',
    limit: '限寒霜冰魄',
    cars: [10093],
    desc: '满级充能效率提升 5%（直接计入全局充能效率），并强化冰晶增益。'
  },
  {
    id: 'xiuzhu',
    icon: 'chip_xiuzhu.png',
    category: '至尊芯片',
    name: '墨染：修竹',
    en: 'Ink: Graceful Bamboo',
    limit: '限先驱者',
    cars: [10087],
    desc: '满级大招能量达到 80% 即可提前使用（阈值降至 80%，按阈值比例折算大招时长；每次开大仍固定清空 100% 能量）。'
  },
  {
    id: 'yiju',
    icon: 'chip_yiju.png',
    category: '至尊芯片',
    name: '墨染：逸菊',
    en: 'Ink: Serene Chrysanthemum',
    limit: '限神剑号',
    cars: [10022],
    desc: '满级大招期间能量损失和消耗降低 40%（按大招实际时长延长至 1 ÷ 0.6 ≈ 1.67 倍折算循环与自充）。'
  },
  {
    id: 'xiuhua',
    icon: 'chip_xiuhua.png',
    category: '至尊芯片',
    name: '至美：羞花',
    en: 'Peerless: Shy Blossom',
    limit: '限隐匿猎手',
    cars: [10082],
    desc: '满级开局获得 25% 大招能量（受反制与充能效率影响），且大招能量达到 88% 即可使用；降低阈值不减少每次开大 100% 的能量消耗。'
  },
  {
    id: 'chenyu',
    icon: 'chip_chenyu.png',
    category: '至尊芯片',
    name: '至美：沉鱼',
    en: 'Peerless: Sinking Fish',
    limit: '限复仇者',
    cars: [10078],
    desc: '满级充能效率 +10%（已计入充能效率 E）；每次使用大招时和成功反弹干扰效果时本局内极速 +3 km/h（上限叠加 5 次）并获得 2500 集气量。'
  }
];

const UPCOMING_CHIPS = [
  {
    id: 'biyue',
    icon: 'chip_biyue.png',
    category: '至尊芯片',
    name: '至美：闭月',
    en: 'Peerless: Hiding Moon',
    desc: '该芯片即将上线，敬请期待。'
  },
  {
    id: 'zhulong',
    icon: 'chip_zhulong.png',
    category: '车姬芯片',
    name: '烛龙之芯',
    en: 'Zhulong Chip',
    desc: '该芯片即将上线，敬请期待。'
  }
];

function buildGuidePage(cars, talents, datePublished = LAST_MOD) {
  const title = '使用指南与全量百科 - 王牌竞速计算器大招公式、芯片与赋能说明';
  const description = '王牌竞速计算器完整使用指南：详解三轨测算（首发一大、后续大招循环、三大连发）、先机汇能/团魂获能/辅助供能三种模式、芯片先机/汇能/团魂计算公式、每次开大固定清空 100% 能量口径、六种氮气规格换算、已实装特殊芯片与四大派系全赋能矩阵。';
  const canonical = `${SITE}/guide.html`;
  const keywords = '王牌竞速计算器,王牌竞速计算器使用指南,先机计算公式,汇能计算公式,团魂计算公式,大招能量公式,先机汇能,团魂获能,辅助供能,特殊芯片,赋能矩阵,Ace Racer Calc';

  const guideFaq = [
    { q: '王牌竞速计算器怎么测算大招能量？', a: '选车后自动填入出厂参数，再填写先机/汇能、团魂或辅助供能、芯片、赋能与反制干扰，工具会同时给出首发一大、后续大招循环与开局三大连发结果。' },
    { q: '先机汇能、团魂获能和辅助供能怎么选？', a: '单刷或辅助车先用「先机汇能」；组队排位吃队友/装置能量用「团魂获能」；想看我开辅助车给队友多少能量用「辅助供能」。' },
    { q: '为什么每次开大消耗不是阈值？', a: '每次开大固定清空一整管 100% 能量，阈值只决定能否释放；超出的部分才按 max(0, 能量 − 100) 带入下一大。' },
    { q: '先机和汇能怎么反算？', a: '在「先机汇能」模式里改动先机或汇能任意一项，另一项会按首发一大刚好达标自动反算，公式与「一气首大常用反算公式」一致；也可以直接在首页计算器里填好车辆与氮气规格后改任意一项，让另一项自动联动。' },
    { q: '为什么装了增益装置就不能选反制和赋能？', a: '单人竞速、组队竞速、巅峰赛是增益装置适用模式：装备装置后没有对手反制、赋能和队友辅助，页面会自动锁定并清空对应项，所以装置充能不再乘 0.82 或 1.05，也没有辅助核心的 1.3 倍。' },
    { q: '缺一不可和复苏怎么算？', a: '缺一不可在满反下「己方完美」+0.8%/秒 × 0.82 = 0.656%/秒、「敌非完美」+1.2%/秒 × 0.82 = 0.984%/秒，两边同时吃满为 1.64%/秒，按整数秒计；复苏之泉在未超 260km/h 或耐久低于 25% 时触发，5 秒 × 2.5%/秒 = 12.5%，满反后 10.25%/次。二者都只受反制影响，不受充能效率影响。' },
    { q: '车型详情页能看到哪些额外内容？', a: '每辆正式车都有独立详情页：除原技能与数值面板、Lv.1 → Lv.10 成长和技能词条释义气泡外，有官方演示视频的大招 / SP 技能可点击封面原地播放（不点播不加载视频），有官方分享图的车辆还可在车厂故事卡右侧查看并打开灯箱大图，另含出厂日期、S 型平衡性调整历史、获取途径与品级标签。' }
  ];

  const jsonLd = jsonLdScript({
    '@context': 'https://schema.org',
    '@graph': [
      breadcrumbSchema([
        { name: '首页', url: `${SITE}/` },
        { name: '使用指南与百科', url: canonical }
      ]),
      {
        '@type': 'Article',
        '@id': `${canonical}#article`,
        headline: title,
        description,
        inLanguage: 'zh-CN',
        datePublished: datePublished,
        dateModified: LAST_MOD,
        mainEntityOfPage: { '@type': 'WebPage', '@id': canonical },
        image: SHARE_IMAGE,
        author: { '@type': 'Person', name: 'Vanem', url: AUTHOR_URL },
        publisher: { '@type': 'Organization', name: '王牌竞速计算器', url: `${SITE}/` }
      },
      {
        '@type': 'FAQPage',
        '@id': `${canonical}#faq`,
        mainEntity: guideFaq.map((item) => ({
          '@type': 'Question',
          name: item.q,
          acceptedAnswer: { '@type': 'Answer', text: item.a }
        }))
      }
    ]
  });

  const chargeFormulaRows = [
    ['起步基础充能', '直接相加', '开局起步基础充能不受反制与充能效率影响（部分至尊芯片开局给予的能量仍受反制与充能效率影响）。'],
    ['芯片先机', '先机% × (1 − 反制%)', '只受反制影响，不受充能效率影响；满反（18%）时按 × 0.82 计算。'],
    ['氮气充能（含汇能）', '[基础氮气 × 规格系数 × (1 + 汇能%) + 专精额外充能 × 规格系数 + 其他单发附加] × (1 − 反制%) × 充能效率', '汇能作用于氮气基础充能（即基础氮气 + 基础氮气 × 汇能%）；规格系数：1×5/1×6 = 1.0，2×2/2×2.5/2×3 = 0.5，3×2 = 1/3；受反制和充能效率影响。'],
    ['团魂（队友辅助）', '基础辅助充能 × 辅助核心系数 × (1 + 团魂%) × (1 − 反制%) × 充能效率', '仅用于队友给你的辅助充能（辅助位吃不到队友给的团魂）；带「辅助核心」时系数为 1.3，否则为 1.0。'],
    ['团魂（充能 / 超级充能装置）', '34% 或 48% × (1 + 团魂%)', '装置模式下没有辅助核心（不乘 1.3），也没有对手反制、赋能和队友辅助（若无其他芯片效率加成，充能效率为 1.0；带芯片效率时再乘充能效率）。'],
    ['防御系数（反制）', '1 − 反制%', '满反 18% 时为 0.82；无反制时为 1.0。'],
    ['充能效率', '基础效率 + 额外效率 + 芯片效率 − 效率降低', '没带「拒绝溢出」基础为 1.00，带上「拒绝溢出」基础为 1.05。']
  ];

  const chargeRefRows = [
    ['专精地图额外 10%（原始值 → 满反值）', '1×5/1×6：10% → 8.2%', '2×2 / 2×2.5 / 2×3：5% → 4.1%；3×2：3.333% → 2.733%。受反制和充能效率影响。代入主公式括号内时用原始值，不要把满反值再乘 0.82。'],
    ['充能 / 超级充能装置', '基础 34% / 48%', '吃团魂。装置模式下反制与赋能被锁定关闭，所以不乘 0.82 也不乘 1.05；没有辅助核心、反制、赋能与队友辅助，带芯片效率时再乘充能效率。例：充能装置 34% + 20% 团魂 = 34% × (1 + 20%) = 40.8%；超级充能装置 48% + 20% 团魂 = 48% × (1 + 20%) = 57.6%。'],
    ['不受团魂影响的例外', '固定值 / 改阈值', '循环装置每次用氮固定 +13%；「补满一管」固定 +100%；加速装置只把首个大招释放阈值降到 80%。'],
    ['缺一不可（满反，己方完美 / 敌非完美）', '己方完美 0.656%/秒；敌非完美 0.984%/秒', '己方完美 +0.8%/秒 × 0.82 = 0.656%/秒；敌非完美 +1.2%/秒 × 0.82 = 0.984%/秒；两边吃满 1.64%/秒（按整数秒计，受反制影响，不受充能效率影响）。'],
    ['复苏之泉（满反）', '10.25% / 次', '触发前提：未超 260km/h 或耐久低于 25%，5 秒 × 2.5%/秒 = 12.5%，× 0.82 = 10.25%（受反制影响，不受充能效率影响）。'],
    ['节奏赋能（满反）', '4% × 0.82 = 3.28% / 次', '每 4 秒内使用至少 3 次涡轮、氮气或大招触发 1 次，只受反制影响，不受充能效率影响。'],
    ['能源回收（满反）', '10% × 0.82 = 8.2% / 次', '每次使用大招获得 10%，只受反制影响，不受充能效率影响。'],
    ['花信风（满反 + 拒绝溢出）', '7% × 0.82 × 1.05 = 6.027% / 次', '开局时和每 10 秒获得 7%，受反制和充能效率影响。']
  ];

  const formulaRows = [
    ['每次开大消耗', '固定 100%', '每次释放大招都会清空一整管能量，与阈值无关。'],
    ['能否释放', '当前能量 ≥ 阈值', '阈值可为 100%、90%、80%、66% 等，取决于车辆、芯片与赋能。'],
    ['带入下一大的溢出', 'max(0, 攒到的能量 − 100)', '降低大招阈值的芯片不会把阈值以上未消耗的能量留在手里，不会虚增溢出。'],
    ['大招实际时长', '基础时长 × (阈值 ÷ 100)', '阈值降低时，大招时长会按同一比例缩短（如阈值 80%，时长按 80% 算）。'],
    ['反制干扰', '防御系数 = 1 − 反制%', '受反制影响的充能项乘以防御系数；受效率影响的充能项再乘以充能效率。']
  ];

  const nitroRows = [
    ['1×5', '1 × 5 氮气', '1.0', '×1.0', '比例基准，页面默认输入 5.0 秒'],
    ['1×6', '1 × 6 氮气', '1.2', '×1.0', '选车数据中的 nitro_duration 对应此规格'],
    ['2×2', '2 × 2 氮气', '0.4', '×0.5', '双段氮气，单发能量按基础值一半计'],
    ['2×3', '2 × 3 氮气', '0.6', '×0.5', '双段氮气，时长按比例同步'],
    ['2x25', '2 × 2.5 氮气', '0.5', '×0.5', '双段 2.5 秒氮气规格（站内代号 2x25）'],
    ['3×2', '3 × 2 氮气', '0.4', '×1/3', '三段氮气，单发能量按基础值三分之一计']
  ];

  const talentGroups = [];
  const seenTypes = new Set();
  for (const type of TALENT_TYPE_ORDER) {
    const items = talents.filter((t) => t.typeLabel === type);
    if (items.length) {
      talentGroups.push({ type, items });
      seenTypes.add(type);
    }
  }
  for (const talent of talents) {
    if (!seenTypes.has(talent.typeLabel)) {
      const items = talents.filter((t) => t.typeLabel === talent.typeLabel);
      talentGroups.push({ type: talent.typeLabel, items });
      seenTypes.add(talent.typeLabel);
    }
  }

  const tocItems = [
    { href: '#sec-tracks', num: '01', label: '三轨测算' },
    { href: '#sec-modes', num: '02', label: '三种模式' },
    { href: '#sec-charge-formula', num: '03', label: '先机/汇能/团魂公式' },
    { href: '#sec-formula', num: '04', label: '大招消耗口径' },
    { href: '#sec-nitro', num: '05', label: '六种氮气' },
    { href: '#sec-chips', num: '06', label: '特殊芯片' },
    { href: '#sec-talents', num: '07', label: '赋能矩阵' },
    { href: '#sec-faq', num: '08', label: '使用步骤与问答' }
  ];

  const html = `
${breadcrumbHtml([{ name: '首页', href: 'index.html' }, { name: '使用指南与百科' }])}
<section class="hero hero-showcase">
  <div class="hero-bg-layer" aria-hidden="true">
    ${iconImgHtml('ui/hero-guide-bg.jpg', { root: '', cls: 'hero-bg-photo is-carbon', eager: true, decorative: true })}
    <span class="hero-bg-scrim"></span>
  </div>
  <div class="hero-inner">
    <div class="eyebrow">${ICONS.book} GUIDE · 使用指南与百科</div>
    <h1>王牌竞速计算器使用指南与全量百科</h1>
    <p class="lead">三轨测算原理 · 芯片槽位 · 四大派系赋能字典</p>
    <div class="meta-row">
      <span class="pill is-acc">${ICONS.car} ${cars.length} 辆赛车</span>
      <span class="pill">${ICONS.chip} ${SPECIAL_CHIPS.length} 颗已实装特殊芯片</span>
      ${UPCOMING_CHIPS.length ? `<span class="pill" data-upcoming-chips-pill>即将上线 ${UPCOMING_CHIPS.length} 颗芯片</span>` : ''}
      <span class="pill">${ICONS.energy} ${talents.length} 项赋能</span>
    </div>
    <div class="cta-row">
      <a class="cta-btn is-primary" href="index.html">${ICONS.calc}返回计算器</a>
      <a class="cta-btn" href="cars/index.html">${ICONS.car}全部赛车目录</a>
    </div>
  </div>
</section>

<nav id="guideToc" class="guide-toc" aria-label="本页章节目录">
  <div class="seo-sticky-scroll">
    ${tocItems.map((item, idx) => `<a class="guide-toc-link${idx === 0 ? ' is-active' : ''}" href="${item.href}"><span>${esc(item.label)}</span></a>`).join('\n    ')}
  </div>
</nav>

<section id="sec-tracks" class="section" data-reveal>
  <div class="section-head">
    <h2>一、三轨并行测算原理</h2>
  </div>
  <div class="grid-3">
    <article class="card">
      <div class="card-title-row"><span class="step-badge">01</span><h3>首发一大（开局一大）</h3></div>
      <p>判定<strong>起步固定充能</strong>、首发氮气与各种额外自充能否达到大招释放阈值；先机与汇能可双向联动反算，辅助位、单刷车通用。</p>
    </article>
    <article class="card">
      <div class="card-title-row"><span class="step-badge">02</span><h3>后续大招循环</h3></div>
      <p>判定大招持续期内释放氮气、被动自充与增益产出能否回满。卡片默认开启<strong>带入首发溢出能量</strong>（刷新页面后默认恢复开启），关闭后可按纯循环从头计算。</p>
    </article>
    <article class="card">
      <div class="card-title-row"><span class="step-badge">03</span><h3>开局三大连发（三大连发）</h3></div>
      <p>一大溢出带进二大、二大溢出带进三大；每大期间产出沿用后续循环设置，并整合特殊芯片在释放大招时的即时产出，用于定位断档点与最少芯片需求。</p>
    </article>
  </div>
</section>

<section id="sec-modes" class="section" data-reveal>
  <div class="section-head">
    <h2>二、三种计算模式</h2>
  </div>
  <div class="grid-3">
    <article class="card">
      <div class="card-title-row">${ICONS.calc}<h3>先机汇能</h3></div>
      <p><strong>适用：</strong>辅助车、单刷车。<br><strong>逻辑：</strong>先机与汇能联动，改动其中一项会自动反算另一项；测算开局能否一大、后续大招能否无限循环。</p>
    </article>
    <article class="card">
      <div class="card-title-row">${ICONS.car}<h3>团魂获能</h3></div>
      <p><strong>适用：</strong>组队排位中接收队友能量的非辅助位赛车（辅助位吃不到队友给的团魂能量）。<br><strong>逻辑：</strong>团魂、先机、汇能填在一处；能量来源在<strong>增益装置</strong>与<strong>队友辅助</strong>之间二选一，并并入首发与循环判定。单人竞速、组队竞速、巅峰赛是增益装置适用模式：装备装置后没有对手反制、赋能和队友辅助，页面会自动锁定并清空对应项。</p>
    </article>
    <article class="card">
      <div class="card-title-row">${ICONS.energy}<h3>辅助供能</h3></div>
      <p><strong>适用：</strong>想计算自己开辅助车能给队友多少能量的玩家。<br><strong>逻辑：</strong>选择一辆辅助车后自动读取其辅助充能（单次 / 每秒 / 每氮 / 补满一管），再结合队友团魂、充能效率与反制，算出队友实收能量。</p>
    </article>
  </div>
</section>

<section id="sec-charge-formula" class="section" data-reveal>
  <div class="section-head">
    <h2>三、芯片先机、汇能与团魂计算公式</h2>
    <p>先记住三条总规律：<strong>开局起步基础充能不受反制与充能效率影响（部分至尊芯片开局给予的能量仍受反制与充能效率影响）</strong>；<strong>先机只受反制影响，不受充能效率影响</strong>；<strong>氮气充能、专精充能和受团魂加成的辅助充能，同时受反制和充能效率影响</strong>。</p>
  </div>
  <div class="card">
    <div class="table-wrap">
      <table class="data-table table-stack">
        <thead><tr><th>项目</th><th>计算公式</th><th>规则说明</th></tr></thead>
        <tbody>
          ${chargeFormulaRows.map((row) => `<tr>
            <td data-label="项目"><strong>${esc(row[0])}</strong></td>
            <td data-label="计算公式"><span class="formula-pill">${esc(row[1])}</span></td>
            <td data-label="规则说明">${esc(row[2])}</td>
          </tr>`).join('\n          ')}
        </tbody>
      </table>
    </div>
    <div class="note-box"><strong>汇能与先机举例（1×6 氮气、基础氮气充能 45%、汇能 34.87%、先机 3.8%）：</strong><br>• 芯片汇能提供的额外氮气充能 = 45% × 34.87% = <strong>15.6915%</strong>，加回基础值后为 45% + 15.6915% = <strong>60.6915%</strong>；<br>• 满反（18%，×0.82）：(45% + 45% × 34.87%) × 0.82 = <strong>49.767%</strong>；<br>• 满反 + 专精地图（+10%）+ 拒绝溢出（×1.05）：(45% + 45% × 34.87% + 10%) × 0.82 × 1.05 = <strong>60.8654%</strong>；<br>• 先机满反后：3.8% × 0.82 = <strong>3.116%</strong>（不受拒绝溢出影响）。</div>
    <div class="note-box"><strong>一气首大常用反算公式（以满反 0.82、拒绝溢出 1.05、专精地图 10%、花信风 7% 为例，没带的项去掉）：</strong><br>前提：首大前 1 个氮气、1×5/1×6 规格、花信风触发 1 次，且不含其他额外充能/节奏/芯片加成；计算时百分数统一按小数代入（如 37.5% 写作 0.375）。<br>• 所需汇能% = [(1 − 起步充能 − (0.10 + 0.07) × 0.82 × 1.05 − 先机 × 0.82) ÷ (氮气基础充能 × 0.82 × 1.05) − 1] × 100<br>• 所需先机% = [1 − 起步充能 − (氮气基础充能 × (1 + 汇能) + 0.10 + 0.07) × 0.82 × 1.05] ÷ 0.82 × 100<br>例如起步充能 = 0.375、氮气基础充能 = 0.375、汇能 = 0 时，算出所需先机 ≈ <strong>18.995%</strong>（计算器界面按 0.1 向上取整显示 <strong>19.0%</strong>）。日常配装直接在首页计算器里改任意一项，其余项会自动反算。</div>
  </div>
  <div class="card calc-subsection">
    <div class="card-title-row">${ICONS.energy}<h3>团魂、装置与常用赋能参考值</h3></div>
    <div class="table-wrap">
      <table class="data-table table-stack">
        <thead><tr><th>项目</th><th>常见数值</th><th>计算要点与举例</th></tr></thead>
        <tbody>
          ${chargeRefRows.map((row) => `<tr>
            <td data-label="项目"><strong>${esc(row[0])}</strong></td>
            <td data-label="常见数值"><span class="formula-pill">${esc(row[1])}</span></td>
            <td data-label="计算要点与举例">${esc(row[2])}</td>
          </tr>`).join('\n          ')}
        </tbody>
      </table>
    </div>
    <div class="note-box"><strong>队友辅助举例：</strong>队友单次基础充能 25%、带辅助核心（×1.3）、你有 20% 团魂、满反（×0.82）、无拒绝溢出 → 25% × 1.3 × (1 + 20%) × 0.82 = <strong>31.98%</strong>。</div>
  </div>
</section>

<section id="sec-formula" class="section" data-reveal>
  <div class="section-head">
    <h2>四、能量消耗口径：每次开大固定清空 100%</h2>
    <p>这是全站最重要的计算口径：阈值只决定“能不能放”，绝不决定“放完剩多少”。</p>
  </div>
  <div class="card">
    <div class="table-wrap">
      <table class="data-table table-stack">
        <thead><tr><th>项目</th><th>口径与公式</th><th>说明</th></tr></thead>
        <tbody>
          ${formulaRows.map((row) => `<tr>
            <td data-label="项目"><strong>${esc(row[0])}</strong></td>
            <td data-label="口径与公式"><span class="formula-pill">${esc(row[1])}</span></td>
            <td data-label="说明">${esc(row[2])}</td>
          </tr>`).join('\n          ')}
        </tbody>
      </table>
    </div>
    <div class="note-box"><strong>降低阈值芯片举例：</strong>猫眠梦之芯（90%，猫眠梦 66%）、墨染：修竹（80%）、至美：羞花（88%）都只是降低释放门槛，每次开大仍固定消耗 100% 能量；大招时长则按阈值比例折算。</div>
  </div>
</section>

<section id="sec-nitro" class="section" data-reveal>
  <div class="section-head">
    <h2>五、六种氮气规格换算</h2>
    <p>切换规格时，页面按固定比例同步六种氮气时长，并按规格折算单发氮气能量。选车时数据中的 nitro_duration 对应 1×6 规格。</p>
  </div>
  <div class="card">
    <div class="table-wrap">
      <table class="data-table table-stack">
        <thead><tr><th>规格</th><th>页面名称</th><th>时长比例</th><th>单发能量折算</th><th>说明</th></tr></thead>
        <tbody>
          ${nitroRows.map((row) => `<tr>
            <td data-label="规格"><strong>${esc(row[0])}</strong></td>
            <td data-label="页面名称">${esc(row[1])}</td>
            <td data-label="时长比例"><span class="formula-pill">${esc(row[2])}</span></td>
            <td data-label="单发能量折算"><span class="formula-pill">${esc(row[3])}</span></td>
            <td data-label="说明" class="muted">${esc(row[4])}</td>
          </tr>`).join('\n          ')}
        </tbody>
      </table>
    </div>
  </div>
</section>

<section id="sec-chips" class="section" data-reveal>
  <div class="section-head">
    <h2>六、已实装特殊芯片说明</h2>
    <p>特殊芯片按车辆真实芯片槽位装配：核心芯片独占核心槽，V 型槽数量决定可装配的特殊芯片数量；标注受反制与充能效率影响的效果会按全局系数折算。未上线芯片仅以「即将上线」占位展示，不参与当前测算。</p>
  </div>
  <div class="chip-grid">
    ${SPECIAL_CHIPS.map((chip) => `<article class="item-card">
      <div class="item-media">
        ${iconImgHtml(chip.icon, { root: '', cls: 'item-icon-img', alt: `${chip.name} 芯片图标`, decorative: false })}
      </div>
      <div class="item-main">
        <div class="item-head"><h3>${esc(chip.name)}</h3><span class="item-sub">${esc(chip.en)}</span></div>
        <div class="meta-row"><span class="badge is-acc">${esc(chip.category)}</span><span class="badge">${esc(chip.limit)}</span></div>
        <p class="item-desc">${esc(chip.desc)}</p>
      </div>
    </article>`).join('\n    ')}
  </div>
  ${UPCOMING_CHIPS.length ? `<div class="chip-soon-head">
    <h3>即将上线芯片</h3>
    <span class="badge is-soon" data-upcoming-chips-count>即将上线 ${UPCOMING_CHIPS.length} 颗</span>
  </div>
  <div class="chip-grid" data-upcoming-chips-grid>
    ${UPCOMING_CHIPS.map((chip) => `<article class="item-card is-coming-soon" data-chip-id="${esc(chip.id)}">
      <div class="item-media">
        ${iconImgHtml(chip.icon, { root: '', cls: 'item-icon-img', alt: `${chip.name} 芯片图标`, decorative: false })}
      </div>
      <div class="item-main">
        <div class="item-head"><h3>${esc(chip.name)}</h3><span class="item-sub">${esc(chip.en)}</span></div>
        <div class="meta-row"><span class="badge is-acc">${esc(chip.category)}</span><span class="badge is-soon">即将上线</span></div>
        <p class="item-desc">${esc(chip.desc)}</p>
      </div>
    </article>`).join('\n    ')}
  </div>` : ''}
</section>

<section id="sec-talents" class="section" data-reveal>
  <div class="section-head">
    <h2>七、赋能矩阵完整列表</h2>
    <p>赋能分为创造、防御、战斗、能量四大派系，支持同时装配 1 个核心赋能与 1 个次要赋能，同系互斥；标记「参与测算」的赋能效果会实时并入能量流计算。</p>
  </div>
  ${talentGroups.map((group) => {
    const fSlug = FACTION_SLUG[group.type] || 'create';
    return `<div class="talent-group" data-faction="${esc(fSlug)}">
    <h3 class="talent-group-head">${esc(group.type)}派系 <span class="badge">${group.items.length} 项</span></h3>
    <div class="talent-grid">
      ${group.items.map((talent) => `<article class="item-card talent-card" data-faction="${esc(fSlug)}">
        <div class="item-media">
          ${iconImgHtml(`talents/${talent.icon}.png`, { root: '', cls: 'item-icon-img', alt: `${talent.name} 赋能图标`, decorative: false })}
        </div>
        <div class="item-main">
          <div class="item-head"><h3>${esc(talent.name)}</h3><span class="item-sub">${esc(talent.nameEn || '')}</span></div>
          <div class="meta-row">
            <span class="badge">${esc(talent.typeLabel)}</span>
            ${talent.is_sp ? '<span class="badge is-sp">SP 技能</span>' : ''}
            ${talent.is_calc ? '<span class="badge is-calc">参与测算</span>' : ''}
          </div>
          <p class="item-desc">${htmlText(talent.desc)}</p>
        </div>
      </article>`).join('\n      ')}
    </div>
  </div>`;
  }).join('\n  ')}
</section>

<section id="sec-faq" class="section" data-reveal>
  <div class="section-head">
    <h2>八、使用步骤与常见问答</h2>
  </div>
  <div class="grid-2">
    <article class="card">
      <div class="card-title-row">${ICONS.check}<h3>四步完成测算</h3></div>
      <p><strong>1.</strong> 选择赛车，自动填充大招阈值、起步与氮气基础充能、氮气/大招时长与额外自充参数。<br><strong>2.</strong> 选择「先机汇能 / 团魂获能 / 辅助供能」模式。<br><strong>3.</strong> 装配对应孔型芯片与赋能，填写反制干扰、氮气次数与触发次数。<br><strong>4.</strong> 查看首发一大、后续大招循环与三大连发结果，并按需分享配置。</p>
    </article>
    <div class="card">
      <div class="card-title-row">${ICONS.shield}<h3>本页常见问题</h3></div>
      ${faqListHtml(guideFaq)}
    </div>
  </div>
  <div class="cta-row">
    <a class="cta-btn is-primary" href="index.html">${ICONS.calc}返回首页开始测算</a>
    <a class="cta-btn" href="cars/index.html">${ICONS.car}查看全赛车参数目录</a>
  </div>
</section>
`;

  return renderPage({
    title,
    description,
    keywords,
    canonical,
    navActive: 'guide',
    root: '',
    body: {
      jsonLd,
      html
    }
  });
}

function buildCarsIndexPage(cars, carWiki = {}, upcomingCars = []) {
  const title = '全赛车目录 - 王牌竞速芯片槽位与出厂充能参数';
  const description = '王牌竞速全部正式上线赛车的芯片槽位、品质、定位、专精与出厂充能参数目录：涵盖竞速位、辅助位、干扰位、天平位，可直达每辆车的独立参数页与在线芯片计算器；即将上线新车以脱敏占位预告。';
  const canonical = `${SITE}/cars/`;
  const keywords = '王牌竞速赛车目录,王牌竞速全车辆,芯片槽位,赛车参数,王牌竞速芯片计算器,竞速位,辅助位,干扰位,天平位,Ace Racer Calc';

  const orderedCars = sortCars(cars);
  const posStats = [];
  for (const position of CAR_POSITION_ORDER) {
    const count = orderedCars.filter((car) => car.position === position).length;
    if (count) posStats.push({ position, count });
  }
  for (const car of orderedCars) {
    if (!CAR_POSITION_ORDER.includes(car.position) && !posStats.some((p) => p.position === car.position)) {
      const count = orderedCars.filter((item) => item.position === car.position).length;
      posStats.push({ position: car.position || '其他', count });
      CAR_POSITION_ORDER.push(car.position);
    }
  }

  const jsonLd = jsonLdScript({
    '@context': 'https://schema.org',
    '@graph': [
      breadcrumbSchema([
        { name: '首页', url: `${SITE}/` },
        { name: '赛车目录', url: canonical }
      ]),
      {
        '@type': 'CollectionPage',
        '@id': `${canonical}#collection`,
        name: title,
        url: canonical,
        description,
        inLanguage: 'zh-CN',
        isPartOf: { '@type': 'WebSite', name: '王牌竞速计算器', url: `${SITE}/` },
        mainEntity: {
          '@type': 'ItemList',
          numberOfItems: orderedCars.length,
          itemListElement: orderedCars.map((car, index) => ({
            '@type': 'ListItem',
            position: index + 1,
            name: `王牌竞速${car.name}芯片计算与大招能量参数`,
            url: `${SITE}/cars/${car.id}.html`
          }))
        }
      }
    ]
  });

  const html = `
${breadcrumbHtml([{ name: '首页', href: '../index.html' }, { name: '赛车目录' }])}
<section class="hero hero-showcase">
  <div class="hero-bg-layer" aria-hidden="true">
    ${iconImgHtml('ui/hero-cars-bg.jpg', { root: '../', cls: 'hero-bg-photo is-garage', eager: true, decorative: true })}
    <span class="hero-bg-scrim"></span>
  </div>
  <div class="hero-inner">
    <div class="eyebrow">${ICONS.car} CARS · 赛车目录</div>
    <h1>王牌竞速全赛车目录</h1>
    <p class="lead">全量正式赛车原技能、芯片槽位与充能档案</p>
    <div class="meta-row">
      ${posStats.map((stat) => {
        const posKey = POS_ICON_KEY[stat.position];
        return `<span class="pill">${posKey ? iconImgHtml(posKey, { root: '../', cls: 'pill-icon-img' }) : ICONS.car} ${esc(stat.position)} ${stat.count} 辆</span>`;
      }).join('\n      ')}
      ${upcomingCars.length ? `<span class="pill">即将上线 ${upcomingCars.length} 辆</span>` : ''}
    </div>
    <div class="cta-row">
      <a class="cta-btn is-primary" href="../index.html">${ICONS.calc}前往王牌竞速计算器</a>
      <a class="cta-btn" href="../guide.html">${ICONS.book}查看使用指南与百科</a>
    </div>
  </div>
</section>

<section class="dir-toolbar" aria-label="赛车多维筛选">
  <div class="dir-search-row">
    <div class="dir-search-wrap">
      ${ICONS.search}
      <input id="dirSearch" class="dir-search-input" type="search" placeholder="搜索车名、英文名、拼音、ID、品级或获取方式（例如：神剑 / sjh / 10022 / 盲盒）" aria-label="搜索赛车">
    </div>
    <div class="dir-status-group">
      <button id="dirFilterToggle" class="dir-filter-toggle" type="button" aria-expanded="false" aria-controls="dirFilterPanel">
        ${ICONS.filter}
        <span>筛选</span>
        <span id="dirActiveBadge" class="dir-active-badge" hidden>0</span>
      </button>
      <span id="dirCount" class="dir-count">全部 ${cars.length + upcomingCars.length} 辆</span>
      <button id="dirResetBtn" class="dir-reset-btn" type="button" hidden><span class="seo-label-full">重置筛选</span><span class="seo-label-short">重置</span></button>
    </div>
  </div>
  <div id="dirFilterPanel" class="dir-filter-panel" hidden>
    <div class="dir-filter-rows">
    <div class="dir-filter-row">
      <span class="dir-filter-label">定位</span>
      <div class="filter-pill-group">
        <button class="filter-pill is-active" type="button" data-filter-group="pos" data-filter-val="" aria-pressed="true">全部</button>
        ${CAR_POSITION_ORDER.map((pos) => `<button class="filter-pill" type="button" data-filter-group="pos" data-filter-val="${esc(pos)}" aria-pressed="false">${esc(pos)}</button>`).join('')}
      </div>
    </div>
    <div class="dir-filter-row">
      <span class="dir-filter-label">品质</span>
      <div class="filter-pill-group">
        <button class="filter-pill is-active" type="button" data-filter-group="qual" data-filter-val="" aria-pressed="true">全部</button>
        <button class="filter-pill" type="button" data-filter-group="qual" data-filter-val="legend" aria-pressed="false">传说</button>
        <button class="filter-pill" type="button" data-filter-group="qual" data-filter-val="epic" aria-pressed="false">史诗</button>
        <button class="filter-pill" type="button" data-filter-group="qual" data-filter-val="rare" aria-pressed="false">稀有</button>
        <button class="filter-pill" type="button" data-filter-group="qual" data-filter-val="common" aria-pressed="false">普通</button>
      </div>
    </div>
    <div class="dir-filter-row">
      <span class="dir-filter-label">专精</span>
      <div class="filter-pill-group">
        <button class="filter-pill is-active" type="button" data-filter-group="spec" data-filter-val="" aria-pressed="true">全部</button>
        <button class="filter-pill" type="button" data-filter-group="spec" data-filter-val="城市" aria-pressed="false">城市</button>
        <button class="filter-pill" type="button" data-filter-group="spec" data-filter-val="山路" aria-pressed="false">山路</button>
        <button class="filter-pill" type="button" data-filter-group="spec" data-filter-val="场地" aria-pressed="false">场地</button>
      </div>
    </div>
    <div class="dir-filter-row">
      <span class="dir-filter-label">槽位</span>
      <div class="filter-pill-group">
        <button class="filter-pill is-active" type="button" data-filter-group="vslot" data-filter-val="" aria-pressed="true">全部</button>
        <button class="filter-pill" type="button" data-filter-group="vslot" data-filter-val="dual" aria-pressed="false">仅双 V 槽</button>
      </div>
    </div>
    </div>
  </div>
</section>

<div id="carDirectoryRoot">
  ${upcomingCars.length ? `<section class="car-group car-group-soon">
    <div class="car-group-head">
      <div class="car-group-head-left">
        <span class="group-pos-icon" aria-hidden="true">${ICONS.clock}</span>
        <h2>即将上线 <span class="pill car-group-count">${upcomingCars.length} 辆</span></h2>
      </div>
    </div>
    <div class="car-grid">
      ${upcomingCars.map((car) => upcomingCarCardHtml(car, { root: '../' })).join('\n      ')}
    </div>
  </section>
  ` : ''}<section class="car-group">
    <div class="car-group-head">
      <div class="car-group-head-left">
        <span class="group-pos-icon" aria-hidden="true">${ICONS.car}</span>
        <h2>全部赛车 <span class="pill car-group-count">${orderedCars.length} 辆</span></h2>
      </div>
    </div>
    <div class="car-grid">
      ${orderedCars.map((car) => carCardHtml(car, { root: '../', wiki: carWiki?.[String(car.id)] })).join('\n      ')}
    </div>
  </section>
  <div id="dirEmpty" class="dir-empty" hidden>
    <p>没有找到符合当前筛选条件的正式上线赛车。</p>
    <button id="dirEmptyResetBtn" class="dir-reset-btn" type="button">清空条件显示全部</button>
  </div>
</div>

<section class="section" data-reveal>
  <div class="card">
    <div class="card-title-row">${ICONS.book}<h3>参数口径说明</h3></div>
    <p>起步充能 = min(100, (ace_charge + init_ratio) / 100)，单次氮气充能 = ace_charge / 100；页面展示的「起步能量」= 起步充能 + 起步额外充能（ult_charge_first，没有则为 0），与计算器选车自动填充口径完全一致（额外充能在详情页小字拆分显示）；大招阈值只决定能否释放，每次开大固定清空 100% 能量。所有正式车数据均读取自仓库正式车辆数据库 car-database.js，不含虚构数值；未上线预告车仅以脱敏占位展示，不含定位、品质、充能等未公开数值，也不生成独立详情页与站点地图条目。</p>
  </div>
</section>
`;

  return renderPage({
    title,
    description,
    keywords,
    canonical,
    navActive: 'cars',
    root: '../',
    body: { jsonLd, html }
  });
}

function buildCarPage(car, allCars, wikiData, carById, globalTagMap, carWiki = {}) {
  const wiki = wikiData || {};
  const tags = Array.isArray(wiki.tags) ? wiki.tags : [];
  const tagMap = Object.create(null);
  for (const tag of tags) {
    if (tag && tag.text && !(tag.text in tagMap)) tagMap[tag.text] = tag.desc || '';
  }
  const releaseDate = typeof wiki.releaseDate === 'string' ? wiki.releaseDate.trim() : '';
  const releaseBadgeText = releaseDate
    ? (releaseDate === '开服首发' ? '开服上线' : `${releaseDate} 出厂`)
    : '';
  const obtain = Array.isArray(wiki.obtain) ? wiki.obtain : [];
  const obtainPillsHtml = obtain.map((item) => {
    const icon = item.icon
      ? iconImgHtml(`obtain/${item.icon}.png`, { root: '../', cls: 'acquire-pill-ico', alt: '', decorative: true })
      : '';
    const inner = `${icon}<span>${esc(item.label)}</span>`;
    return item.desc
      ? `<button type="button" class="pill car-acquire-pill" data-tip="${formatTipAttr(item.desc)}" aria-expanded="false">${inner}</button>`
      : `<span class="pill car-acquire-pill">${inner}</span>`;
  }).join('\n      ');
  const m = carMetrics(car);
  const title = `${car.name} - 王牌竞速芯片计算与大招能量参数`;
  const description = `王牌竞速${car.name}（${car.name_en || car.id}）芯片计算与大招能量参数：${car.quality}${car.position}，${car.specialization}专精，芯片槽 ${car.chip_slots || '—'}，大招阈值 ${pct(car.ult_threshold)}，起步能量 ${m.startEnergy}，单次氮气充能 ${m.nitroCharge}，氮气时长 ${sec(car.nitro_duration)}，大招时长 ${sec(car.ult_duration)}。`;
  const canonical = `${SITE}/cars/${car.id}.html`;
  const keywords = `王牌竞速${car.name},${car.name}芯片,${car.name}大招能量,${car.name}芯片槽,王牌竞速芯片计算器,${car.position},${car.quality},${car.specialization}`;
  const faqs = makeCarFaqs(car);
  const traits = carTraits(car);
  const samePos = sortCars(allCars.filter((item) => item.position === car.position && item.id !== car.id)).slice(0, 6);

  const jsonLd = jsonLdScript({
    '@context': 'https://schema.org',
    '@graph': [
      breadcrumbSchema([
        { name: '首页', url: `${SITE}/` },
        { name: '赛车目录', url: `${SITE}/cars/` },
        { name: `王牌竞速${car.name}`, url: canonical }
      ]),
      {
        '@type': 'WebPage',
        '@id': `${canonical}#webpage`,
        url: canonical,
        name: title,
        description,
        inLanguage: 'zh-CN',
        dateModified: LAST_MOD,
        isPartOf: {
          '@type': 'CollectionPage',
          name: '王牌竞速全赛车芯片槽位与出厂充能参数目录',
          url: `${SITE}/cars/`
        },
        about: {
          '@type': 'Thing',
          name: `王牌竞速${car.name}`,
          description: `${car.name} 是《王牌竞速》${car.quality}${car.position}赛车，${car.specialization}专精。`
        }
      },
      {
        '@type': 'FAQPage',
        '@id': `${canonical}#faq`,
        mainEntity: faqs.map((item) => ({
          '@type': 'Question',
          name: item.q,
          acceptedAnswer: { '@type': 'Answer', text: item.a }
        }))
      }
    ]
  });

  const assistValue = car.assist_charge === null || car.assist_charge === undefined
    ? null
    : car.assist_kind === 'full'
      ? '补满一管'
      : car.assist_kind === 'per_sec'
        ? `${fmt(car.assist_charge)}% / 秒`
        : car.assist_kind === 'per_nitro'
          ? `${fmt(car.assist_charge)}% / 氮气`
          : `${fmt(car.assist_charge)}%${assistHits(car) > 1 ? ` × ${assistHits(car)}` : ''}`;

  const spValue = car.sp_charge !== null && car.sp_charge !== undefined
    ? `+${fmt(car.sp_charge)}%`
    : car.has_sp
      ? '自带 SP'
      : null;

  const customValue = car.custom_charge !== null && car.custom_charge !== undefined
    ? `${fmt(car.custom_charge)}%${car.custom_charge_every ? `（每 ${car.custom_charge_every} 次）` : ''}`
    : null;

  const extraTraitCards = [
    { label: '起步额外充能', val: car.ult_charge_first !== null && car.ult_charge_first !== undefined ? plusPct(car.ult_charge_first) : null },
    { label: '氮气自充能', val: car.nitro_charge !== null && car.nitro_charge !== undefined ? plusPct(car.nitro_charge) : null },
    { label: '大招自充能', val: car.ult_charge_loop !== null && car.ult_charge_loop !== undefined ? plusPct(car.ult_charge_loop) : null },
    { label: '每秒自充能', val: car.per_sec_charge !== null && car.per_sec_charge !== undefined ? `+${fmt(car.per_sec_charge)}%/s` : null },
    { label: 'SP 自充能', val: spValue },
    { label: '条件触发自充能', val: customValue },
    { label: '辅助给能', val: assistValue }
  ];
  const populatedExtras = extraTraitCards.filter((item) => item.val !== null);
  const emptyExtras = extraTraitCards.filter((item) => item.val === null).map((item) => item.label);

  const vCount = (String(car.chip_slots || '').match(/V/gi) || []).length;
  const exclusiveChips = SPECIAL_CHIPS.filter((c) => Array.isArray(c.cars) && c.cars.includes(car.id));
  const posKey = POS_ICON_KEY[car.position];
  const specKey = SPEC_ICON_KEY[car.specialization];

  const html = `
${breadcrumbHtml([{ name: '首页', href: '../index.html' }, { name: '赛车目录', href: 'index.html' }, { name: car.name }])}
<section class="car-detail-hero">
  <div class="seo-car-stage">
    ${wiki.obtainTag?.img ? `<span class="car-grade-emblem" title="${esc(wiki.obtainTag.label)}">${iconImgHtml(`obtain/${wiki.obtainTag.img}.png`, { root: '../', cls: 'car-grade-img', alt: wiki.obtainTag.label, eager: true, decorative: false })}</span>` : ''}
    ${carRenderImgHtml(car, { root: '../', cls: 'seo-car-render', eager: true, decorative: false })}
  </div>
  <div class="car-detail-info">
    <div class="meta-row" style="margin-top:0;margin-bottom:10px;">
      <span class="pill is-acc">${esc(car.quality)}</span>
      <span class="pill">${posKey ? iconImgHtml(posKey, { root: '../', cls: 'pill-icon-img' }) : ''}${esc(car.position)}</span>
      <span class="pill">${specKey ? iconImgHtml(specKey, { root: '../', cls: 'pill-icon-img' }) : ''}${esc(car.specialization)}</span>
      ${wiki.manufacturer ? `<span class="pill">${brandImgHtml(wiki.manufacturer, { root: '../', cls: 'pill-brand-img' })}${esc(wiki.manufacturer)}</span>` : ''}
      ${wiki.season ? `<span class="pill">${esc(wiki.season)}</span>` : ''}
      ${releaseBadgeText ? `<span class="pill">${esc(releaseBadgeText)}</span>` : ''}
      ${obtainPillsHtml}
    </div>
    <h1>${esc(car.name)}</h1>
    ${car.name_en ? `<p class="car-detail-en">${esc(car.name_en)}</p>` : ''}
    ${tags.length ? `<div class="car-tag-row">
      ${tags.map((tag) => (tag.desc
        ? `<button type="button" class="car-tag-chip" data-tip="${formatTipAttr(tag.desc)}" aria-expanded="false">${esc(tag.text)}</button>`
        : `<span class="car-tag-chip">${esc(tag.text)}</span>`)).join('\n      ')}
    </div>` : ''}
    <div class="slot-visual-panel">
      <div class="slot-visual-head">
        <span>芯片槽位</span>
        <span class="badge">${vCount >= 2 ? '双 V 槽' : '单 V 槽'}</span>
      </div>
      <div class="slot-visual-row" aria-label="芯片槽位 ${esc(car.chip_slots || '')}">
        ${slotIconsHtml(car.chip_slots, { root: '../', cls: 'slot-lg-img', interactive: true })}
      </div>
      ${exclusiveChips.length ? `<div class="slot-visual-note">专属推荐：<strong>${exclusiveChips.map((c) => esc(c.name)).join('、')}</strong></div>` : ''}
    </div>
    <div class="cta-row">
      <a class="cta-btn is-primary" href="../index.html?car=${car.id}">${ICONS.calc}前往计算器测算 →</a>
      <a class="cta-btn" href="index.html">${ICONS.car}全部赛车</a>
      <a class="cta-btn" href="../guide.html">${ICONS.book}能量百科</a>
    </div>
  </div>
</section>

<nav id="carQuickNav" class="car-quick-nav" aria-label="本车章节导航">
  <div class="seo-sticky-scroll">
    <a class="guide-toc-link is-active" href="#sec-skills"><span>车辆原技能</span></a>
    <a class="guide-toc-link" href="#sec-charge"><span>充能参数</span></a>
    <a class="guide-toc-link" href="#sec-specs"><span>规格与配合克制</span></a>
    <a class="guide-toc-link" href="#sec-balance"><span>历史调整</span></a>
    <a class="guide-toc-link" href="#sec-faq"><span>常见问题</span></a>
  </div>
</nav>

${buildSkillsSection(car, wiki, tagMap, globalTagMap)}

<section id="sec-charge" class="section" data-reveal>
  <div class="section-head">
    <h2>核心充能与特殊机制</h2>
  </div>
  <div class="card">
    <div class="stat-grid is-charge-grid">
      ${statTile('大招阈值', pct(car.ult_threshold), { highlight: true, className: 'stat-ult-threshold' })}
      ${statTile('起步能量', m.startEnergy, { note: m.startEnergyNote, className: 'stat-start-energy' })}
      ${statTile('单次氮气充能', m.nitroCharge, { className: 'stat-nitro-charge' })}
      ${statTile('氮气时长（1×6）', sec(car.nitro_duration), { className: 'stat-nitro-duration' })}
      ${statTile('大招时长', sec(car.ult_duration), { className: 'stat-ult-duration' })}
    </div>
    <div class="note-box">开大固定清空 100% 能量，溢出结转下一大；大招时长按「基础时长 × 阈值 ÷ 100」折算。</div>
  </div>
  ${(populatedExtras.length || traits.length) ? `<div class="card calc-subsection">
    <div class="card-title-row">${ICONS.energy}<h3>自带充能特性</h3></div>
    ${populatedExtras.length ? `<div class="stat-grid is-traits-grid" style="margin-bottom:14px;">
      ${populatedExtras.map((item) => statTile(item.label, item.val, { highlight: true })).join('\n      ')}
    </div>` : ''}
    ${traits.length ? `<ul class="trait-list">
      ${traits.map((item) => `<li>${ICONS.check}<span>${esc(item)}</span></li>`).join('\n      ')}
    </ul>` : ''}
  </div>` : ''}
</section>

${buildSpecsSection(car, wiki, tagMap, carById)}

${buildStorySection(car, wiki, tagMap, globalTagMap)}

${buildBalanceHistorySection(car, wiki)}

<section id="sec-faq" class="section" data-reveal>
  <div class="section-head">
    <h2>${esc(car.name)} 常见问题</h2>
  </div>
  <div class="card">
    ${faqListHtml(faqs)}
  </div>
</section>

${samePos.length ? `<section class="section" data-same-pos-section data-reveal>
  <div class="section-head">
    <h2>同定位赛车（${esc(car.position)}）</h2>
  </div>
  <div class="car-grid">
    ${samePos.map((item) => carCardHtml(item, { root: '../', wiki: carWiki?.[String(item.id)] })).join('\n    ')}
  </div>
</section>` : ''}

<section class="section" data-reveal>
  <div class="cta-band">
    <div class="cta-row">
      <a class="cta-btn is-primary" href="../index.html?car=${car.id}">${ICONS.calc}在计算器中测算 ${esc(car.name)} →</a>
      <a class="cta-btn" href="index.html">${ICONS.car}查看全部 ${allCars.length} 辆赛车</a>
      <a class="cta-btn" href="../guide.html">${ICONS.book}大招能量公式与百科</a>
    </div>
  </div>
</section>
`;

  return renderPage({
    title,
    description,
    keywords,
    canonical,
    ogType: 'article',
    quality: qualityClass(car.quality),
    navActive: 'cars',
    root: '../',
    topCar: car,
    body: { jsonLd, html }
  });
}

function buildSitemap(cars, { homeLastMod, guideLastMod, carsLastMod, carLastMods }) {
  const urls = [
    { loc: `${SITE}/`, lastmod: homeLastMod, changefreq: 'daily', priority: '1.0' },
    { loc: `${SITE}/guide.html`, lastmod: guideLastMod, changefreq: 'weekly', priority: '0.8' },
    { loc: `${SITE}/cars/`, lastmod: carsLastMod, changefreq: 'weekly', priority: '0.9' },
    ...cars.map((car) => ({
      loc: `${SITE}/cars/${car.id}.html`,
      lastmod: carLastMods.get(car.id) || LAST_MOD,
      changefreq: 'monthly',
      priority: '0.6'
    }))
  ];
  const body = urls.map((item) => `  <url>
    <loc>${esc(item.loc)}</loc>
    <lastmod>${item.lastmod}</lastmod>
    <changefreq>${item.changefreq}</changefreq>
    <priority>${item.priority}</priority>
  </url>`).join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${body}
</urlset>
`;
}

function main() {
  const cars = loadCars();
  const orderedCars = sortCars(cars);
  const upcomingCars = loadUpcomingCars();
  const talents = loadTalents();
  const carWiki = loadCarWiki();
  const carById = new Map(cars.map((car) => [car.id, car]));
  const globalTagMap = Object.create(null);
  for (const entry of Object.values(carWiki)) {
    for (const tag of Array.isArray(entry?.tags) ? entry.tags : []) {
      if (!tag || !tag.text) continue;
      const desc = String(tag.desc || '').trim();
      if (!desc || globalTagMap[tag.text]) continue;
      globalTagMap[tag.text] = tag.desc;
    }
  }
  const carsDir = join(ROOT, 'cars');
  const guidePath = join(ROOT, 'guide.html');
  const carsIndexPath = join(carsDir, 'index.html');
  const indexPath = join(ROOT, 'index.html');
  const sitemapPath = join(ROOT, 'sitemap.xml');
  const drawerCarsPath = join(ROOT, 'data', 'drawer-cars.js');
  mkdirSync(carsDir, { recursive: true });

  const guidePublished = readDateField(guidePath, 'datePublished') || LAST_MOD;
  writeIfChanged(guidePath, buildGuidePage(cars, talents, guidePublished));
  writeIfChanged(carsIndexPath, buildCarsIndexPage(cars, carWiki, upcomingCars));
  for (const car of cars) {
    writeIfChanged(
      join(carsDir, `${car.id}.html`),
      buildCarPage(car, cars, carWiki[String(car.id)], carById, globalTagMap, carWiki)
    );
  }

  if (existsSync(indexPath)) {
    const indexSrc = readFileSync(indexPath, 'utf8');
    const currentIndexDate = readDateField(indexPath, 'dateModified');
    const mtimeDate = cstDate(statSync(indexPath).mtimeMs);
    if (currentIndexDate && mtimeDate > currentIndexDate) {
      const nextIndexSrc = indexSrc.replace(/"dateModified":\s*"\d{4}-\d{2}-\d{2}"/, `"dateModified": "${mtimeDate}"`);
      if (nextIndexSrc !== indexSrc) {
        if (CHECK_ONLY) changedFiles.push('index.html');
        else {
          writeFileSync(indexPath, nextIndexSrc, 'utf8');
          writtenFiles.push('index.html');
        }
      }
    }
  }

  const homeLastMod = (existsSync(indexPath) ? readDateField(indexPath, 'dateModified') : null) || LAST_MOD;
  const guideLastMod = readDateField(guidePath, 'dateModified') || LAST_MOD;
  const carLastMods = new Map();
  let carsLastMod = '';
  for (const car of orderedCars) {
    const date = readDateField(join(carsDir, `${car.id}.html`), 'dateModified') || LAST_MOD;
    carLastMods.set(car.id, date);
    if (date > carsLastMod) carsLastMod = date;
  }
  if (!carsLastMod) carsLastMod = guideLastMod;

  writeIfChanged(
    sitemapPath,
    buildSitemap(orderedCars, { homeLastMod, guideLastMod, carsLastMod, carLastMods }),
    { ignoreDateModified: false }
  );
  writeIfChanged(drawerCarsPath, buildDrawerCarsScript(orderedCars), { ignoreDateModified: false });

  if (CHECK_ONLY) {
    if (changedFiles.length) {
      console.error('[build-seo-pages] --check 检测到实质内容差异:');
      for (const file of changedFiles) console.error(`  - ${file}`);
      process.exit(1);
    }
    console.log('[build-seo-pages] --check 通过：所有生成文件与磁盘一致');
    return;
  }

  console.log(`[build-seo-pages] generated guide.html, cars/index.html, ${cars.length} car pages, sitemap.xml (${LAST_MOD})`);
  console.log(`[build-seo-pages] written files: ${writtenFiles.length}${writtenFiles.length ? ` (${writtenFiles.slice(0, 6).join(', ')}${writtenFiles.length > 6 ? ', ...' : ''})` : ''}`);
  console.log(`[build-seo-pages] generated data/drawer-cars.js (${cars.length} cars)`);
  console.log(`[build-seo-pages] upcoming placeholders: ${upcomingCars.length} cars, ${UPCOMING_CHIPS.length} chips`);
  console.log(`[build-seo-pages] talents: ${talents.length}, special chips listed: ${SPECIAL_CHIPS.length}, car wiki entries: ${Object.keys(carWiki).length}`);
}

main();
