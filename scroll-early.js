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

  var pathname = '';
  try { pathname = (window.location && window.location.pathname) || ''; } catch (_) { pathname = ''; }

  // 车辆目录页极早期显隐防闪：在 body 绘制前同步读取站点元缓存，命中非公开车辆时按 ID 预隐藏卡片。
  try {
    if (/\/cars\/(?:index\.html)?$/i.test(pathname)) {
      var dirVisMap = readVisibilityMap();
      var nonPublicIds = Object.keys(dirVisMap);
      var dirDocEl = document.documentElement;
      if (nonPublicIds.length && dirDocEl) {
        var dirSelectors = [];
        for (var di = 0; di < nonPublicIds.length; di++) {
          var dirId = nonPublicIds[di];
          dirSelectors.push('[data-car-id="' + dirId + '"]');
          dirSelectors.push('.car-card:has(a[href$="' + dirId + '.html"])');
          dirSelectors.push('.car-card:has(a[href$="cars/' + dirId + '.html"])');
        }
        dirDocEl.classList.add('arc-dir-early-vis');
        if (!document.getElementById('arcDirEarlyVisStyle')) {
          var dirStyle = document.createElement('style');
          dirStyle.id = 'arcDirEarlyVisStyle';
          dirStyle.textContent = dirSelectors.join(',') + '{display:none !important;}';
          (document.head || dirDocEl).appendChild(dirStyle);
        }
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
    var earlyState = visMap[String(targetId)];
    if (earlyState !== 'hidden' && earlyState !== 'upcoming') return;

    var docEl = document.documentElement;
    if (!docEl) return;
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
