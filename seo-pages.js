/* 王牌竞速计算器 · 静态百科与赛车目录交互脚本（零内联依赖，严格遵守 CSP） */
(function () {
  'use strict';

  // 区分「短时刷新」与「常规打开/长间隔重载」：5 分钟内刷新从顶部平滑滚回原位，常规打开及长间隔重载一律回顶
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

  var prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var BOX = ['height', 'paddingTop', 'paddingBottom'];

  // 1. B站 CDN 图片失效时自动回退到本地 data/* 资源（含 defer 脚本加载前已失败的首屏图）
  function applyImageFallback(img) {
    if (!img || img.tagName !== 'IMG') return;
    var localSrc = img.getAttribute('data-local-src');
    if (!localSrc || img.getAttribute('data-fallback-applied') === '1') return;
    img.setAttribute('data-fallback-applied', '1');
    img.src = localSrc;
  }

  document.addEventListener('error', function (e) {
    applyImageFallback(e.target);
  }, true);

  // 1.1 车辆故事官方分享图加载失败时优雅降级为单栏全宽卡片
  function degradeStoryShareImage(img) {
    if (!img || img.tagName !== 'IMG' || !img.classList || !img.classList.contains('story-share-img')) return;
    if (img.getAttribute('data-share-degraded') === '1') return;
    img.setAttribute('data-share-degraded', '1');
    var wrap = img.closest ? img.closest('.story-share-wrap') : null;
    if (wrap) wrap.hidden = true;
    var card = img.closest ? img.closest('.story-card--with-share') : null;
    if (card) card.classList.remove('story-card--with-share');
  }

  document.addEventListener('error', function (e) {
    degradeStoryShareImage(e.target);
  }, true);

  [].forEach.call(document.querySelectorAll('link[data-async-font]'), function (lnk) {
    if (lnk.media === 'all') return;
    var flip = function () { if (lnk.media !== 'all') lnk.media = 'all'; };
    if (lnk.sheet) { flip(); return; }
    lnk.addEventListener('load', flip, { once: true });
    lnk.addEventListener('error', flip, { once: true });
    setTimeout(flip, 2500);
  });

  [].forEach.call(document.querySelectorAll('img[data-local-src]'), function (img) {
    if (img.complete && img.naturalWidth === 0) applyImageFallback(img);
  });

  // 2. 首屏进场与滚动单次揭露动画
  function initReveals() {
    var items = [].slice.call(document.querySelectorAll('[data-reveal]'));
    if (!items.length) return;
    if (prefersReduced || !('IntersectionObserver' in window)) {
      items.forEach(function (el) { el.classList.add('is-revealed'); });
      return;
    }
    var vh = window.innerHeight || 900;
    var pending = [];
    items.forEach(function (el) {
      var rect = el.getBoundingClientRect();
      if (rect.top < vh * 0.92) {
        el.classList.add('is-revealed');
      } else {
        pending.push(el);
      }
    });
    if (!pending.length) return;
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-revealed');
        io.unobserve(entry.target);
      });
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0.04 });
    pending.forEach(function (el) { io.observe(el); });
    document.documentElement.classList.add('seo-js-ready');
  }

  // 3. <details> 手风琴 WAAPI 真实高度平滑开合（与主站 __pvMorph 同源算法）
  function measureBox(el) {
    var cs = getComputedStyle(el);
    return {
      height: el.getBoundingClientRect().height + 'px',
      paddingTop: cs.paddingTop,
      paddingBottom: cs.paddingBottom
    };
  }

  function animateDetails(det) {
    var summary = det.querySelector(':scope > summary');
    var body = det.querySelector(':scope > .seo-acc-body');
    if (!summary || !body) return;
    det.classList.add('is-js');

    det.addEventListener('click', function (e) {
      if (!e.target.closest('summary') || e.target.closest('a, button')) return;
      e.preventDefault();
      if (prefersReduced || !body.animate) {
        det.open = !det.open;
        return;
      }

      var curAnim = body.__seoAnim;
      var opening = curAnim ? det.classList.contains('is-closing') : !det.open;
      var fromStyles;
      if (curAnim) {
        var cs = getComputedStyle(body);
        fromStyles = {
          height: cs.height,
          paddingTop: cs.paddingTop,
          paddingBottom: cs.paddingBottom,
          opacity: cs.opacity
        };
        curAnim.cancel();
      } else if (det.open) {
        fromStyles = measureBox(body);
        fromStyles.opacity = '1';
      } else {
        fromStyles = { height: '0px', paddingTop: '0px', paddingBottom: '0px', opacity: '0' };
      }

      if (opening) {
        det.classList.remove('is-closing');
        det.open = true;
        var toStyles = measureBox(body);
        toStyles.opacity = '1';
        var dist = Math.abs(parseFloat(toStyles.height) - parseFloat(fromStyles.height));
        var dur = Math.min(380, Math.max(220, Math.round(180 + dist * 0.35)));
        body.style.overflow = 'hidden';
        var animOpen = body.animate([fromStyles, toStyles], {
          duration: dur,
          easing: 'cubic-bezier(0.22, 1, 0.36, 1)'
        });
        body.__seoAnim = animOpen;
        animOpen.onfinish = animOpen.oncancel = function () {
          if (body.__seoAnim !== animOpen) return;
          body.__seoAnim = null;
          body.style.overflow = '';
        };
      } else {
        det.classList.add('is-closing');
        var distClose = parseFloat(fromStyles.height) || 120;
        var durClose = Math.min(320, Math.max(200, Math.round(160 + distClose * 0.28)));
        body.style.overflow = 'hidden';
        var animClose = body.animate([
          fromStyles,
          { height: '0px', paddingTop: '0px', paddingBottom: '0px', opacity: '0' }
        ], {
          duration: durClose,
          easing: 'cubic-bezier(0.25, 1, 0.5, 1)'
        });
        body.__seoAnim = animClose;
        animClose.onfinish = function () {
          if (body.__seoAnim !== animClose) return;
          body.__seoAnim = null;
          det.open = false;
          det.classList.remove('is-closing');
          body.style.overflow = '';
        };
        animClose.oncancel = function () {
          if (body.__seoAnim !== animClose) return;
          body.__seoAnim = null;
          body.style.overflow = '';
        };
      }
    });
  }

  function initAccordions() {
    [].forEach.call(document.querySelectorAll('details.seo-acc'), animateDetails);
  }

  // 4. 使用指南与详情页：吸顶章节导航联动
  function initGuideToc() {
    var toc = document.getElementById('guideToc') || document.getElementById('carQuickNav');
    if (!toc) return;
    var scrollBox = toc.querySelector('.seo-sticky-scroll') || toc;
    var links = [].slice.call(toc.querySelectorAll('a[href^="#"]'));
    var targets = links.map(function (a) {
      var id = a.getAttribute('href').slice(1);
      return { link: a, el: document.getElementById(id) };
    }).filter(function (item) { return Boolean(item.el); });
    if (!targets.length) return;

    var pinnedBottom = false;

    function setActive(activeLink) {
      links.forEach(function (a) {
        a.classList.toggle('is-active', a === activeLink);
      });
      if (activeLink && scrollBox.scrollWidth > scrollBox.clientWidth) {
        var left = activeLink.offsetLeft - (scrollBox.clientWidth - activeLink.offsetWidth) / 2;
        scrollBox.scrollTo({ left: Math.max(0, left), behavior: prefersReduced ? 'auto' : 'smooth' });
      }
    }

    function activateFromHash() {
      var id = location.hash ? location.hash.slice(1) : '';
      if (!id) return;
      for (var i = 0; i < targets.length; i += 1) {
        if (targets[i].el.id === id) {
          pinnedBottom = false;
          setActive(targets[i].link);
          return;
        }
      }
    }

    function syncBottomHighlight() {
      var doc = document.documentElement;
      var viewport = window.innerHeight || doc.clientHeight;
      var atBottom = window.scrollY + viewport >= doc.scrollHeight - 24;
      if (atBottom) {
        pinnedBottom = true;
        setActive(targets[targets.length - 1].link);
      } else if (pinnedBottom) {
        pinnedBottom = false;
      }
    }

    links.forEach(function (a) {
      a.addEventListener('click', function (e) {
        var id = a.getAttribute('href').slice(1);
        var target = document.getElementById(id);
        if (!target) return;
        e.preventDefault();
        pinnedBottom = false;
        setActive(a);
        var offset = window.innerWidth <= 760 ? 118 : 130;
        var top = target.getBoundingClientRect().top + window.scrollY - offset;
        window.scrollTo({ top: Math.max(0, top), behavior: prefersReduced ? 'auto' : 'smooth' });
        if (history.replaceState) history.replaceState(null, '', '#' + id);
      });
    });

    if ('IntersectionObserver' in window) {
      var visible = new Map();
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          visible.set(entry.target, entry.isIntersecting);
        });
        if (pinnedBottom) return;
        for (var i = 0; i < targets.length; i += 1) {
          if (visible.get(targets[i].el)) {
            setActive(targets[i].link);
            break;
          }
        }
      }, { rootMargin: '-128px 0px -65% 0px', threshold: 0.01 });
      targets.forEach(function (item) { io.observe(item.el); });
    }

    var bottomRaf = 0;
    function scheduleBottomHighlight() {
      if (bottomRaf) return;
      bottomRaf = requestAnimationFrame(function () {
        bottomRaf = 0;
        syncBottomHighlight();
      });
    }
    window.addEventListener('scroll', scheduleBottomHighlight, { passive: true });
    window.addEventListener('hashchange', activateFromHash);
    window.addEventListener('popstate', activateFromHash);
    syncBottomHighlight();
    activateFromHash();
  }

  // 4.5 站点元配置车辆显隐（静态百科页轻量应用，缓存 60 秒内零网络请求）
  var SITE_META_CACHE_KEY = 'arc_site_meta_cache_v1';
  var SITE_META_CACHE_TTL_MS = 60000;
  var UNSAFE_CHIP_KEYS = ['__proto__', 'constructor', 'prototype'];
  var directoryApplyFilter = null;
  var directoryInitialized = false;
  var metaUpcomingGroupEl = null;
  var metaUpcomingCardEls = Object.create(null);
  var guideVaultListsKnown = false;
  var siteMetaVersionChecked = false;

  function isUnsafeChipKey(id) {
    return UNSAFE_CHIP_KEYS.indexOf(String(id || '').toLowerCase()) >= 0;
  }
  function normalizeConfigVersion(raw) {
    if (typeof raw === 'number' && isFinite(raw)) return String(raw);
    if (typeof raw !== 'string') return '';
    return raw.replace(/[\u0000-\u001F\u007F]/g, '').trim().slice(0, 128);
  }
  function pickServerConfigVersion(json) {
    if (!json || typeof json !== 'object') return '';
    var sm = (json.site_meta && typeof json.site_meta === 'object' && !Array.isArray(json.site_meta)) ? json.site_meta : {};
    var raw = Object.prototype.hasOwnProperty.call(json, 'config_version') ? json.config_version : sm.config_version;
    return normalizeConfigVersion(raw);
  }

  function normalizeHiddenCarIdList(raw) {
    var out = [];
    if (!Array.isArray(raw)) return out;
    for (var i = 0; i < raw.length; i++) {
      var n = Number(raw[i]);
      if (!isFinite(n) || Math.floor(n) !== n || n <= 0) continue;
      if (out.indexOf(n) === -1) out.push(n);
    }
    return out;
  }

  function normalizeCarVisibilityMap(rawVis, rawHidden) {
    var map = {};
    if (rawVis && typeof rawVis === 'object' && !Array.isArray(rawVis)) {
      var keys = Object.keys(rawVis);
      for (var i = 0; i < keys.length; i++) {
        var key = String(keys[i]).trim();
        if (!/^\d+$/.test(key)) continue;
        var n = parseInt(key, 10);
        if (!(n > 0)) continue;
        var val = rawVis[keys[i]];
        if (val === 'upcoming' || val === 'hidden') map[String(n)] = val;
      }
    }
    var hidden = normalizeHiddenCarIdList(rawHidden);
    for (var j = 0; j < hidden.length; j++) {
      var hk = String(hidden[j]);
      if (!map[hk]) map[hk] = 'hidden';
    }
    return map;
  }

  function normalizeChipVisibilityMap(raw) {
    var map = {};
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return map;
    var keys = Object.keys(raw);
    for (var i = 0; i < keys.length; i++) {
      var key = String(keys[i]).trim().toLowerCase();
      if (!/^[a-z0-9_-]{1,32}$/.test(key) || isUnsafeChipKey(key)) continue;
      var val = raw[keys[i]];
      if (val === 'upcoming' || val === 'hidden') map[key] = val;
    }
    return map;
  }

  var VAULT_CHIP_CATEGORIES = { core: true, heroine: true, supreme: true, overclock: true };
  var VAULT_CAR_STR_LIMITS = {
    name: 120, name_en: 120, position: 24, specialization: 24, quality: 24,
    chip_slots: 16, ult_type: 60, search_text: 240, asset_dir: 160,
    assist_kind: 24, assist_note: 400, assist_note_en: 400
  };
  var VAULT_CAR_NUM_LIMITS = {
    ace_charge: 1000000, init_ratio: 1000000, ult_duration: 1000, cost_ratio: 1000000,
    speed_limit: 10000, speedup_ratio: 1000, drift_coef: 1000000, drift_min: 1000000,
    drift_max: 1000000, nitro_duration: 1000, ult_threshold: 10000, nitro_charge: 1000000,
    ult_charge_first: 1000000, ult_charge_loop: 1000000, per_sec_charge: 1000000,
    sp_charge: 1000000, custom_charge: 1000000, custom_charge_every: 1000000,
    assist_charge: 1000000, assist_hits: 10000, added_at: 1e16, release_at: 1e16
  };

  function vaultSanitizeText(raw, maxLen) {
    if (typeof raw !== 'string') return '';
    var s = raw.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim();
    if (maxLen > 0 && s.length > maxLen) s = s.slice(0, maxLen);
    return s;
  }
  function vaultSanitizeLang(raw, maxLen) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
    var zh = vaultSanitizeText(raw.zh, maxLen);
    var en = vaultSanitizeText(raw.en, maxLen);
    if (!zh && !en) return null;
    return { zh: zh || en, en: en || zh };
  }
  function vaultClampNumber(raw, min, max) {
    if (typeof raw !== 'number' || !Number.isFinite(raw)) return undefined;
    var n = raw;
    if (typeof min === 'number' && n < min) n = min;
    if (typeof max === 'number' && n > max) n = max;
    return n;
  }
  function vaultPositiveIntList(raw, maxItems) {
    var out = [];
    if (!Array.isArray(raw)) return out;
    for (var i = 0; i < raw.length && out.length < maxItems; i++) {
      var n = raw[i];
      if (typeof n !== 'number' || !Number.isFinite(n) || Math.floor(n) !== n || n <= 0) continue;
      if (out.indexOf(n) === -1) out.push(n);
    }
    return out;
  }
  function vaultSanitizeCar(raw) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
    var idRaw = raw.id;
    var id = (typeof idRaw === 'number' && Number.isFinite(idRaw) && Math.floor(idRaw) === idRaw && idRaw > 0) ? idRaw : 0;
    if (!id) return null;
    var name = vaultSanitizeText(raw.name, 120);
    var nameEn = vaultSanitizeText(raw.name_en, 120);
    if (!name && !nameEn) return null;
    var out = { id: id, name: name || nameEn, name_en: nameEn || name };
    var strKeys = Object.keys(VAULT_CAR_STR_LIMITS);
    for (var i = 0; i < strKeys.length; i++) {
      var sk = strKeys[i];
      if (typeof raw[sk] === 'string') out[sk] = vaultSanitizeText(raw[sk], VAULT_CAR_STR_LIMITS[sk]);
    }
    out.name = name || nameEn;
    out.name_en = nameEn || name;
    var numKeys = Object.keys(VAULT_CAR_NUM_LIMITS);
    for (var j = 0; j < numKeys.length; j++) {
      var nk = numKeys[j];
      if (raw[nk] === null) out[nk] = null;
      else {
        var lim = VAULT_CAR_NUM_LIMITS[nk];
        var n = vaultClampNumber(raw[nk], -lim, lim);
        if (n !== undefined) out[nk] = n;
      }
    }
    if (typeof raw.has_sp === 'boolean') out.has_sp = raw.has_sp;
    if (typeof raw.ult_chain === 'boolean') out.ult_chain = raw.ult_chain;
    if (Array.isArray(raw.drift_extra_charge)) {
      var extra = [];
      for (var e = 0; e < raw.drift_extra_charge.length && extra.length < 20; e++) {
        var pair = raw.drift_extra_charge[e];
        if (!Array.isArray(pair) || pair.length !== 2) continue;
        var k0 = vaultClampNumber(pair[0], -100000, 100000);
        var k1 = vaultClampNumber(pair[1], -1000000, 1000000);
        if (k0 !== undefined && k1 !== undefined) extra.push([k0, k1]);
      }
      out.drift_extra_charge = extra;
    }
    return out;
  }
  function vaultSanitizeFormula(raw) {
    var out = {};
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return out;
    if (raw.scale === 'DE' || raw.scale === 'D' || raw.scale === 'none') out.scale = raw.scale;
    var cycle = vaultClampNumber(raw.cycle, 1, 10);
    if (cycle !== undefined) out.cycle = Math.floor(cycle);
    var ranges = {
      firstCharge: [0, 100], efficiencyBonus: [0, 2], ultThreshold: [0, 100],
      ultDurationMult: [0.2, 5], ultChargeEnd: [0, 100], ultCostCurrentPct: [0, 50],
      assistBonus: [0, 2], assistBonusSelf: [0, 2], raceTimeDelta: [-3600, 3600]
    };
    var keys = Object.keys(ranges);
    for (var i = 0; i < keys.length; i++) {
      var k = keys[i];
      if (!Object.prototype.hasOwnProperty.call(raw, k)) continue;
      var v = vaultClampNumber(raw[k], ranges[k][0], ranges[k][1]);
      if (v !== undefined) out[k] = v;
    }
    if (Array.isArray(raw.assistCarIds)) out.assistCarIds = vaultPositiveIntList(raw.assistCarIds, 200);
    return out;
  }
  function vaultSanitizeChip(raw, includePublic) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
    var id = vaultSanitizeText(raw.id, 32);
    if (!/^[a-z0-9_-]{1,32}$/.test(id) || isUnsafeChipKey(id)) return null;
    var name = vaultSanitizeLang(raw.name, 120);
    if (!name) return null;
    var category = (typeof raw.category === 'string' && VAULT_CHIP_CATEGORIES[raw.category]) ? raw.category : '';
    if (!category) return null;
    var out = { id: id, name: name, category: category };
    if (raw.slotType === 'core' || raw.slotType === 'v') out.slotType = raw.slotType;
    if (typeof raw.icon === 'string' && /^[a-z0-9_.-]+\.(png|webp)$/i.test(raw.icon)) out.icon = raw.icon;
    else if (includePublic) out.icon = '';
    var shape = vaultSanitizeText(raw.shape, 40);
    if (shape) out.shape = shape;
    if (includePublic) {
      out.desc = vaultSanitizeLang(raw.desc, 4000) || { zh: '', en: '' };
      var stats = [];
      if (Array.isArray(raw.stats)) {
        for (var i = 0; i < raw.stats.length && stats.length < 12; i++) {
          var st = vaultSanitizeLang(raw.stats[i], 200);
          if (st) stats.push(st);
        }
      }
      out.stats = stats;
      var al = vaultSanitizeLang(raw.allowLabel, 160);
      if (al) out.allowLabel = al;
      out.allowedCarIds = vaultPositiveIntList(raw.allowedCarIds, 200);
      out.formula = vaultSanitizeFormula(raw.formula);
    }
    return out;
  }
  function normalizeVaultUpcoming(raw) {
    var out = { cars: [], chips: [] };
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return out;
    if (Array.isArray(raw.cars)) {
      var seenCars = {};
      for (var i = 0; i < raw.cars.length && out.cars.length < 200; i++) {
        var c = raw.cars[i];
        if (!c || typeof c !== 'object' || Array.isArray(c)) continue;
        var id = c.id;
        if (typeof id !== 'number' || !Number.isFinite(id) || Math.floor(id) !== id || id <= 0) continue;
        if (seenCars[id]) continue;
        var name = vaultSanitizeText(c.name, 120);
        var nameEn = vaultSanitizeText(c.name_en, 120);
        if (!name && !nameEn) continue;
        seenCars[id] = 1;
        out.cars.push({ id: id, name: name || nameEn, name_en: nameEn || name, comingSoon: true });
      }
    }
    if (Array.isArray(raw.chips)) {
      var seenChips = {};
      for (var j = 0; j < raw.chips.length && out.chips.length < 100; j++) {
        var chip = vaultSanitizeChip(raw.chips[j], false);
        if (!chip || seenChips[chip.id]) continue;
        seenChips[chip.id] = 1;
        var up = { id: chip.id, name: chip.name, category: chip.category };
        up.slotType = chip.slotType || 'v';
        if (chip.shape) up.shape = chip.shape;
        if (chip.icon) up.icon = chip.icon;
        out.chips.push(up);
      }
    }
    return out;
  }
  function normalizeVaultPublic(raw) {
    var out = { cars: [], chips: [] };
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return out;
    if (Array.isArray(raw.cars)) {
      var seenCars = {};
      for (var i = 0; i < raw.cars.length && out.cars.length < 200; i++) {
        var car = vaultSanitizeCar(raw.cars[i]);
        if (!car || seenCars[car.id]) continue;
        seenCars[car.id] = 1;
        out.cars.push(car);
      }
    }
    if (Array.isArray(raw.chips)) {
      var seenChips = {};
      for (var j = 0; j < raw.chips.length && out.chips.length < 100; j++) {
        var chip = vaultSanitizeChip(raw.chips[j], true);
        if (!chip || seenChips[chip.id]) continue;
        seenChips[chip.id] = 1;
        out.chips.push(chip);
      }
    }
    return out;
  }

  function hiddenIdsFromVisibility(carVis) {
    var out = [];
    if (!carVis || typeof carVis !== 'object') return out;
    var keys = Object.keys(carVis);
    for (var i = 0; i < keys.length; i++) {
      if (carVis[keys[i]] === 'hidden') {
        var n = parseInt(keys[i], 10);
        if (n > 0) out.push(n);
      }
    }
    return out;
  }

  function isVaultUpcomingCarId(id) {
    var n = parseInt(id, 10);
    if (!n || n <= 0) return false;
    var vault = window.__ARC_VAULT_UPCOMING;
    var list = (vault && typeof vault === 'object' && Array.isArray(vault.cars)) ? vault.cars : [];
    for (var i = 0; i < list.length; i++) {
      var item = list[i];
      if (item && parseInt(item.id, 10) === n) return true;
    }
    return false;
  }

  function getCarVisibility(id) {
    var n = parseInt(id, 10);
    if (!n || n <= 0) return 'public';
    var map = window.__ARC_CAR_VISIBILITY;
    if (map && typeof map === 'object') {
      var v = map[String(n)];
      if (v === 'upcoming' || v === 'hidden') return v;
    }
    if (isHiddenCarId(n)) return 'hidden';
    if (isVaultUpcomingCarId(n)) return 'upcoming';
    return 'public';
  }

  function isHiddenCarId(id) {
    var n = parseInt(id, 10);
    if (!n || n <= 0) return false;
    var set = window.__ARC_HIDDEN_CARS;
    if (set && typeof set.has === 'function') return set.has(n);
    if (Array.isArray(set)) return set.indexOf(n) >= 0;
    return false;
  }

  function resolveCardCarId(card) {
    if (!card) return 0;
    var attrId = parseInt(card.getAttribute('data-car-id'), 10);
    if (attrId > 0) return attrId;
    if (card.getAttribute('data-coming-soon') === '1') return 0;
    var link = card.querySelector('.car-card-name a[href]');
    if (link) {
      var href = link.getAttribute('href') || '';
      var m = href.match(/cars\/(\d+)\.html/i);
      if (m) {
        var id = parseInt(m[1], 10);
        if (id > 0) {
          card.setAttribute('data-car-id', String(id));
          return id;
        }
      }
    }
    return 0;
  }

  function getDetailCarId() {
    var path = '';
    try { path = window.location.pathname || ''; } catch (_) {}
    var m = path.match(/\/cars\/(\d+)\.html$/i);
    if (m) return parseInt(m[1], 10);
    if (document.getElementById('carDirectoryRoot')) return 0;
    var detailEl = document.querySelector('.car-detail-hero[data-car-id], #seoCarHiddenOverlay[data-car-id]');
    if (detailEl) {
      var d = parseInt(detailEl.getAttribute('data-car-id'), 10);
      if (d > 0) return d;
    }
    var canon = document.querySelector('link[rel="canonical"]');
    if (canon) {
      var cm = (canon.getAttribute('href') || '').match(/\/cars\/(\d+)\.html/i);
      if (cm) return parseInt(cm[1], 10);
    }
    return 0;
  }

  function releaseEarlyLock() {
    var docEl = document.documentElement;
    if (docEl) {
      docEl.classList.remove('arc-early-lock');
      docEl.removeAttribute('data-arc-early-lock');
    }
    var styleEl = document.getElementById('arcEarlyLockStyle');
    if (styleEl && styleEl.parentNode) styleEl.parentNode.removeChild(styleEl);
  }

  function ensureCarDetailOverlay(state, carId) {
    var normalized = (state === 'hidden' || state === 'upcoming') ? state : 'public';
    var existing = document.getElementById('seoCarHiddenOverlay');
    if (normalized === 'public') {
      if (existing) existing.remove();
      if (document.body) document.body.classList.remove('seo-car-hidden-lock');
      releaseEarlyLock();
      return;
    }
    if (existing && existing.getAttribute('data-state') === normalized) {
      if (carId > 0 && !existing.getAttribute('data-car-id')) existing.setAttribute('data-car-id', String(carId));
      if (document.body) document.body.classList.add('seo-car-hidden-lock');
      releaseEarlyLock();
      return;
    }
    if (existing) existing.remove();
    if (!document.body) return;
    var isUpcoming = normalized === 'upcoming';
    var overlay = document.createElement('div');
    overlay.id = 'seoCarHiddenOverlay';
    overlay.className = 'seo-car-hidden-overlay' + (isUpcoming ? ' is-upcoming' : '');
    overlay.setAttribute('data-state', normalized);
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.setAttribute('aria-labelledby', 'seoCarHiddenTitle');
    if (carId > 0) overlay.setAttribute('data-car-id', String(carId));
    var card = document.createElement('section');
    card.className = 'seo-car-hidden-card';
    var icon = document.createElement('span');
    icon.className = 'seo-car-hidden-ico';
    icon.setAttribute('aria-hidden', 'true');
    icon.innerHTML = isUpcoming
      ? '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.2 2"/></svg>'
      : '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="11" width="18" height="10" rx="2"/><path d="M7 11V8a5 5 0 0 1 10 0v3"/><path d="M12 15v2"/></svg>';
    var title = document.createElement('h1');
    title.id = 'seoCarHiddenTitle';
    title.className = 'seo-car-hidden-title';
    title.textContent = isUpcoming ? '该车型即将上线' : '该车型暂未公开展示';
    var desc = document.createElement('p');
    desc.className = 'seo-car-hidden-desc';
    desc.textContent = isUpcoming
      ? '该车型正在筹备中，正式上线后将开放完整参数与测算。'
      : '该车型信息已暂时下线或尚未正式公开，请返回赛车目录查看其他赛车。';
    var actions = document.createElement('div');
    actions.className = 'seo-car-hidden-actions';
    var back = document.createElement('a');
    back.className = 'seo-car-hidden-btn is-primary';
    back.href = '/cars/index.html';
    back.textContent = '返回赛车目录';
    var calc = document.createElement('a');
    calc.className = 'seo-car-hidden-btn';
    calc.href = '/';
    calc.textContent = '前往计算器';
    actions.appendChild(back);
    actions.appendChild(calc);
    card.appendChild(icon);
    card.appendChild(title);
    card.appendChild(desc);
    card.appendChild(actions);
    overlay.appendChild(card);
    document.body.appendChild(overlay);
    document.body.classList.add('seo-car-hidden-lock');
    releaseEarlyLock();
  }

  function backupCardVisibilityAttrs(card) {
    if (card.__metaOrigAttrs) return;
    card.__metaOrigAttrs = {
      pos: card.getAttribute('data-pos'),
      quality: card.getAttribute('data-quality'),
      spec: card.getAttribute('data-spec'),
      vcount: card.getAttribute('data-vcount'),
      search: card.getAttribute('data-search')
    };
  }

  function restoreCardVisibilityAttrs(card) {
    var orig = card.__metaOrigAttrs;
    if (!orig) return;
    if (orig.pos === null) card.removeAttribute('data-pos'); else card.setAttribute('data-pos', orig.pos);
    if (orig.quality === null) card.removeAttribute('data-quality'); else card.setAttribute('data-quality', orig.quality);
    if (orig.spec === null) card.removeAttribute('data-spec'); else card.setAttribute('data-spec', orig.spec);
    if (orig.vcount === null) card.removeAttribute('data-vcount'); else card.setAttribute('data-vcount', orig.vcount);
    if (orig.search === null) card.removeAttribute('data-search'); else card.setAttribute('data-search', orig.search);
  }

  function applyCardVisibilityState(card, state) {
    if (!card) return;
    var st = (state === 'hidden' || state === 'upcoming') ? state : 'public';
    function restore() {
      if (card.__metaUpcomingActive && typeof card.__metaUpcomingHtml === 'string') {
        card.innerHTML = card.__metaUpcomingHtml;
      }
      card.__metaUpcomingActive = false;
      restoreCardVisibilityAttrs(card);
    }
    if (st === 'upcoming') {
      if (!card.__metaUpcomingActive) {
        backupCardVisibilityAttrs(card);
        if (typeof card.__metaUpcomingHtml !== 'string') card.__metaUpcomingHtml = card.innerHTML;
        var ghost = card.querySelector('.car-card-ghost');
        var scrim = card.querySelector('.car-card-scrim');
        var nameEl = card.querySelector('.car-card-name');
        var enEl = card.querySelector('.car-card-en');
        var nameText = nameEl ? (nameEl.textContent || '').trim() : '';
        var enText = enEl ? (enEl.textContent || '').trim() : '';
        var cardId = resolveCardCarId(card);
        card.__metaUpcomingName = nameText;
        card.__metaUpcomingNameEn = enText;
        card.__metaUpcomingSearch = (nameText + ' ' + enText + ' ' + (cardId > 0 ? cardId : '')).trim().toLowerCase();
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
        card.__metaUpcomingActive = true;
      }
      card.removeAttribute('data-pos');
      card.removeAttribute('data-quality');
      card.removeAttribute('data-spec');
      card.removeAttribute('data-vcount');
      card.setAttribute('data-search', card.__metaUpcomingSearch || '');
      card.classList.add('is-meta-upcoming', 'is-coming-soon');
      card.classList.remove('is-meta-hidden');
      card.setAttribute('data-meta-visibility', 'upcoming');
      return;
    }
    restore();
    if (st === 'hidden') {
      card.classList.add('is-meta-hidden');
      card.classList.remove('is-meta-upcoming', 'is-coming-soon');
      card.setAttribute('data-meta-visibility', 'hidden');
    } else {
      card.classList.remove('is-meta-hidden', 'is-meta-upcoming', 'is-coming-soon');
      card.removeAttribute('data-meta-visibility');
    }
  }

  function releaseDirEarlyVis() {
    var docEl = document.documentElement;
    if (docEl) docEl.classList.remove('arc-dir-early-vis');
    var styleEl = document.getElementById('arcDirEarlyVisStyle');
    if (styleEl && styleEl.parentNode) styleEl.parentNode.removeChild(styleEl);
  }

  function ensureMetaUpcomingGroup(root) {
    var existing = document.getElementById('metaUpcomingGroup');
    if (existing) {
      metaUpcomingGroupEl = existing;
      return existing;
    }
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
    icon.innerHTML = '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3.2 2"/></svg>';
    var h2 = document.createElement('h2');
    h2.appendChild(document.createTextNode('即将上线 '));
    var count = document.createElement('span');
    count.className = 'pill car-group-count';
    count.textContent = '0 辆';
    h2.appendChild(count);
    headLeft.appendChild(icon);
    headLeft.appendChild(h2);
    head.appendChild(headLeft);
    var grid = document.createElement('div');
    grid.className = 'car-grid';
    group.appendChild(head);
    group.appendChild(grid);
    root.insertBefore(group, root.firstChild);
    metaUpcomingGroupEl = group;
    return group;
  }

  function placeCardInUpcomingGroup(card, root) {
    if (!card.__arcOrigParent) {
      card.__arcOrigParent = card.parentNode;
      card.__arcOrigNext = card.nextSibling || null;
      var placeholder = document.createComment('arc-upcoming-slot');
      card.__arcOrigPlaceholder = placeholder;
      if (card.parentNode) card.parentNode.insertBefore(placeholder, card);
    }
    var group = ensureMetaUpcomingGroup(root);
    var grid = group.querySelector('.car-grid');
    if (grid && card.parentNode !== grid) grid.appendChild(card);
  }

  function restoreCardToOrigin(card) {
    var parent = card.__arcOrigParent;
    if (!parent) return;
    var placeholder = card.__arcOrigPlaceholder;
    var next = card.__arcOrigNext;
    if (placeholder && placeholder.parentNode === parent) {
      parent.insertBefore(card, placeholder);
      parent.removeChild(placeholder);
    } else if (next && next.parentNode === parent) {
      parent.insertBefore(card, next);
    } else if (card.parentNode !== parent) {
      parent.appendChild(card);
    }
    card.__arcOrigParent = null;
    card.__arcOrigNext = null;
    card.__arcOrigPlaceholder = null;
  }

  function buildVaultUpcomingCard(car) {
    var id = parseInt(car.id, 10);
    var name = car.name || car.name_en || ('车辆 ID ' + id);
    var nameEn = car.name_en || car.name || ('车辆 ID ' + id);
    var search = (name + ' ' + nameEn + ' ' + id).toLowerCase();
    var card = document.createElement('article');
    card.className = 'car-card is-coming-soon is-meta-upcoming';
    card.setAttribute('data-coming-soon', '1');
    card.setAttribute('data-car-id', String(id));
    card.setAttribute('data-meta-visibility', 'upcoming');
    card.setAttribute('data-search', search);
    card.setAttribute('aria-disabled', 'true');
    card.__arcVaultUpcoming = true;
    card.__metaUpcomingName = name;
    card.__metaUpcomingNameEn = nameEn;
    card.__metaUpcomingSearch = search;
    var ghost = document.createElement('div');
    ghost.className = 'car-card-ghost';
    ghost.setAttribute('aria-hidden', 'true');
    card.appendChild(ghost);
    var scrim = document.createElement('div');
    scrim.className = 'car-card-scrim';
    scrim.setAttribute('aria-hidden', 'true');
    card.appendChild(scrim);
    var top = document.createElement('div');
    top.className = 'car-card-top';
    var h3 = document.createElement('h3');
    h3.className = 'car-card-name';
    var nameSpan = document.createElement('span');
    nameSpan.textContent = name;
    h3.appendChild(nameSpan);
    top.appendChild(h3);
    var enP = document.createElement('p');
    enP.className = 'car-card-en';
    enP.textContent = nameEn;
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
    return card;
  }

  function syncVaultUpcomingCards(root) {
    var vault = window.__ARC_VAULT_UPCOMING;
    var list = (vault && typeof vault === 'object' && Array.isArray(vault.cars)) ? vault.cars : [];
    var active = Object.create(null);
    for (var i = 0; i < list.length; i++) {
      var c = list[i];
      if (!c || typeof c !== 'object') continue;
      var cid = parseInt(c.id, 10);
      if (!(cid > 0)) continue;
      if (!c.name && !c.name_en) continue;
      if (active[String(cid)]) continue;
      active[String(cid)] = c;
    }
    var existingKeys = Object.keys(metaUpcomingCardEls);
    for (var k = 0; k < existingKeys.length; k++) {
      var key = existingKeys[k];
      var el = metaUpcomingCardEls[key];
      var stillActive = Boolean(active[key]);
      var hasStatic = false;
      if (stillActive) {
        var matches = root.querySelectorAll('.car-card[data-car-id="' + key + '"]');
        for (var m = 0; m < matches.length; m++) {
          if (matches[m] !== el) { hasStatic = true; break; }
        }
      }
      if (!stillActive || hasStatic) {
        if (el && el.parentNode) el.parentNode.removeChild(el);
        delete metaUpcomingCardEls[key];
      }
    }
    var addKeys = Object.keys(active);
    for (var j = 0; j < addKeys.length; j++) {
      var addId = addKeys[j];
      if (metaUpcomingCardEls[addId]) continue;
      if (root.querySelector('.car-card[data-car-id="' + addId + '"]')) continue;
      var card = buildVaultUpcomingCard(active[addId]);
      metaUpcomingCardEls[addId] = card;
      root.appendChild(card);
    }
  }

  function organizeDirectoryVisibility(root) {
    if (!root) return;
    syncVaultUpcomingCards(root);
    var cards = [].slice.call(root.querySelectorAll('.car-card'));
    for (var i = 0; i < cards.length; i++) {
      var card = cards[i];
      var synthetic = card.__arcVaultUpcoming === true;
      var cid = resolveCardCarId(card);
      var vis = cid > 0 ? getCarVisibility(cid) : 'public';
      if (synthetic) {
        if (vis !== 'hidden') vis = 'upcoming';
        card.classList.toggle('is-meta-hidden', vis === 'hidden');
        card.hidden = vis === 'hidden';
        if (vis === 'upcoming') placeCardInUpcomingGroup(card, root);
        continue;
      }
      applyCardVisibilityState(card, vis);
      if (vis === 'upcoming') {
        placeCardInUpcomingGroup(card, root);
      } else {
        restoreCardToOrigin(card);
      }
      card.hidden = vis === 'hidden';
    }
    var group = document.getElementById('metaUpcomingGroup');
    if (group) {
      var grid = group.querySelector('.car-grid');
      if (!grid || !grid.querySelector('.car-card')) {
        if (group.parentNode) group.parentNode.removeChild(group);
        metaUpcomingGroupEl = null;
      } else {
        var upcomingCount = grid.querySelectorAll('.car-card:not(.is-meta-hidden)').length;
        var badge = group.querySelector('.car-group-count');
        if (badge) badge.textContent = upcomingCount + ' 辆';
      }
    }
  }

  function applyGuideChipVisibility() {
    var cards = document.querySelectorAll('.item-card.is-coming-soon[data-chip-id]');
    if (!cards.length) return;
    var authoritative = (window.__ARC_SITE_META_LOADED === true) && guideVaultListsKnown;
    var pubList = (window.__ARC_VAULT_PUBLIC && Array.isArray(window.__ARC_VAULT_PUBLIC.chips)) ? window.__ARC_VAULT_PUBLIC.chips : [];
    var upList = (window.__ARC_VAULT_UPCOMING && Array.isArray(window.__ARC_VAULT_UPCOMING.chips)) ? window.__ARC_VAULT_UPCOMING.chips : [];
    var pubIds = Object.create(null);
    var upIds = Object.create(null);
    for (var i = 0; i < pubList.length; i++) {
      var pid = String((pubList[i] && pubList[i].id) || '').trim().toLowerCase();
      if (pid) pubIds[pid] = 1;
    }
    for (var j = 0; j < upList.length; j++) {
      var uid = String((upList[j] && upList[j].id) || '').trim().toLowerCase();
      if (uid) upIds[uid] = 1;
    }
    var chipVis = (window.__ARC_CHIP_VISIBILITY && typeof window.__ARC_CHIP_VISIBILITY === 'object' && !Array.isArray(window.__ARC_CHIP_VISIBILITY)) ? window.__ARC_CHIP_VISIBILITY : {};
    var visible = 0;
    for (var k = 0; k < cards.length; k++) {
      var card = cards[k];
      var cid = String(card.getAttribute('data-chip-id') || '').trim().toLowerCase();
      var hide = false;
      if (authoritative && cid) {
        hide = (!pubIds[cid] && !upIds[cid]) || chipVis[cid] === 'hidden';
      }
      card.hidden = hide;
      card.classList.toggle('is-meta-hidden', hide);
      if (!hide) visible++;
    }
    var countBadge = document.querySelector('[data-upcoming-chips-count]');
    if (countBadge) countBadge.textContent = '即将上线 ' + visible + ' 颗';
    var pill = document.querySelector('[data-upcoming-chips-pill]');
    if (pill) pill.textContent = '即将上线 ' + visible + ' 颗芯片';
  }

  function releaseDetailEarlyVis() {
    var docEl = document.documentElement;
    if (docEl) docEl.classList.remove('arc-detail-early-vis');
    var styleEl = document.getElementById('arcDetailEarlyVisStyle');
    if (styleEl && styleEl.parentNode) styleEl.parentNode.removeChild(styleEl);
  }

  // 详情页跨车引用（同定位赛车卡片 + 配合/被克制小卡）：hidden / upcoming 一律隐藏并同步计数
  function applyRelatedCarsVisibility() {
    if (document.getElementById('carDirectoryRoot')) return;
    var els = document.querySelectorAll('.car-card[data-car-id], .restraint-car-card[data-car-id]');
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      var cid = parseInt(el.getAttribute('data-car-id'), 10);
      if (!(cid > 0)) continue;
      var vis = getCarVisibility(cid);
      el.classList.toggle('is-meta-hidden', vis === 'hidden' || vis === 'upcoming');
    }
    var blocks = document.querySelectorAll('[data-restraint-block]');
    for (var b = 0; b < blocks.length; b++) {
      var block = blocks[b];
      var links = block.querySelectorAll('.restraint-car-card');
      var visible = 0;
      for (var l = 0; l < links.length; l++) {
        if (!links[l].classList.contains('is-meta-hidden')) visible++;
      }
      var countEl = block.querySelector('[data-restraint-count]');
      if (countEl) countEl.textContent = String(visible);
      var grid = block.querySelector('.restraint-car-grid');
      if (grid) grid.hidden = visible === 0;
      var empty = block.querySelector('[data-restraint-empty]');
      if (empty) empty.hidden = visible > 0;
    }
    var sections = document.querySelectorAll('[data-same-pos-section]');
    for (var s = 0; s < sections.length; s++) {
      var cards = sections[s].querySelectorAll('.car-card');
      var any = 0;
      for (var c = 0; c < cards.length; c++) {
        if (!cards[c].classList.contains('is-meta-hidden')) any++;
      }
      sections[s].hidden = any === 0;
    }
  }

  function applySiteVisibilityToDom() {
    var root = document.getElementById('carDirectoryRoot');
    if (root) {
      if (directoryInitialized && typeof directoryApplyFilter === 'function') {
        directoryApplyFilter();
      } else {
        organizeDirectoryVisibility(root);
      }
      releaseDirEarlyVis();
    } else {
      applyRelatedCarsVisibility();
      releaseDetailEarlyVis();
    }
    var detailId = getDetailCarId();
    if (detailId > 0) ensureCarDetailOverlay(getCarVisibility(detailId), detailId);
    applyGuideChipVisibility();
  }

  function applySiteVisibility(raw) {
    var input = raw || {};
    var carVis = normalizeCarVisibilityMap(input.car_visibility, input.hidden_cars);
    var hiddenIds = hiddenIdsFromVisibility(carVis);
    var chipVis = normalizeChipVisibilityMap(input.chip_visibility);
    var hasVaultIn = Object.prototype.hasOwnProperty.call(input, 'vault_upcoming') || Object.prototype.hasOwnProperty.call(input, 'vault_public');
    var vaultUpcoming = normalizeVaultUpcoming(hasVaultIn ? input.vault_upcoming : window.__ARC_VAULT_UPCOMING);
    var vaultPublic = normalizeVaultPublic(hasVaultIn ? input.vault_public : window.__ARC_VAULT_PUBLIC);
    var cfgVerRaw = Object.prototype.hasOwnProperty.call(input, 'config_version') ? input.config_version : window.__ARC_CONFIG_VERSION;
    var cfgVer = normalizeConfigVersion(cfgVerRaw);
    if (hasVaultIn) guideVaultListsKnown = true;
    try {
      if (typeof Set === 'function') window.__ARC_HIDDEN_CARS = new Set(hiddenIds);
      else window.__ARC_HIDDEN_CARS = hiddenIds.slice();
    } catch (_) {
      window.__ARC_HIDDEN_CARS = hiddenIds.slice();
    }
    window.__ARC_CAR_VISIBILITY = carVis;
    window.__ARC_CHIP_VISIBILITY = chipVis;
    window.__ARC_VAULT_UPCOMING = vaultUpcoming;
    window.__ARC_VAULT_PUBLIC = vaultPublic;
    if (cfgVer) window.__ARC_CONFIG_VERSION = cfgVer;
    applySiteVisibilityToDom();
    try {
      window.dispatchEvent(new CustomEvent('arc:site-visibility', {
        detail: {
          hidden_cars: hiddenIds.slice(),
          car_visibility: Object.assign({}, carVis),
          chip_visibility: Object.assign({}, chipVis),
          vault_upcoming: vaultUpcoming,
          vault_public: vaultPublic,
          config_version: cfgVer
        }
      }));
    } catch (_) {}
    try {
      window.dispatchEvent(new CustomEvent('arc:hidden-cars', { detail: hiddenIds.slice() }));
    } catch (_) {}
    return { hidden_cars: hiddenIds, car_visibility: carVis, chip_visibility: chipVis, vault_upcoming: vaultUpcoming, vault_public: vaultPublic, config_version: cfgVer };
  }

  function readSiteMetaCache() {
    try {
      var raw = localStorage.getItem(SITE_META_CACHE_KEY);
      if (!raw) return null;
      var obj = JSON.parse(raw);
      if (!obj || typeof obj !== 'object' || Array.isArray(obj)) return null;
      var sm = (obj.site_meta && typeof obj.site_meta === 'object' && !Array.isArray(obj.site_meta)) ? obj.site_meta : {};
      var rawHidden = Array.isArray(obj.hidden_cars) ? obj.hidden_cars : sm.hidden_cars;
      var rawCarVis = (obj.car_visibility && typeof obj.car_visibility === 'object' && !Array.isArray(obj.car_visibility)) ? obj.car_visibility : sm.car_visibility;
      var rawChipVis = (obj.chip_visibility && typeof obj.chip_visibility === 'object' && !Array.isArray(obj.chip_visibility)) ? obj.chip_visibility : sm.chip_visibility;
      var rawVaultUpcoming = obj.vault_upcoming !== undefined ? obj.vault_upcoming : sm.vault_upcoming;
      var rawVaultPublic = obj.vault_public !== undefined ? obj.vault_public : sm.vault_public;
      if (!Array.isArray(rawHidden) && !rawCarVis && !rawChipVis && rawVaultUpcoming === undefined && rawVaultPublic === undefined) return null;
      var carVis = normalizeCarVisibilityMap(rawCarVis, rawHidden);
      var chipVis = normalizeChipVisibilityMap(rawChipVis);
      var configVersionRaw = Object.prototype.hasOwnProperty.call(obj, 'config_version') ? obj.config_version : sm.config_version;
      var configVersion = normalizeConfigVersion(configVersionRaw);
      var ts = Number(obj.ts);
      var validTs = isFinite(ts) && ts > 0 ? ts : 0;
      var age = Date.now() - validTs;
      var fresh = validTs > 0 && age >= 0 && age < SITE_META_CACHE_TTL_MS;
      if (window.__ARC_CONFIG_VERSION && configVersion && window.__ARC_CONFIG_VERSION !== configVersion) fresh = false;
      return {
        ts: validTs,
        fresh: fresh,
        has_vault_lists: obj.vault_lists_known !== undefined
          ? obj.vault_lists_known === true
          : (rawVaultUpcoming !== undefined || rawVaultPublic !== undefined),
        config_version: configVersion,
        hidden_cars: hiddenIdsFromVisibility(carVis),
        car_visibility: carVis,
        chip_visibility: chipVis,
        vault_upcoming: normalizeVaultUpcoming(rawVaultUpcoming),
        vault_public: normalizeVaultPublic(rawVaultPublic)
      };
    } catch (_) {
      return null;
    }
  }

  function writeSiteMetaCache(vis, rawAnnouncement, configVersion, vaultListsKnown) {
    var carVis = normalizeCarVisibilityMap(vis && vis.car_visibility, vis && vis.hidden_cars);
    var hiddenIds = hiddenIdsFromVisibility(carVis);
    var chipVis = normalizeChipVisibilityMap(vis && vis.chip_visibility);
    var vaultUpcoming = normalizeVaultUpcoming(vis && vis.vault_upcoming);
    var vaultPublic = normalizeVaultPublic(vis && vis.vault_public);
    var knownVaultLists = vaultListsKnown !== false;
    var announcement = rawAnnouncement;
    if (announcement === undefined) {
      try {
        var prev = JSON.parse(localStorage.getItem(SITE_META_CACHE_KEY) || 'null');
        if (prev && prev.site_meta && prev.site_meta.announcement && typeof prev.site_meta.announcement === 'object') {
          announcement = prev.site_meta.announcement;
        }
      } catch (_) {}
    }
    var version = normalizeConfigVersion(configVersion);
    if (configVersion === undefined) {
      try {
        var prevVer = JSON.parse(localStorage.getItem(SITE_META_CACHE_KEY) || 'null');
        if (prevVer) version = normalizeConfigVersion(prevVer.config_version !== undefined ? prevVer.config_version : (prevVer.site_meta && prevVer.site_meta.config_version));
      } catch (_) {}
    }
    var siteMeta = {
      config_version: version,
      hidden_cars: hiddenIds.slice(),
      car_visibility: Object.assign({}, carVis),
      chip_visibility: Object.assign({}, chipVis),
      vault_upcoming: vaultUpcoming,
      vault_public: vaultPublic,
      announcement: (announcement && typeof announcement === 'object') ? announcement : null
    };
    try {
      localStorage.setItem(SITE_META_CACHE_KEY, JSON.stringify({
        ts: Date.now(),
        config_version: version,
        vault_lists_known: knownVaultLists,
        hidden_cars: hiddenIds.slice(),
        car_visibility: Object.assign({}, carVis),
        chip_visibility: Object.assign({}, chipVis),
        vault_upcoming: vaultUpcoming,
        vault_public: vaultPublic,
        site_meta: siteMeta
      }));
    } catch (_) {}
    return { hidden_cars: hiddenIds, car_visibility: carVis, chip_visibility: chipVis, vault_upcoming: vaultUpcoming, vault_public: vaultPublic, config_version: version };
  }

  function stripStaleVaultPublic(cached) {
    return Object.assign({}, cached || {}, { vault_upcoming: { cars: [], chips: [] }, vault_public: { cars: [], chips: [] } });
  }

  function clearStaleVaultPublicInCache() {
    try {
      var raw = localStorage.getItem(SITE_META_CACHE_KEY);
      if (!raw) return;
      var obj = JSON.parse(raw);
      if (!obj || typeof obj !== 'object' || Array.isArray(obj)) return;
      obj.vault_upcoming = { cars: [], chips: [] };
      obj.vault_public = { cars: [], chips: [] };
      if (obj.site_meta && typeof obj.site_meta === 'object' && !Array.isArray(obj.site_meta)) {
        obj.site_meta.vault_upcoming = { cars: [], chips: [] };
        obj.site_meta.vault_public = { cars: [], chips: [] };
      }
      localStorage.setItem(SITE_META_CACHE_KEY, JSON.stringify(obj));
    } catch (_) {}
  }

  function initHiddenCarsMeta() {
    var cached = readSiteMetaCache();
    var cachedVersion = '';
    var hadFreshCache = false;
    if (cached) {
      cachedVersion = cached.config_version;
      if (cached.fresh) {
        hadFreshCache = true;
        if (cached.has_vault_lists) {
          guideVaultListsKnown = true;
          window.__ARC_SITE_META_LOADED = true;
        }
        applySiteVisibility(cached);
      } else {
        clearStaleVaultPublicInCache();
        applySiteVisibility(stripStaleVaultPublic(cached));
      }
    }
    if (typeof fetch !== 'function') return;
    if (siteMetaVersionChecked) return;
    siteMetaVersionChecked = true;
    fetch('/api/plans?meta=site_config', { method: 'GET', credentials: 'same-origin', cache: 'no-store' })
      .then(function (res) {
        if (!res || !res.ok) throw new Error('HTTP ' + (res ? res.status : 0));
        return res.json();
      })
      .then(function (json) {
        var meta = json && json.site_meta;
        if (!meta || typeof meta !== 'object') return;
        var serverVersion = pickServerConfigVersion(json);
        if (hadFreshCache && serverVersion && cachedVersion && serverVersion === cachedVersion) return;
        var effectiveVersion = serverVersion || cachedVersion;
        window.__ARC_SITE_META_LOADED = true;
        var payload = {
          hidden_cars: meta.hidden_cars,
          car_visibility: meta.car_visibility,
          chip_visibility: meta.chip_visibility,
          config_version: effectiveVersion
        };
        if (meta.vault_upcoming !== undefined || meta.vault_public !== undefined) {
          payload.vault_upcoming = meta.vault_upcoming;
          payload.vault_public = meta.vault_public;
        }
        writeSiteMetaCache(payload, meta.announcement, effectiveVersion, Object.prototype.hasOwnProperty.call(payload, 'vault_upcoming') || Object.prototype.hasOwnProperty.call(payload, 'vault_public'));
        applySiteVisibility(payload);
      })
      .catch(function () {
        var cachedNow = readSiteMetaCache();
        if (!cachedNow || cachedNow.fresh) return;
        clearStaleVaultPublicInCache();
        applySiteVisibility(stripStaleVaultPublic(cachedNow));
      });
  }

  // 5. 赛车目录页：即时多维筛选（无原生 <select>，全量静态 HTML 兜底保留给爬虫）
  function initDirectoryFilter() {
    var root = document.getElementById('carDirectoryRoot');
    if (!root) return;
    var searchInput = document.getElementById('dirSearch');
    var countEl = document.getElementById('dirCount');
    var emptyEl = document.getElementById('dirEmpty');
    var resetBtn = document.getElementById('dirResetBtn');
    var toggleBtn = document.getElementById('dirFilterToggle');
    var filterPanel = document.getElementById('dirFilterPanel');
    var activeBadge = document.getElementById('dirActiveBadge');
    [].forEach.call(root.querySelectorAll('.car-card'), function (card) { resolveCardCarId(card); });
    var state = { q: '', pos: '', qual: '', spec: '', vslot: '' };

    function setFilterPanelOpen(open) {
      if (!toggleBtn || !filterPanel) return;
      toggleBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
      toggleBtn.classList.toggle('is-open', open);
      if (prefersReduced || !filterPanel.animate) {
        filterPanel.hidden = !open;
        return;
      }
      if (filterPanel.__seoAnim) filterPanel.__seoAnim.cancel();
      if (open) {
        filterPanel.hidden = false;
        var toStyles = measureBox(filterPanel);
        toStyles.opacity = '1';
        var anim = filterPanel.animate([
          { height: '0px', paddingTop: '0px', paddingBottom: '0px', opacity: 0 },
          toStyles
        ], { duration: 240, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' });
        filterPanel.__seoAnim = anim;
        anim.onfinish = function () { filterPanel.__seoAnim = null; };
        anim.oncancel = function () { filterPanel.__seoAnim = null; };
      } else {
        var fromStyles = measureBox(filterPanel);
        fromStyles.opacity = '1';
        var closeAnim = filterPanel.animate([
          fromStyles,
          { height: '0px', paddingTop: '0px', paddingBottom: '0px', opacity: 0 }
        ], { duration: 200, easing: 'cubic-bezier(0.4, 0, 0.2, 1)' });
        filterPanel.__seoAnim = closeAnim;
        closeAnim.onfinish = function () {
          filterPanel.__seoAnim = null;
          filterPanel.hidden = true;
        };
        closeAnim.oncancel = function () { filterPanel.__seoAnim = null; };
      }
    }

    if (toggleBtn && filterPanel) {
      toggleBtn.addEventListener('click', function () {
        var isExpanded = toggleBtn.getAttribute('aria-expanded') === 'true';
        setFilterPanelOpen(!isExpanded);
      });
    }

    function updateGroupBtns(attr, val) {
      [].forEach.call(document.querySelectorAll('[data-filter-group="' + attr + '"]'), function (btn) {
        var active = (btn.getAttribute('data-filter-val') || '') === val;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-pressed', active ? 'true' : 'false');
      });
    }

    function applyFilter() {
      var q = state.q.trim().toLowerCase();
      var hasParamFilter = Boolean(state.pos || state.qual || state.spec || state.vslot);
      organizeDirectoryVisibility(root);
      var allCards = [].slice.call(root.querySelectorAll('.car-card'));
      var matched = 0;
      var totalCount = 0;
      allCards.forEach(function (card) {
        var synthetic = card.__arcVaultUpcoming === true;
        var cid = resolveCardCarId(card);
        var vis = cid > 0 ? getCarVisibility(cid) : 'public';
        if (synthetic && vis !== 'hidden') vis = 'upcoming';
        var hiddenByMeta = vis === 'hidden';
        if (!hiddenByMeta) totalCount += 1;
        var ok = !hiddenByMeta;
        if (ok && vis === 'upcoming') {
          // 脱敏即将上线卡片：参数筛选下自动隐藏，搜索仅按车名/英文名/ID 匹配，不暴露任何参数
          if (hasParamFilter) {
            ok = false;
          } else if (q) {
            var uHay = synthetic ? (card.getAttribute('data-search') || '') : (card.__metaUpcomingSearch || '');
            if (uHay.indexOf(q) === -1) ok = false;
          }
        } else if (ok) {
          if (state.pos && card.getAttribute('data-pos') !== state.pos) ok = false;
          if (state.qual && card.getAttribute('data-quality') !== state.qual) ok = false;
          if (state.spec && card.getAttribute('data-spec') !== state.spec) ok = false;
          if (state.vslot === 'dual' && card.getAttribute('data-vcount') !== '2') ok = false;
          if (q) {
            var hay = card.getAttribute('data-search') || '';
            if (hay.indexOf(q) === -1) ok = false;
          }
        }
        card.hidden = !ok;
        if (hiddenByMeta) card.classList.add('is-meta-hidden');
        if (ok) matched += 1;
      });

      [].forEach.call(root.querySelectorAll('.car-group'), function (group) {
        var visibleInGroup = 0;
        var list = group.querySelectorAll('.car-card');
        for (var i = 0; i < list.length; i += 1) {
          if (!list[i].hidden) visibleInGroup += 1;
        }
        group.hidden = visibleInGroup === 0;
        var badge = group.querySelector('.car-group-count');
        if (badge) badge.textContent = visibleInGroup + ' 辆';
      });

      if (countEl) {
        countEl.textContent = matched === totalCount
          ? '全部 ' + totalCount + ' 辆'
          : '已筛选 ' + matched + ' / ' + totalCount + ' 辆';
      }
      if (emptyEl) emptyEl.hidden = matched > 0;
      if (resetBtn) {
        var hasFilter = Boolean(q || state.pos || state.qual || state.spec || state.vslot);
        resetBtn.hidden = !hasFilter;
      }
      if (activeBadge) {
        var dimCount = (state.pos ? 1 : 0) + (state.qual ? 1 : 0) + (state.spec ? 1 : 0) + (state.vslot ? 1 : 0);
        activeBadge.textContent = String(dimCount);
        activeBadge.hidden = dimCount === 0;
      }
      releaseDirEarlyVis();
    }

    [].forEach.call(document.querySelectorAll('[data-filter-group]'), function (btn) {
      btn.addEventListener('click', function () {
        var group = btn.getAttribute('data-filter-group');
        var val = btn.getAttribute('data-filter-val') || '';
        if (state[group] === val && val !== '') {
          state[group] = '';
        } else {
          state[group] = val;
        }
        updateGroupBtns(group, state[group]);
        applyFilter();
      });
    });

    if (searchInput) {
      var fullPlaceholder = searchInput.getAttribute('placeholder') || '';
      var shortPlaceholder = '搜车名、拼音、ID、品级或获取方式';
      var syncSearchPlaceholder = function () {
        var next = window.innerWidth <= 640 ? shortPlaceholder : fullPlaceholder;
        if (next && searchInput.getAttribute('placeholder') !== next) {
          searchInput.setAttribute('placeholder', next);
        }
      };
      syncSearchPlaceholder();
      window.addEventListener('resize', syncSearchPlaceholder, { passive: true });
      var composing = false;
      var inputRaf = 0;
      function flushSearch() {
        inputRaf = 0;
        state.q = searchInput.value || '';
        applyFilter();
      }
      searchInput.addEventListener('compositionstart', function () {
        composing = true;
      });
      searchInput.addEventListener('compositionend', function () {
        composing = false;
        if (inputRaf) cancelAnimationFrame(inputRaf);
        flushSearch();
      });
      searchInput.addEventListener('input', function () {
        if (composing || inputRaf) return;
        inputRaf = requestAnimationFrame(flushSearch);
      });
    }

    function resetAll() {
      state.q = '';
      state.pos = '';
      state.qual = '';
      state.spec = '';
      state.vslot = '';
      if (searchInput) searchInput.value = '';
      ['pos', 'qual', 'spec', 'vslot'].forEach(function (g) { updateGroupBtns(g, ''); });
      applyFilter();
    }

    if (resetBtn) resetBtn.addEventListener('click', resetAll);
    var emptyResetBtn = document.getElementById('dirEmptyResetBtn');
    if (emptyResetBtn) emptyResetBtn.addEventListener('click', resetAll);
    directoryApplyFilter = applyFilter;
    directoryInitialized = true;
    applyFilter();
  }

  // 5.1 赛车目录卡片整卡点击跳转（纯 CSS 热区兜底）
  function initCarCardClick() {
    document.addEventListener('click', function (e) {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      var card = e.target && e.target.closest ? e.target.closest('.car-card') : null;
      if (!card) return;
      if (e.target.closest('a, button, input, select, textarea, label')) return;
      var link = card.querySelector('.car-card-name a');
      if (!link || !link.href) return;
      window.location.href = link.href;
    });
  }

  // 6. 详情页环境光画布（复刻主站 view.js ambient：200px 缩略模糊 + 1.7 倍饱和度）
  function initAmbient() {
    var cv = document.getElementById('seoAmbientCanvas');
    var heroImg = document.querySelector('.seo-car-render');
    if (!cv || !heroImg || !cv.getContext || prefersReduced) return;

    function paint() {
      var nw = heroImg.naturalWidth;
      var nh = heroImg.naturalHeight;
      if (!nw || !nh) return;
      var W = 200;
      var H = Math.max(1, Math.round(W * nh / nw));
      if (cv.width !== W) cv.width = W;
      if (cv.height !== H) cv.height = H;
      var ctx = cv.getContext('2d');
      if (!ctx) return;
      ctx.clearRect(0, 0, W, H);
      var ok = false;
      if ('filter' in ctx) {
        try {
          ctx.filter = 'blur(' + (34 * W / 1120).toFixed(2) + 'px) saturate(1.7)';
          ctx.drawImage(heroImg, 0, 0, W, H);
          ctx.filter = 'none';
          ok = true;
        } catch (_) {
          ok = false;
        }
      }
      if (!ok) {
        ctx.clearRect(0, 0, W, H);
        var tmp = document.createElement('canvas');
        tmp.width = 20;
        tmp.height = Math.max(1, Math.round(20 * H / W));
        tmp.getContext('2d').drawImage(heroImg, 0, 0, tmp.width, tmp.height);
        ctx.imageSmoothingEnabled = true;
        try { ctx.imageSmoothingQuality = 'high'; } catch (_) {}
        ctx.drawImage(tmp, 0, 0, W, H);
      }
      cv.classList.add('is-on');
    }

    heroImg.addEventListener('load', paint);
    if (heroImg.complete && heroImg.naturalWidth > 0) paint();
    document.addEventListener('visibilitychange', function () {
      if (!document.hidden && heroImg.complete && heroImg.naturalWidth > 0) paint();
    });
    window.addEventListener('pageshow', function () {
      if (heroImg.complete && heroImg.naturalWidth > 0) paint();
    });
    ['contextlost', 'webglcontextlost'].forEach(function (evt) {
      cv.addEventListener(evt, function (e) {
        if (e && e.preventDefault) e.preventDefault();
        if (heroImg.complete && heroImg.naturalWidth > 0) paint();
      });
    });
    ['contextrestored', 'webglcontextrestored'].forEach(function (evt) {
      cv.addEventListener(evt, function () {
        if (heroImg.complete && heroImg.naturalWidth > 0) paint();
      });
    });
  }

  // 7. PC 端桌面玻璃卡片指针手电筒打光 + 1.5px 镜面边框高光（复刻主站 view.js）
  function initCardSheen() {
    if (!window.matchMedia) return;
    var finePointerMQ = window.matchMedia('(hover: hover) and (pointer: fine)');
    var reducedMotionMQ = window.matchMedia('(prefers-reduced-motion: reduce)');
    var SELECTOR = '.hero, .card, .item-card, .dir-toolbar, .cta-band, .car-card, .skill-card, .balance-origin-bar, .balance-stage';
    var activeCard = null;
    var pointer = null;
    var frame = null;
    var rectDirty = true;
    var cachedRect = null;
    var cutFrames = new WeakMap();

    function canSheen() {
      return finePointerMQ.matches && !reducedMotionMQ.matches;
    }
    function cardAt(node) {
      return node && node.closest ? node.closest(SELECTOR) : null;
    }
    function clearCut(card) {
      if (!card) return;
      var id = cutFrames.get(card);
      if (id !== undefined) {
        cancelAnimationFrame(id);
        cutFrames.delete(card);
      }
      card.classList.remove('lg-sheen-cut');
    }
    function deactivate() {
      if (activeCard) activeCard.classList.remove('lg-sheen-on');
      activeCard = null;
      cachedRect = null;
      rectDirty = true;
    }
    function reset() {
      pointer = null;
      if (frame !== null) {
        cancelAnimationFrame(frame);
        frame = null;
      }
      clearCut(activeCard);
      deactivate();
    }
    function measureCard(card) {
      var r = card.getBoundingClientRect();
      cachedRect = {
        left: r.left,
        right: r.right,
        top: r.top,
        bottom: r.bottom,
        clientLeft: card.clientLeft || 0,
        clientTop: card.clientTop || 0
      };
      rectDirty = false;
      var sl = card.scrollLeft || 0;
      var st = card.scrollTop || 0;
      if (sl || st) card.style.setProperty('--lg-scroll', sl + 'px ' + st + 'px');
      else card.style.removeProperty('--lg-scroll');
    }
    function writePosition(card) {
      var r = cachedRect;
      if (!r || !pointer) return false;
      if (pointer.x < r.left - 1 || pointer.x > r.right + 1 || pointer.y < r.top - 1 || pointer.y > r.bottom + 1) {
        return false;
      }
      var mx = Math.min(Math.max(0, Math.round(pointer.x - r.left - r.clientLeft)), Math.max(0, Math.round(r.right - r.left)));
      var my = Math.min(Math.max(0, Math.round(pointer.y - r.top - r.clientTop)), Math.max(0, Math.round(r.bottom - r.top)));
      card.style.setProperty('--lg-mx', mx + 'px');
      card.style.setProperty('--lg-my', my + 'px');
      return true;
    }
    function activate(card) {
      var prev = activeCard;
      measureCard(card);
      if (!writePosition(card)) { deactivate(); return; }
      if (prev && (prev.contains(card) || card.contains(prev))) {
        prev.classList.add('lg-sheen-cut');
        cutFrames.set(prev, requestAnimationFrame(function () {
          window.getComputedStyle(prev, '::before').opacity;
          window.getComputedStyle(prev, '::after').opacity;
          clearCut(prev);
        }));
      }
      if (prev) prev.classList.remove('lg-sheen-on');
      clearCut(card);
      activeCard = card;
      activeCard.classList.add('lg-sheen-on');
    }
    function update() {
      frame = null;
      if (!canSheen() || !activeCard || !pointer) { reset(); return; }
      var card = activeCard;
      if (rectDirty) card = cardAt(document.elementFromPoint(pointer.x, pointer.y));
      if (!card) reset();
      else if (card !== activeCard) activate(card);
      else {
        if (rectDirty) measureCard(card);
        if (!writePosition(card)) deactivate();
      }
    }
    function schedule() {
      if (frame === null) frame = requestAnimationFrame(update);
    }

    document.addEventListener('pointermove', function (e) {
      if (!canSheen() || (e.pointerType && e.pointerType !== 'mouse')) { reset(); return; }
      var card = cardAt(e.target);
      if (!card) { reset(); return; }
      pointer = { x: e.clientX, y: e.clientY };
      if (card !== activeCard) activate(card);
      else schedule();
    }, { passive: true });
    document.addEventListener('pointerleave', reset, { passive: true });
    document.documentElement.addEventListener('pointerleave', reset, { passive: true });
    document.addEventListener('pointercancel', reset, { passive: true });
    document.addEventListener('visibilitychange', reset);
    function markDirty() {
      rectDirty = true;
      if (activeCard && pointer) schedule();
    }
    function recheck() {
      if (!activeCard || !pointer) return;
      rectDirty = true;
      schedule();
    }
    document.addEventListener('scroll', recheck, { passive: true, capture: true });
    window.addEventListener('resize', recheck, { passive: true });
    document.addEventListener('transitionend', markDirty, true);
    document.addEventListener('click', function (e) {
      if (e.target && e.target.closest && e.target.closest('#dirFilterToggle, .dir-filter-toggle, [aria-controls="dirFilterPanel"]')) {
        markDirty();
      }
    }, true);
    if (typeof ResizeObserver === 'function') {
      var ro = new ResizeObserver(markDirty);
      [].forEach.call(document.querySelectorAll(SELECTOR), function (el) { ro.observe(el); });
    }
    window.addEventListener('blur', reset);
    [finePointerMQ, reducedMotionMQ].forEach(function (mq) {
      if (mq.addEventListener) mq.addEventListener('change', function () { if (!canSheen()) reset(); });
    });
  }

  // 8. 技能词条与特性标签点击释义气泡
  function initTipPopover() {
    if (!document.querySelector('[data-tip]')) return;

    var pop = document.createElement('div');
    pop.className = 'seo-tip-popover';
    pop.setAttribute('role', 'dialog');
    pop.setAttribute('aria-live', 'polite');
    pop.hidden = true;

    var head = document.createElement('div');
    head.className = 'seo-tip-head';
    var titleEl = document.createElement('strong');
    titleEl.className = 'seo-tip-title';
    var closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'seo-tip-close';
    closeBtn.setAttribute('aria-label', '关闭说明');
    closeBtn.textContent = '×';
    head.appendChild(titleEl);
    head.appendChild(closeBtn);

    var bodyEl = document.createElement('div');
    bodyEl.className = 'seo-tip-body';

    pop.appendChild(head);
    pop.appendChild(bodyEl);
    document.body.appendChild(pop);

    var activeTrigger = null;
    var scrollRaf = 0;
    var handledEvents = new WeakSet();

    function applyTipMeta(btn) {
      var cat = btn ? (btn.getAttribute('data-tip-cat') || '') : '';
      var icon = btn ? (btn.getAttribute('data-tip-icon') || '') : '';
      if (cat) {
        pop.setAttribute('data-tip-cat', cat);
        titleEl.setAttribute('data-tip-cat', cat);
      } else {
        pop.removeAttribute('data-tip-cat');
        titleEl.removeAttribute('data-tip-cat');
      }
      if (icon) titleEl.setAttribute('data-tip-icon', icon);
      else titleEl.removeAttribute('data-tip-icon');
    }

    function closePopover(restoreFocus) {
      if (scrollRaf) {
        cancelAnimationFrame(scrollRaf);
        scrollRaf = 0;
      }
      if (pop.hidden) return;
      pop.classList.remove('is-open');
      pop.hidden = true;
      applyTipMeta(null);
      var trigger = activeTrigger;
      if (trigger) {
        trigger.classList.remove('is-active');
        trigger.setAttribute('aria-expanded', 'false');
        activeTrigger = null;
      }
      if (restoreFocus && trigger && document.contains(trigger)) {
        try {
          trigger.focus({ preventScroll: true });
        } catch (_) {
          trigger.focus();
        }
      }
    }

    function positionPopover(btn) {
      if (!btn) return;
      var rect = btn.getBoundingClientRect();
      var vw = document.documentElement.clientWidth || window.innerWidth;
      var vh = window.innerHeight || 900;
      var pad = 12;
      var gap = 10;

      pop.style.left = '0px';
      pop.style.top = '0px';
      pop.hidden = false;
      var pw = pop.offsetWidth;
      var ph = pop.offsetHeight;

      var left = rect.left + rect.width / 2 - pw / 2;
      left = Math.max(pad, Math.min(left, vw - pw - pad));

      var spaceAbove = rect.top - 68;
      var spaceBelow = vh - pad - rect.bottom;
      var placeBelow = (spaceAbove < ph + gap) && (spaceBelow >= ph + gap || spaceBelow > spaceAbove);
      var top = placeBelow
        ? Math.min(rect.bottom + gap, Math.max(pad, vh - pad - ph))
        : Math.max(pad, rect.top - ph - gap);

      var arrowX = Math.max(18, Math.min(pw - 18, (rect.left + rect.width / 2) - left));
      pop.classList.toggle('is-below', placeBelow);
      pop.style.setProperty('--tip-arrow-x', Math.round(arrowX) + 'px');
      pop.style.left = Math.round(left) + 'px';
      pop.style.top = Math.round(top) + 'px';
    }

    function openPopover(btn, fromKeyboard) {
      var tipText = btn.getAttribute('data-tip') || '';
      if (!tipText) return;
      if (activeTrigger === btn && !pop.hidden) {
        closePopover(false);
        return;
      }
      if (activeTrigger) {
        activeTrigger.classList.remove('is-active');
        activeTrigger.setAttribute('aria-expanded', 'false');
      }
      activeTrigger = btn;
      activeTrigger.classList.add('is-active');
      activeTrigger.setAttribute('aria-expanded', 'true');
      titleEl.textContent = btn.textContent.trim();
      applyTipMeta(btn);
      bodyEl.textContent = tipText;
      positionPopover(btn);
      if (fromKeyboard) {
        try {
          closeBtn.focus({ preventScroll: true });
        } catch (_) {
          closeBtn.focus();
        }
      }
      requestAnimationFrame(function () {
        if (!pop.hidden) pop.classList.add('is-open');
      });
    }

    function handleTipClick(e) {
      if (handledEvents.has(e)) return;
      if (e.button !== undefined && e.button !== 0) return;
      var target = e.target;
      var tipBtn = target && target.closest ? target.closest('[data-tip]') : null;
      if (tipBtn) {
        handledEvents.add(e);
        e.preventDefault();
        openPopover(tipBtn, e.detail === 0);
        return;
      }
      var closeHit = target && target.closest ? target.closest('.seo-tip-close') : null;
      if (closeHit) {
        handledEvents.add(e);
        closePopover(true);
        return;
      }
      if (!pop.hidden && target && pop.contains(target)) return;
      if (!pop.hidden) {
        handledEvents.add(e);
        closePopover(false);
      }
    }

    document.addEventListener('click', handleTipClick, true);
    document.addEventListener('click', handleTipClick, false);

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !pop.hidden) closePopover(true);
    });

    function syncPopoverOnViewportChange() {
      if (scrollRaf || pop.hidden || !activeTrigger) return;
      scrollRaf = requestAnimationFrame(function () {
        scrollRaf = 0;
        if (pop.hidden || !activeTrigger) return;
        var rect = activeTrigger.getBoundingClientRect();
        var vh = window.innerHeight || 900;
        if (rect.bottom <= 0 || rect.top >= vh) {
          closePopover(false);
          return;
        }
        positionPopover(activeTrigger);
      });
    }

    window.addEventListener('scroll', syncPopoverOnViewportChange, { passive: true, capture: true });
    window.addEventListener('resize', syncPopoverOnViewportChange, { passive: true });
  }

  // 9. 车辆详情页：历史平衡性调整蛇形演进流与 SVG 曲线箭头
  function initBalanceFlow() {
    var flow = document.querySelector('.balance-flow');
    if (!flow) return;
    var svg = flow.querySelector('.balance-flow-svg');
    if (!svg) return;
    var stages = [].slice.call(flow.querySelectorAll('.balance-stage'));
    if (!stages.length) return;
    var origin = document.querySelector('.balance-origin-bar');
    var SVG_NS = 'http://www.w3.org/2000/svg';
    var rafId = 0;

    function fmt(n) {
      return (Math.round(n * 10) / 10).toString();
    }

    function make(tag, attrs) {
      var el = document.createElementNS(SVG_NS, tag);
      if (attrs) {
        Object.keys(attrs).forEach(function (key) {
          el.setAttribute(key, attrs[key]);
        });
      }
      return el;
    }

    function buildDefs() {
      var defs = make('defs');
      [
        { id: 'bal-arrow-neutral', cls: 'bal-marker-neutral' },
        { id: 'bal-arrow-acc', cls: 'bal-marker-acc' }
      ].forEach(function (item) {
        var marker = make('marker', {
          id: item.id,
          viewBox: '0 0 18 18',
          refX: '13',
          refY: '9',
          markerWidth: '15',
          markerHeight: '15',
          orient: 'auto',
          markerUnits: 'userSpaceOnUse'
        });
        marker.appendChild(make('path', {
          d: 'M 2 3 L 15.5 9 L 2 15 L 5.6 9 Z',
          class: item.cls
        }));
        defs.appendChild(marker);
      });
      return defs;
    }

    // 直接读取忽略 CSS transform 过渡的布局坐标，避免入场动画阻塞与 16px 错位
    function layoutInFlow(el) {
      var left = el.offsetLeft;
      var top = el.offsetTop;
      var width = el.offsetWidth;
      var height = el.offsetHeight;
      if (el.offsetParent === flow) {
        return { left: left, top: top, right: left + width, bottom: top + height, width: width, height: height };
      }
      var l = left - flow.offsetLeft;
      var t = top - flow.offsetTop;
      if (el.offsetParent !== flow.offsetParent) {
        var fr = flow.getBoundingClientRect();
        var er = el.getBoundingClientRect();
        l = er.left - fr.left;
        t = er.top - fr.top;
      }
      return { left: l, top: t, right: l + width, bottom: t + height, width: width, height: height };
    }

    function draw() {
      rafId = 0;
      var W = Math.round(flow.clientWidth);
      var H = Math.round(flow.clientHeight);
      if (!W || !H) return;
      svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
      while (svg.firstChild) svg.removeChild(svg.firstChild);
      svg.appendChild(buildDefs());

      var mobile = window.innerWidth <= 760;
      var rects = stages.map(layoutInFlow);
      var frag = document.createDocumentFragment();

      function addLink(d, accent, startX, startY) {
        var path = make('path', {
          d: d,
          class: 'balance-link' + (accent ? ' is-accent' : '')
        });
        path.setAttribute('marker-end', accent ? 'url(#bal-arrow-acc)' : 'url(#bal-arrow-neutral)');
        frag.appendChild(path);
        if (typeof startX === 'number' && typeof startY === 'number') {
          frag.appendChild(make('circle', {
            cx: fmt(startX),
            cy: fmt(startY),
            r: '4',
            class: 'bal-origin-dot' + (accent ? ' is-accent' : '')
          }));
        }
      }

      if (origin) {
        var originRect = layoutInFlow(origin);
        var first = rects[0];
        var ox = mobile
          ? originRect.left + originRect.width / 2
          : Math.max(first.left + 44, Math.min(originRect.right - 44, originRect.left + originRect.width * 0.34));
        var oy = originRect.bottom;
        var tx = first.left + first.width / 2;
        var ty = first.top;
        var dy = Math.max(0, ty - oy);
        var d0 = 'M ' + fmt(ox) + ',' + fmt(oy) +
          ' C ' + fmt(ox) + ',' + fmt(oy + dy * 0.56) +
          ' ' + fmt(tx) + ',' + fmt(ty - dy * 0.56) +
          ' ' + fmt(tx) + ',' + fmt(ty - 4);
        addLink(d0, stages.length === 1, ox, oy);
      }

      for (var i = 0; i < stages.length - 1; i += 1) {
        var a = rects[i];
        var b = rects[i + 1];
        var aLeft = stages[i].classList.contains('is-left');
        var bLeft = stages[i + 1].classList.contains('is-left');
        var d;
        var startX;
        var startY;
        if (!mobile) {
          var x1 = aLeft ? a.right + 2 : a.left - 2;
          var y1 = a.top + a.height * 0.68;
          var x2 = bLeft ? b.right + 5 : b.left - 5;
          var y2 = b.top + b.height * 0.32;
          var dir1 = aLeft ? 1 : -1;
          var dir2 = bLeft ? -1 : 1;
          var hPull = Math.max(24, Math.min(84, Math.abs(x2 - x1) * 0.5));
          d = 'M ' + fmt(x1) + ',' + fmt(y1) +
            ' C ' + fmt(x1 + dir1 * hPull) + ',' + fmt(y1) +
            ' ' + fmt(x2 - dir2 * hPull) + ',' + fmt(y2) +
            ' ' + fmt(x2) + ',' + fmt(y2);
          startX = x1;
          startY = y1;
        } else {
          var sideX = aLeft ? W - 6 : 6;
          var sx = aLeft ? a.right - 30 : a.left + 30;
          var sy = a.bottom;
          var corrY = a.bottom + Math.max(8, Math.min(18, (b.top - a.bottom) * 0.45));
          var ex = aLeft ? b.right - 28 : b.left + 28;
          var ey = b.top - 4;
          var outPull = (sideX - sx) * 0.62;
          var joinPull = Math.max(6, (corrY - sy) * 0.55);
          var endPullY = Math.max(10, Math.min(42, (ey - corrY) * 0.35));
          d = 'M ' + fmt(sx) + ',' + fmt(sy) +
            ' C ' + fmt(sx + outPull) + ',' + fmt(sy) +
            ' ' + fmt(sideX) + ',' + fmt(sy + joinPull) +
            ' ' + fmt(sideX) + ',' + fmt(corrY) +
            ' C ' + fmt(sideX) + ',' + fmt(corrY + (ey - corrY) * 0.45) +
            ' ' + fmt(ex) + ',' + fmt(ey - endPullY) +
            ' ' + fmt(ex) + ',' + fmt(ey);
          startX = sx;
          startY = sy;
        }
        addLink(d, i + 1 === stages.length - 1, startX, startY);
      }

      svg.appendChild(frag);
    }

    function schedule() {
      if (rafId) return;
      rafId = requestAnimationFrame(draw);
    }

    draw();
    window.addEventListener('resize', schedule, { passive: true });
    window.addEventListener('load', schedule);
    if (document.fonts && document.fonts.ready && typeof document.fonts.ready.then === 'function') {
      document.fonts.ready.then(schedule);
    }
    if (typeof ResizeObserver === 'function') {
      var ro = new ResizeObserver(schedule);
      ro.observe(flow);
      if (origin) ro.observe(origin);
      stages.forEach(function (el) { ro.observe(el); });
    }
  }

  // 10. 顶部栏滚动收拢悬浮胶囊 + 详情页车身/车名一镜到底 FLIP 缩放（≥860px）
  function initTopbarFloat() {
    var topbar = document.querySelector('.seo-topbar');
    if (!topbar) return;
    var rafId = 0;
    var scrolled = false;
    var userScrolled = false;
    var didScrolledDropIn = false;

    var topCarBtn = document.getElementById('seoTopCarBtn');
    var targetCarImg = topCarBtn ? topCarBtn.querySelector('.seo-top-car-img') : null;
    var targetCarName = topCarBtn ? topCarBtn.querySelector('.seo-top-car-name') : null;
    var detailHero = document.querySelector('.car-detail-hero');
    var heroCar = detailHero ? detailHero.querySelector('.seo-car-render') : null;
    var heroCarName = detailHero ? detailHero.querySelector('.car-detail-info h1') : null;
    var carMorphMQ = window.matchMedia ? window.matchMedia('(min-width: 860px)') : null;
    var hasCarMorph = Boolean(
      document.body.classList.contains('seo-has-car-morph') &&
      topCarBtn && targetCarImg && targetCarName && heroCar && heroCarName
    );
    var carMetrics = null;
    var heroIntroLocked = false;
    var MORPH_START = 4;
    var BAR_MORPH_DIST = 72;
    var DEFAULT_MORPH_END = 336;

    function lockHeroIntroAnim() {
      if (heroIntroLocked) return;
      heroIntroLocked = true;
      if (detailHero) detailHero.style.animation = 'none';
      if (heroCar) heroCar.style.animation = 'none';
    }

    function canCarMorph() {
      return hasCarMorph && !prefersReduced && (!carMorphMQ || carMorphMQ.matches);
    }

    function clearCarMorphStyles() {
      topbar.style.removeProperty('--seo-img-op');
      topbar.style.removeProperty('--seo-name-op');
      if (topCarBtn) topCarBtn.classList.remove('is-interactive');
      document.body.classList.remove('is-seo-car-morphing');
      if (heroCar) {
        heroCar.style.transform = '';
        heroCar.style.opacity = '';
        heroCar.style.visibility = '';
      }
      if (heroCarName) {
        heroCarName.style.transform = '';
        heroCarName.style.opacity = '';
        heroCarName.style.visibility = '';
      }
    }

    function measureCarMorph(allowDuringIntro) {
      if (!canCarMorph()) {
        carMetrics = null;
        return;
      }
      var y = window.scrollY || window.pageYOffset || 0;
      if (y > MORPH_START) {
        lockHeroIntroAnim();
      } else if (!heroIntroLocked && !allowDuringIntro) {
        // 首屏开屏动画尚未结束且停在顶部时，不打断并重播 CSS 入场动画，待 animationend 再精测
        return;
      }

      var prevHAnim = detailHero.style.animation;
      var prevHTf = detailHero.style.transform;
      var prevCAnim = heroCar.style.animation;
      var prevCTf = heroCar.style.transform;
      var prevTTf = heroCarName.style.transform;

      detailHero.style.animation = 'none';
      detailHero.style.transform = 'none';
      heroCar.style.animation = 'none';
      heroCar.style.transform = '';
      heroCarName.style.transform = '';

      var carR = heroCar.getBoundingClientRect();
      var titleR = heroCarName.getBoundingClientRect();
      var srcFs = parseFloat(getComputedStyle(heroCarName).fontSize) || 32;

      var wasScrolled = topbar.classList.contains('is-scrolled');
      var wasInstant = topbar.classList.contains('is-instant');
      var prevSeoP = topbar.style.getPropertyValue('--seo-p');
      topbar.style.setProperty('--seo-p', '1');
      topbar.classList.add('is-instant', 'is-scrolled');
      void topbar.offsetHeight;
      var endCarR = targetCarImg.getBoundingClientRect();
      var endNameR = targetCarName.getBoundingClientRect();
      var dstFs = parseFloat(getComputedStyle(targetCarName).fontSize) || 13.5;

      if (prevSeoP) topbar.style.setProperty('--seo-p', prevSeoP);
      else topbar.style.removeProperty('--seo-p');
      if (!wasScrolled) topbar.classList.remove('is-scrolled');
      void topbar.offsetHeight;
      if (!wasInstant) topbar.classList.remove('is-instant');
      void topbar.offsetHeight;

      if (heroIntroLocked) {
        detailHero.style.animation = 'none';
        detailHero.style.transform = '';
        heroCar.style.animation = 'none';
      } else {
        detailHero.style.animation = prevHAnim;
        detailHero.style.transform = prevHTf;
        heroCar.style.animation = prevCAnim;
      }
      heroCar.style.transform = prevCTf;
      heroCarName.style.transform = prevTTf;

      if (!carR.width || !endCarR.width || !titleR.height || !endNameR.height) {
        carMetrics = null;
        return;
      }

      var syC = carR.top + y;
      var shC = carR.height;
      var syT = titleR.top + y;
      // 车名随自身高度提前平滑吸附；车身图等待展台将滚过顶栏下缘再完成收拢
      var dynEndC = Math.max(300, Math.min(372, Math.round(syC + shC * 0.82 - 46)));
      var dynEndT = Math.max(140, Math.min(230, Math.round(syT - endNameR.top - 4)));

      carMetrics = {
        sxC: carR.left,
        syC: syC,
        swC: carR.width,
        shC: shC,
        exC: endCarR.left,
        eyC: endCarR.top,
        ewC: endCarR.width,
        ehC: endCarR.height,
        sxT: titleR.left,
        syT: syT,
        shT: titleR.height,
        exT: endNameR.left,
        eyT: endNameR.top,
        ehT: endNameR.height,
        endScaleT: dstFs / srcFs,
        morphEndC: dynEndC || DEFAULT_MORPH_END,
        morphEndT: dynEndT
      };
    }

    function applyCarMorph(y) {
      if (!canCarMorph()) {
        clearCarMorphStyles();
        if (hasCarMorph && scrolled && (prefersReduced || (carMorphMQ && carMorphMQ.matches))) {
          topbar.style.setProperty('--seo-img-op', '1');
          topbar.style.setProperty('--seo-name-op', '1');
          if (topCarBtn) topCarBtn.classList.add('is-interactive');
        }
        return;
      }
      // 停在首屏顶部且尚未完成入场动画：不测量也不改写 animation，避免重启 CSS 入场动画导致“闪两下”
      if (y <= MORPH_START && !heroIntroLocked) {
        document.body.classList.remove('is-seo-car-morphing');
        topbar.style.setProperty('--seo-img-op', '0');
        topbar.style.setProperty('--seo-name-op', '0');
        if (topCarBtn) topCarBtn.classList.remove('is-interactive');
        heroCar.style.transform = '';
        heroCar.style.opacity = '';
        heroCar.style.visibility = '';
        heroCarName.style.transform = '';
        heroCarName.style.opacity = '';
        heroCarName.style.visibility = '';
        return;
      }
      if (y > MORPH_START && !heroIntroLocked) {
        lockHeroIntroAnim();
        measureCarMorph(true);
      }
      if (!carMetrics) {
        measureCarMorph(true);
        if (!carMetrics) {
          clearCarMorphStyles();
          return;
        }
      }
      var m = carMetrics;
      var morphEndC = m.morphEndC || DEFAULT_MORPH_END;
      var morphEndT = m.morphEndT || 180;
      var linC = y <= MORPH_START ? 0 : (y >= morphEndC ? 1 : (y - MORPH_START) / (morphEndC - MORPH_START));
      var linT = y <= MORPH_START ? 0 : (y >= morphEndT ? 1 : (y - MORPH_START) / (morphEndT - MORPH_START));

      if (linC <= 0 && linT <= 0) {
        document.body.classList.remove('is-seo-car-morphing');
        topbar.style.setProperty('--seo-img-op', '0');
        topbar.style.setProperty('--seo-name-op', '0');
        if (topCarBtn) topCarBtn.classList.remove('is-interactive');
        heroCar.style.transform = '';
        heroCar.style.opacity = '';
        heroCar.style.visibility = '';
        heroCarName.style.transform = '';
        heroCarName.style.opacity = '';
        heroCarName.style.visibility = '';
        return;
      }

      lockHeroIntroAnim();

      var anyFlying = (linC > 0 && linC < 1) || (linT > 0 && linT < 1);
      document.body.classList.toggle('is-seo-car-morphing', anyFlying);
      if (topCarBtn) topCarBtn.classList.toggle('is-interactive', linT >= 0.86 || linC >= 0.90);

      // 1) 车身图独立形变：前 90% 抵达目标尺寸与槽位坐标，后 10% 原地零偏移交叉淡入
      if (linC >= 1) {
        topbar.style.setProperty('--seo-img-op', '1');
        heroCar.style.opacity = '0';
        heroCar.style.visibility = 'hidden';
      } else if (linC <= 0) {
        topbar.style.setProperty('--seo-img-op', '0');
        heroCar.style.transform = '';
        heroCar.style.opacity = '';
        heroCar.style.visibility = '';
      } else {
        var MOVE_END_C = 0.90;
        var pC = linC >= MOVE_END_C ? 1 : Math.pow(linC / MOVE_END_C, 1.32);
        var endScaleC = Math.min(m.ewC / m.swC, m.ehC / m.shC);
        var sC = 1 + (endScaleC - 1) * pC;
        var targetLeftC = m.exC + (m.ewC - m.swC * endScaleC) * 0.5;
        var targetTopC = m.eyC + (m.ehC - m.shC * endScaleC) * 0.5;
        var natTopC = m.syC - y;
        var clampedNatTopC = natTopC < targetTopC ? targetTopC : natTopC;
        var curTopC = clampedNatTopC + (targetTopC - clampedNatTopC) * pC;
        var txC = (targetLeftC - m.sxC) * pC;
        var tyC = curTopC - natTopC;
        heroCar.style.visibility = 'visible';
        heroCar.style.transform = 'translate3d(' + txC.toFixed(2) + 'px,' + tyC.toFixed(2) + 'px,0) scale(' + sC.toFixed(4) + ')';

        var handoffC = linC <= MOVE_END_C ? 0 : (linC - MOVE_END_C) / (1 - MOVE_END_C);
        heroCar.style.opacity = (1 - handoffC).toFixed(3);
        topbar.style.setProperty('--seo-img-op', handoffC.toFixed(3));
      }

      // 2) 车名标题独立形变：前 86% 抵达目标尺寸与槽位坐标，后 14% 原地零偏移交叉淡入
      if (linT >= 1) {
        topbar.style.setProperty('--seo-name-op', '1');
        heroCarName.style.opacity = '0';
        heroCarName.style.visibility = 'hidden';
      } else if (linT <= 0) {
        topbar.style.setProperty('--seo-name-op', '0');
        heroCarName.style.transform = '';
        heroCarName.style.opacity = '';
        heroCarName.style.visibility = '';
      } else {
        var MOVE_END_T = 0.86;
        var pT = linT >= MOVE_END_T ? 1 : Math.pow(linT / MOVE_END_T, 1.06);
        var sT = 1 + (m.endScaleT - 1) * pT;
        var targetTopT = m.eyT + (m.ehT - m.shT * m.endScaleT) * 0.5;
        var natTopT = m.syT - y;
        var clampedNatTopT = natTopT < targetTopT ? targetTopT : natTopT;
        var curTopT = clampedNatTopT + (targetTopT - clampedNatTopT) * pT;
        var txT = (m.exT - m.sxT) * pT;
        var tyT = curTopT - natTopT;
        heroCarName.style.visibility = 'visible';
        heroCarName.style.transform = 'translate3d(' + txT.toFixed(2) + 'px,' + tyT.toFixed(2) + 'px,0) scale(' + sT.toFixed(4) + ')';

        var handoffT = linT <= MOVE_END_T ? 0 : (linT - MOVE_END_T) / (1 - MOVE_END_T);
        heroCarName.style.opacity = (1 - handoffT).toFixed(3);
        topbar.style.setProperty('--seo-name-op', handoffT.toFixed(3));
      }
    }

    function playDropIn() {
      if (prefersReduced || didScrolledDropIn) return;
      didScrolledDropIn = true;
      topbar.classList.remove('is-drop-in');
      void topbar.offsetWidth;
      topbar.classList.add('is-drop-in');
      setTimeout(function () {
        topbar.classList.remove('is-drop-in');
      }, 420);
    }

    function applyState(instant, allowDropIn, allowDuringIntro) {
      var y = window.scrollY || window.pageYOffset || 0;
      var barP = prefersReduced
        ? (y > 44 ? 1 : 0)
        : (y <= 0 ? 0 : (y >= BAR_MORPH_DIST ? 1 : y / BAR_MORPH_DIST));
      if (instant) scrolled = y > 44;
      else if (!scrolled && y > 44) scrolled = true;
      else if (scrolled && y < 20) scrolled = false;
      topbar.style.setProperty('--seo-p', barP.toFixed(4));
      if (instant) {
        topbar.classList.add('is-instant');
        topbar.classList.toggle('is-scrolled', scrolled);
        measureCarMorph(Boolean(allowDuringIntro));
        applyCarMorph(y);
        void topbar.offsetHeight;
        if (allowDropIn && scrolled) playDropIn();
        requestAnimationFrame(function () {
          topbar.classList.remove('is-instant');
        });
      } else {
        topbar.classList.toggle('is-scrolled', scrolled);
        applyCarMorph(y);
      }
    }

    var lastSyncY = -1;
    function sync() {
      rafId = 0;
      var curY = window.scrollY || window.pageYOffset || 0;
      if (curY === lastSyncY) return;
      lastSyncY = curY;
      applyState(false, false, false);
    }

    function schedule() {
      userScrolled = true;
      var curY = window.scrollY || window.pageYOffset || 0;
      if (curY !== lastSyncY) {
        lastSyncY = curY;
        applyState(false, false, false);
      }
      if (!rafId) rafId = requestAnimationFrame(sync);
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
      applyState(true, false, false);

      function getMaxY() {
        var docEl = document.documentElement;
        return Math.max(0, (docEl ? docEl.scrollHeight : 0) - (window.innerHeight || 0));
      }
      function isReducedMotion() {
        return Boolean(prefersReduced) || Boolean(document.body && document.body.classList.contains('performance-mode'));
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
          cancelAnimationFrame(rafId);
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
          applyState(true, true, false);
          scrollToYInstant(clampedY);
          cleanup();
          var settleLeft = 2;
          (function settleJump() {
            if (userInteractedScroll) return;
            scrollToYInstant(clampedY);
            if (settleLeft-- > 0) requestAnimationFrame(settleJump);
          })();
          return;
        }
        lockHeroIntroAnim();
        measureCarMorph(true);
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
        rafId = requestAnimationFrame(waitHeight);
      }

      // 先等两帧让首屏 DOM/字体布局落稳，再等待页面高度达标并执行单次原生平滑滚动
      rafId = requestAnimationFrame(function () {
        rafId = requestAnimationFrame(waitHeight);
      });
    }

    function onInitialLanding(ev) {
      if (ev && ev.persisted && shouldForceTop && !userInteractedScroll) {
        scrollToYInstant(0);
      }
      if (!userScrolled && !shouldSmoothReloadRestore) applyState(true, true, false);
    }

    function remeasureCar() {
      measureCarMorph(false);
      applyCarMorph(window.scrollY || window.pageYOffset || 0);
    }

    if (hasCarMorph) {
      heroCar.addEventListener('animationend', function () {
        lockHeroIntroAnim();
        measureCarMorph(true);
        applyCarMorph(window.scrollY || window.pageYOffset || 0);
      }, { once: true });
      setTimeout(function () {
        if (!heroIntroLocked) {
          lockHeroIntroAnim();
          measureCarMorph(true);
          applyCarMorph(window.scrollY || window.pageYOffset || 0);
        }
      }, 720);
    }

    if (topCarBtn) {
      topCarBtn.addEventListener('click', function () {
        window.scrollTo({ top: 0, behavior: prefersReduced ? 'auto' : 'smooth' });
      });
    }
    if (heroCar) {
      heroCar.addEventListener('load', remeasureCar);
    }
    if (document.fonts && document.fonts.ready && typeof document.fonts.ready.then === 'function') {
      document.fonts.ready.then(remeasureCar);
    }

    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', function () { lockHeroIntroAnim(); applyState(true, false, true); }, { passive: true });
    window.addEventListener('load', onInitialLanding, { once: true });
    window.addEventListener('pageshow', onInitialLanding);
    window.addEventListener('hashchange', function () { applyState(true, false, true); });
    applyState(true, !shouldSmoothReloadRestore, false);
    if (shouldSmoothReloadRestore) runSmoothReloadRestore();
  }

  // 11. 车辆故事官方分享图灯箱
  function initStoryShareLightbox() {
    if (!document.querySelector('.story-share-btn')) return;
    var ALLOWED_PREFIX = 'https://h65.gdl.netease.com/';
    var lb = document.createElement('div');
    lb.className = 'share-lightbox';
    lb.setAttribute('role', 'dialog');
    lb.setAttribute('aria-modal', 'true');
    lb.setAttribute('aria-label', '官方分享图大图');
    lb.hidden = true;

    var inner = document.createElement('div');
    inner.className = 'share-lightbox-inner';

    var bar = document.createElement('div');
    bar.className = 'share-lightbox-bar';
    var titleEl = document.createElement('span');
    titleEl.className = 'share-lightbox-title';
    var actions = document.createElement('div');
    actions.className = 'share-lightbox-actions';
    var openLink = document.createElement('a');
    openLink.className = 'share-lightbox-open';
    openLink.target = '_blank';
    openLink.rel = 'noopener noreferrer';
    openLink.textContent = '新窗口打开原图';
    var closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'share-lightbox-close';
    closeBtn.setAttribute('aria-label', '关闭大图');
    closeBtn.textContent = '×';
    actions.appendChild(openLink);
    actions.appendChild(closeBtn);
    bar.appendChild(titleEl);
    bar.appendChild(actions);

    var img = document.createElement('img');
    img.className = 'share-lightbox-img';
    img.alt = '';
    img.decoding = 'async';
    img.setAttribute('referrerpolicy', 'no-referrer');

    var frame = document.createElement('div');
    frame.className = 'share-lightbox-frame';
    frame.appendChild(img);

    inner.appendChild(bar);
    inner.appendChild(frame);
    lb.appendChild(inner);
    document.body.appendChild(lb);

    var activeTrigger = null;
    var closeTimer = 0;
    var isOpen = false;

    function isAllowedUrl(url) {
      return typeof url === 'string' && url.indexOf(ALLOWED_PREFIX) === 0;
    }

    function closeLightbox(restoreFocus) {
      if (!isOpen && lb.hidden) return;
      isOpen = false;
      lb.classList.remove('is-open');
      document.documentElement.classList.remove('lightbox-open');
      var trigger = activeTrigger;
      activeTrigger = null;
      if (closeTimer) {
        clearTimeout(closeTimer);
        closeTimer = 0;
      }
      if (prefersReduced) {
        lb.hidden = true;
      } else {
        closeTimer = setTimeout(function () {
          closeTimer = 0;
          if (!isOpen) lb.hidden = true;
        }, 210);
      }
      if (restoreFocus && trigger && document.contains(trigger)) {
        try {
          trigger.focus({ preventScroll: true });
        } catch (_) {
          trigger.focus();
        }
      }
    }

    function openLightbox(btn) {
      var url = btn.getAttribute('data-share-img') || '';
      if (!isAllowedUrl(url)) return;
      var title = btn.getAttribute('data-share-title') || '';
      if (closeTimer) {
        clearTimeout(closeTimer);
        closeTimer = 0;
      }
      activeTrigger = btn;
      titleEl.textContent = title ? title + ' · 官方分享图' : '官方分享图';
      img.src = url;
      img.alt = title ? title + '官方分享图' : '官方分享图';
      openLink.href = url;
      lb.hidden = false;
      isOpen = true;
      document.documentElement.classList.add('lightbox-open');
      void lb.offsetWidth;
      lb.classList.add('is-open');
      try {
        closeBtn.focus({ preventScroll: true });
      } catch (_) {
        closeBtn.focus();
      }
    }

    document.addEventListener('click', function (e) {
      var target = e.target;
      var btn = target && target.closest ? target.closest('.story-share-btn') : null;
      if (btn) {
        e.preventDefault();
        openLightbox(btn);
        return;
      }
      if (!isOpen) return;
      if (target && target.closest && target.closest('.share-lightbox-close')) {
        e.preventDefault();
        closeLightbox(true);
        return;
      }
      if (target === lb) closeLightbox(true);
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && isOpen) {
        e.preventDefault();
        closeLightbox(true);
      }
    });
  }

  // 12. 车辆详情页：技能官方演示视频（封面 Facade → 点击原地加载真实视频）
  function initSkillVideos() {
    if (!document.querySelector('.skill-video-btn')) return;
    var ALLOWED_PREFIX = 'https://vod.cc.163.com/';
    var LOAD_TIMEOUT_MS = 15000;

    function isAllowedUrl(url) {
      return typeof url === 'string' && url.indexOf(ALLOWED_PREFIX) === 0;
    }

    function pauseOtherVideos(except) {
      [].forEach.call(document.querySelectorAll('video'), function (video) {
        if (!video || video === except) return;
        if (!video.paused) {
          try { video.pause(); } catch (_) {}
        }
      });
    }

    function clearBox(box) {
      while (box.firstChild) box.removeChild(box.firstChild);
    }

    function buildLoadingStatus() {
      var status = document.createElement('div');
      status.className = 'skill-video-status skill-video-status--loading';
      status.setAttribute('role', 'status');
      status.setAttribute('aria-live', 'polite');
      var spinner = document.createElement('span');
      spinner.className = 'skill-video-spinner';
      spinner.setAttribute('aria-hidden', 'true');
      var label = document.createElement('span');
      label.textContent = '正在加载演示…';
      status.appendChild(spinner);
      status.appendChild(label);
      return status;
    }

    function buildErrorStatus(box, url, title) {
      var status = document.createElement('div');
      status.className = 'skill-video-status skill-video-status--error';
      status.setAttribute('role', 'alert');
      var heading = document.createElement('p');
      heading.className = 'skill-video-error-title';
      heading.textContent = '演示视频加载失败';
      var sub = document.createElement('p');
      sub.className = 'skill-video-error-sub';
      sub.textContent = '视频源暂不可用或网络波动，可重试或在新窗口打开观看。';
      var actions = document.createElement('div');
      actions.className = 'skill-video-error-actions';
      var retry = document.createElement('button');
      retry.type = 'button';
      retry.className = 'skill-video-retry';
      retry.textContent = '重试';
      retry.addEventListener('click', function () {
        startPlayback(box, url, title);
      });
      var open = document.createElement('a');
      open.className = 'skill-video-open';
      open.href = url;
      open.target = '_blank';
      open.rel = 'noopener noreferrer';
      open.textContent = '新窗口打开';
      actions.appendChild(retry);
      actions.appendChild(open);
      status.appendChild(heading);
      status.appendChild(sub);
      status.appendChild(actions);
      return status;
    }

    function showError(box, url, title) {
      if (!box) return;
      var video = box.querySelector('video.skill-video-el');
      if (video && video.parentNode) video.parentNode.removeChild(video);
      var oldStatus = box.querySelector('.skill-video-status');
      if (oldStatus && oldStatus.parentNode) oldStatus.parentNode.removeChild(oldStatus);
      box.classList.remove('is-loading');
      box.classList.add('is-error');
      box.appendChild(buildErrorStatus(box, url, title));
    }

    function startPlayback(box, url, title) {
      if (!box || !isAllowedUrl(url)) return;
      box.classList.remove('is-error');
      var existing = box.querySelector('video.skill-video-el');
      if (existing && existing.getAttribute('data-video-src') === url && existing.readyState >= 2 && !existing.error) {
        pauseOtherVideos(existing);
        try {
          var replay = existing.play();
          if (replay && replay.catch) replay.catch(function () {});
        } catch (_) {}
        return;
      }

      clearBox(box);
      pauseOtherVideos(null);
      box.classList.remove('is-ready');
      box.classList.add('is-loading');
      var loading = buildLoadingStatus();
      box.appendChild(loading);

      var video = document.createElement('video');
      video.className = 'skill-video-el';
      video.controls = true;
      video.autoplay = true;
      video.playsInline = true;
      video.preload = 'metadata';
      video.referrerPolicy = 'no-referrer';
      video.setAttribute('playsinline', '');
      video.setAttribute('referrerpolicy', 'no-referrer');
      video.setAttribute('aria-label', (title || '技能') + '演示视频');
      video.setAttribute('data-video-src', url);

      var ready = false;
      var failed = false;
      var timer = 0;
      function markReady() {
        if (ready || failed) return;
        ready = true;
        if (timer) {
          clearTimeout(timer);
          timer = 0;
        }
        box.classList.remove('is-loading');
        box.classList.add('is-ready');
        if (loading.parentNode) loading.parentNode.removeChild(loading);
      }
      function markFailed() {
        if (failed) return;
        failed = true;
        if (timer) {
          clearTimeout(timer);
          timer = 0;
        }
        showError(box, url, title);
      }

      ['loadeddata', 'canplay'].forEach(function (evName) {
        video.addEventListener(evName, markReady);
      });
      video.addEventListener('error', markFailed);
      timer = setTimeout(function () {
        if (!ready && !failed) markFailed();
      }, LOAD_TIMEOUT_MS);

      video.src = url;
      box.appendChild(video);
      try {
        var playPromise = video.play();
        if (playPromise && playPromise.catch) playPromise.catch(function () {});
      } catch (_) {}
    }

    document.addEventListener('click', function (e) {
      var target = e.target;
      var btn = target && target.closest ? target.closest('.skill-video-btn') : null;
      if (!btn) return;
      var box = btn.closest('.skill-video-box');
      var url = (btn.getAttribute('data-video-url') || '').trim();
      if (!box || !isAllowedUrl(url)) return;
      e.preventDefault();
      startPlayback(box, url, btn.getAttribute('data-video-title') || '');
    });
  }

  window.addEventListener('arc:site-visibility', function (ev) {
    var detail = ev && ev.detail;
    if (!detail || typeof detail !== 'object') return;
    var hasVault = Object.prototype.hasOwnProperty.call(detail, 'vault_upcoming') || Object.prototype.hasOwnProperty.call(detail, 'vault_public');
    if (hasVault) guideVaultListsKnown = true;
    if (hasVault || Object.prototype.hasOwnProperty.call(detail, 'chip_visibility')) {
      applyGuideChipVisibility();
    }
  });

  initHiddenCarsMeta();

  document.addEventListener('DOMContentLoaded', function () {
    var detailIdAfterInit = getDetailCarId();
    if (detailIdAfterInit > 0) {
      ensureCarDetailOverlay(getCarVisibility(detailIdAfterInit), detailIdAfterInit);
      applyRelatedCarsVisibility();
      releaseDetailEarlyVis();
    }
    [].forEach.call(document.querySelectorAll('.story-share-img'), function (img) {
      if (img.complete && img.naturalWidth === 0) degradeStoryShareImage(img);
    });
    initReveals();
    initAccordions();
    initGuideToc();
    initDirectoryFilter();
    initCarCardClick();
    initAmbient();
    initCardSheen();
    initTipPopover();
    initBalanceFlow();
    initTopbarFloat();
    initStoryShareLightbox();
    initSkillVideos();
    document.documentElement.classList.add('seo-smooth-ready');
  });
})();
