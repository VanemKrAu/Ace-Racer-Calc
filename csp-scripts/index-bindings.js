// 首页静态可信节点的显式事件绑定；不扫描 DOM 动作属性，不使用 MutationObserver 授权。
(function () {
  'use strict';

  // 区分「短时刷新」与「常规打开/长间隔重载」：5 分钟内刷新保留原位，常规打开及长间隔重载一律回顶
  var SHORT_RELOAD_MS = 5 * 60 * 1000;
  var SCROLL_STATE_KEY = 'arc_scroll_leave_v1:' + window.location.pathname + window.location.search;
  var navType = 'navigate';
  try {
    var navEntries = window.performance && performance.getEntriesByType && performance.getEntriesByType('navigation');
    if (navEntries && navEntries.length && navEntries[0].type) navType = navEntries[0].type;
    else if (window.performance && performance.navigation && performance.navigation.type === 1) navType = 'reload';
  } catch (_) {}

  var lastLeaveTs = 0;
  try {
    var rawLeave = sessionStorage.getItem(SCROLL_STATE_KEY);
    if (rawLeave) {
      var parsedLeave = JSON.parse(rawLeave);
      if (parsedLeave && typeof parsedLeave.ts === 'number') lastLeaveTs = parsedLeave.ts;
    }
  } catch (_) {}

  var isShortReload = navType === 'reload' && (!lastLeaveTs || (Date.now() - lastLeaveTs) <= SHORT_RELOAD_MS);
  var shouldForceTop = !isShortReload && navType !== 'back_forward' && (navType === 'reload' || !window.location.hash);
  var userInteractedScroll = false;

  if (shouldForceTop) {
    if ('scrollRestoration' in history) {
      try { history.scrollRestoration = 'manual'; } catch (_) {}
    }
    if (navType === 'reload' && window.location.hash && history.replaceState) {
      try { history.replaceState(null, '', window.location.pathname + window.location.search); } catch (_) {}
    }
    try { window.scrollTo(0, 0); } catch (_) {}
  } else if ('scrollRestoration' in history) {
    try { history.scrollRestoration = 'auto'; } catch (_) {}
  }

  var _lastActivitySave = 0;
  function recordActiveTs(force) {
    var now = Date.now();
    if (!force && now - _lastActivitySave < 1500) return;
    _lastActivitySave = now;
    try {
      sessionStorage.setItem(SCROLL_STATE_KEY, JSON.stringify({ ts: now }));
    } catch (_) {}
  }
  if (!shouldForceTop) {
    recordActiveTs(true);
  }
  ['scroll', 'wheel', 'touchstart', 'pointerdown', 'keydown'].forEach(function (evName) {
    window.addEventListener(evName, function () {
      if (evName !== 'scroll') userInteractedScroll = true;
      recordActiveTs(false);
    }, { passive: true });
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
    var mq = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
    var scrolled = false;
    var ticking = false;
    var userScrolled = false;
    var metrics = null;
    var MORPH_DIST = 62;
    var didScrolledDropIn = false;

    function measureMorph() {
      if (!heroMark || !heroTitle || !targetIco || !targetName || (mq && mq.matches)) {
        metrics = null;
        return;
      }
      var y = window.pageYOffset || document.documentElement.scrollTop || 0;
      var prevMarkTf = heroMark.style.transform;
      var prevTitleTf = heroTitle.style.transform;
      heroMark.style.transform = '';
      heroTitle.style.transform = '';

      var markR = heroMark.getBoundingClientRect();
      var titleR = heroTitle.getBoundingClientRect();

      var wasScrolled = bar.classList.contains('is-scrolled');
      var wasInstant = bar.classList.contains('is-instant');
      bar.classList.add('is-instant', 'is-scrolled');
      void bar.offsetHeight;
      var endIcoR = targetIco.getBoundingClientRect();
      var endNameR = targetName.getBoundingClientRect();

      if (!wasScrolled) bar.classList.remove('is-scrolled');
      void bar.offsetHeight;
      if (!wasInstant) bar.classList.remove('is-instant');
      void bar.offsetHeight;

      heroMark.style.transform = prevMarkTf;
      heroTitle.style.transform = prevTitleTf;

      if (!markR.width || !endIcoR.width || !titleR.height || !endNameR.height) {
        metrics = null;
        return;
      }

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
        ehT: endNameR.height
      };
    }

    function applyHeroMorph(y) {
      if (!heroMark || !heroTitle || !metrics || (mq && mq.matches)) {
        bar.style.removeProperty('--tb-brand-op');
        document.body.classList.remove('is-brand-morphing');
        if (heroMark) { heroMark.style.transform = ''; heroMark.style.opacity = ''; heroMark.style.visibility = ''; }
        if (heroTitle) { heroTitle.style.transform = ''; heroTitle.style.opacity = ''; heroTitle.style.visibility = ''; }
        if (heroSub) { heroSub.style.transform = ''; heroSub.style.opacity = ''; heroSub.style.visibility = ''; }
        return;
      }
      var p = y <= 0 ? 0 : (y >= MORPH_DIST ? 1 : y / MORPH_DIST);
      if (p <= 0) {
        document.body.classList.remove('is-brand-morphing');
        bar.style.setProperty('--tb-brand-op', '0');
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
        document.body.classList.remove('is-brand-morphing');
        bar.style.setProperty('--tb-brand-op', '1');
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

      document.body.classList.add('is-brand-morphing');
      var m = metrics;
      var sL = 1 + (m.ewL / m.swL - 1) * p;
      var txL = (m.exL - m.sxL) * p;
      var tyL = (m.eyL - (m.syL - y)) * p;
      heroMark.style.visibility = 'visible';
      heroMark.style.transform = 'translate3d(' + txL.toFixed(2) + 'px,' + tyL.toFixed(2) + 'px,0) scale(' + sL.toFixed(4) + ')';

      var sT = 1 + (m.ehT / m.shT - 1) * p;
      var txT = (m.exT - m.sxT) * p;
      var tyT = (m.eyT - (m.syT - y)) * p;
      heroTitle.style.visibility = 'visible';
      heroTitle.style.transform = 'translate3d(' + txT.toFixed(2) + 'px,' + tyT.toFixed(2) + 'px,0) scale(' + sT.toFixed(4) + ')';

      // 最后 22% 行程平滑交叉溶解，完全零双影
      var handoff = p < 0.78 ? 0 : (p - 0.78) / 0.22;
      var heroOp = (1 - handoff).toFixed(3);
      heroMark.style.opacity = heroOp;
      heroTitle.style.opacity = heroOp;
      bar.style.setProperty('--tb-brand-op', handoff.toFixed(3));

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
      if (instant) scrolled = y > 44;
      else if (!scrolled && y > 44) scrolled = true;
      else if (scrolled && y < 20) scrolled = false;
      if (instant) {
        bar.classList.add('is-instant');
        bar.classList.toggle('is-scrolled', scrolled);
        document.body.classList.toggle('top-bar-scrolled', scrolled);
        measureMorph();
        applyHeroMorph(y);
        void bar.offsetHeight;
        if (allowDropIn && scrolled) playDropIn();
        window.requestAnimationFrame(function () {
          bar.classList.remove('is-instant');
        });
      } else {
        bar.classList.toggle('is-scrolled', scrolled);
        document.body.classList.toggle('top-bar-scrolled', scrolled);
        applyHeroMorph(y);
      }
    }

    function sync() {
      ticking = false;
      applyState(false, false);
    }

    function onScroll() {
      userScrolled = true;
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(sync);
    }

    if (shouldForceTop && !userInteractedScroll) {
      try { window.scrollTo(0, 0); } catch (_) {}
      if ('scrollRestoration' in history) {
        setTimeout(function () {
          try { history.scrollRestoration = 'auto'; } catch (_) {}
        }, 120);
      }
    }

    function onInitialLanding(ev) {
      if (ev && ev.persisted && shouldForceTop && !userInteractedScroll) {
        try { window.scrollTo(0, 0); } catch (_) {}
      }
      if (!userScrolled) applyState(true, true);
    }

    function remeasureAndApply() {
      measureMorph();
      var y = window.pageYOffset || document.documentElement.scrollTop || 0;
      applyHeroMorph(y);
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
    applyState(true, true);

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
