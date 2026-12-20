/**
 * 王牌竞速计算器 · 使用指南公式一致性只读校验
 * 用法：node scripts/verify-guide-formulas.mjs
 *
 * 从 csp-scripts/index-11.js 提取真实计算常量，重算 guide.html 中的全部示例数字；
 * 同时确认旧错误示例与旧用词不再出现。
 */

import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const src = readFileSync(join(ROOT, 'csp-scripts', 'index-11.js'), 'utf8');
const guide = readFileSync(join(ROOT, 'guide.html'), 'utf8');

function fail(message) {
  console.error(`✗ ${message}`);
  process.exit(1);
}

function pick(label, regex) {
  const match = src.match(regex);
  if (!match) fail(`无法从 csp-scripts/index-11.js 提取 ${label}`);
  return match;
}

const mDevice = pick('DEVICE_CHARGE', /var\s+DEVICE_CHARGE\s*=\s*\{\s*chg\s*:\s*(\d+)\s*,\s*schg\s*:\s*(\d+)\s*\}/);
const DEVICE_CHARGE = { chg: Number(mDevice[1]), schg: Number(mDevice[2]) };
const DEVICE_LOOP_PER_NITRO = Number(pick('DEVICE_LOOP_PER_NITRO', /var\s+DEVICE_LOOP_PER_NITRO\s*=\s*(\d+)/)[1]);
const ASSIST_CORE_MULT = Number(pick('ASSIST_CORE_MULT', /var\s+ASSIST_CORE_MULT\s*=\s*([\d.]+)/)[1]);
const YICHU = Number(pick('yichu 拒绝溢出', /has\('yichu'\)\s*\?\s*([\d.]+)\s*:\s*[\d.]+/)[1]);
const mFusu = pick('fusu 复苏之泉', /has\('fusu'\)\s*\?\s*\(\s*([\d.]+)\s*\*\s*([\d.]+)\s*\)/);
const FUSU_TOTAL = Number(mFusu[1]) * Number(mFusu[2]);
const queyiMatches = [...src.matchAll(/queyi\s*\+=\s*([\d.]+)/g)].map((m) => Number(m[1]));
if (queyiMatches.length < 2) fail('无法从 csp-scripts/index-11.js 提取 queyi 0.8/1.2');
const QUEYI_SELF = queyiMatches[0];
const QUEYI_ENEMY = queyiMatches[1];
const HUAXIN = Number(pick('huaxin 花信风', /\b(?:huaxinFirstCount|huaxinLoopCount|hxF|hxL)\s*\*\s*([\d.]+)/)[1]);
const JIEZOU = Number(pick('jiezou 节奏赋能', /\b(?:jiezouFirstCount|jiezouLoopCount|jzF|jzL)\s*\*\s*([\d.]+)/)[1]);
const HUISHOU = Number(pick('huishou 能源回收', /has\('huishou'\)\s*\?\s*([\d.]+)/)[1]);

const D = 0.82;
const SOUL_MULT = 1 + 20 / 100;

const nHuinengExtra = 45 * 34.87 / 100;
const reqXianjiPct = (
  1 - 0.375 - (0.375 * (1 + 0) + 0.10 + HUAXIN / 100) * D * YICHU
) / D * 100;

const checks = [
  ['芯片汇能额外充能 45% × 34.87%', '15.6915', nHuinengExtra.toFixed(4)],
  ['满反氮气充能', '49.767', ((45 + nHuinengExtra) * D).toFixed(3)],
  ['满反 + 专精地图 + 拒绝溢出', '60.8654', ((45 + nHuinengExtra + 10) * D * YICHU).toFixed(4)],
  ['先机满反', '3.116', (3.8 * D).toFixed(3)],
  ['一气首大所需先机%', '18.995', reqXianjiPct.toFixed(3)],
  ['计算器按 0.1 向上取整显示', '19.0', (Math.ceil(reqXianjiPct * 10) / 10).toFixed(1)],
  ['充能装置 34% + 20% 团魂', '40.8', (DEVICE_CHARGE.chg * SOUL_MULT).toFixed(1)],
  ['超级充能装置 48% + 20% 团魂', '57.6', (DEVICE_CHARGE.schg * SOUL_MULT).toFixed(1)],
  ['队友辅助 × 辅助核心 × 团魂 × 满反', '31.98', (25 * ASSIST_CORE_MULT * SOUL_MULT * D).toFixed(2)],
  ['专精地图 1×5/1×6 满反', '8.2', (10 * D).toFixed(1)],
  ['专精地图 2×2/2×2.5/2×3 满反', '4.1', (5 * D).toFixed(1)],
  ['专精地图 3×2 满反', '2.733', ((10 / 3) * D).toFixed(3)],
  ['缺一不可己方完美满反', '0.656', (QUEYI_SELF * D).toFixed(3)],
  ['缺一不可敌非完美满反', '0.984', (QUEYI_ENEMY * D).toFixed(3)],
  ['缺一不可两边吃满', '1.64', ((QUEYI_SELF + QUEYI_ENEMY) * D).toFixed(2)],
  ['复苏之泉满反', '10.25', (FUSU_TOTAL * D).toFixed(2)],
  ['节奏赋能满反', '3.28', (JIEZOU * D).toFixed(2)],
  ['花信风满反 + 拒绝溢出', '6.027', (HUAXIN * D * YICHU).toFixed(3)]
];

const passed = [];
for (const [label, expected, computed] of checks) {
  if (computed !== expected) {
    fail(`${label}：按 index-11.js 常量重算得到 ${computed}，与指南期望值 ${expected} 不一致`);
  }
  if (!guide.includes(computed)) {
    fail(`${label}：重算值 ${computed} 未出现在 guide.html`);
  }
  passed.push([label, computed]);
}

const loopPerNitroText = `+${DEVICE_LOOP_PER_NITRO}%`;
if (!guide.includes(loopPerNitroText)) {
  fail(`循环装置固定值 ${loopPerNitroText} 未出现在 guide.html`);
}
passed.push(['循环装置每氮固定充能', loopPerNitroText]);

const forbidden = [
  ['旧错误示例', ['35.', '129'].join('')],
  ['旧错误示例', ['49.', '594'].join('')],
  ['旧用词', String.fromCharCode(0x91ca, 0x51fa)]
];
for (const [label, text] of forbidden) {
  if (guide.includes(text)) fail(`guide.html 仍包含${label}: ${text}`);
}

for (const [label, value] of passed) console.log(`✓ ${label}: ${value}`);
console.log('✓ verify-guide-formulas: 全部公式与示例校验通过');
process.exit(0);
