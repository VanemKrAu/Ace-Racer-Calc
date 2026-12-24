// 王牌竞速芯片计算器 · Service Worker (calc-shell-v199)
//
// 核心策略：
// 1) install 时预缓存首页核心骨架、图标与静态数据脚本，确保 PWA 离线首屏可用；
// 2) HTML 导航采用「网络优先 + 离线回退」，本地 JS/CSS/图片/数据资产采用「Stale-While-Revalidate」（秒出缓存并后台刷新）；
// 3) 社区动态 /api/* 与统计 /_vercel/* 绝不落入 SW 缓存桶；升级 CACHE_NAME 时在 activate 整体淘汰旧桶。

const CACHE_NAME = 'calc-shell-v199';

// 离线真正要用到的核心骨架与静态资源。静态百科资源与 html2canvas 按需在访问时进入运行时缓存即可。
const PRECACHE = [
    '/index.html',
    '/scroll-early.js',
    '/csp-scripts/index-bindings.js',
    '/csp-scripts/index-01.js',
    '/csp-scripts/index-02.js',
    '/csp-scripts/index-03.js',
    '/csp-scripts/index-04.js',
    '/csp-scripts/index-05.js',
    '/csp-scripts/index-06.js',
    '/csp-scripts/index-07.js',
    '/csp-scripts/index-08.js',
    '/csp-scripts/index-09.js',
    '/csp-scripts/index-10.js',
    '/csp-scripts/index-11.js',
    '/csp-scripts/index-12.js',
    '/csp-scripts/index-13.js',
    '/csp-scripts/index-14.js',
    '/style.css',
    '/cdn-icons.js',
    '/v4.js',
    '/view.js',
    '/liquid-theme.js',
    '/desk.js',
    '/community-plans.css',
    '/community-plans.js',
    '/site-drawer.css',
    '/site-drawer.js',
    '/profile.js',
    '/car-database.js',
    '/data/talents-data.js',
    '/data/drawer-cars.js',
    '/data/icon/pro_helmet_m.png',
    '/data/icon/chip_hunter.png',
    '/data/icon/chip_wphx.png',
    '/data/icon/chip_catnap.png',
    '/data/icon/chip_hardman.png',
    '/data/icon/chip_triple.png',
    '/data/icon/chip_qinglong.png',
    '/data/icon/chip_aomei.png',
    '/data/icon/chip_xiuzhu.png',
    '/data/icon/chip_yiju.png',
    '/data/icon/chip_xiuhua.png',
    '/data/icon/chip_chenyu.png',
    '/data/icon/chip_biyue.png',
    '/data/icon/chip_zhulong.png',
    '/data/icon/racer_icon_buff_2.png',
    '/data/icon/racer_icon_buff_4.png',
    '/data/icon/racer_icon_buff_7.png',
    '/data/icon/racer_icon_buff_9.png',
    '/data/icon/icon_mhyck_m.png',
    '/data/icon/ui/rk-carbon-bg.webp',
    '/data/icon/ui/rk-corner-mark.webp',
    '/data/icon/ui/rk-garage-bg.webp',
    '/data/icon/ui/rk-stage-bg.webp',
    '/data/icon/ui/noise-170.webp',
    '/data/icon/talents/skill_green_02.png',
    '/data/icon/talents/skill_green_03.png',
    '/data/icon/talents/skill_green_04.png',
    '/data/icon/talents/skill_green_05.png',
    '/data/icon/talents/skill_green_06.png',
    '/data/icon/talents/skill_green_07.png',
    '/data/icon/talents/skill_purple_02.png',
    '/data/icon/talents/skill_purple_03.png',
    '/data/icon/talents/skill_purple_04.png',
    '/data/icon/talents/skill_purple_05.png',
    '/data/icon/talents/skill_purple_06.png',
    '/data/icon/talents/skill_purple_07.png',
    '/data/icon/talents/skill_red_02.png',
    '/data/icon/talents/skill_red_04.png',
    '/data/icon/talents/skill_red_06.png',
    '/data/icon/talents/skill_red_07.png',
    '/data/icon/talents/skill_red_08.png',
    '/data/icon/talents/skill_red_09.png',
    '/data/icon/talents/skill_yellow_02.png',
    '/data/icon/talents/skill_yellow_04.png',
    '/data/icon/talents/skill_yellow_05.png',
    '/data/icon/talents/skill_yellow_06.png',
    '/data/icon/talents/skill_yellow_08.png',
    '/data/icon/talents/skill_yellow_09.png',
    '/icon.png',
    '/icon.svg',
    '/icon-192.png',
    '/favicon.ico',
    '/manifest.json'
];

// 导航请求的兜底：连首页骨架都没缓存到的时候拿它顶上，总好过 net::ERR_FAILED
const OFFLINE_HTML = '<!DOCTYPE html><html lang="zh-CN"><head><meta charset="utf-8">'
    + '<meta name="viewport" content="width=device-width,initial-scale=1">'
    + '<title>王牌竞速芯片计算器</title></head>'
    + '<body style="margin:0;background:#0f172a;color:#e2e8f0;font:16px/1.7 system-ui,sans-serif;'
    + 'display:flex;align-items:center;justify-content:center;height:100vh;text-align:center">'
    + '<div><p style="font-size:20px;margin:0 0 12px">当前处于离线状态</p>'
    + '<p style="opacity:.7;margin:0">连上网后重新打开即可</p></div></body></html>';

self.addEventListener('install', (event) => {
    event.waitUntil(
        caches.open(CACHE_NAME).then((cache) => {
            // 逐条 add 而不是 addAll：任何一条 404 都不该让整个安装失败
            return Promise.all(PRECACHE.map((path) => {
                return cache.add(new Request(path, { cache: 'reload' }))
                    .catch(() => { /* 单条失败跳过，不影响其余 */ });
            }));
        }).then(() => self.skipWaiting())
    );
});

self.addEventListener('activate', (event) => {
    event.waitUntil(
        caches.keys().then((names) => {
            return Promise.all(names.map((name) => {
                if (name !== CACHE_NAME) {
                    console.log('[SW] 清理旧缓存桶:', name);
                    return caches.delete(name);
                }
                return undefined;
            }));
        }).then(() => self.clients.claim())
    );
});

self.addEventListener('fetch', (event) => {
    const request = event.request;
    if (request.method !== 'GET') {
        return;
    }

    let url;
    try {
        url = new URL(request.url);
    } catch (err) {
        return;
    }

    // 跨域（字体在 npmmirror、车图在 B 站图床）交给浏览器自己的 HTTP 缓存，
    // 那些响应是 opaque 的，放进桶里只会占地方
    if (url.origin !== self.location.origin) {
        return;
    }

    // Vercel 的统计上报与后端动态 API 接口绝不进 Service Worker 缓存桶
    if (url.pathname.indexOf('/_vercel/') === 0 || url.pathname.indexOf('/api/') === 0) {
        return;
    }

    const cacheKey = (url.pathname === '/' || url.pathname === '/index.html') && url.search
        ? new Request(url.origin + '/index.html')
        : request;
    const isHtmlDoc = request.mode === 'navigate'
        || url.pathname === '/'
        || /\.html$/i.test(url.pathname);

    if (isHtmlDoc) {
        event.respondWith(
            fetch(request).then((response) => {
                if (response && response.status === 200 && response.type === 'basic') {
                    const copy = response.clone();
                    event.waitUntil(
                        caches.open(CACHE_NAME)
                            .then((cache) => cache.put(cacheKey, copy))
                            .catch(() => {})
                    );
                }
                return response;
            }).catch(() => {
                return caches.match(cacheKey, { ignoreSearch: true }).then((cached) => {
                    if (cached) return cached;
                    if (request.mode === 'navigate') {
                        return caches.match('/index.html').then((shell) => {
                            return shell || new Response(OFFLINE_HTML, {
                                status: 200,
                                headers: { 'Content-Type': 'text/html; charset=utf-8' }
                            });
                        });
                    }
                    return Response.error();
                });
            })
        );
        return;
    }

    // 静态资产（CSS / JS / 图标 / 数据脚本）：先读缓存秒开，同时后台静默刷新保持最新（sw.js 自身除外）
    const isSwSelf = url.pathname === '/sw.js';
    if (isSwSelf) return;

    event.respondWith(
        caches.open(CACHE_NAME).then((cache) => {
            return cache.match(cacheKey, { ignoreSearch: true }).then((cached) => {
                const netFetch = fetch(request).then((response) => {
                    if (response && response.status === 200 && response.type === 'basic') {
                        cache.put(cacheKey, response.clone()).catch(() => {});
                    }
                    return response;
                }).catch(() => cached || Response.error());
                if (cached) {
                    event.waitUntil(netFetch);
                    return cached;
                }
                return netFetch;
            });
        })
    );
});
