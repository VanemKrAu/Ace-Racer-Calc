// 首页静态可信节点的显式事件绑定；不扫描 DOM 动作属性，不使用 MutationObserver 授权。
(function () {
  'use strict';

  // 区分「短时刷新」与「常规打开/长间隔重载」：5 分钟内刷新从顶部平滑滚回上次浏览位置，常规打开及长间隔重载一律回顶
  var SHORT_RELOAD_MS = 5 * 60 * 1000;
  var SCROLL_STATE_KEY = 'arc_scroll_leave_v1:' + window.location.pathname + window.location.search;
  var navType = 'navigate';
  try {
    if (typeof window.__arcNavType === 'string' && window.__arcNavType) {
      navType = window.__arcNavType;
    } else {
      var navEntries = window.performance && performance.getEntriesByType && performance.getEntriesByType('navigation');
      if (navEntries && navEntries.length && navEntries[0].type) navType = navEntries[0].type;
      else if (window.performance && performance.navigation && performance.navigation.type === 1) navType = 'reload';
    }
  } catch (_) {}

  var lastLeaveTs = 0;
  var savedScrollY = -1;
  try {
    var rawLeave = sessionStorage.getItem(SCROLL_STATE_KEY);
    if (rawLeave) {
      var parsedLeave = JSON.parse(rawLeave);
      if (parsedLeave && typeof parsedLeave.ts === 'number') lastLeaveTs = parsedLeave.ts;
      if (parsedLeave && typeof parsedLeave.y === 'number' && isFinite(parsedLeave.y) && parsedLeave.y >= 0) {
        savedScrollY = Math.round(parsedLeave.y);
      }
    }
  } catch (_) {}

  var isShortReload = navType === 'reload' && (!lastLeaveTs || (Date.now() - lastLeaveTs) <= SHORT_RELOAD_MS);
  var shouldSmoothReloadRestore = isShortReload && !window.location.hash && savedScrollY > 12;
  var shouldForceTop = !isShortReload && navType !== 'back_forward' && (navType === 'reload' || !window.location.hash);
  var pendingRestoreY = shouldSmoothReloadRestore ? savedScrollY : 0;
  var userInteractedScroll = false;
  var restoreActive = false;
  var restoreCancel = null;

  function currentScrollY() {
    var y = window.scrollY;
    if (typeof y !== 'number') y = window.pageYOffset;
    return Math.max(0, Math.round(y || 0));
  }

  function scrollToYInstant(targetY) {
    var docEl = document.documentElement;
    var prevBehavior = docEl ? docEl.style.scrollBehavior : '';
    if (docEl) docEl.style.scrollBehavior = 'auto';
    try { window.scrollTo(0, targetY); } catch (_) {}
    if (docEl) docEl.style.scrollBehavior = prevBehavior;
  }

  if (shouldForceTop || shouldSmoothReloadRestore) {
    if ('scrollRestoration' in history) {
      try { history.scrollRestoration = 'manual'; } catch (_) {}
    }
    if (navType === 'reload' && window.location.hash && history.replaceState) {
      try { history.replaceState(null, '', window.location.pathname + window.location.search); } catch (_) {}
    }
    scrollToYInstant(0);
  } else if ('scrollRestoration' in history && navType === 'back_forward') {
    try { history.scrollRestoration = 'auto'; } catch (_) {}
  }

  function persistScrollState(y, ts) {
    try {
      sessionStorage.setItem(SCROLL_STATE_KEY, JSON.stringify({ ts: ts || Date.now(), y: Math.max(0, Math.round(y)) }));
    } catch (_) {}
  }

  var _lastActivitySave = 0;
  var lastObservedY = currentScrollY();
  var lastActivityTs = Date.now();
  function recordActiveTs(force, isLifecycle) {
    var now = Date.now();
    if (!force && now - _lastActivitySave < 220) return;
    _lastActivitySave = now;
    var curY = currentScrollY();
    var yToSave = curY;
    if (pendingRestoreY > 0 && !userInteractedScroll) {
      yToSave = Math.max(curY, pendingRestoreY);
    } else if (isLifecycle && curY <= 12 && lastObservedY > 12) {
      // 卸载/隐藏瞬间部分浏览器会把 scrollY 临时归零，保住离开前的真实位置
      yToSave = lastObservedY;
    }
    lastObservedY = curY;
    persistScrollState(yToSave, lastActivityTs);
  }

  if (navType !== 'back_forward') {
    if (shouldSmoothReloadRestore) {
      persistScrollState(savedScrollY, lastActivityTs);
    } else if (shouldForceTop) {
      persistScrollState(0, lastActivityTs);
    }
  }

  function isReloadShortcutKey(e) {
    if (!e) return false;
    return e.key === 'F5' || e.keyCode === 116 || ((e.ctrlKey || e.metaKey) && (e.key === 'r' || e.key === 'R'));
  }

  function cancelRestore() {
    if (!restoreActive) return;
    restoreActive = false;
    var fn = restoreCancel;
    restoreCancel = null;
    if (typeof fn === 'function') {
      try { fn(); } catch (_) {}
    }
    pendingRestoreY = 0;
  }

  function onUserInteract() {
    userInteractedScroll = true;
    pendingRestoreY = 0;
    lastActivityTs = Date.now();
    cancelRestore();
    recordActiveTs(true);
  }

  window.addEventListener('scroll', function () {
    lastActivityTs = Date.now();
    recordActiveTs(false);
  }, { passive: true });

  ['wheel', 'touchmove', 'keydown'].forEach(function (evName) {
    window.addEventListener(evName, function (e) {
      if (evName === 'keydown' && isReloadShortcutKey(e)) {
        recordActiveTs(true, true);
        return;
      }
      onUserInteract();
    }, { passive: true });
  });

  window.addEventListener('pointerdown', function () {
    if (restoreActive) onUserInteract();
  }, { passive: true });

  window.addEventListener('pagehide', function () { recordActiveTs(true, true); });
  window.addEventListener('beforeunload', function () { recordActiveTs(true, true); });
  document.addEventListener('visibilitychange', function () {
    recordActiveTs(true, document.visibilityState === 'hidden');
  });

  var DEV_IMG_FALLBACKS = [
    { sel: '.brand-mark', fallback: 'icon.png' },
    { sel: '#dev_item_loop .dev-ico', fallback: 'data/icon/racer_icon_buff_9.png' },
    { sel: '#dev_item_chg .dev-ico', fallback: 'data/icon/racer_icon_buff_4.png' },
    { sel: '#dev_item_schg .dev-ico', fallback: 'data/icon/racer_icon_buff_7.png' },
    { sel: '#dev_item_acc .dev-ico', fallback: 'data/icon/racer_icon_buff_2.png' }
  ];

  var _revIconMap = null;
  function getRevIconMap() {
    if (_revIconMap || typeof _ICONS === 'undefined' || !_ICONS) return _revIconMap;
    var map = {};
    var keys = Object.keys(_ICONS);
    for (var i = 0; i < keys.length; i++) {
      var k = keys[i], url = _ICONS[k];
      if (url && !map[url]) map[url] = 'data/icon/' + k;
    }
    _revIconMap = map;
    return map;
  }

  function resolveLocalImgFallback(img) {
    if (!img || img.tagName !== 'IMG') return '';
    if (img.dataset && img.dataset.localSrc) return img.dataset.localSrc;
    for (var i = 0; i < DEV_IMG_FALLBACKS.length; i++) {
      var item = DEV_IMG_FALLBACKS[i];
      if (typeof img.matches === 'function' && img.matches(item.sel)) return item.fallback;
    }
    var cur = img.getAttribute('src') || '';
    var rev = getRevIconMap();
    if (rev && rev[cur]) return rev[cur];
    return '';
  }

  function applyDevImgFallback(img, event) {
    if (!img || img.tagName !== 'IMG' || img.dataset.cspFallbackApplied === '1') return;
    // carImage 若自带分步兜底逻辑则仅在提供 data-local-src 时接管
    if (img.id === 'carImage' && !(img.dataset && img.dataset.localSrc)) return;
    var fallback = resolveLocalImgFallback(img);
    if (!fallback) return;
    var cur = img.getAttribute('src') || '';
    if (cur === fallback) return;
    img.dataset.cspFallbackApplied = '1';
    if (img.hasAttribute('crossorigin')) img.removeAttribute('crossorigin');
    img.src = fallback;
    // 阻断同一轮 CDN 失败事件继续向下传给子容器（如 #cardChips / #mateDropdown / img.onerror），避免刚切到本地就被误删
    if (event && typeof event.stopPropagation === 'function') event.stopPropagation();
  }

  // 在 <head> 阶段即挂载捕获监听器，避免首屏图片在 DOMContentLoaded 前加载失败而漏掉 error 事件
  document.addEventListener('error', function (event) {
    applyDevImgFallback(event && event.target, event);
  }, true);

  function on(selector, type, handler, root) {
    var el = (root || document).querySelector(selector);
    if (el) el.addEventListener(type, handler);
  }

  function onActivate(selector, handler, root) {
    var el = (root || document).querySelector(selector);
    if (!el) return;
    el.addEventListener('click', handler);
    el.addEventListener('keydown', function (event) {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        handler.call(this, event);
      }
    });
  }

  function onAll(selector, type, handler, root) {
    var list = (root || document).querySelectorAll(selector);
    for (var i = 0; i < list.length; i++) {
      list[i].addEventListener(type, handler);
    }
  }

  function initTopBarFloat() {
    var bar = document.querySelector('.top-bar');
    if (!bar) return;
    var logoBtn = document.getElementById('topLogoBtn');
    var targetIco = logoBtn ? logoBtn.querySelector('.top-brand-ico') : null;
    var targetName = logoBtn ? logoBtn.querySelector('.top-brand-name') : null;
    var heroMark = document.querySelector('.header .brand-mark');
    var heroTitle = document.querySelector('.header h1');
    var heroSub = document.querySelector('.header p');
    var topCarBtn = document.getElementById('topCarBtn');
    var targetCarImg = topCarBtn ? topCarBtn.querySelector('.top-car-img') : null;
    var targetCarName = topCarBtn ? topCarBtn.querySelector('.top-car-name') : null;
    var calcHeroCar = document.getElementById('carImage');
    var calcHeroName = document.getElementById('carPreviewName');
    var calcHeroWrap = document.getElementById('carPreview');
    var calcHeroStage = calcHeroWrap ? calcHeroWrap.querySelector('.car-stage') : null;
    var calcHeroMeta = calcHeroWrap ? calcHeroWrap.querySelector('.car-meta') : null;
    var appContainer = document.querySelector('.app-container');
    var mq = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
    var calcCarMQ = window.matchMedia ? window.matchMedia('(min-width: 860px)') : null;
    var scrolled = false;
    var ticking = false;
    var userScrolled = false;
    var metrics = null;
    var carMetrics = null;
    var hasCalcCar = false;
    var calcAnimSettled = true;
    var MORPH_DIST = 84;
    var BAR_MORPH_DIST = 72;
    var didScrolledDropIn = false;

    function syncCalcCarSource() {
      var valid = Boolean(
        topCarBtn && targetCarImg && targetCarName && calcHeroCar && calcHeroName &&
        calcHeroName.style.display !== 'none' &&
        (calcHeroName.textContent || '').trim() !== '' &&
        calcHeroCar.style.display !== 'none' &&
        calcHeroCar.getAttribute('src')
      );
      hasCalcCar = valid;
      document.body.classList.toggle('has-calc-car-morph', valid);
      if (valid) {
        var nextSrc = calcHeroCar.src || calcHeroCar.getAttribute('src') || '';
        if (nextSrc && targetCarImg.getAttribute('src') !== nextSrc) {
          targetCarImg.src = nextSrc;
        }
        var nextName = (calcHeroName.textContent || '').trim();
        if (targetCarName.textContent !== nextName) {
          targetCarName.textContent = nextName;
        }
      }
      return valid;
    }

    function canCalcCarMorph() {
      return hasCalcCar && !(mq && mq.matches) && (!calcCarMQ || calcCarMQ.matches);
    }

    function clearCalcCarMorphStyles() {
      bar.style.removeProperty('--tc-img-op');
      bar.style.removeProperty('--tc-name-op');
      if (topCarBtn) topCarBtn.classList.remove('is-interactive');
      document.body.classList.remove('is-calc-car-morphing');
      if (calcHeroCar) {
        calcHeroCar.style.transform = '';
        calcHeroCar.style.opacity = '';
        calcHeroCar.style.visibility = '';
      }
      if (calcHeroName) {
        calcHeroName.style.transform = '';
        calcHeroName.style.opacity = '';
        calcHeroName.style.visibility = '';
      }
    }

    function measureMorph() {
      syncCalcCarSource();
      var reduced = Boolean(mq && mq.matches);
      var canBrand = Boolean(heroMark && heroTitle && targetIco && targetName && !reduced);
      var canCar = Boolean(canCalcCarMorph());
      if (!canBrand && !canCar) {
        metrics = null;
        carMetrics = null;
        return;
      }
      var y = window.pageYOffset || document.documentElement.scrollTop || 0;
      if (y > 4 && !calcAnimSettled) {
        calcAnimSettled = true;
        if (calcHeroCar) calcHeroCar.style.animation = 'none';
        if (calcHeroName) calcHeroName.style.animation = 'none';
      }
      var prevMarkTf = heroMark ? heroMark.style.transform : '';
      var prevTitleTf = heroTitle ? heroTitle.style.transform : '';
      var prevCarTf = calcHeroCar ? calcHeroCar.style.transform : '';
      var prevCarNameTf = calcHeroName ? calcHeroName.style.transform : '';

      if (heroMark) heroMark.style.transform = '';
      if (heroTitle) heroTitle.style.transform = '';
      if (calcHeroCar) calcHeroCar.style.transform = '';
      if (calcHeroName) calcHeroName.style.transform = '';

      var markR = canBrand ? heroMark.getBoundingClientRect() : null;
      var titleR = canBrand ? heroTitle.getBoundingClientRect() : null;
      var srcFs = canBrand ? (parseFloat(getComputedStyle(heroTitle).fontSize) || 30) : 30;
      var carR = canCar ? calcHeroCar.getBoundingClientRect() : null;
      var cNameR = canCar ? calcHeroName.getBoundingClientRect() : null;
      var srcCarFs = canCar ? (parseFloat(getComputedStyle(calcHeroName).fontSize) || 22) : 22;

      var wasScrolled = bar.classList.contains('is-scrolled');
      var wasMorphOpen = bar.classList.contains('is-morph-open');
      var wasInstant = bar.classList.contains('is-instant');
      var prevTbP = bar.style.getPropertyValue('--tb-p');
      bar.style.setProperty('--tb-p', '1');
      bar.classList.add('is-instant', 'is-scrolled', 'is-morph-open');
      void bar.offsetHeight;
      var endIcoR = canBrand ? targetIco.getBoundingClientRect() : null;
      var endNameR = canBrand ? targetName.getBoundingClientRect() : null;
      var dstFs = canBrand ? (parseFloat(getComputedStyle(targetName).fontSize) || 14) : 14;
      var endCarR = canCar ? targetCarImg.getBoundingClientRect() : null;
      var endCarNameR = canCar ? targetCarName.getBoundingClientRect() : null;
      var dstCarFs = canCar ? (parseFloat(getComputedStyle(targetCarName).fontSize) || 13.5) : 13.5;

      if (prevTbP) bar.style.setProperty('--tb-p', prevTbP);
      else bar.style.removeProperty('--tb-p');
      if (!wasScrolled) bar.classList.remove('is-scrolled');
      if (!wasMorphOpen) bar.classList.remove('is-morph-open');
      void bar.offsetHeight;
      if (!wasInstant) bar.classList.remove('is-instant');
      void bar.offsetHeight;

      if (heroMark) heroMark.style.transform = prevMarkTf;
      if (heroTitle) heroTitle.style.transform = prevTitleTf;
      if (calcHeroCar) calcHeroCar.style.transform = prevCarTf;
      if (calcHeroName) calcHeroName.style.transform = prevCarNameTf;

      if (canBrand && markR.width && endIcoR.width && titleR.height && endNameR.height) {
        metrics = {
          sxL: markR.left,
          syL: markR.top + y,
          swL: markR.width,
          exL: endIcoR.left,
          eyL: endIcoR.top,
          ewL: endIcoR.width,
          sxT: titleR.left,
          syT: titleR.top + y,
          shT: titleR.height,
          exT: endNameR.left,
          eyT: endNameR.top,
          ehT: endNameR.height,
          endScaleT: dstFs / srcFs
        };
      } else {
        metrics = null;
      }

      if (canCar && carR.width && endCarR.width && cNameR.height && endCarNameR.height) {
        var syC = carR.top + y;
        var shC = carR.height;
        var syCT = cNameR.top + y;
        var startC = Math.max(120, Math.round(syC - 78));
        var endC = Math.max(startC + 180, Math.round(syC + shC * 0.85 - 52));
        var startCT = Math.max(startC, Math.round(syCT - 270));
        var endCT = Math.max(startCT + 140, Math.round(syCT - endCarNameR.top - 8));
        carMetrics = {
          sxC: carR.left,
          syC: syC,
          swC: carR.width,
          shC: shC,
          exC: endCarR.left,
          eyC: endCarR.top,
          ewC: endCarR.width,
          ehC: endCarR.height,
          startC: startC,
          endC: endC,
          sxT: cNameR.left,
          syT: syCT,
          shT: cNameR.height,
          exT: endCarNameR.left,
          eyT: endCarNameR.top,
          ehT: endCarNameR.height,
          endScaleT: dstCarFs / srcCarFs,
          startT: startCT,
          endT: endCT
        };
      } else {
        carMetrics = null;
      }
    }

    var lastBarP = '', lastMorphOpen = null, lastScrolledApplied = null;
    var lastTbBrandOp = '', lastTcImgOp = '', lastTcNameOp = '';
    var heroPhase = -1, carPhaseC = -1, carPhaseT = -1;
    function resetMorphCache() {
      lastBarP = ''; lastMorphOpen = null; lastScrolledApplied = null;
      lastTbBrandOp = ''; lastTcImgOp = ''; lastTcNameOp = '';
      heroPhase = -1; carPhaseC = -1; carPhaseT = -1;
    }

    function applyCalcCarMorph(y) {
      if (!canCalcCarMorph() || !carMetrics) {
        clearCalcCarMorphStyles();
        carPhaseC = -1; carPhaseT = -1; lastTcImgOp = ''; lastTcNameOp = '';
        if (hasCalcCar && scrolled && ((mq && mq.matches) || (calcCarMQ && calcCarMQ.matches))) {
          bar.style.setProperty('--tc-img-op', '1');
          bar.style.setProperty('--tc-name-op', '1');
          if (topCarBtn) topCarBtn.classList.add('is-interactive');
        }
        return;
      }
      var m = carMetrics;
      var linC = y <= m.startC ? 0 : (y >= m.endC ? 1 : (y - m.startC) / (m.endC - m.startC));
      var linT = y <= m.startT ? 0 : (y >= m.endT ? 1 : (y - m.startT) / (m.endT - m.startT));

      if (linC <= 0 && linT <= 0) {
        if (carPhaseC !== 0 || carPhaseT !== 0) {
          clearCalcCarMorphStyles();
          carPhaseC = 0; carPhaseT = 0; lastTcImgOp = '0'; lastTcNameOp = '0';
        }
        return;
      }

      var anyFlying = (linC > 0 && linC < 1) || (linT > 0 && linT < 1);
      document.body.classList.toggle('is-calc-car-morphing', anyFlying);
      if (topCarBtn) topCarBtn.classList.toggle('is-interactive', linT >= 0.86 || linC >= 0.90);

      if (linC >= 1) {
        if (carPhaseC !== 2) {
          carPhaseC = 2;
          if (lastTcImgOp !== '1') { lastTcImgOp = '1'; bar.style.setProperty('--tc-img-op', '1'); }
          calcHeroCar.style.opacity = '0';
          calcHeroCar.style.visibility = 'hidden';
        }
      } else if (linC <= 0) {
        if (carPhaseC !== 0) {
          carPhaseC = 0;
          if (lastTcImgOp !== '0') { lastTcImgOp = '0'; bar.style.setProperty('--tc-img-op', '0'); }
          calcHeroCar.style.transform = '';
          calcHeroCar.style.opacity = '';
          calcHeroCar.style.visibility = '';
        }
      } else {
        carPhaseC = 1;
        var MOVE_END_C = 0.90;
        var pC = linC >= MOVE_END_C ? 1 : Math.pow(linC / MOVE_END_C, 1.26);
        var endScaleC = m.ewC / m.swC;
        var sC = 1 + (endScaleC - 1) * pC;
        var targetTopC = m.eyC + (m.ehC - m.shC * endScaleC) * 0.5;
        var natTopC = m.syC - y;
        var clampedNatTopC = natTopC < targetTopC ? targetTopC : natTopC;
        var curTopC = clampedNatTopC + (targetTopC - clampedNatTopC) * pC;
        var txC = (m.exC - m.sxC) * pC;
        var tyC = curTopC - natTopC;
        calcHeroCar.style.visibility = 'visible';
        calcHeroCar.style.transform = 'translate3d(' + txC.toFixed(2) + 'px,' + tyC.toFixed(2) + 'px,0) scale(' + sC.toFixed(4) + ')';

        var handoffC = linC <= MOVE_END_C ? 0 : (linC - MOVE_END_C) / (1 - MOVE_END_C);
        var hcStr = handoffC.toFixed(3);
        calcHeroCar.style.opacity = (1 - handoffC).toFixed(3);
        if (lastTcImgOp !== hcStr) { lastTcImgOp = hcStr; bar.style.setProperty('--tc-img-op', hcStr); }
      }

      if (linT >= 1) {
        if (carPhaseT !== 2) {
          carPhaseT = 2;
          if (lastTcNameOp !== '1') { lastTcNameOp = '1'; bar.style.setProperty('--tc-name-op', '1'); }
          calcHeroName.style.opacity = '0';
          calcHeroName.style.visibility = 'hidden';
        }
      } else if (linT <= 0) {
        if (carPhaseT !== 0) {
          carPhaseT = 0;
          if (lastTcNameOp !== '0') { lastTcNameOp = '0'; bar.style.setProperty('--tc-name-op', '0'); }
          calcHeroName.style.transform = '';
          calcHeroName.style.opacity = '';
          calcHeroName.style.visibility = '';
        }
      } else {
        carPhaseT = 1;
        var MOVE_END_T = 0.86;
        var pT = linT >= MOVE_END_T ? 1 : Math.pow(linT / MOVE_END_T, 1.06);
        var sT = 1 + (m.endScaleT - 1) * pT;
        var targetTopT = m.eyT + (m.ehT - m.shT * m.endScaleT) * 0.5;
        var natTopT = m.syT - y;
        var clampedNatTopT = natTopT < targetTopT ? targetTopT : natTopT;
        var curTopT = clampedNatTopT + (targetTopT - clampedNatTopT) * pT;
        var txT = (m.exT - m.sxT) * pT;
        var tyT = curTopT - natTopT;
        calcHeroName.style.visibility = 'visible';
        calcHeroName.style.transform = 'translate3d(' + txT.toFixed(2) + 'px,' + tyT.toFixed(2) + 'px,0) scale(' + sT.toFixed(4) + ')';

        var handoffT = linT <= MOVE_END_T ? 0 : (linT - MOVE_END_T) / (1 - MOVE_END_T);
        var htStr = handoffT.toFixed(3);
        calcHeroName.style.opacity = (1 - handoffT).toFixed(3);
        if (lastTcNameOp !== htStr) { lastTcNameOp = htStr; bar.style.setProperty('--tc-name-op', htStr); }
      }
    }

    function applyHeroMorph(y) {
      if (!heroMark || !heroTitle || !metrics || (mq && mq.matches)) {
        bar.style.removeProperty('--tb-brand-op');
        lastTbBrandOp = ''; heroPhase = -1;
        document.body.classList.remove('is-brand-morphing');
        if (heroMark) { heroMark.style.transform = ''; heroMark.style.opacity = ''; heroMark.style.visibility = ''; }
        if (heroTitle) { heroTitle.style.transform = ''; heroTitle.style.opacity = ''; heroTitle.style.visibility = ''; }
        if (heroSub) { heroSub.style.transform = ''; heroSub.style.opacity = ''; heroSub.style.visibility = ''; }
        return;
      }
      var p = y <= 0 ? 0 : (y >= MORPH_DIST ? 1 : y / MORPH_DIST);
      if (p <= 0) {
        if (heroPhase === 0) return;
        heroPhase = 0;
        document.body.classList.remove('is-brand-morphing');
        if (lastTbBrandOp !== '0') { lastTbBrandOp = '0'; bar.style.setProperty('--tb-brand-op', '0'); }
        heroMark.style.transform = '';
        heroMark.style.opacity = '';
        heroMark.style.visibility = '';
        heroTitle.style.transform = '';
        heroTitle.style.opacity = '';
        heroTitle.style.visibility = '';
        if (heroSub) {
          heroSub.style.transform = '';
          heroSub.style.opacity = '';
          heroSub.style.visibility = '';
        }
        return;
      }

      if (p >= 1) {
        if (heroPhase === 2) return;
        heroPhase = 2;
        document.body.classList.remove('is-brand-morphing');
        if (lastTbBrandOp !== '1') { lastTbBrandOp = '1'; bar.style.setProperty('--tb-brand-op', '1'); }
        heroMark.style.opacity = '0';
        heroMark.style.visibility = 'hidden';
        heroTitle.style.opacity = '0';
        heroTitle.style.visibility = 'hidden';
        if (heroSub) {
          heroSub.style.opacity = '0';
          heroSub.style.visibility = 'hidden';
        }
        return;
      }

      heroPhase = 1;
      document.body.classList.add('is-brand-morphing');
      var m = metrics;

      // 全程单调直线飞向稳态目标位，前 86% 完成缩放对位，后 14% 原地零偏移交叉淡入
      var MOVE_END = 0.86;
      var pMove = p >= MOVE_END ? 1 : (p / MOVE_END);

      var sL = 1 + (m.ewL / m.swL - 1) * pMove;
      var natTopL = m.syL - y;
      var clampedNatL = natTopL < m.eyL ? m.eyL : natTopL;
      var curTopL = clampedNatL + (m.eyL - clampedNatL) * pMove;
      var txL = (m.exL - m.sxL) * pMove;
      var tyL = curTopL - natTopL;
      heroMark.style.visibility = 'visible';
      heroMark.style.transform = 'translate3d(' + txL.toFixed(2) + 'px,' + tyL.toFixed(2) + 'px,0) scale(' + sL.toFixed(4) + ')';

      var sT = 1 + (m.endScaleT - 1) * pMove;
      var targetTopT = m.eyT + (m.ehT - m.shT * m.endScaleT) * 0.5;
      var natTopT = m.syT - y;
      var clampedNatT = natTopT < targetTopT ? targetTopT : natTopT;
      var curTopT = clampedNatT + (targetTopT - clampedNatT) * pMove;
      var txT = (m.exT - m.sxT) * pMove;
      var tyT = curTopT - natTopT;
      heroTitle.style.visibility = 'visible';
      heroTitle.style.transform = 'translate3d(' + txT.toFixed(2) + 'px,' + tyT.toFixed(2) + 'px,0) scale(' + sT.toFixed(4) + ')';

      var handoff = p <= MOVE_END ? 0 : (p - MOVE_END) / (1 - MOVE_END);
      var heroOp = (1 - handoff).toFixed(3);
      var hStr = handoff.toFixed(3);
      heroMark.style.opacity = heroOp;
      heroTitle.style.opacity = heroOp;
      if (lastTbBrandOp !== hStr) { lastTbBrandOp = hStr; bar.style.setProperty('--tb-brand-op', hStr); }

      if (heroSub) {
        var subP = Math.min(1, p * 2.2);
        heroSub.style.visibility = subP >= 1 ? 'hidden' : 'visible';
        heroSub.style.opacity = (1 - subP).toFixed(3);
        heroSub.style.transform = 'translate3d(0,' + (-6 * subP).toFixed(2) + 'px,0)';
      }
    }

    function playDropIn() {
      if ((mq && mq.matches) || didScrolledDropIn) return;
      didScrolledDropIn = true;
      bar.classList.remove('is-drop-in');
      void bar.offsetWidth;
      bar.classList.add('is-drop-in');
      setTimeout(function () {
        bar.classList.remove('is-drop-in');
      }, 420);
    }

    function applyState(instant, allowDropIn) {
      var y = window.pageYOffset || document.documentElement.scrollTop || 0;
      var reduced = Boolean(mq && mq.matches);
      var barP = reduced
        ? (y > 24 ? 1 : 0)
        : (y <= 0 ? 0 : (y >= BAR_MORPH_DIST ? 1 : y / BAR_MORPH_DIST));
      if (instant) scrolled = y > 24;
      else if (!scrolled && y > 24) scrolled = true;
      else if (scrolled && y < 8) scrolled = false;
      var barPStr = barP.toFixed(3);
      var morphOpen = barP > 0.01;
      if (instant || lastBarP !== barPStr) {
        lastBarP = barPStr;
        bar.style.setProperty('--tb-p', barPStr);
      }
      if (instant || lastMorphOpen !== morphOpen) {
        lastMorphOpen = morphOpen;
        bar.classList.toggle('is-morph-open', morphOpen);
      }
      if (instant) {
        resetMorphCache();
        lastBarP = barPStr;
        lastMorphOpen = morphOpen;
        lastScrolledApplied = scrolled;
        bar.classList.add('is-instant');
        bar.classList.toggle('is-scrolled', scrolled);
        document.body.classList.toggle('top-bar-scrolled', scrolled);
        measureMorph();
        applyHeroMorph(y);
        applyCalcCarMorph(y);
        void bar.offsetHeight;
        if (allowDropIn && scrolled) playDropIn();
        window.requestAnimationFrame(function () {
          bar.classList.remove('is-instant');
        });
      } else {
        if (lastScrolledApplied !== scrolled) {
          lastScrolledApplied = scrolled;
          bar.classList.toggle('is-scrolled', scrolled);
          document.body.classList.toggle('top-bar-scrolled', scrolled);
        }
        if (y > 4 && !calcAnimSettled) {
          calcAnimSettled = true;
          if (calcHeroCar) calcHeroCar.style.animation = 'none';
          if (calcHeroName) calcHeroName.style.animation = 'none';
          measureMorph();
          resetMorphCache();
          lastBarP = barPStr; lastMorphOpen = morphOpen; lastScrolledApplied = scrolled;
        }
        applyHeroMorph(y);
        applyCalcCarMorph(y);
      }
    }

    var lastSyncY = -1;
    function sync() {
      ticking = false;
      var curY = window.pageYOffset || document.documentElement.scrollTop || 0;
      if (curY === lastSyncY) return;
      lastSyncY = curY;
      applyState(false, false);
    }

    function onScroll() {
      userScrolled = true;
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(sync);
      }
    }

    if (shouldForceTop && !userInteractedScroll) {
      scrollToYInstant(0);
    }

    var didRunReloadRestore = false;
    function runSmoothReloadRestore() {
      if (didRunReloadRestore || !shouldSmoothReloadRestore) return;
      didRunReloadRestore = true;
      var target = pendingRestoreY;
      if (!target || target <= 12 || userInteractedScroll) {
        pendingRestoreY = 0;
        return;
      }
      scrollToYInstant(0);
      applyState(true, false);

      function getMaxY() {
        var docEl = document.documentElement;
        return Math.max(0, (docEl ? docEl.scrollHeight : 0) - (window.innerHeight || 0));
      }
      function isReducedMotion() {
        return Boolean(mq && mq.matches) || Boolean(document.body && document.body.classList.contains('performance-mode'));
      }

      var rafId = 0;
      var cancelled = false;
      var nativeSmoothActive = false;
      var cancelNativeSmooth = null;

      function stopNativeSmooth() {
        if (!nativeSmoothActive) return;
        nativeSmoothActive = false;
        var docEl = document.documentElement;
        var prevInline = docEl ? docEl.style.scrollBehavior : '';
        if (docEl) docEl.style.scrollBehavior = 'auto';
        try { window.scrollTo(0, currentScrollY()); } catch (_) {}
        if (docEl) docEl.style.scrollBehavior = prevInline;
      }

      function cleanup() {
        cancelled = true;
        if (rafId) {
          window.cancelAnimationFrame(rafId);
          rafId = 0;
        }
        restoreActive = false;
        restoreCancel = null;
        pendingRestoreY = 0;
      }

      restoreActive = true;
      restoreCancel = function () {
        if (cancelNativeSmooth) cancelNativeSmooth();
        else cleanup();
      };

      var waitStart = (window.performance && performance.now) ? performance.now() : Date.now();
      var HEIGHT_WAIT_MS = 900;

      function beginAnimation(clampedY) {
        if (cancelled || userInteractedScroll) { cleanup(); return; }
        if (clampedY <= 12) { cleanup(); return; }
        if (isReducedMotion()) {
          applyState(true, true);
          scrollToYInstant(clampedY);
          cleanup();
          var settleLeft = 2;
          (function settleJump() {
            if (userInteractedScroll) return;
            scrollToYInstant(clampedY);
            if (settleLeft-- > 0) window.requestAnimationFrame(settleJump);
          })();
          return;
        }
        if (!metrics && !carMetrics) measureMorph();
        nativeSmoothActive = true;
        var smoothEnded = false;
        var fallbackTimer = 0;
        var scrollEndHandler = null;

        function finishNativeSmooth(cancelledByUser) {
          if (smoothEnded) return;
          smoothEnded = true;
          if (cancelledByUser) stopNativeSmooth();
          nativeSmoothActive = false;
          if (scrollEndHandler && 'onscrollend' in window) {
            window.removeEventListener('scrollend', scrollEndHandler);
          }
          if (fallbackTimer) {
            clearTimeout(fallbackTimer);
            fallbackTimer = 0;
          }
          cancelNativeSmooth = null;
          cleanup();
        }
        cancelNativeSmooth = function () { finishNativeSmooth(true); };

        if ('onscrollend' in window) {
          scrollEndHandler = function () { finishNativeSmooth(false); };
          window.addEventListener('scrollend', scrollEndHandler, { once: true });
        }
        fallbackTimer = setTimeout(function () {
          finishNativeSmooth(false);
        }, Math.min(2600, Math.max(1200, 700 + Math.sqrt(Math.max(0, clampedY)) * 24)));

        try {
          window.scrollTo({ top: clampedY, behavior: 'smooth' });
        } catch (_) {
          scrollToYInstant(clampedY);
          finishNativeSmooth(false);
        }
      }

      function waitHeight() {
        if (cancelled || userInteractedScroll) { cleanup(); return; }
        var now = (window.performance && performance.now) ? performance.now() : Date.now();
        var maxY = getMaxY();
        var pageLoaded = document.readyState === 'complete';
        if ((maxY >= target - 1 && pageLoaded) || (now - waitStart) >= HEIGHT_WAIT_MS) {
          beginAnimation(Math.min(target, maxY));
          return;
        }
        rafId = window.requestAnimationFrame(waitHeight);
      }

      // 先等两帧让首屏 DOM/草稿布局落稳，再等待页面高度达标并执行单次原生平滑滚动
      rafId = window.requestAnimationFrame(function () {
        rafId = window.requestAnimationFrame(waitHeight);
      });
    }

    function onInitialLanding(ev) {
      if (ev && ev.persisted && shouldForceTop && !userInteractedScroll) {
        scrollToYInstant(0);
      }
      if (!userScrolled && !shouldSmoothReloadRestore) applyState(true, true);
    }

    function remeasureAndApply() {
      measureMorph();
      resetMorphCache();
      var y = window.pageYOffset || document.documentElement.scrollTop || 0;
      applyHeroMorph(y);
      applyCalcCarMorph(y);
    }

    function onHeroMorphSettle() {
      calcAnimSettled = true;
      scheduleCarMorphSync();
    }

    function getHeroSourceKey() {
      var phNode = document.getElementById('carPreviewPlaceholder');
      return [
        calcHeroCar ? (calcHeroCar.getAttribute('src') || '') : '',
        calcHeroCar ? calcHeroCar.style.display : '',
        calcHeroName ? calcHeroName.style.display : '',
        calcHeroName ? (calcHeroName.textContent || '').trim() : '',
        phNode ? phNode.style.display : ''
      ].join('|');
    }

    var lastHeroSourceKey = getHeroSourceKey();
    var carSyncRaf = 0;
    function scheduleCarMorphSync() {
      if (carSyncRaf) return;
      carSyncRaf = window.requestAnimationFrame(function () {
        carSyncRaf = 0;
        lastHeroSourceKey = getHeroSourceKey();
        remeasureAndApply();
      });
    }

    function onHeroSourceMutation() {
      var nextKey = getHeroSourceKey();
      if (nextKey === lastHeroSourceKey) return;
      lastHeroSourceKey = nextKey;
      calcAnimSettled = false;
      if (calcHeroCar && calcHeroCar.style.animation === 'none') calcHeroCar.style.animation = '';
      if (calcHeroName && calcHeroName.style.animation === 'none') calcHeroName.style.animation = '';
      scheduleCarMorphSync();
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', function () { applyState(true, false); }, { passive: true });
    window.addEventListener('load', onInitialLanding, { once: true });
    window.addEventListener('pageshow', onInitialLanding);
    window.addEventListener('hashchange', function () { applyState(true, false); });
    if (document.fonts && document.fonts.ready && typeof document.fonts.ready.then === 'function') {
      document.fonts.ready.then(remeasureAndApply);
    }
    var langBtn = document.getElementById('langToggleBtn');
    if (langBtn) {
      langBtn.addEventListener('click', function () {
        window.requestAnimationFrame(remeasureAndApply);
      });
    }
    if (calcHeroCar) {
      calcHeroCar.addEventListener('load', scheduleCarMorphSync);
      calcHeroCar.addEventListener('animationend', onHeroMorphSettle);
    }
    if (calcHeroName) {
      calcHeroName.addEventListener('animationend', onHeroMorphSettle);
    }
    var tutDetails = document.querySelector('.tutorial-details');
    if (tutDetails) {
      tutDetails.addEventListener('toggle', scheduleCarMorphSync);
    }
    if (typeof MutationObserver === 'function' && (calcHeroCar || calcHeroName)) {
      var carMo = new MutationObserver(onHeroSourceMutation);
      if (calcHeroCar) carMo.observe(calcHeroCar, { attributes: true, attributeFilter: ['src', 'style'] });
      if (calcHeroName) carMo.observe(calcHeroName, { childList: true, characterData: true, subtree: true, attributes: true, attributeFilter: ['style'] });
      var phEl = document.getElementById('carPreviewPlaceholder');
      if (phEl) carMo.observe(phEl, { attributes: true, attributeFilter: ['style'] });
    }
    if (typeof ResizeObserver === 'function' && (calcHeroWrap || appContainer)) {
      var carRo = new ResizeObserver(scheduleCarMorphSync);
      if (calcHeroWrap) carRo.observe(calcHeroWrap);
      if (calcHeroStage) carRo.observe(calcHeroStage);
      if (calcHeroMeta) carRo.observe(calcHeroMeta);
      if (tutDetails) carRo.observe(tutDetails);
      if (appContainer) carRo.observe(appContainer);
    }
    applyState(true, !shouldSmoothReloadRestore);
    if (shouldSmoothReloadRestore) runSmoothReloadRestore();

    if (topCarBtn) {
      topCarBtn.addEventListener('click', function () {
        var reduced = mq && mq.matches;
        window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
      });
    }

    if (logoBtn) {
      logoBtn.addEventListener('click', function () {
        var reduce = !!(mq && mq.matches);
        window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
      });
    }

    var logoIco = logoBtn ? logoBtn.querySelector('.top-brand-ico') : null;
    if (logoIco && logoIco.complete && logoIco.naturalWidth === 0) {
      applyDevImgFallback(logoIco);
    }
  }

  function bindStaticControls() {
    // 24 个赋能图标优先切到 B 站 CDN，原仓库路径留作失效兜底
    if (typeof _ICONS !== 'undefined' && _ICONS) {
      var empImgs = document.querySelectorAll('.empower-ico');
      for (var ei = 0; ei < empImgs.length; ei++) {
        var eImg = empImgs[ei];
        var raw = eImg.getAttribute('src') || '';
        if (raw.indexOf('data/icon/') === 0) {
          var relKey = raw.slice('data/icon/'.length);
          if (_ICONS[relKey]) {
            eImg.dataset.localSrc = raw;
            eImg.src = _ICONS[relKey];
          }
        }
      }
    }

    // 兜底检查已在 DOMContentLoaded 前加载失败的静态/增益装置图标
    for (var i = 0; i < DEV_IMG_FALLBACKS.length; i++) {
      var img = document.querySelector(DEV_IMG_FALLBACKS[i].sel);
      if (img && img.complete && img.naturalWidth === 0) {
        applyDevImgFallback(img);
      }
    }

    // 顶部栏与菜单
    initTopBarFloat();
    on('#authorBtn', 'click', function () { toggleAuthorMenu(); });
    onActivate('#authorMenu > div.dropdown-option:not(.pv-fx-opt)', function () { resetTutorial(); });
    onActivate('#animFxOption', function () { toggleAnimFx(); });
    onActivate('#autoDraftOption', function () { toggleAutoDraft(); });
    on('#langToggleBtn', 'click', function () { toggleLanguage(); });
    on('#themeBtn', 'click', function () { toggleTheme(); });
    on('#closeTutorialBtn', 'click', function (event) {
      event.preventDefault();
      event.stopPropagation();
      closeTutorial();
    });

    // 计算模式切换
    on('#modeSwitch .mode-opt[data-mode="solo"]', 'click', function () { setCalcMode('solo'); });
    on('#modeSwitch .mode-opt[data-mode="team"]', 'click', function () { setCalcMode('team'); });
    on('#modeSwitch .mode-opt[data-mode="support"]', 'click', function () { setCalcMode('support'); });

    // 选车与筛选
    on('#carSearch', 'input', function () { filterCarList(); });
    on('#filterPosBtn', 'click', function () { toggleFilterMenu('pos'); });
    on('#filterSpecBtn', 'click', function () { toggleFilterMenu('spec'); });
    on('#carListBtn', 'click', function () { toggleCarDropdown(); });

    // 团魂与增益装置
    on('#inputTuanhun', 'input', function () { onSoulInput(); });
    onAll('#dev_chk_loop, #dev_chk_chg, #dev_chk_schg, #dev_chk_acc', 'change', function () {
      onDeviceToggle(this);
    });
    on('#mateListBtn', 'click', function () { toggleMateDropdown(); });
    on('#teamInBase', 'input', function () { onMateBaseInput(); });
    on('#supBase', 'input', function () { onSupBaseInput(); });
    on('#supCore', 'change', function () { calculate(); });
    on('#supMateSoul', 'input', function () { clampInput('supMateSoul'); calculate(); });

    // 触发重算 + 自动联动
    onAll(
      '#dev_sub_first, #teamInFirst, #ultThreshold, #startCharge, #baseNitro, #baseUltDuration, #extraEfficiency, #valExtraNitro, #valExtraUltFirst, #valExtraUltLoop, #valExtraPerSec, #valCustomTrig, #customTrigFirstCount, #jiezou_sub_first, #huaxin_sub_first',
      'input',
      function () {
        triggerAutoCalc(currentActiveField);
        calculate();
      }
    );
    onAll('#teamInCore, #isSpec, #chkExtraNitroFirst, #chkExtraNitroLoop, #chkExtraPerSecFirst, #chkExtraPerSecLoop', 'change', function () {
      triggerAutoCalc(currentActiveField);
      calculate();
    });

    // 仅触发重算
    onAll(
      '#dev_sub_loop, #teamInLoop, #supCount, #supMateEff, #jiezou_sub_loop, #huaxin_sub_loop, #customTrigLoopCount',
      'input',
      function () { calculate(); }
    );
    onAll('#queyi_sub_self, #queyi_sub_enemy', 'change', function () { calculate(); });
    on('#chkLoopCarryFirst', 'change', function () { calculate(); });

    // 氮气规格单选与时长同步
    onAll('input[name="nitroRadio"]', 'change', function () { handleNitroRadioChange(); });
    var nitroSpecs = ['1x5', '1x6', '2x2', '2x3', '2x25', '3x2'];
    nitroSpecs.forEach(function (spec) {
      on('#time_' + spec, 'input', function () { syncNitroTimes(spec); });
    });

    // 反制与干扰滑块
    on('#counterRange', 'input', function () { updateCounterSlider(); });
    on('#debuffRange', 'input', function () { updateDebuffSlider(); });

    // 赋能面板
    on('#empowerSeg .empower-seg-opt[data-tab="core"]', 'click', function () { switchEmpowerTab('core'); });
    on('#empowerSeg .empower-seg-opt[data-tab="sub"]', 'click', function () { switchEmpowerTab('sub'); });
    on('#empowerClearBtn', 'click', function () { clearAllEmpowers(); });
    onAll('.empower-checkbox', 'change', function () { handleEmpowerChange(this); });

    // 扩展自充能开关
    onAll('#hasExtraNitro, #hasExtraUlt, #hasExtraPerSec', 'change', function () {
      toggleExtraUI();
      triggerAutoCalc(currentActiveField);
      calculate();
    });

    // 智能芯片联动与氮气个数
    on('#inputFirstNitroCount', 'input', function () {
      clampInput('inputFirstNitroCount');
      triggerAutoCalc(currentActiveField);
      calculate();
    });
    on('.tm-chip-moved .tm-link', 'click', function () {
      var t = document.getElementById('cardTeamSrc');
      if (t) t.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
    on('#calcAreaFirst .mode-bar .mode-btn', 'click', function () { resetAutoCalc(); });
    on('#inputXianji', 'input', function () { onFieldInput('xianji'); });
    on('#inputHuineng', 'input', function () { onFieldInput('huineng'); });
    on('#calcAreaLoop .mode-bar .mode-btn.is-alt', 'click', function () { resetAutoNitroCount(); });
    on('#inputNitroCount', 'input', function () { onNitroCountInput(); });

    // 导出与分享
    on('.share-btn.btn-text', 'click', function () { exportConfigText(this); });
    on('.share-btn.btn-image', 'click', function () { exportConfigImage(); });
    on('.share-btn.btn-link', 'click', function () { exportConfigLink(this); });
  }

  function activateAsyncFonts() {
    var links = document.querySelectorAll('link[data-async-font]');
    for (var i = 0; i < links.length; i++) {
      (function (lnk) {
        if (lnk.media === 'all') return;
        var flip = function () { if (lnk.media !== 'all') lnk.media = 'all'; };
        if (lnk.sheet) { flip(); return; }
        lnk.addEventListener('load', flip, { once: true });
        lnk.addEventListener('error', flip, { once: true });
        setTimeout(flip, 2500);
      })(links[i]);
    }
  }
  activateAsyncFonts();

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () {
      activateAsyncFonts();
      bindStaticControls();
    }, { once: true });
  } else {
    bindStaticControls();
  }
})();
