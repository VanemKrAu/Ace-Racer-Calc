// 极早期滚动恢复控制：在样式表与主脚本加载前禁用浏览器原生滚动恢复，
// 统一交由站内短时刷新平滑恢复逻辑接管，避免原生滚动与站内动画叠加。
(function () {
  'use strict';
  try {
    var navType = 'navigate';
    var entries = window.performance && performance.getEntriesByType && performance.getEntriesByType('navigation');
    if (entries && entries.length && entries[0].type) navType = entries[0].type;
    else if (window.performance && window.performance.navigation && window.performance.navigation.type === 1) navType = 'reload';
    window.__arcNavType = navType;
    if ('scrollRestoration' in history) {
      history.scrollRestoration = navType === 'back_forward' ? 'auto' : 'manual';
    }
  } catch (_) {}

  function normalizeIdList(raw) {
    var out = [];
    if (!Array.isArray(raw)) return out;
    for (var i = 0; i < raw.length; i++) {
      var n = Number(raw[i]);
      if (!isFinite(n) || Math.floor(n) !== n || n <= 0) continue;
      if (out.indexOf(n) === -1) out.push(n);
    }
    return out;
  }

  function normalizeVisibilityMap(rawVis, rawHidden) {
    var map = {};
    if (rawVis && typeof rawVis === 'object' && !Array.isArray(rawVis)) {
      var keys = Object.keys(rawVis);
      for (var i = 0; i < keys.length; i++) {
        var k = String(keys[i]).trim();
        if (!/^\d+$/.test(k)) continue;
        var n = parseInt(k, 10);
        if (!(n > 0)) continue;
        var v = rawVis[keys[i]];
        if (v === 'upcoming' || v === 'hidden') map[String(n)] = v;
      }
    }
    var hidden = normalizeIdList(rawHidden);
    for (var j = 0; j < hidden.length; j++) {
      var hk = String(hidden[j]);
      if (!map[hk]) map[hk] = 'hidden';
    }
    return map;
  }

  function readVisibilityMap() {
    var raw = null;
    try { raw = localStorage.getItem('arc_site_meta_cache_v1'); } catch (_) { raw = null; }
    if (!raw) return {};
    var obj = null;
    try { obj = JSON.parse(raw); } catch (_) { obj = null; }
    if (!obj || typeof obj !== 'object' || Array.isArray(obj)) return {};
    var siteMeta = (obj.site_meta && typeof obj.site_meta === 'object' && !Array.isArray(obj.site_meta)) ? obj.site_meta : {};
    var rawCarVis = (obj.car_visibility && typeof obj.car_visibility === 'object' && !Array.isArray(obj.car_visibility)) ? obj.car_visibility : siteMeta.car_visibility;
    var rawHidden = Array.isArray(obj.hidden_cars) ? obj.hidden_cars : siteMeta.hidden_cars;
    if (!rawCarVis && !rawHidden) return {};
    return normalizeVisibilityMap(rawCarVis, rawHidden);
  }

  var EARLY_UPCOMING_CLOCK_SVG = '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3.2 2"/></svg>';

  function earlyEnsureUpcomingGroup(root, initialCount) {
    var existing = document.getElementById('metaUpcomingGroup');
    if (existing) return existing;
    var group = document.createElement('section');
    group.className = 'car-group car-group-upcoming';
    group.id = 'metaUpcomingGroup';
    var head = document.createElement('div');
    head.className = 'car-group-head';
    var headLeft = document.createElement('div');
    headLeft.className = 'car-group-head-left';
    var icon = document.createElement('span');
    icon.className = 'group-pos-icon';
    icon.setAttribute('aria-hidden', 'true');
    icon.innerHTML = EARLY_UPCOMING_CLOCK_SVG;
    var h2 = document.createElement('h2');
    h2.appendChild(document.createTextNode('即将上线 '));
    var count = document.createElement('span');
    count.className = 'pill car-group-count';
    count.textContent = (initialCount || 0) + ' 辆';
    h2.appendChild(count);
    headLeft.appendChild(icon);
    headLeft.appendChild(h2);
    head.appendChild(headLeft);
    var grid = document.createElement('div');
    grid.className = 'car-grid';
    group.appendChild(head);
    group.appendChild(grid);
    root.insertBefore(group, root.firstChild);
    return group;
  }

  function earlyTransformUpcomingCard(card, group) {
    if (!card || card.__metaUpcomingActive) return false;
    if (!card.parentNode) return false;
    var nameLink = card.querySelector('.car-card-name a');
    var primaryLink = card.querySelector('.car-card-actions a.is-primary');
    if (!nameLink || !primaryLink || !card.querySelector('.car-card-ghost')) return false;
    if (!(nameLink.textContent || '').trim() || !(primaryLink.textContent || '').trim()) return false;
    var nameEl = card.querySelector('.car-card-name');
    var enEl = card.querySelector('.car-card-en');
    var nameText = nameEl ? (nameEl.textContent || '').trim() : '';
    var enText = enEl ? (enEl.textContent || '').trim() : '';
    if (!nameText) return false;
    var cardId = parseInt(card.getAttribute('data-car-id'), 10) || 0;
    card.__metaOrigAttrs = {
      pos: card.getAttribute('data-pos'),
      quality: card.getAttribute('data-quality'),
      spec: card.getAttribute('data-spec'),
      vcount: card.getAttribute('data-vcount'),
      search: card.getAttribute('data-search')
    };
    card.__metaUpcomingHtml = card.innerHTML;
    card.__metaUpcomingName = nameText;
    card.__metaUpcomingNameEn = enText;
    card.__metaUpcomingSearch = (nameText + ' ' + enText + ' ' + (cardId > 0 ? cardId : '')).trim().toLowerCase();
    var ghost = card.querySelector('.car-card-ghost');
    var scrim = card.querySelector('.car-card-scrim');
    var ghostClone = ghost ? ghost.cloneNode(true) : null;
    var scrimClone = scrim ? scrim.cloneNode(true) : null;
    while (card.firstChild) card.removeChild(card.firstChild);
    if (ghostClone) card.appendChild(ghostClone);
    if (scrimClone) card.appendChild(scrimClone);
    var top = document.createElement('div');
    top.className = 'car-card-top';
    var h3 = document.createElement('h3');
    h3.className = 'car-card-name';
    var nameSpan = document.createElement('span');
    nameSpan.textContent = nameText;
    h3.appendChild(nameSpan);
    top.appendChild(h3);
    var enP = document.createElement('p');
    enP.className = 'car-card-en';
    enP.textContent = enText;
    top.appendChild(enP);
    var tags = document.createElement('div');
    tags.className = 'car-card-tags';
    var badge = document.createElement('span');
    badge.className = 'badge is-soon';
    badge.textContent = '即将上线';
    tags.appendChild(badge);
    top.appendChild(tags);
    card.appendChild(top);
    var mid = document.createElement('div');
    mid.className = 'car-card-mid';
    var note = document.createElement('p');
    note.className = 'car-card-soon-note';
    note.textContent = '车型参数即将公布，敬请期待。';
    mid.appendChild(note);
    card.appendChild(mid);
    if (!card.__arcOrigParent) {
      card.__arcOrigParent = card.parentNode;
      card.__arcOrigNext = card.nextSibling || null;
      var slot = document.createComment('arc-upcoming-slot');
      card.__arcOrigPlaceholder = slot;
      if (card.parentNode) card.parentNode.insertBefore(slot, card);
    }
    card.removeAttribute('data-pos');
    card.removeAttribute('data-quality');
    card.removeAttribute('data-spec');
    card.removeAttribute('data-vcount');
    card.setAttribute('data-search', card.__metaUpcomingSearch || '');
    card.classList.add('is-meta-upcoming', 'is-coming-soon');
    card.classList.remove('is-meta-hidden');
    card.setAttribute('data-meta-visibility', 'upcoming');
    card.__metaUpcomingActive = true;
    var grid = group.querySelector('.car-grid');
    if (grid && card.parentNode !== grid) grid.appendChild(card);
    return true;
  }

  function setupEarlyDirectoryUpcoming(dirVisMap) {
    var upcomingIds = [];
    var pending = {};
    for (var id in dirVisMap) {
      if (!Object.prototype.hasOwnProperty.call(dirVisMap, id)) continue;
      if (dirVisMap[id] !== 'upcoming') continue;
      upcomingIds.push(id);
      pending[id] = true;
    }
    if (!upcomingIds.length) return;
    var lookup = {};
    for (var i = 0; i < upcomingIds.length; i++) lookup[upcomingIds[i]] = true;
    var observer = null;
    var timer = null;
    var inScan = false;
    function cleanup() {
      if (observer) { try { observer.disconnect(); } catch (_) {} observer = null; }
      if (timer) { clearTimeout(timer); timer = null; }
    }
    function scan() {
      if (inScan) return;
      inScan = true;
      try {
        var root = document.getElementById('carDirectoryRoot');
        if (!root) return;
        var group = null;
        var cards = root.querySelectorAll('.car-card[data-car-id]');
        for (var c = 0; c < cards.length; c++) {
          var card = cards[c];
          var cid = String(card.getAttribute('data-car-id') || '').trim();
          if (!lookup[cid] || card.__metaUpcomingActive) continue;
          if (!group) group = earlyEnsureUpcomingGroup(root, upcomingIds.length);
          if (earlyTransformUpcomingCard(card, group)) delete pending[cid];
        }
        var existingGroup = document.getElementById('metaUpcomingGroup');
        if (existingGroup) {
          var grid = existingGroup.querySelector('.car-grid');
          var badge = existingGroup.querySelector('.car-group-count');
          if (grid && badge) badge.textContent = grid.querySelectorAll('.car-card').length + ' 辆';
        }
        var left = false;
        for (var p in pending) { if (pending[p]) { left = true; break; } }
        if (!left) cleanup();
      } finally {
        inScan = false;
      }
    }
    try {
      observer = new MutationObserver(scan);
      observer.observe(document.documentElement || document, { childList: true, subtree: true });
    } catch (_) { observer = null; }
    scan();
    timer = setTimeout(function () { scan(); cleanup(); }, 5000);
    document.addEventListener('DOMContentLoaded', function () { cleanup(); });
  }

  var pathname = '';
  try { pathname = (window.location && window.location.pathname) || ''; } catch (_) { pathname = ''; }

  // 车辆目录页极早期显隐防闪：在 body 绘制前同步读取站点元缓存，hidden 车辆立即预隐藏；
  // upcoming 车辆在卡片节点解析完成的瞬间就地脱敏并移入顶部「即将上线」分组（不等待 seo-pages.js 尾部执行）。
  try {
    if (/\/cars\/(?:index\.html)?$/i.test(pathname)) {
      var dirVisMap = readVisibilityMap();
      var nonPublicIds = Object.keys(dirVisMap);
      var dirDocEl = document.documentElement;
      if (nonPublicIds.length && dirDocEl) {
        var dirSelectors = [];
        for (var di = 0; di < nonPublicIds.length; di++) {
          var dirId = nonPublicIds[di];
          var dirBase = [
            '[data-car-id="' + dirId + '"]',
            '.car-card:has(a[href$="' + dirId + '.html"])',
            '.car-card:has(a[href$="cars/' + dirId + '.html"])'
          ];
          var dirIsUpcoming = dirVisMap[dirId] === 'upcoming';
          for (var si = 0; si < dirBase.length; si++) {
            dirSelectors.push(dirIsUpcoming ? dirBase[si] + ':not(.is-meta-upcoming)' : dirBase[si]);
          }
        }
        dirDocEl.classList.add('arc-dir-early-vis');
        if (!document.getElementById('arcDirEarlyVisStyle')) {
          var dirStyle = document.createElement('style');
          dirStyle.id = 'arcDirEarlyVisStyle';
          dirStyle.textContent = dirSelectors.join(',') + '{display:none !important;}';
          (document.head || dirDocEl).appendChild(dirStyle);
        }
        setupEarlyDirectoryUpcoming(dirVisMap);
      }
      return;
    }
  } catch (_) {}

  // 详情页极早期显隐防闪：在 body 绘制前同步读取站点元缓存，命中非公开车辆时立即锁定页面。
  try {
    var pathMatch = pathname.match(/\/cars\/(\d+)\.html$/i);
    if (!pathMatch) return;
    var targetId = parseInt(pathMatch[1], 10);
    if (!targetId || targetId <= 0) return;

    var visMap = readVisibilityMap();
    var docEl = document.documentElement;
    if (!docEl) return;

    // 详情页跨车引用防闪：首屏绘制前预隐藏所有非公开车辆对应的同定位卡片与配合/克制小卡
    var relIds = Object.keys(visMap);
    if (relIds.length) {
      var relSelectors = [];
      for (var ri = 0; ri < relIds.length; ri++) {
        var rid = relIds[ri];
        relSelectors.push('.car-card[data-car-id="' + rid + '"]');
        relSelectors.push('.restraint-car-card[data-car-id="' + rid + '"]');
      }
      docEl.classList.add('arc-detail-early-vis');
      if (!document.getElementById('arcDetailEarlyVisStyle')) {
        var relStyle = document.createElement('style');
        relStyle.id = 'arcDetailEarlyVisStyle';
        relStyle.textContent = relSelectors.join(',') + '{display:none !important;}';
        (document.head || docEl).appendChild(relStyle);
      }
    }

    var earlyState = visMap[String(targetId)];
    if (earlyState !== 'hidden' && earlyState !== 'upcoming') return;

    docEl.classList.add('arc-early-lock');
    docEl.setAttribute('data-arc-early-lock', earlyState);

    var light = false;
    try { light = localStorage.getItem('theme') === 'light'; } catch (_) {}
    var bgColor = light ? '#f4f5f8' : '#0f1014';

    if (!document.getElementById('arcEarlyLockStyle')) {
      var style = document.createElement('style');
      style.id = 'arcEarlyLockStyle';
      style.textContent = 'html.arc-early-lock body > *:not(#seoCarHiddenOverlay){visibility:hidden !important;opacity:0 !important;}'
        + 'html.arc-early-lock body{overflow:hidden !important;}'
        + 'html.arc-early-lock,html.arc-early-lock body{background:' + bgColor + ' !important;}';
      (document.head || docEl).appendChild(style);
    }
  } catch (_) {}
})();
