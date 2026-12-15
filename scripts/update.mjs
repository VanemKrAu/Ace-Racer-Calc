/**
 * Website Update Workflow
 * ========================
 * Run this after getting new car data from game update.
 *
 * Usage:
 *   node scripts/update.mjs [single-car-id...]
 *
 * Examples:
 *   node scripts/update.mjs             # check for any new single-* dirs
 *   node scripts/update.mjs 10037       # add car 10037
 *   node scripts/update.mjs 12095 12099 # add multiple cars
 */

import { readFileSync, writeFileSync, readdirSync, copyFileSync, existsSync, mkdirSync, statSync } from 'fs';
import { join, dirname } from 'path';
import { execSync } from 'child_process';
import { generateCDNBlock } from './cdn-code.mjs';

const ROOT = join(import.meta.dirname, '..');
const DATA = join(ROOT, 'data', '26-07-15_29734784_android');
const FULL = join(DATA, 'full');
const VEHICLES = join(FULL, 'vehicles');
const ASSETS = join(FULL, 'assets');
const INDEX = join(ROOT, 'index.html');
const CDN_ICONS = join(ROOT, 'cdn-icons.js');
const MAPPING = join(ROOT, 'data', 'bili-url-mapping.json');

function log(step, msg) {
  console.log(`\n  [${step}] ${msg}`);
}

function step(msg) {
  const line = '─'.repeat(Math.min(msg.length + 6, 60));
  console.log(`\n┌${line}┐\n│   ${msg}   │\n└${line}┘`);
}

// ── Step 0: Parse args ──
//   node scripts/update.mjs [--from <导出根目录>] [车ID...]
// 历史数据包放在 data/<数据集>/single-{id}/（.gitignore 也是这么声明的），
// 手工投放的包放在仓库根的 updata/ 下（可能还套一层批次目录，如 updata/26-09-18_delta/single-10019）。
const fromIdx = process.argv.indexOf('--from');
const FROM = fromIdx >= 0 ? process.argv[fromIdx + 1] : null;
const CDN_ONLY = process.argv.includes('--cdn-only');
const carIds = process.argv.slice(2).filter(a => a !== '--from' && a !== FROM && a !== '--cdn-only');

const sourceRoots = [FROM, join(ROOT, 'update'), join(ROOT, 'updata'), DATA].filter(Boolean);

/** 在候选源目录（含一层批次子目录）里找 single-{id} */
function findSingle(id) {
  for (const root of sourceRoots) {
    if (!existsSync(root)) continue;
    const direct = join(root, `single-${id}`);
    if (existsSync(direct)) return direct;
    for (const e of readdirSync(root, { withFileTypes: true })) {
      if (!e.isDirectory()) continue;
      const nested = join(root, e.name, `single-${id}`);
      if (existsSync(nested)) return nested;
    }
  }
  return null;
}

/** 列出所有可见的 single-* 目录 */
function listSingles() {
  const found = new Map();
  for (const root of sourceRoots) {
    if (!existsSync(root)) continue;
    const scan = (dir) => {
      for (const e of readdirSync(dir, { withFileTypes: true })) {
        if (!e.isDirectory()) continue;
        if (e.name.startsWith('single-') && !e.name.includes('packages')) found.set(e.name.replace('single-', ''), join(dir, e.name));
        else if (e.name !== 'full' && e.name !== 'packages') {
          // 批次目录（如 updata/26-09-18_delta/）再看一层
          for (const e2 of readdirSync(join(dir, e.name), { withFileTypes: true })) {
            if (e2.isDirectory() && e2.name.startsWith('single-') && !e2.name.includes('packages'))
              found.set(e2.name.replace('single-', ''), join(dir, e.name, e2.name));
          }
        }
      }
    };
    scan(root);
  }
  return found;
}

/** 递归复制目录（已存在的文件不覆盖） */
function copyDir(src, dst) {
  mkdirSync(dst, { recursive: true });
  for (const e of readdirSync(src, { withFileTypes: true })) {
    const s = join(src, e.name), d = join(dst, e.name);
    if (e.isDirectory()) copyDir(s, d);
    else if (!existsSync(d)) { copyFileSync(s, d); log('COPY', `assets/${dst.split(/[\\/]assets[\\/]/)[1] || e.name}`); }
  }
}

if (!CDN_ONLY) {
// ── Step 1: Discover new car data ──
step('1. Discover new single-car data');
if (FROM) log('FROM', `使用指定导出目录: ${FROM}`);
log('SCAN', `候选源: ${sourceRoots.join('  |  ')}`);

const singles = listSingles();
if (singles.size === 0) {
  log('SKIP', '找不到任何 single-* 目录（可用 --from <导出根目录> 指定）');
} else {
  const targetIds = carIds.length > 0 ? carIds : [...singles.keys()];
  for (const id of targetIds) {
    const srcDir = findSingle(id) || singles.get(String(id));
    if (!srcDir) { log('SKIP', `找不到 single-${id}，跳过`); continue; }
    log('FOUND', `${id} → ${srcDir}`);

    // 车辆 JSON：兼容两种导出布局
    //   旧: single-{id}/vehicles/{id}.json
    //   新: single-{id}/vehicles/vehicles/{id}.json   (schemaVersion 2 导出)
    const jsonCandidates = [join(srcDir, 'vehicles', `${id}.json`), join(srcDir, 'vehicles', 'vehicles', `${id}.json`)];
    const srcVehicle = jsonCandidates.find(existsSync);
    const dstVehicle = join(VEHICLES, `${id}.json`);
    if (!srcVehicle) {
      log('WARN', `single-${id} 里找不到 ${id}.json（找过: ${jsonCandidates.map(p => p.replace(ROOT, '.')).join(' , ')}）`);
    } else {
      const isNew = !existsSync(dstVehicle);
      copyFileSync(srcVehicle, dstVehicle);
      log(isNew ? 'COPY' : 'UPDATE', `vehicles/${id}.json${isNew ? '' : '（已存在，按新导出覆盖）'}`);
    }

    // 资源图：兼容两种布局
    //   旧: single-{id}/assets/{车名}_{id}/body/*_m.png
    //   新: single-{id}/vehicles/images/{车名}_{id}/body/*_m.png
    const assetRoots = [join(srcDir, 'assets'), join(srcDir, 'vehicles', 'images')].filter(existsSync);
    if (assetRoots.length === 0) log('WARN', `single-${id} 里找不到资源目录（assets/ 或 vehicles/images/）`);
    for (const assetRoot of assetRoots) {
      for (const ad of readdirSync(assetRoot, { withFileTypes: true })) {
        if (!ad.isDirectory()) continue;
        const bodyDir = join(assetRoot, ad.name, 'body');
        if (existsSync(bodyDir)) {
          const dstBody = join(ASSETS, ad.name, 'body');
          mkdirSync(dstBody, { recursive: true });
          for (const f of readdirSync(bodyDir).filter(f => f.endsWith('_m.png') && !f.startsWith('tz_'))) {
            const dst = join(dstBody, f);
            if (!existsSync(dst)) { copyFileSync(join(bodyDir, f), dst); log('COPY', `assets/${ad.name}/body/${f}`); }
          }
        }
        // 其余资源（skins / skill-icons 等）整目录补齐
        for (const sub of readdirSync(join(assetRoot, ad.name), { withFileTypes: true })) {
          if (!sub.isDirectory() || sub.name === 'body') continue;
          const s = join(assetRoot, ad.name, sub.name), d = join(ASSETS, ad.name, sub.name);
          if (!existsSync(d)) copyDir(s, d);
        }
      }
    }
    log('DONE', `Car ${id} data staged`);
  }
}

// ── Step 2: Rebuild car-database.js ──
step('2. Rebuild car database');
execSync('node scripts/extract-cars.js', { cwd: ROOT, stdio: 'inherit' });

// ── Step 3: Upload new images to B站 CDN ──
step('3. Upload new images to B站 CDN');
execSync('node scripts/upload-bili.mjs', { cwd: ROOT, stdio: 'inherit' });
}

// ── Step 4: Regenerate the external CDN URL mapping ──
step('4. Regenerate CDN code in cdn-icons.js');

const mapping = JSON.parse(readFileSync(MAPPING, 'utf-8'));

// Build icon lookup
const iconKeys = {};
for (const [key, url] of Object.entries(mapping)) {
  if (key.startsWith('data/icon/')) iconKeys[key.replace('data/icon/', '')] = url;
}

// Build car ID lookup
const carUrls = {};
for (const [key, url] of Object.entries(mapping)) {
  if (key.startsWith('full/')) {
    const m = key.match(/(\d+)_m\.png$/);
    if (m) carUrls[m[1]] = url;
  } else if (key.startsWith('data/icon/upcoming_')) {
    const m = key.match(/upcoming_(\d+)\.png$/);
    if (m) carUrls[m[1]] = url;
  }
}

const html = readFileSync(INDEX, 'utf-8');
if (!/<script\b[^>]*\bsrc=["'](?:\.\/)?cdn-icons\.js["']/i.test(html)) {
  throw new Error('index.html 未加载 cdn-icons.js，拒绝更新 CDN 映射');
}
if (!existsSync(CDN_ICONS)) throw new Error('cdn-icons.js 不存在，拒绝创建意外输出');
writeFileSync(CDN_ICONS, generateCDNBlock(iconKeys, carUrls), 'utf-8');
log('DONE', 'cdn-icons.js CDN references updated');

// ── Step 4.5: Rebuild static SEO pages & sitemap ──
step('4.5 Rebuild static SEO pages');
execSync('node scripts/build-seo-pages.mjs', { cwd: ROOT, stdio: 'inherit' });

// ── Step 5: Summary ──
step('5. Summary');
// 读不到就如实说，不要因为最后一步读文件失败把整条命令弄成失败退出
let carCount = '?';
try {
  const dbCars = readFileSync(join(ROOT, 'car-database.js'), 'utf-8');
  const dbMatch = dbCars.match(/const CAR_DATABASE = \[([\s\S]*?)\];/);
  carCount = dbMatch ? (dbMatch[1].match(/"id":/g) || []).length : '?';
} catch (e) {
  carCount = `读取失败（${e.code || e.message}）`;
}
console.log(`  Cars in database: ${carCount}`);
console.log(`  Images on CDN:    ${Object.keys(carUrls).length}`);
console.log(`  Icons on CDN:     ${Object.keys(iconKeys).length}`);

console.log('\n  ⚠️  REMEMBER: 新车请登记 scripts/extract-cars.js 顶部 ADDED_AT 表!');
console.log('     时间戳: node -e "console.log(Date.now())"（否则新车不排列表最前）');

console.log('\n  ✅ Update complete! Ready to commit and push.');
console.log('  ───────────────────────────────────────');
console.log('  Suggested commit: git add -A && git commit -m "feat: add N new cars + CDN upload"');
console.log('  Then push:        git push\n');

