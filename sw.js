/* 广东高职高考 3+证书学习 —— 可选离线缓存 Service Worker
 * 缓存策略：
 *  - 页面导航：网络优先，失败时回退到缓存的 index.html
 *  - 静态资源：缓存优先，后台静默更新
 *  - 只处理同源 GET 请求；其它请求完全不干预
 * 注册失败不会影响应用主功能。
 * 更新版本时只需修改 CACHE_NAME 的版本号。
 */
'use strict';

const CACHE_NAME = 'gd3z-study-v1.2.0';
const CACHE_PREFIX = 'gd3z-study-';
const APP_SHELL = [
  './',
  './index.html',
  './manifest.webmanifest',
  './icons/icon-180.png',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-512.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) =>
        cache
          .addAll(APP_SHELL)
          .then(() => cache.match('./index.html'))
          .then((cached) => {
            if (!cached) throw new Error('app shell 自检失败：index.html 不在缓存中');
          })
          .catch((error) => {
            console.error('[3+证书] Service Worker 安装失败，将保留旧版本：', error);
            throw error;
          })
      )
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key.indexOf(CACHE_PREFIX) === 0 && key !== CACHE_NAME)
            .map((key) => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
      .catch((error) => {
        console.error('[3+证书] Service Worker 激活清理失败：', error);
      })
  );
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;
  // 视频与内嵌播放器可能来自跨域 CDN，交给浏览器直接请求，不走缓存拦截。
  if (request.destination === 'video' || request.destination === 'iframe') return;

  let url;
  try {
    url = new URL(request.url);
  } catch (error) {
    return;
  }
  if (url.origin !== self.location.origin) return;

  if (request.mode === 'navigate') {
    event.respondWith(
      (async () => {
        try {
          const response = await fetch(request);
          const responseUrl = new URL(response.url, self.location.href);
          const scopeUrl = new URL('./', self.location.href);
          const isScopeHome =
            responseUrl.origin === self.location.origin &&
            (responseUrl.pathname === scopeUrl.pathname ||
              responseUrl.pathname === new URL('index.html', scopeUrl).pathname);
          const isHtml = (response.headers.get('content-type') || '').toLowerCase().indexOf('text/html') >= 0;

          if (response.ok && isScopeHome && isHtml) {
            const cache = await caches.open(CACHE_NAME);
            await cache.put('./index.html', response.clone());
          }
          return response;
        } catch (error) {
          const cached = await caches.match('./index.html');
          if (cached) return cached;
          return new Response('离线缓存尚未就绪，请联网打开一次后再试。', {
            status: 504,
            statusText: 'Gateway Timeout',
            headers: { 'Content-Type': 'text/plain; charset=utf-8' }
          });
        }
      })()
    );
    return;
  }

  event.respondWith(
    (async () => {
      const cached = await caches.match(request);
      if (cached) {
        const refresh = fetch(request)
          .then(async (response) => {
            if (!response || !response.ok) return;
            const cache = await caches.open(CACHE_NAME);
            await cache.put(request, response.clone());
          })
          .catch(() => undefined);
        event.waitUntil(refresh);
        return cached;
      }
      try {
        const response = await fetch(request);
        if (response && response.ok) {
          const cache = await caches.open(CACHE_NAME);
          await cache.put(request, response.clone());
        }
        return response;
      } catch (error) {
        return Response.error();
      }
    })()
  );
});

/* 主线程点击“刷新”后，让等待中的新版本立即接管页面。
 * 必须放在最外层，不能包在 install / fetch 等事件函数里。 */
self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});
