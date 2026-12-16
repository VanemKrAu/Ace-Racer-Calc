/* 王牌竞速计算器 · 静态百科与赛车目录交互脚本（零内联依赖，严格遵守 CSP） */
(function () {
  'use strict';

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
    var links = [].slice.call(toc.querySelectorAll('a[href^="#"]'));
    var targets = links.map(function (a) {
      var id = a.getAttribute('href').slice(1);
      return { link: a, el: document.getElementById(id) };
    }).filter(function (item) { return Boolean(item.el); });
    if (!targets.length) return;

    function setActive(activeLink) {
      links.forEach(function (a) {
        a.classList.toggle('is-active', a === activeLink);
      });
      if (activeLink && toc.scrollWidth > toc.clientWidth) {
        var left = activeLink.offsetLeft - (toc.clientWidth - activeLink.offsetWidth) / 2;
        toc.scrollTo({ left: Math.max(0, left), behavior: prefersReduced ? 'auto' : 'smooth' });
      }
    }

    links.forEach(function (a) {
      a.addEventListener('click', function (e) {
        var id = a.getAttribute('href').slice(1);
        var target = document.getElementById(id);
        if (!target) return;
        e.preventDefault();
        setActive(a);
        var top = target.getBoundingClientRect().top + window.scrollY - 122;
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
        for (var i = 0; i < targets.length; i += 1) {
          if (visible.get(targets[i].el)) {
            setActive(targets[i].link);
            break;
          }
        }
      }, { rootMargin: '-128px 0px -65% 0px', threshold: 0.01 });
      targets.forEach(function (item) { io.observe(item.el); });
    }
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
    var cards = [].slice.call(root.querySelectorAll('.car-card'));
    var groups = [].slice.call(root.querySelectorAll('.car-group'));
    var totalCount = cards.length;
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
      var matched = 0;
      cards.forEach(function (card) {
        var ok = true;
        if (state.pos && card.getAttribute('data-pos') !== state.pos) ok = false;
        if (ok && state.qual && card.getAttribute('data-quality') !== state.qual) ok = false;
        if (ok && state.spec && card.getAttribute('data-spec') !== state.spec) ok = false;
        if (ok && state.vslot === 'dual' && card.getAttribute('data-vcount') !== '2') ok = false;
        if (ok && q) {
          var hay = card.getAttribute('data-search') || '';
          if (hay.indexOf(q) === -1) ok = false;
        }
        card.hidden = !ok;
        if (ok) matched += 1;
      });

      groups.forEach(function (group) {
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
      searchInput.addEventListener('input', function () {
        state.q = searchInput.value || '';
        applyFilter();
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
    window.addEventListener('pageshow', function (e) {
      if (e.persisted && heroImg.complete && heroImg.naturalWidth > 0) paint();
    });
  }

  // 7. PC 端桌面玻璃卡片指针手电筒打光 + 1.5px 镜面边框高光（复刻主站 view.js）
  function initCardSheen() {
    if (!window.matchMedia) return;
    var finePointerMQ = window.matchMedia('(hover: hover) and (pointer: fine)');
    var reducedMotionMQ = window.matchMedia('(prefers-reduced-motion: reduce)');
    var SELECTOR = '.hero, .card, .item-card, .dir-toolbar, .cta-band, .car-detail-hero, .car-card, .skill-card';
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
    function recheck() {
      if (!activeCard || !pointer) return;
      rectDirty = true;
      schedule();
    }
    document.addEventListener('scroll', recheck, { passive: true, capture: true });
    window.addEventListener('resize', recheck, { passive: true });
    window.addEventListener('blur', reset);
    [finePointerMQ, reducedMotionMQ].forEach(function (mq) {
      if (mq.addEventListener) mq.addEventListener('change', function () { if (!canSheen()) reset(); });
    });
  }

  // 8. 技能词条与特性标签点击释义气泡
  function initTipPopover() {
    var triggers = document.querySelectorAll('[data-tip]');
    if (!triggers.length) return;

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
    var anchorScrollY = 0;

    function closePopover() {
      if (pop.hidden) return;
      pop.classList.remove('is-open');
      pop.hidden = true;
      if (activeTrigger) {
        activeTrigger.classList.remove('is-active');
        activeTrigger.setAttribute('aria-expanded', 'false');
        activeTrigger = null;
      }
    }

    function positionPopover(btn) {
      var rect = btn.getBoundingClientRect();
      var vw = document.documentElement.clientWidth || window.innerWidth;
      var vh = window.innerHeight || 900;
      var pad = 12;
      var gap = 8;

      pop.style.left = '0px';
      pop.style.top = '0px';
      pop.hidden = false;
      var pw = pop.offsetWidth;
      var ph = pop.offsetHeight;

      var left = rect.left + rect.width / 2 - pw / 2;
      left = Math.max(pad, Math.min(left, vw - pw - pad));

      var placeBelow = rect.top - ph - gap < 68 && (rect.bottom + ph + gap <= vh - pad);
      var top = placeBelow ? rect.bottom + gap : Math.max(pad, rect.top - ph - gap);

      pop.style.left = Math.round(left) + 'px';
      pop.style.top = Math.round(top) + 'px';
    }

    function openPopover(btn) {
      var tipText = btn.getAttribute('data-tip') || '';
      if (!tipText) return;
      if (activeTrigger === btn && !pop.hidden) {
        closePopover();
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
      bodyEl.textContent = tipText;
      anchorScrollY = window.scrollY;
      positionPopover(btn);
      requestAnimationFrame(function () {
        if (!pop.hidden) pop.classList.add('is-open');
      });
    }

    document.addEventListener('click', function (e) {
      var btn = e.target.closest ? e.target.closest('[data-tip]') : null;
      if (btn) {
        e.preventDefault();
        openPopover(btn);
        return;
      }
      if (e.target === closeBtn || !pop.contains(e.target)) {
        closePopover();
      }
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closePopover();
    });

    window.addEventListener('scroll', function () {
      if (pop.hidden || !activeTrigger) return;
      var r = activeTrigger.getBoundingClientRect();
      var vh = window.innerHeight || 900;
      if (r.bottom < 68 || r.top > vh - 16) {
        closePopover();
      } else {
        positionPopover(activeTrigger);
      }
    }, { passive: true });

    window.addEventListener('resize', function () {
      if (!pop.hidden && activeTrigger) positionPopover(activeTrigger);
    }, { passive: true });
  }

  document.addEventListener('DOMContentLoaded', function () {
    initReveals();
    initAccordions();
    initGuideToc();
    initDirectoryFilter();
    initAmbient();
    initCardSheen();
    initTipPopover();
  });
})();
