/* DentHub service worker — app shell cache + offline fallback. */
const VERSION = 'denthub-v4';
const SHELL = `${VERSION}-shell`;
const OFFLINE_URL = '/offline.html';

const PRECACHE = [
  OFFLINE_URL,
  '/icons/icon-192.png',
  '/icons/icon-512.png',
  '/icons/maskable-512.png',
  '/manifest.webmanifest'
];

const MINIMAL_OFFLINE = `<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><title>مفيش إنترنت · DentHub</title>
<style>body{margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;
background:#fff;color:#0E2C50;font-family:system-ui,-apple-system,"Segoe UI",Tahoma,sans-serif;padding:24px}
.box{max-width:420px;text-align:center;border:1px solid #DCE9F8;border-radius:24px;padding:32px;
box-shadow:0 14px 34px rgba(23,72,133,.10)}h1{font-size:22px;margin:0 0 10px}
p{color:#0E2C50;opacity:.6;font-size:14.5px;line-height:1.7;margin:0 0 8px}
a{display:inline-block;margin-top:18px;background:#2E7BD6;color:#fff;text-decoration:none;
padding:12px 22px;border-radius:16px;font-weight:600;font-size:14px}</style></head>
<body><div class="box"><h1>مفيش إنترنت دلوقتي</h1>
<p>الصفحة دي محتاجة اتصال. لمّا الشبكة ترجع، حدّث الصفحة وهتلاقي كل حاجة زي ما هي.</p>
<p style="direction:ltr">You are offline. Reconnect and reload.</p>
<a href="/">رجوع للرئيسية</a></div></body></html>`;

self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(SHELL);
      await Promise.allSettled(
        PRECACHE.map(async (url) => {
          try {
            const res = await fetch(new Request(url, { cache: 'reload' }));
            if (res && res.status === 200) await cache.put(url, res.clone());
          } catch (err) {
            /* precache is best-effort; the runtime fallback still works */
          }
        })
      );
      await self.skipWaiting();
    })()
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(keys.filter((key) => !key.startsWith(VERSION)).map((key) => caches.delete(key)));
      await self.clients.claim();
    })()
  );
});

function isStatic(url) {
  return (
    url.pathname.startsWith('/_next/static/') ||
    url.pathname.startsWith('/icons/') ||
    /\.(?:css|js|woff2?|png|jpg|jpeg|svg|webp|ico)$/.test(url.pathname)
  );
}

async function offlineResponse() {
  const shell = await caches.match(OFFLINE_URL);
  if (shell) return shell;
  return new Response(MINIMAL_OFFLINE, {
    status: 200,
    headers: { 'Content-Type': 'text/html; charset=utf-8' }
  });
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith('/api/')) return;

  if (request.mode === 'navigate') {
    event.respondWith(
      (async () => {
        try {
          return await fetch(request);
        } catch (err) {
          return offlineResponse();
        }
      })()
    );
    return;
  }

  if (isStatic(url)) {
    event.respondWith(
      (async () => {
        const cache = await caches.open(SHELL);
        const cached = await cache.match(request);
        if (cached) {
          fetch(request)
            .then((res) => {
              if (res && res.ok) cache.put(request, res.clone());
            })
            .catch(() => {});
          return cached;
        }
        try {
          const res = await fetch(request);
          if (res && res.ok) cache.put(request, res.clone());
          return res;
        } catch (err) {
          return new Response('', { status: 504, statusText: 'Offline' });
        }
      })()
    );
  }
});

self.addEventListener('message', (event) => {
  if (event.data === 'skip-waiting') self.skipWaiting();
});
