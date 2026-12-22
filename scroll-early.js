// 极早期滚动恢复控制：在样式表与主脚本加载前禁用浏览器原生滚动恢复，
// 统一交由站内短时刷新平滑恢复逻辑接管，避免原生滚动与站内动画叠加。
(function () {
  'use strict';
  try {
    var navType = 'navigate';
    var entries = window.performance && performance.getEntriesByType && performance.getEntriesByType('navigation');
    if (entries && entries.length && entries[0].type) navType = entries[0].type;
    else if (window.performance && performance.navigation && performance.navigation.type === 1) navType = 'reload';
    window.__arcNavType = navType;
    if ('scrollRestoration' in history) {
      history.scrollRestoration = navType === 'back_forward' ? 'auto' : 'manual';
    }
  } catch (_) {}
})();
