(function () {
  'use strict';

  if (window.__siteDrawer) return;

  var GUIDE_SECTIONS = [
    {
      id: 'sec-tracks',
      num: '01',
      zh: '三轨并行测算原理',
      en: 'Three-Track Calculation',
      search: '三轨并行测算原理 三轨 首发 一大 循环 三大 连发 测算 原理 tracks first loop chain'
    },
    {
      id: 'sec-modes',
      num: '02',
      zh: '三种计算模式',
      en: 'Three Calculation Modes',
      search: '三种计算模式 先机 汇能 团魂 辅助供能 模式 modes xianji huineng team support'
    },
    {
      id: 'sec-charge-formula',
      num: '03',
      zh: '先机、汇能与团魂公式',
      en: 'Xianji, Huineng & Team Soul',
      search: '先机 汇能 团魂 计算 公式 反制 拒绝溢出 充能效率 专精 花信风 缺一不可 复苏 节奏 能源回收 充能装置 超级充能装置 辅助核心 专精地图 2x25 xianji huineng team soul formula'
    },
    {
      id: 'sec-formula',
      num: '04',
      zh: '能量消耗口径',
      en: 'Energy Cost Rule',
      search: '能量消耗口径 能量 消耗 公式 口径 阈值 溢出 时长 formula threshold cost'
    },
    {
      id: 'sec-nitro',
      num: '05',
      zh: '六种氮气规格换算',
      en: 'Six Nitro Specs',
      search: '六种氮气规格换算 氮气 规格 换算 时长 1x5 1x6 2x2 2x3 2x25 2x2.5 3x2 nitro'
    },
    {
      id: 'sec-chips',
      num: '06',
      zh: '特殊芯片说明',
      en: 'Special Chips',
      search: '特殊芯片说明 芯片 特殊 核心 车姬 至尊 超频 墨染 chips'
    },
    {
      id: 'sec-talents',
      num: '07',
      zh: '赋能矩阵列表',
      en: 'Empowerments',
      search: '赋能矩阵列表 赋能 矩阵 创造 防御 战斗 能量 talents empowerments'
    },
    {
      id: 'sec-faq',
      num: '08',
      zh: '使用步骤与常见问答',
      en: 'Usage & FAQ',
      search: '使用步骤与常见问答 使用 步骤 常见 问题 问答 faq help'
    }
  ];

  var POS_FILTERS = [
    { value: 'all', label: '全部', en: 'All' },
    { value: '竞速', label: '竞速', en: 'Racing' },
    { value: '辅助', label: '辅助', en: 'Support' },
    { value: '干扰', label: '干扰', en: 'Interfere' },
    { value: '天平', label: '天平', en: 'Balance' }
  ];

  var MODE_PILLS = [
    { mode: 'solo', zh: '先机汇能', en: 'Xianji &amp; Huineng' },
    { mode: 'team', zh: '团魂获能', en: 'Team Soul Gain' },
    { mode: 'support', zh: '辅助供能', en: 'Support Supply' }
  ];

  var ICON_MENU = '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h10"/></svg>';
  var ICON_X = '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>';
  var ICON_SEARCH = '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.2-4.2"/></svg>';
  var ICON_CALC = '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="3" width="14" height="18" rx="2.5"/><path d="M8.5 7h7M8.5 11h2M13.5 11h2M8.5 15h2M13.5 15h2M8.5 18h7"/></svg>';
  var ICON_ARROW = '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg>';
  var ICON_CAR = '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 16.5V10l2.2-4h11.6l2.2 4v6.5"/><path d="M3 16.5h18v2.5H3z"/><circle cx="7.5" cy="16.5" r="1.3"/><circle cx="16.5" cy="16.5" r="1.3"/></svg>';
  var ICON_BOOK = '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 5.5A1.5 1.5 0 0 1 5.5 4H11v15H5.5A1.5 1.5 0 0 0 4 20.5z"/><path d="M20 5.5A1.5 1.5 0 0 0 18.5 4H13v15h5.5a1.5 1.5 0 0 1 1.5 1.5z"/></svg>';
  var ICON_CHEV = '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>';
  var ICON_SLIDERS = '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/></svg>';

  var state = {
    initialized: false,
    root: './',
    isCalcPage: false,
    isGuidePage: false,
    isCarsIndexPage: false,
    currentPageCarId: 0,
    cars: [],
    posFilter: 'all',
    query: '',
    carQuery: '',
    isOpen: false,
    lastFocus: null,
    inertRecords: []
  };

  var els = {};
  var searchComposing = false;
  var touchLastX = 0;
  var touchLastY = 0;
  var drawerSheenReset = null;

  function setInert(el, on) {
    if (!el) return;
    on = !!on;
    try { el.inert = on; } catch (e) {}
    if (on) {
      if (!el.hasAttribute('inert')) el.setAttribute('inert', '');
    } else {
      el.removeAttribute('inert');
    }
  }

  function normalizeRoot(r) {
    if (r === null || r === undefined) return '';
    r = String(r).trim();
    if (!r) return '';
    if (r === '/') return '/';
    if (r.charAt(r.length - 1) !== '/') r += '/';
    return r;
  }

  function joinRoot(rel) {
    if (state.root === '/') return '/' + rel;
    return state.root + rel;
  }

  function detectRootFromPath() {
    var path = location.pathname || '/';
    if (/\/cars(?:\/|$)/i.test(path)) return '../';
    return './';
  }

  function readRootFromDom() {
    var trigger = document.querySelector('[data-drawer-trigger][data-root], #seoDrawerBtn[data-root]');
    if (trigger && trigger.hasAttribute('data-root')) {
      return normalizeRoot(trigger.getAttribute('data-root'));
    }
    if (document.body && document.body.hasAttribute('data-root')) {
      return normalizeRoot(document.body.getAttribute('data-root'));
    }
    return normalizeRoot(detectRootFromPath());
  }

  function normalizePos(p) {
    p = String(p || '').trim();
    if (!p) return '其他';
    if (/竞速|racing|speed/i.test(p)) return '竞速';
    if (/辅助|support|assist/i.test(p)) return '辅助';
    if (/干扰|interfere|disrupt/i.test(p)) return '干扰';
    if (/天平|balance/i.test(p)) return '天平';
    return p.replace(/位$/, '') || '其他';
  }

  var _drawerCarVisFallback = null;

  function _normalizeDrawerCarVisList(raw) {
    var out = [];
    if (!Array.isArray(raw)) return out;
    for (var i = 0; i < raw.length; i++) {
      var n = Number(raw[i]);
      if (isFinite(n) && Math.floor(n) === n && n > 0 && out.indexOf(n) === -1) out.push(n);
    }
    return out;
  }

  function _normalizeDrawerCarVisMap(rawVis, rawHidden) {
    var map = {};
    if (rawVis && typeof rawVis === 'object' && !Array.isArray(rawVis)) {
      var keys = Object.keys(rawVis);
      for (var i = 0; i < keys.length; i++) {
        var key = String(keys[i]).trim();
        if (!/^\d+$/.test(key)) continue;
        var n = parseInt(key, 10);
        if (!(n > 0)) continue;
        var v = rawVis[keys[i]];
        if (v === 'upcoming' || v === 'hidden') map[String(n)] = v;
      }
    }
    var hidden = _normalizeDrawerCarVisList(rawHidden);
    for (var j = 0; j < hidden.length; j++) {
      var hk = String(hidden[j]);
      if (!map[hk]) map[hk] = 'hidden';
    }
    return map;
  }

  function _readDrawerCarVisFallback() {
    if (_drawerCarVisFallback) return _drawerCarVisFallback;
    var map = {};
    try {
      var raw = localStorage.getItem('arc_site_meta_cache_v1');
      if (raw) {
        var obj = JSON.parse(raw);
        if (obj && typeof obj === 'object' && !Array.isArray(obj)) {
          var sm = (obj.site_meta && typeof obj.site_meta === 'object' && !Array.isArray(obj.site_meta)) ? obj.site_meta : {};
          var rawHidden = Array.isArray(obj.hidden_cars) ? obj.hidden_cars : sm.hidden_cars;
          var rawVis = (obj.car_visibility && typeof obj.car_visibility === 'object' && !Array.isArray(obj.car_visibility)) ? obj.car_visibility : sm.car_visibility;
          map = _normalizeDrawerCarVisMap(rawVis, rawHidden);
        }
      }
    } catch (e) {}
    _drawerCarVisFallback = map;
    return map;
  }

  function _drawerCarText(raw, maxLen) {
    if (typeof raw !== 'string') return '';
    var s = raw.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').replace(/[<>]/g, '').trim();
    if (maxLen > 0 && s.length > maxLen) s = s.slice(0, maxLen);
    return s;
  }

  function _drawerVaultHasArrayCar(globalName, num) {
    var obj = window[globalName];
    if (!obj || typeof obj !== 'object' || !Array.isArray(obj.cars)) return false;
    for (var i = 0; i < obj.cars.length; i++) {
      var c = obj.cars[i];
      if (c && parseInt(c.id, 10) === num) return true;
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
    var set = window.__ARC_HIDDEN_CARS;
    if (set && typeof set.has === 'function' && set.has(n)) return 'hidden';
    if (Array.isArray(set) && set.indexOf(n) >= 0) return 'hidden';
    if (_drawerVaultHasArrayCar('__ARC_VAULT_PUBLIC', n)) return 'public';
    if (_drawerVaultHasArrayCar('__ARC_VAULT_UPCOMING', n)) return 'upcoming';
    if (!map || typeof map !== 'object') {
      var cached = _readDrawerCarVisFallback();
      var cv = cached[String(n)];
      if (cv === 'upcoming' || cv === 'hidden') return cv;
    }
    return 'public';
  }

  function isHiddenCarId(id) {
    return getCarVisibility(id) === 'hidden';
  }

  function qualityKey(q) {
    q = String(q || '').trim();
    if (!q) return '';
    if (/传说|legend/i.test(q)) return 'legend';
    if (/史诗|epic/i.test(q)) return 'epic';
    if (/稀有|rare/i.test(q)) return 'rare';
    if (/普通|common/i.test(q)) return 'common';
    return '';
  }

  function qualityLabel(q) {
    var k = qualityKey(q);
    if (k === 'legend') return '传说';
    if (k === 'epic') return '史诗';
    if (k === 'rare') return '稀有';
    if (k === 'common') return '普通';
    return String(q || '').trim();
  }

  function readCars() {
    var db = null;
    try {
      if (typeof window.__arcRuntimeCars === 'function') {
        var runtimeCars = window.__arcRuntimeCars();
        if (Array.isArray(runtimeCars) && runtimeCars.length) db = runtimeCars;
      }
    } catch (e) {}
    if (!db) {
      try {
        if (typeof CAR_DATABASE !== 'undefined' && CAR_DATABASE && CAR_DATABASE.length) db = CAR_DATABASE;
      } catch (e) {}
    }
    if (!db && Array.isArray(window.CAR_DATABASE) && window.CAR_DATABASE.length) db = window.CAR_DATABASE;

    var out = [];
    if (db && db.length) {
      var sortedDb = db.slice().sort(function (a, b) {
        var ra = (a && a.release_at) || 0, rb = (b && b.release_at) || 0;
        if (ra !== rb) return rb - ra;
        var ta = (a && a.added_at) || 0, tb = (b && b.added_at) || 0;
        if (ta !== tb) return tb - ta;
        return ((b && b.id) || 0) - ((a && a.id) || 0);
      });
      for (var i = 0; i < sortedDb.length; i++) {
        var c = sortedDb[i] || {};
        var id = parseInt(c.id, 10);
        if (!id) continue;
        var q = c.quality || c.q || '';
        out.push({
          id: id,
          name: c.name || c.name_en || ('赛车 ' + id),
          nameEn: c.name_en || '',
          position: normalizePos(c.position || c.pos || ''),
          quality: qualityLabel(q),
          search: [
            c.name || '',
            c.name_en || '',
            c.search_text || '',
            c.py || '',
            c.initials || c.initial || '',
            id
          ].join(' ').toLowerCase()
        });
      }
    }

    if (!out.length && Array.isArray(window.__DRAWER_CARS)) {
      var list = window.__DRAWER_CARS;
      for (var j = 0; j < list.length; j++) {
        var d = list[j] || {};
        var did = parseInt(d.id, 10);
        if (!did) continue;
        var dq = d.q || d.quality || '';
        out.push({
          id: did,
          name: d.name || ('赛车 ' + did),
          nameEn: d.name_en || '',
          position: normalizePos(d.pos || d.position || ''),
          quality: qualityLabel(dq),
          search: [
            d.name || '',
            d.py || '',
            d.name_en || '',
            d.search || '',
            did
          ].join(' ').toLowerCase()
        });
      }
    }

    var seenIds = {};
    for (var si = 0; si < out.length; si++) seenIds[out[si].id] = 1;
    var vpub = window.__ARC_VAULT_PUBLIC;
    if (vpub && typeof vpub === 'object' && Array.isArray(vpub.cars)) {
      for (var vpi = 0; vpi < vpub.cars.length; vpi++) {
        var pcar = vpub.cars[vpi];
        if (!pcar || typeof pcar !== 'object') continue;
        var pid = parseInt(pcar.id, 10);
        if (!(pid > 0) || seenIds[pid]) continue;
        var pname = _drawerCarText(pcar.name, 80);
        var pnameEn = _drawerCarText(pcar.name_en, 80);
        if (!pname && !pnameEn) continue;
        seenIds[pid] = 1;
        out.push({
          id: pid,
          name: pname || pnameEn,
          nameEn: pnameEn || pname,
          position: normalizePos(_drawerCarText(pcar.position, 24)),
          quality: qualityLabel(_drawerCarText(pcar.quality, 24)),
          search: [pname, pnameEn, _drawerCarText(pcar.search_text, 240), pid].join(' ').toLowerCase()
        });
      }
    }
    var upcoming = [];
    var hasUpcomingHelper = false;
    try {
      if (typeof window.__arcUpcomingCars === 'function') {
        hasUpcomingHelper = true;
        var helperUpcoming = window.__arcUpcomingCars();
        if (Array.isArray(helperUpcoming)) upcoming = helperUpcoming;
      }
    } catch (e) {}
    if (!hasUpcomingHelper) {
      try {
        if (typeof UPCOMING_CARS !== 'undefined' && Array.isArray(UPCOMING_CARS)) upcoming = upcoming.concat(UPCOMING_CARS);
      } catch (e) {}
      var vu = window.__ARC_VAULT_UPCOMING;
      if (vu && typeof vu === 'object' && Array.isArray(vu.cars)) {
        for (var ui = 0; ui < vu.cars.length; ui++) {
          var rawUp = vu.cars[ui];
          if (!rawUp || typeof rawUp !== 'object') continue;
          var upId = parseInt(rawUp.id, 10);
          if (!(upId > 0)) continue;
          var upName = _drawerCarText(rawUp.name, 80);
          var upNameEn = _drawerCarText(rawUp.name_en, 80);
          if (!upName && !upNameEn) continue;
          upcoming.push({ id: upId, name: upName || upNameEn, name_en: upNameEn || upName, comingSoon: true });
        }
      }
    }
    for (var uj = 0; uj < upcoming.length; uj++) {
      var uc = upcoming[uj];
      if (!uc || typeof uc !== 'object') continue;
      var uid = parseInt(uc.id, 10);
      if (!(uid > 0) || seenIds[uid]) continue;
      var uName = _drawerCarText(uc.name, 80);
      var uNameEn = _drawerCarText(uc.name_en, 80);
      if (!uName && !uNameEn) continue;
      seenIds[uid] = 1;
      out.push({
        id: uid,
        name: uName || uNameEn,
        nameEn: uNameEn || uName,
        position: normalizePos(''),
        quality: '',
        comingSoon: true,
        search: [uName, uNameEn, uid].join(' ').toLowerCase()
      });
    }
    return out;
  }

  function buildDrawer() {
    var root = state.root;

    var modePills = MODE_PILLS.map(function (m) {
      return '<button type="button" class="sd-mode-pill" data-mode="' + m.mode + '">'
        + '<span class="sd-mode-name"><span class="sd-zh">' + m.zh + '</span><span class="sd-en">' + m.en + '</span></span>'
        + '</button>';
    }).join('');

    var posPills = POS_FILTERS.map(function (p, i) {
      return '<button type="button" class="sd-pos-pill' + (i === 0 ? ' is-active' : '') + '" role="tab" aria-selected="' + (i === 0 ? 'true' : 'false') + '" data-pos="' + p.value + '">'
        + '<span class="sd-zh">' + p.label + '</span><span class="sd-en">' + p.en + '</span>'
        + '</button>';
    }).join('');

    var guideItems = GUIDE_SECTIONS.map(function (g) {
      return '<a class="sd-guide-item" href="' + root + 'guide.html#' + g.id + '" data-sd-href="guide.html#' + g.id + '" data-hash="' + g.id + '" data-search="' + g.search.toLowerCase() + '" target="_self">'
        + '<span class="sd-guide-num">' + g.num + '</span>'
        + '<span class="sd-guide-name"><span class="sd-zh">' + g.zh + '</span><span class="sd-en">' + g.en + '</span></span>'
        + '</a>';
    }).join('');

    var backdrop = document.createElement('div');
    backdrop.className = 'site-drawer-backdrop';
    backdrop.id = 'siteDrawerBackdrop';
    backdrop.setAttribute('aria-hidden', 'true');

    var drawer = document.createElement('aside');
    drawer.className = 'site-drawer';
    drawer.id = 'siteDrawer';
    drawer.setAttribute('role', 'dialog');
    drawer.setAttribute('aria-modal', 'true');
    drawer.setAttribute('aria-label', '全站导航 / Site Navigation');
    drawer.setAttribute('aria-hidden', 'true');
    drawer.setAttribute('tabindex', '-1');

    drawer.innerHTML = ''
      + '<div class="sd-top">'
      +   '<div class="sd-head">'
      +     '<div class="sd-head-left">'
      +       '<span class="sd-head-badge" aria-hidden="true">' + ICON_MENU + '</span>'
      +       '<span class="sd-head-title"><span class="sd-zh">全站导航</span><span class="sd-en">Navigation</span></span>'
      +     '</div>'
      +     '<button type="button" class="sd-close" id="siteDrawerClose" aria-label="关闭导航"><span class="sd-close-ico" aria-hidden="true">' + ICON_X + '</span></button>'
      +   '</div>'
      +   '<div class="sd-search">'
      +     '<span class="sd-search-icon" aria-hidden="true">' + ICON_SEARCH + '</span>'
      +     '<input type="search" id="siteDrawerSearch" class="sd-search-input" autocomplete="off" spellcheck="false" enterkeyhint="search" placeholder="搜索车名或指南" aria-label="搜索赛车与指南章节">'
      +     '<button type="button" class="sd-search-clear" id="siteDrawerSearchClear" aria-label="清空搜索" hidden>' + ICON_X + '</button>'
      +   '</div>'
      + '</div>'
      + '<div class="sd-body" id="siteDrawerBody">'
      +   '<section class="sd-section sd-profile" id="sdProfileSection" hidden>'
      +     '<div class="sd-profile-slot" id="siteDrawerProfileSlot"></div>'
      +   '</section>'
      +   '<section class="sd-section sd-tools" id="sdToolsSection" hidden>'
      +     '<div class="sd-tools-head">'
      +       '<span class="sd-tools-ico" aria-hidden="true">' + ICON_SLIDERS + '</span>'
      +       '<span class="sd-tools-title"><span class="sd-zh">偏好与链接</span><span class="sd-en">Preferences &amp; Links</span></span>'
      +     '</div>'
      +     '<div class="sd-tools-slot" id="siteDrawerToolsSlot"></div>'
      +   '</section>'
      +   '<section class="sd-section sd-calc">'
      +     '<a class="sd-calc-link" id="sdCalcLink" href="' + root + 'index.html" data-sd-href="index.html" target="_self">'
      +       '<span class="sd-calc-ico" aria-hidden="true">' + ICON_CALC + '</span>'
      +       '<span class="sd-calc-txt">'
      +         '<span class="sd-calc-title"><span class="sd-zh">芯片计算器</span><span class="sd-en">Chip Calculator</span></span>'
      +       '</span>'
      +       '<span class="sd-calc-go" aria-hidden="true">' + ICON_ARROW + '</span>'
      +     '</a>'
      +     '<div class="sd-mode-pills" id="sdModePills" role="group" aria-label="计算模式直达">' + modePills + '</div>'
      +   '</section>'
      +   '<section class="sd-section" data-sd-section="cars">'
      +     '<a class="sd-sec-linkhead" id="sdCarsLink" href="' + root + 'cars/index.html" data-sd-href="cars/index.html" target="_self" aria-label="前往赛车目录完整页面 / Open Cars Directory">'
      +       '<span class="sd-sec-ico" aria-hidden="true">' + ICON_CAR + '</span>'
      +       '<span class="sd-sec-title"><span class="sd-zh">赛车目录</span><span class="sd-en">Cars Directory</span></span>'
      +       '<span class="sd-sec-go" aria-hidden="true">' + ICON_ARROW + '</span>'
      +     '</a>'
      +     '<div class="sd-sec-body" id="sdCarsBody">'
      +       '<div class="sd-sec-pad">'
      +         '<div class="sd-car-search">'
      +           '<span class="sd-car-search-ico" aria-hidden="true">' + ICON_SEARCH + '</span>'
      +           '<input type="search" id="sdCarSearch" class="sd-car-search-input" autocomplete="off" spellcheck="false" enterkeyhint="search" placeholder="搜索车辆" aria-label="在赛车目录中搜索车辆">'
      +           '<button type="button" class="sd-car-search-clear" id="sdCarSearchClear" aria-label="清空车辆搜索" hidden>' + ICON_X + '</button>'
      +         '</div>'
      +         '<div class="sd-pos-pills" id="sdPosPills" role="tablist" aria-label="按定位筛选">' + posPills + '</div>'
      +         '<div class="sd-car-list" id="sdCarList"></div>'
      +         '<div class="sd-empty" id="sdCarEmpty" hidden>未找到匹配的赛车</div>'
      +       '</div>'
      +     '</div>'
      +   '</section>'
      +   '<section class="sd-section" data-sd-section="guide">'
      +     '<a class="sd-sec-linkhead" id="sdGuideLink" href="' + root + 'guide.html" data-sd-href="guide.html" target="_self" aria-label="前往使用指南完整页面 / Open Guide">'
      +       '<span class="sd-sec-ico" aria-hidden="true">' + ICON_BOOK + '</span>'
      +       '<span class="sd-sec-title"><span class="sd-zh">使用指南</span><span class="sd-en">Guide</span></span>'
      +       '<span class="sd-sec-go" aria-hidden="true">' + ICON_ARROW + '</span>'
      +     '</a>'
      +     '<div class="sd-sec-body" id="sdGuideBody">'
      +       '<div class="sd-sec-pad">'
      +         '<div class="sd-guide-list" id="sdGuideList">' + guideItems + '</div>'
      +         '<div class="sd-empty" id="sdGuideEmpty" hidden>未找到匹配的指南章节</div>'
      +       '</div>'
      +     '</div>'
      +   '</section>'
      +   '<div class="sd-search-empty" id="sdSearchEmpty" hidden>未找到匹配结果</div>'
      + '</div>'
      + '<div class="sd-foot" id="siteDrawerFoot" hidden>'
      +   '<div class="sd-section sd-foot-card" id="siteDrawerLangSlot"></div>'
      + '</div>';

    document.body.appendChild(backdrop);
    document.body.appendChild(drawer);

    els.backdrop = backdrop;
    els.drawer = drawer;
    els.body = drawer.querySelector('#siteDrawerBody');
    els.profileSection = drawer.querySelector('#sdProfileSection');
    els.profileSlot = drawer.querySelector('#siteDrawerProfileSlot');
    els.foot = drawer.querySelector('#siteDrawerFoot');
    els.langSlot = drawer.querySelector('#siteDrawerLangSlot');
    els.close = drawer.querySelector('#siteDrawerClose');
    els.search = drawer.querySelector('#siteDrawerSearch');
    els.searchClear = drawer.querySelector('#siteDrawerSearchClear');
    els.carsSection = drawer.querySelector('[data-sd-section="cars"]');
    els.guideSection = drawer.querySelector('[data-sd-section="guide"]');
    els.carsLink = drawer.querySelector('#sdCarsLink');
    els.guideLink = drawer.querySelector('#sdGuideLink');
    els.carSearch = drawer.querySelector('#sdCarSearch');
    els.carSearchClear = drawer.querySelector('#sdCarSearchClear');
    els.carList = drawer.querySelector('#sdCarList');
    els.carEmpty = drawer.querySelector('#sdCarEmpty');
    els.guideList = drawer.querySelector('#sdGuideList');
    els.guideEmpty = drawer.querySelector('#sdGuideEmpty');
    els.searchEmpty = drawer.querySelector('#sdSearchEmpty');
    els.toolsSection = drawer.querySelector('#sdToolsSection');
    els.toolsSlot = drawer.querySelector('#siteDrawerToolsSlot');
    els.calcLink = drawer.querySelector('#sdCalcLink');
    els.modePills = drawer.querySelector('#sdModePills');
    els.posPills = drawer.querySelector('#sdPosPills');

    setInert(els.drawer, true);
  }

  function mountAuthorMenu() {
    var menu = document.getElementById('authorMenu');
    if (!menu || !els.toolsSlot) return;
    menu.classList.remove('show', 'is-closing');
    menu.classList.add('sd-author-menu');
    els.toolsSlot.appendChild(menu);
    els.toolsSection.hidden = false;

    if (window.MutationObserver) {
      var wasShow = menu.classList.contains('show');
      var mo = new MutationObserver(function () {
        var hasShow = menu.classList.contains('show');
        if (wasShow && !hasShow && state.isOpen) closeDrawer();
        wasShow = hasShow;
      });
      mo.observe(menu, { attributes: true, attributeFilter: ['class'] });
    }

    menu.addEventListener('click', function (e) {
      var opt = e.target && e.target.closest ? e.target.closest('.dropdown-option') : null;
      if (!opt) return;
      var isSwitch = opt.id === 'animFxOption' || opt.id === 'autoDraftOption';
      if (isSwitch) {
        setTimeout(function () { closeDrawer(); }, 220);
      } else {
        closeDrawer();
      }
    });

    menu.addEventListener('keydown', function (e) {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      var opt = e.target && e.target.closest ? e.target.closest('.dropdown-option') : null;
      if (!opt) return;
      setTimeout(function () { closeDrawer(); }, 0);
    });
  }

  function refreshProfileMeta() {
    var sub = document.getElementById('sdProfileSub');
    if (!sub) return;
    var name = '';
    try {
      if (window.ArcProfile && typeof window.ArcProfile.getNickname === 'function') {
        name = String(window.ArcProfile.getNickname() || '').trim();
      }
    } catch (e) {}
    sub.textContent = '';
    if (name) {
      sub.textContent = name;
      return;
    }
    var zh = document.createElement('span');
    zh.className = 'sd-zh';
    zh.textContent = '未设置昵称 · 点击配置';
    var en = document.createElement('span');
    en.className = 'sd-en';
    en.textContent = 'Tap to set nickname';
    sub.appendChild(zh);
    sub.appendChild(en);
  }

  function mountHeaderControls() {
    var profileBtn = document.getElementById('profileBtn');
    if (profileBtn && els.profileSlot) {
      var notifDot = document.getElementById('notifDot');
      var profileIcon = profileBtn.querySelector('svg.ico');
      while (profileBtn.firstChild) profileBtn.removeChild(profileBtn.firstChild);
      profileBtn.classList.remove('nav-btn');
      profileBtn.classList.add('sd-profile-btn');

      var avatar = document.createElement('span');
      avatar.className = 'sd-profile-avatar';
      avatar.setAttribute('aria-hidden', 'true');
      if (profileIcon) avatar.appendChild(profileIcon);

      var meta = document.createElement('span');
      meta.className = 'sd-profile-meta';
      var title = document.createElement('span');
      title.className = 'sd-profile-title';
      title.innerHTML = '<span class="sd-zh">个人信息</span><span class="sd-en">Profile</span>';
      var sub = document.createElement('span');
      sub.className = 'sd-profile-sub';
      sub.id = 'sdProfileSub';
      meta.appendChild(title);
      meta.appendChild(sub);

      var go = document.createElement('span');
      go.className = 'sd-profile-go';
      go.setAttribute('aria-hidden', 'true');
      go.innerHTML = ICON_CHEV;

      profileBtn.appendChild(avatar);
      profileBtn.appendChild(meta);
      if (notifDot) profileBtn.appendChild(notifDot);
      profileBtn.appendChild(go);

      els.profileSlot.appendChild(profileBtn);
      els.profileSection.hidden = false;
      refreshProfileMeta();

      var authorBtn = document.getElementById('authorBtn');
      var syncDot = function () {
        if (notifDot && authorBtn) authorBtn.classList.toggle('has-notif', !notifDot.hidden);
        refreshProfileMeta();
      };
      if (notifDot && window.MutationObserver) {
        var dotObserver = new MutationObserver(syncDot);
        dotObserver.observe(notifDot, { attributes: true, attributeFilter: ['hidden'] });
      }
      syncDot();

      if (window.MutationObserver) {
        var bodyObserver = new MutationObserver(function () { refreshProfileMeta(); });
        bodyObserver.observe(document.body, { childList: true });
      }
    }

    var langBtn = document.getElementById('langToggleBtn');
    var langText = document.getElementById('langBtnText');
    if (langBtn && langText && els.langSlot) {
      var langIcon = langBtn.querySelector('svg.ico');
      while (langBtn.firstChild) langBtn.removeChild(langBtn.firstChild);
      langBtn.classList.remove('nav-btn', 'lang-btn');
      langBtn.classList.add('sd-lang-btn');

      var langLeft = document.createElement('span');
      langLeft.className = 'sd-lang-left';
      if (langIcon) langLeft.appendChild(langIcon);
      var langLabel = document.createElement('span');
      langLabel.className = 'sd-lang-label';
      langLabel.innerHTML = '<span class="sd-zh">界面语言</span><span class="sd-en">Language</span>';
      langLeft.appendChild(langLabel);

      langText.className = 'sd-lang-pill';
      langBtn.appendChild(langLeft);
      langBtn.appendChild(langText);

      els.langSlot.appendChild(langBtn);
      els.foot.hidden = false;
    }

    var staging = document.getElementById('sdStagingSlot');
    if (staging) {
      var wrappers = staging.querySelectorAll('.lang-toggle-wrapper, .profile-toggle-wrapper');
      for (var i = 0; i < wrappers.length; i++) {
        if (wrappers[i].parentNode && !wrappers[i].children.length) {
          wrappers[i].parentNode.removeChild(wrappers[i]);
        }
      }
      if (!staging.children.length && staging.parentNode) {
        staging.parentNode.removeChild(staging);
      }
    }
  }

  function renderCars() {
    if (!els.carList) return;
    els.carList.textContent = '';
    function appendSoon(car) {
      var soonItem = document.createElement('div');
      soonItem.className = 'sd-car-item is-coming-soon';
      soonItem.setAttribute('data-id', String(car.id));
      soonItem.setAttribute('data-pos', '');
      soonItem.setAttribute('data-search', [car.name || '', car.nameEn || '', car.id].join(' ').toLowerCase());
      soonItem.setAttribute('aria-disabled', 'true');
      var soonMain = document.createElement('span');
      soonMain.className = 'sd-car-main';
      var soonName = document.createElement('span');
      soonName.className = 'sd-car-name';
      soonName.textContent = car.name;
      soonMain.appendChild(soonName);
      soonItem.appendChild(soonMain);
      var soonBadge = document.createElement('span');
      soonBadge.className = 'sd-soon-badge';
      soonBadge.textContent = '即将上线';
      soonItem.appendChild(soonBadge);
      els.carList.appendChild(soonItem);
    }
    function appendPublic(car) {
      var a = document.createElement('a');
      a.className = 'sd-car-item';
      a.href = joinRoot('cars/' + car.id + '.html');
      a.setAttribute('data-sd-href', 'cars/' + car.id + '.html');
      a.setAttribute('data-id', String(car.id));
      a.setAttribute('data-pos', car.position);
      a.setAttribute('data-search', car.search);
      a.setAttribute('target', '_self');

      var main = document.createElement('span');
      main.className = 'sd-car-main';
      var nm = document.createElement('span');
      nm.className = 'sd-car-name';
      nm.textContent = car.name;
      main.appendChild(nm);
      a.appendChild(main);

      var meta = document.createElement('span');
      meta.className = 'sd-car-meta';
      var pos = document.createElement('span');
      pos.className = 'sd-car-pos';
      pos.textContent = car.position;
      meta.appendChild(pos);
      if (car.quality) {
        var sep = document.createElement('span');
        sep.className = 'sd-car-sep';
        sep.textContent = '·';
        meta.appendChild(sep);
        var q = document.createElement('span');
        q.className = 'sd-car-q';
        q.textContent = car.quality;
        meta.appendChild(q);
      }
      a.appendChild(meta);
      els.carList.appendChild(a);
    }
    // 即将上线车辆统一置顶分组展示（脱敏占位，不含定位/品质/链接）
    for (var i = 0; i < state.cars.length; i++) {
      var car = state.cars[i];
      var carVis = getCarVisibility(car.id);
      if (carVis === 'hidden') continue;
      if (carVis === 'upcoming' || car.comingSoon === true) appendSoon(car);
    }
    for (var j = 0; j < state.cars.length; j++) {
      var pc = state.cars[j];
      var pcVis = getCarVisibility(pc.id);
      if (pcVis === 'hidden' || pcVis === 'upcoming' || pc.comingSoon === true) continue;
      appendPublic(pc);
    }
    syncCurrentCar();
  }

  function ensureCars() {
    if (state.cars.length) return;
    var loaded = readCars();
    if (loaded.length) {
      state.cars = loaded;
      renderCars();
      applyFilter();
    }
  }

  function getActiveCarId() {
    if (state.currentPageCarId) return state.currentPageCarId;
    if (!state.isCalcPage) return 0;
    var id = 0;
    try {
      if (typeof _selectedCarId !== 'undefined' && _selectedCarId) id = parseInt(_selectedCarId, 10) || 0;
    } catch (e) {}
    if (!id) {
      try {
        if (typeof _selectedCar !== 'undefined' && _selectedCar && _selectedCar.id) id = parseInt(_selectedCar.id, 10) || 0;
      } catch (e) {}
    }
    if (!id && window._selectedCar && window._selectedCar.id) id = parseInt(window._selectedCar.id, 10) || 0;
    return id;
  }

  function syncCurrentCar() {
    if (!els.carList) return;
    var activeId = getActiveCarId();
    var items = els.carList.querySelectorAll('.sd-car-item');
    for (var i = 0; i < items.length; i++) {
      var item = items[i];
      var on = activeId > 0 && parseInt(item.getAttribute('data-id'), 10) === activeId;
      item.classList.toggle('is-current', on);
      if (on) item.setAttribute('aria-current', 'page');
      else item.removeAttribute('aria-current');
    }
  }

  function setSearchQuery(next) {
    state.query = String(next || '').trim().toLowerCase();
  }

  function setCarSearchQuery(next) {
    state.carQuery = String(next || '').trim().toLowerCase();
  }

  function resetSearchState() {
    state.query = '';
    state.carQuery = '';
    searchComposing = false;
    if (els.search) els.search.value = '';
    if (els.carSearch) els.carSearch.value = '';
  }

  function syncTriggerExpanded(open) {
    var triggers = document.querySelectorAll('#authorBtn, #seoDrawerBtn, [data-drawer-trigger]');
    for (var i = 0; i < triggers.length; i++) {
      triggers[i].setAttribute('aria-expanded', open ? 'true' : 'false');
    }
  }

  function lockPageSiblings() {
    state.inertRecords = [];
    var kids = document.body.children;
    for (var i = 0; i < kids.length; i++) {
      var el = kids[i];
      if (!el || el === els.drawer || el === els.backdrop) continue;
      state.inertRecords.push({
        el: el,
        hadAttr: el.hasAttribute('inert'),
        prop: !!el.inert
      });
      setInert(el, true);
    }
  }

  function unlockPageSiblings() {
    var recs = state.inertRecords || [];
    state.inertRecords = [];
    for (var i = 0; i < recs.length; i++) {
      var rec = recs[i];
      if (!rec || !rec.el) continue;
      setInert(rec.el, rec.hadAttr || rec.prop);
    }
  }

  function applyFilter() {
    if (!els.drawer) return;
    var q = state.query;
    var cq = state.carQuery;
    var matchedCars = 0;
    var matchedGuide = 0;
    var carsLoaded = state.cars.length > 0;

    if (els.carList) {
      var items = els.carList.querySelectorAll('.sd-car-item');
      for (var i = 0; i < items.length; i++) {
        var item = items[i];
        var hidByMeta = isHiddenCarId(item.getAttribute('data-id'));
        var hay = (item.getAttribute('data-search') || '').toLowerCase();
        var pos = item.getAttribute('data-pos') || '';
        var match = !hidByMeta && (!q || hay.indexOf(q) >= 0) && (!cq || hay.indexOf(cq) >= 0);
        if (match && state.posFilter !== 'all') match = pos === state.posFilter;
        item.classList.toggle('is-hidden', !match);
        if (match) matchedCars++;
      }
    }

    if (els.guideList) {
      var gItems = els.guideList.querySelectorAll('.sd-guide-item');
      for (var j = 0; j < gItems.length; j++) {
        var gi = gItems[j];
        var gHay = gi.getAttribute('data-search') || '';
        var gMatch = !q || gHay.indexOf(q) >= 0;
        gi.classList.toggle('is-hidden', !gMatch);
        if (gMatch) matchedGuide++;
      }
    }

    if (els.carEmpty) els.carEmpty.hidden = !carsLoaded || matchedCars > 0;
    if (els.guideEmpty) els.guideEmpty.hidden = matchedGuide > 0;
    if (els.searchEmpty) els.searchEmpty.hidden = !q || (matchedCars + matchedGuide > 0);
    if (els.searchClear) els.searchClear.hidden = !(els.search && els.search.value.length > 0);
    if (els.carSearchClear) els.carSearchClear.hidden = !(els.carSearch && els.carSearch.value.length > 0);
  }

  function activatePosFilter(nextPos) {
    state.posFilter = nextPos || 'all';
    if (els.posPills) {
      var pills = els.posPills.querySelectorAll('.sd-pos-pill');
      for (var i = 0; i < pills.length; i++) {
        var on = pills[i].getAttribute('data-pos') === state.posFilter;
        pills[i].classList.toggle('is-active', on);
        pills[i].setAttribute('aria-selected', on ? 'true' : 'false');
      }
    }
    if (els.carList) els.carList.scrollTop = 0;
    applyFilter();
  }

  function updateModePills() {
    if (!els.modePills) return;
    var active = state.isCalcPage ? (document.body.getAttribute('data-calc-mode') || 'solo') : '';
    var pills = els.modePills.querySelectorAll('.sd-mode-pill');
    for (var i = 0; i < pills.length; i++) {
      var on = !!active && pills[i].getAttribute('data-mode') === active;
      pills[i].classList.toggle('is-active', on);
      if (on) pills[i].setAttribute('aria-current', 'true');
      else pills[i].removeAttribute('aria-current');
    }
  }

  function syncRootFromDom() {
    var next = readRootFromDom();
    if (next !== state.root) {
      state.root = next;
      refreshLinks();
    }
  }

  function refreshLinks() {
    if (!els.drawer) return;
    var links = els.drawer.querySelectorAll('[data-sd-href]');
    for (var i = 0; i < links.length; i++) {
      var rel = links[i].getAttribute('data-sd-href');
      if (rel) links[i].setAttribute('href', joinRoot(rel));
    }
  }

  function isGuidePageNow() {
    return /\/guide(?:\.html)?$/i.test(location.pathname || '');
  }

  function scrollToGuide(anchor) {
    var el = document.getElementById(anchor);
    if (!el) {
      window.location.href = joinRoot('guide.html#' + anchor);
      return;
    }
    try { history.pushState(null, '', '#' + anchor); } catch (e) { try { location.hash = anchor; } catch (e2) {} }
    var reduce = false;
    try { reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (e3) {}
    try {
      el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
    } catch (e4) {
      el.scrollIntoView();
    }
  }

  function goGuide(anchor) {
    closeDrawer();
    if (isGuidePageNow()) {
      setTimeout(function () { scrollToGuide(anchor); }, 40);
    } else {
      window.location.href = joinRoot('guide.html#' + anchor);
    }
  }

  function firstVisibleMatch() {
    if (els.carList) {
      var cars = els.carList.querySelectorAll('.sd-car-item:not(.is-hidden):not(.is-coming-soon)');
      if (cars.length) return { type: 'car', el: cars[0] };
    }
    if (els.guideList) {
      var guides = els.guideList.querySelectorAll('.sd-guide-item:not(.is-hidden)');
      if (guides.length) return { type: 'guide', el: guides[0] };
    }
    return null;
  }

  var SCROLL_KEYS = {
    ' ': true,
    Spacebar: true,
    PageUp: true,
    PageDown: true,
    Home: true,
    End: true,
    ArrowUp: true,
    ArrowDown: true
  };

  function canScrollEl(el, dy) {
    if (!el || el.scrollHeight <= el.clientHeight + 1) return false;
    if (dy > 0) return el.scrollTop + el.clientHeight < el.scrollHeight - 1;
    if (dy < 0) return el.scrollTop > 1;
    return false;
  }

  function canScrollX(el, dx) {
    if (!el || el.scrollWidth <= el.clientWidth + 1) return false;
    if (dx > 0) return el.scrollLeft + el.clientWidth < el.scrollWidth - 1;
    if (dx < 0) return el.scrollLeft > 1;
    return false;
  }

  function canScrollWithinDrawer(target, delta, axis) {
    if (!state.isOpen || !els.drawer || !target || !delta) return false;
    if (!els.drawer.contains(target)) return false;
    axis = axis === 'x' ? 'x' : 'y';
    var node = target.nodeType === 1 ? target : target.parentElement;
    while (node && node !== els.drawer) {
      var ov = '';
      try { ov = getComputedStyle(node)[axis === 'x' ? 'overflowX' : 'overflowY']; } catch (e) {}
      if (ov === 'auto' || ov === 'scroll' || ov === 'overlay') {
        if (axis === 'x' ? canScrollX(node, delta) : canScrollEl(node, delta)) return true;
      }
      node = node.parentElement;
    }
    return false;
  }

  function onDocumentWheel(e) {
    if (!state.isOpen) return;
    var dx = e.deltaX || 0;
    var dy = e.deltaY || 0;
    if (!dx && !dy) {
      e.preventDefault();
      return;
    }
    if (Math.abs(dx) > Math.abs(dy)) {
      if (!canScrollWithinDrawer(e.target, dx, 'x')) e.preventDefault();
      return;
    }
    if (dy) {
      if (!canScrollWithinDrawer(e.target, dy, 'y')) e.preventDefault();
      return;
    }
    if (dx && !canScrollWithinDrawer(e.target, dx, 'x')) e.preventDefault();
  }

  function onDocumentTouchStart(e) {
    if (!state.isOpen) return;
    if (e.touches && e.touches.length === 1) {
      touchLastX = e.touches[0].clientX;
      touchLastY = e.touches[0].clientY;
    }
  }

  function onDocumentTouchMove(e) {
    if (!state.isOpen || !e.touches || e.touches.length !== 1) return;
    var x = e.touches[0].clientX;
    var y = e.touches[0].clientY;
    var dx = touchLastX - x;
    var dy = touchLastY - y;
    touchLastX = x;
    touchLastY = y;
    if (!dx && !dy) return;
    if (Math.abs(dx) > Math.abs(dy)) {
      if (!canScrollWithinDrawer(e.target, dx, 'x')) e.preventDefault();
      return;
    }
    if (!canScrollWithinDrawer(e.target, dy, 'y')) e.preventDefault();
  }

  function isEditableTarget(el) {
    if (!el) return false;
    var tag = el.tagName;
    return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || !!el.isContentEditable;
  }

  function scrollDrawerByKey(key, shiftKey, active) {
    if (!els.body) return;
    var scroller = els.body;
    if (els.carList && els.carList.scrollHeight > els.carList.clientHeight + 1 &&
        active && active.closest && active.closest('[data-sd-section="cars"]')) {
      scroller = els.carList;
    }
    var page = Math.max(120, Math.round(scroller.clientHeight * 0.85));
    var delta = 0;
    var toTop = false;
    var toBottom = false;
    if (key === 'PageDown') delta = page;
    else if (key === 'PageUp') delta = -page;
    else if (key === 'Home') toTop = true;
    else if (key === 'End') toBottom = true;
    else if (key === ' ' || key === 'Spacebar') delta = shiftKey ? -page : page;
    else if (key === 'ArrowDown') delta = 52;
    else if (key === 'ArrowUp') delta = -52;
    if (toTop) scroller.scrollTop = 0;
    else if (toBottom) scroller.scrollTop = scroller.scrollHeight;
    else if (delta) {
      var max = Math.max(0, scroller.scrollHeight - scroller.clientHeight);
      scroller.scrollTop = Math.min(max, Math.max(0, scroller.scrollTop + delta));
    }
  }

  function isComposingEvent(e) {
    return !!(searchComposing || (e && (e.isComposing || e.keyCode === 229)));
  }

  function onDocumentKeydown(e) {
    if (!state.isOpen) return;
    if (isComposingEvent(e)) return;
    var ae = document.activeElement;
    if (e.key === 'Escape' || e.key === 'Esc') {
      e.preventDefault();
      if (els.search && (els.search.value || state.query)) {
        resetSearchState();
        applyFilter();
        try { els.search.focus({ preventScroll: true }); } catch (err) { try { els.search.focus(); } catch (err2) {} }
      } else {
        closeDrawer();
      }
      return;
    }
    if ((e.key === 'ArrowLeft' || e.key === 'ArrowRight') && ae && ae.classList && ae.classList.contains('sd-pos-pill') && els.posPills) {
      e.preventDefault();
      var posPills = els.posPills.querySelectorAll('.sd-pos-pill');
      var idx = -1;
      for (var pi = 0; pi < posPills.length; pi++) {
        if (posPills[pi] === ae) { idx = pi; break; }
      }
      if (idx >= 0 && posPills.length) {
        var nextIdx = e.key === 'ArrowLeft'
          ? (idx - 1 + posPills.length) % posPills.length
          : (idx + 1) % posPills.length;
        var nextPill = posPills[nextIdx];
        nextPill.focus();
        activatePosFilter(nextPill.getAttribute('data-pos') || 'all');
      }
      return;
    }
    if (e.key === 'Tab') {
      var focusables = els.drawer.querySelectorAll('button:not([disabled]), a[href], input:not([disabled]), [tabindex]:not([tabindex="-1"])');
      var list = [];
      for (var i = 0; i < focusables.length; i++) {
        var el = focusables[i];
        if (el.hidden) continue;
        if (el.closest && el.closest('[hidden], [inert]')) continue;
        if (el.offsetParent === null) continue;
        list.push(el);
      }
      if (!list.length) {
        e.preventDefault();
        try { els.drawer.focus({ preventScroll: true }); } catch (err) {}
        return;
      }
      var first = list[0], last = list[list.length - 1];
      if (list.indexOf(document.activeElement) === -1) {
        e.preventDefault();
        (e.shiftKey ? last : first).focus();
      } else if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
      return;
    }
    if (SCROLL_KEYS[e.key] && !isEditableTarget(ae)) {
      e.preventDefault();
      scrollDrawerByKey(e.key, e.shiftKey, ae);
    }
  }

  var closeTimer = 0;

  function clearDeferredClose() {
    if (closeTimer) {
      clearTimeout(closeTimer);
      closeTimer = 0;
    }
  }

  function openDrawer(trigger) {
    if (state.isOpen) return;
    clearDeferredClose();
    if (drawerSheenReset) drawerSheenReset();
    if (typeof window.__resetCardSheen === 'function') window.__resetCardSheen();
    syncRootFromDom();
    ensureCars();
    syncCurrentCar();
    updateModePills();
    refreshProfileMeta();
    state.isOpen = true;
    state.lastFocus = trigger || document.activeElement;
    setInert(els.drawer, false);
    els.drawer.setAttribute('aria-hidden', 'false');
    document.body.classList.add('site-drawer-open');
    lockPageSiblings();
    syncTriggerExpanded(true);
    document.addEventListener('keydown', onDocumentKeydown);
    document.addEventListener('wheel', onDocumentWheel, { passive: false });
    document.addEventListener('touchstart', onDocumentTouchStart, { passive: true });
    document.addEventListener('touchmove', onDocumentTouchMove, { passive: false });
    if (els.body) els.body.scrollTop = 0;
    var cur = els.carList ? els.carList.querySelector('.sd-car-item.is-current') : null;
    if (cur && els.carList && els.carList.scrollHeight > els.carList.clientHeight + 1 && cur.offsetParent !== null) {
      var listRect = els.carList.getBoundingClientRect();
      var curRect = cur.getBoundingClientRect();
      if (curRect.top < listRect.top) {
        els.carList.scrollTop += (curRect.top - listRect.top);
      } else if (curRect.bottom > listRect.bottom) {
        els.carList.scrollTop += (curRect.bottom - listRect.bottom);
      }
    }
    try { els.drawer.focus({ preventScroll: true }); } catch (e2) { try { els.drawer.focus(); } catch (e3) {} }
    if (els.body) els.body.scrollTop = 0;
  }

  function closeDrawer(opts) {
    if (!state.isOpen) return;
    clearDeferredClose();
    var skipRestore = !!(opts && opts.restoreFocus === false);
    state.isOpen = false;
    if (drawerSheenReset) drawerSheenReset();
    if (typeof window.__resetCardSheen === 'function') window.__resetCardSheen();
    document.removeEventListener('keydown', onDocumentKeydown);
    document.removeEventListener('wheel', onDocumentWheel);
    document.removeEventListener('touchstart', onDocumentTouchStart);
    document.removeEventListener('touchmove', onDocumentTouchMove);
    // 首帧仅卸除展开类立即让 GPU 起步退场，绝不在此帧内重排 200+ 节点或全树拆 inert
    document.body.classList.remove('site-drawer-open');
    if (els.drawer) {
      els.drawer.setAttribute('aria-hidden', 'true');
    }
    syncTriggerExpanded(false);

    var lf = state.lastFocus;
    state.lastFocus = null;
    var hadSearchQuery = Boolean(state.query || state.carQuery);

    var unlockAndFocus = function () {
      if (state.isOpen) return;
      if (els.drawer) setInert(els.drawer, true);
      unlockPageSiblings();
      if (!skipRestore && lf && lf.focus && document.contains(lf)) {
        try { lf.focus({ preventScroll: true }); } catch (e) {}
      }
    };
    if (typeof window.requestAnimationFrame === 'function') {
      window.requestAnimationFrame(function () {
        window.requestAnimationFrame(unlockAndFocus);
      });
    } else {
      unlockAndFocus();
    }

    if (hadSearchQuery) {
      closeTimer = setTimeout(function () {
        closeTimer = 0;
        if (state.isOpen) return;
        resetSearchState();
        applyFilter();
      }, 240);
    }
  }

  function toggleDrawer(trigger) {
    if (state.isOpen) closeDrawer();
    else openDrawer(trigger);
  }

  function onDrawerClick(e) {
    var t = e.target;
    if (!t || !t.closest) return;

    if (t.closest('#profileBtn')) {
      closeDrawer({ restoreFocus: false });
      return;
    }

    var guideLink = t.closest('.sd-guide-item');
    if (guideLink) {
      var hash = guideLink.getAttribute('data-hash');
      if (isGuidePageNow() && hash) {
        e.preventDefault();
        goGuide(hash);
      }
      return;
    }

    var closeBtn = t.closest('#siteDrawerClose');
    if (closeBtn) {
      e.preventDefault();
      closeDrawer();
      return;
    }

    var clearBtn = t.closest('#siteDrawerSearchClear');
    if (clearBtn) {
      e.preventDefault();
      resetSearchState();
      applyFilter();
      if (els.search) {
        try { els.search.focus({ preventScroll: true }); } catch (err) { try { els.search.focus(); } catch (err2) {} }
      }
      return;
    }

    var clearCarBtn = t.closest('#sdCarSearchClear');
    if (clearCarBtn) {
      e.preventDefault();
      state.carQuery = '';
      if (els.carSearch) els.carSearch.value = '';
      applyFilter();
      if (els.carSearch) {
        try { els.carSearch.focus({ preventScroll: true }); } catch (err3) { try { els.carSearch.focus(); } catch (err4) {} }
      }
      return;
    }

    var carsHeadLink = t.closest('#sdCarsLink');
    if (carsHeadLink && state.isCarsIndexPage) {
      e.preventDefault();
      closeDrawer();
      return;
    }

    var guideHeadLink = t.closest('#sdGuideLink');
    if (guideHeadLink && state.isGuidePage) {
      e.preventDefault();
      closeDrawer();
      return;
    }

    var modeBtn = t.closest('.sd-mode-pill');
    if (modeBtn) {
      var mode = modeBtn.getAttribute('data-mode');
      if (!mode) return;
      if (state.isCalcPage && typeof window.setCalcMode === 'function') {
        e.preventDefault();
        window.setCalcMode(mode);
        updateModePills();
        closeDrawer();
      } else {
        window.location.href = joinRoot('index.html') + '?mode=' + encodeURIComponent(mode);
      }
      return;
    }

    var calcLink = t.closest('#sdCalcLink');
    if (calcLink && state.isCalcPage) {
      e.preventDefault();
      closeDrawer();
      return;
    }

    var posBtn = t.closest('.sd-pos-pill');
    if (posBtn) {
      activatePosFilter(posBtn.getAttribute('data-pos') || 'all');
      return;
    }
  }

  function bindEvents() {
    els.backdrop.addEventListener('click', function () { closeDrawer(); });
    els.drawer.addEventListener('click', onDrawerClick);

    if (els.search) {
      var searchRaf = 0;
      var runDrawerSearch = function (val) {
        searchRaf = 0;
        setSearchQuery(val);
        applyFilter();
      };
      els.search.addEventListener('compositionstart', function () {
        searchComposing = true;
      });
      els.search.addEventListener('compositionend', function () {
        searchComposing = false;
        if (searchRaf) cancelAnimationFrame(searchRaf);
        runDrawerSearch(this.value);
      });
      els.search.addEventListener('input', function (e) {
        if (isComposingEvent(e)) return;
        var val = this.value;
        if (searchRaf) cancelAnimationFrame(searchRaf);
        searchRaf = requestAnimationFrame(function () { runDrawerSearch(val); });
      });
      els.search.addEventListener('keydown', function (e) {
        if (isComposingEvent(e)) return;
        if (e.key === 'Enter') {
          e.preventDefault();
          if (!state.query) return;
          var hit = firstVisibleMatch();
          if (!hit) return;
          if (hit.type === 'car') {
            var href = hit.el.getAttribute('href');
            if (href) window.location.href = href;
          } else {
            var anchor = hit.el.getAttribute('data-hash');
            if (anchor) goGuide(anchor);
          }
        }
      });
    }

    if (els.carSearch) {
      var carSearchRaf = 0;
      var carComposing = false;
      var runCarSearch = function (val) {
        carSearchRaf = 0;
        setCarSearchQuery(val);
        if (els.carList) els.carList.scrollTop = 0;
        applyFilter();
      };
      els.carSearch.addEventListener('compositionstart', function () {
        carComposing = true;
      });
      els.carSearch.addEventListener('compositionend', function () {
        carComposing = false;
        if (carSearchRaf) cancelAnimationFrame(carSearchRaf);
        runCarSearch(this.value);
      });
      els.carSearch.addEventListener('input', function (e) {
        if (carComposing || (e && e.isComposing)) return;
        var val = this.value;
        if (carSearchRaf) cancelAnimationFrame(carSearchRaf);
        carSearchRaf = requestAnimationFrame(function () { runCarSearch(val); });
      });
      els.carSearch.addEventListener('keydown', function (e) {
        if (carComposing || (e && e.isComposing)) return;
        if (e.key === 'Enter') {
          e.preventDefault();
          var firstCar = els.carList ? els.carList.querySelector('.sd-car-item:not(.is-hidden):not(.is-coming-soon)') : null;
          if (firstCar) {
            var href = firstCar.getAttribute('href');
            if (href) window.location.href = href;
          }
        }
      });
    }

    document.addEventListener('click', function (e) {
      var target = e.target;
      if (!target || !target.closest) return;
      var trigger = target.closest('[data-drawer-trigger], #seoDrawerBtn, #authorBtn');
      if (!trigger) return;
      if (trigger.id === 'authorBtn' && typeof window.toggleAuthorMenu === 'function') {
        // #authorBtn 的主页点击由 toggleAuthorMenu 转发到 __siteDrawer.toggle()
        var dr = trigger.getAttribute('data-root');
        if (dr !== null) {
          state.root = normalizeRoot(dr);
          refreshLinks();
        }
        return;
      }
      e.preventDefault();
      var attrRoot = trigger.getAttribute('data-root');
      if (attrRoot !== null) {
        state.root = normalizeRoot(attrRoot);
        refreshLinks();
      }
      toggleDrawer(trigger);
    });

    document.addEventListener('pv-lang', function () {
      updateModePills();
      syncCurrentCar();
    });

    var touchStartX = 0, touchStartY = 0, tracking = false;
    var isTouchHorizontalStart = function (target) {
      if (!target || !target.closest) return false;
      if (target.closest('.sd-pos-pills, input, textarea, select, [contenteditable="true"]')) return true;
      var node = target.nodeType === 1 ? target : target.parentElement;
      while (node && node !== els.drawer) {
        var ox = '';
        try { ox = getComputedStyle(node).overflowX; } catch (e) {}
        if ((ox === 'auto' || ox === 'scroll' || ox === 'overlay') && node.scrollWidth > node.clientWidth + 1) return true;
        node = node.parentElement;
      }
      return false;
    };
    els.drawer.addEventListener('touchstart', function (e) {
      if (!e.touches || e.touches.length !== 1) {
        tracking = false;
        return;
      }
      if (isTouchHorizontalStart(e.target)) {
        tracking = false;
        return;
      }
      tracking = true;
      touchStartX = e.touches[0].clientX;
      touchStartY = e.touches[0].clientY;
    }, { passive: true });
    els.drawer.addEventListener('touchmove', function (e) {
      if (!tracking || !e.touches || e.touches.length !== 1) return;
      var dx = e.touches[0].clientX - touchStartX;
      var dy = e.touches[0].clientY - touchStartY;
      if (dx < -60 && Math.abs(dx) > Math.abs(dy) * 1.4) {
        tracking = false;
        closeDrawer();
      }
    }, { passive: true });
    els.drawer.addEventListener('touchend', function () { tracking = false; }, { passive: true });
    els.drawer.addEventListener('touchcancel', function () { tracking = false; }, { passive: true });
  }

  function initDrawerSheen() {
    if (!els.drawer) return;
    var finePointerMQ = window.matchMedia ? window.matchMedia('(hover: hover) and (pointer: fine)') : null;
    var reducedMotionMQ = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
    var mobileDevice = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent) ||
      (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
    var activeSection = null;
    var cachedRect = null;
    var rectDirty = false;
    var pointer = null;
    var frame = null;
    var cutFrames = new Map();

    function canSheen() {
      if (mobileDevice) return false;
      if (finePointerMQ && !finePointerMQ.matches) return false;
      if (reducedMotionMQ && reducedMotionMQ.matches) return false;
      if (document.body.classList.contains('performance-mode')) return false;
      return true;
    }

    function clearCut(section) {
      var f = cutFrames.get(section);
      if (f === undefined) return;
      cancelAnimationFrame(f);
      cutFrames.delete(section);
      section.classList.remove('sd-sheen-cut');
    }

    function deactivate() {
      if (activeSection) activeSection.classList.remove('sd-sheen-on');
      activeSection = null;
      cachedRect = null;
      rectDirty = false;
    }

    function reset() {
      if (frame !== null) cancelAnimationFrame(frame);
      frame = null;
      pointer = null;
      deactivate();
      cutFrames.forEach(function (_, section) { clearCut(section); });
    }

    function sectionAt(target) {
      if (!target || !target.closest) return null;
      var section = target.closest('.sd-section');
      if (!section) return null;
      if (section.hidden || section.hasAttribute('hidden')) return null;
      return els.drawer.contains(section) ? section : null;
    }

    function measure(section) {
      var r = section.getBoundingClientRect();
      cachedRect = {
        left: r.left, top: r.top, right: r.right, bottom: r.bottom,
        clientLeft: section.clientLeft, clientTop: section.clientTop
      };
      rectDirty = false;
    }

    function writePosition(section) {
      var r = cachedRect;
      if (!r || !pointer) return false;
      if (pointer.x < r.left - 1 || pointer.x > r.right + 1 || pointer.y < r.top - 1 || pointer.y > r.bottom + 1) return false;
      var mx = Math.round(pointer.x - r.left - r.clientLeft);
      var my = Math.round(pointer.y - r.top - r.clientTop);
      section.style.setProperty('--sd-mx', mx + 'px');
      section.style.setProperty('--sd-my', my + 'px');
      return true;
    }

    function activate(section) {
      var prev = activeSection;
      measure(section);
      if (!writePosition(section)) { deactivate(); return; }
      if (prev && prev !== section) {
        prev.classList.add('sd-sheen-cut');
        cutFrames.set(prev, requestAnimationFrame(function () {
          window.getComputedStyle(prev, '::before').opacity;
          window.getComputedStyle(prev, '::after').opacity;
          clearCut(prev);
        }));
        prev.classList.remove('sd-sheen-on');
      }
      clearCut(section);
      activeSection = section;
      section.classList.add('sd-sheen-on');
    }

    function update() {
      frame = null;
      if (!canSheen() || !state.isOpen || !pointer) { reset(); return; }
      var section = activeSection;
      if (rectDirty) {
        section = sectionAt(document.elementFromPoint(pointer.x, pointer.y));
      }
      if (!section) { deactivate(); return; }
      if (section !== activeSection) {
        activate(section);
      } else {
        if (rectDirty) measure(section);
        if (!writePosition(section)) deactivate();
      }
    }

    function schedule() {
      if (frame === null) frame = requestAnimationFrame(update);
    }

    els.drawer.addEventListener('pointermove', function (e) {
      if (!canSheen() || !state.isOpen) { reset(); return; }
      if (e.pointerType && e.pointerType !== 'mouse') { reset(); return; }
      var section = sectionAt(e.target);
      if (!section) { reset(); return; }
      pointer = { x: e.clientX, y: e.clientY };
      if (section !== activeSection) {
        activate(section);
      } else {
        if (rectDirty) measure(section);
        writePosition(section);
      }
    }, { passive: true });

    els.drawer.addEventListener('pointerleave', reset, { passive: true });
    els.drawer.addEventListener('pointercancel', reset, { passive: true });

    function recheckPointer() {
      if (!activeSection || !pointer) return;
      rectDirty = true;
      schedule();
    }

    if (els.body) {
      els.body.addEventListener('scroll', recheckPointer, { passive: true, capture: true });
    }

    els.drawer.addEventListener('transitionend', function (e) {
      if (e && e.target !== els.drawer) return;
      recheckPointer();
    }, { passive: true });

    window.addEventListener('resize', recheckPointer, { passive: true });
    window.addEventListener('blur', reset);

    function onMediaChange() {
      if (!canSheen()) reset();
    }
    [finePointerMQ, reducedMotionMQ].forEach(function (mq) {
      if (!mq) return;
      if (mq.addEventListener) mq.addEventListener('change', onMediaChange);
      else if (mq.addListener) mq.addListener(onMediaChange);
    });

    drawerSheenReset = reset;
  }

  function init() {
    if (state.initialized) return;
    state.initialized = true;

    var path = location.pathname || '/';
    state.currentPageCarId = (function () {
      var m = path.match(/\/cars\/([^\/]+)\.html$/i);
      if (!m) return 0;
      var id = parseInt(m[1], 10);
      return isNaN(id) ? 0 : id;
    })();
    state.isGuidePage = isGuidePageNow();
    state.isCarsIndexPage = /\/cars(?:\/(?:index\.html)?)?$/i.test(path);
    state.isCalcPage = !!(document.getElementById('authorBtn') || document.body.classList.contains('ds-c'));
    state.root = readRootFromDom();

    buildDrawer();
    mountAuthorMenu();
    mountHeaderControls();
    bindEvents();
    initDrawerSheen();
    refreshLinks();
    applyFilter();
    updateModePills();
    syncCurrentCar();

    var preloadCars = function () { ensureCars(); applyFilter(); };
    if (window.requestIdleCallback) {
      window.requestIdleCallback(preloadCars, { timeout: 1200 });
    } else {
      setTimeout(preloadCars, 120);
    }

    window.__siteDrawer = {
      open: openDrawer,
      close: closeDrawer,
      toggle: toggleDrawer,
      isOpen: function () { return state.isOpen; },
      refresh: function () {
        ensureCars();
        syncCurrentCar();
        updateModePills();
        applyFilter();
      }
    };

    function _onCarVisibilityChanged(ev) {
      _drawerCarVisFallback = null;
      if (ev && ev.detail && typeof ev.detail === 'object') {
        if (Object.prototype.hasOwnProperty.call(ev.detail, 'vault_upcoming')) window.__ARC_VAULT_UPCOMING = ev.detail.vault_upcoming;
        if (Object.prototype.hasOwnProperty.call(ev.detail, 'vault_public')) window.__ARC_VAULT_PUBLIC = ev.detail.vault_public;
      }
      if (!state.initialized) return;
      state.cars = readCars();
      renderCars();
      applyFilter();
    }
    window.addEventListener('arc:site-visibility', _onCarVisibilityChanged);
    window.addEventListener('arc:hidden-cars', _onCarVisibilityChanged);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }
})();
