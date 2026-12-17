
/* ==========================================
   AN-NOOR INTERNATIONAL MADRASAH
   Offline App Shell + Firebase Cloud Messaging
   File: service-worker.js
========================================== */

const CACHE_NAME = 'annoor-madrasah-v2';

const APP_SHELL = [
  './',
  './index.html',
  './manifest.json'
];

/* ==========================================
   FIREBASE INITIALIZATION
========================================== */

importScripts(
  'https://www.gstatic.com/firebasejs/9.23.0/firebase-app-compat.js'
);

importScripts(
  'https://www.gstatic.com/firebasejs/9.23.0/firebase-messaging-compat.js'
);

firebase.initializeApp({
  apiKey: 'AIzaSyDlX9EiOIisDR_n22nY47kZBWUvcvYEd3E',
  authDomain: 'misbah-feed0.firebaseapp.com',
  databaseURL: 'https://misbah-feed0-default-rtdb.firebaseio.com',
  projectId: 'misbah-feed0',
  storageBucket: 'misbah-feed0.firebasestorage.app',
  messagingSenderId: '117643854786',
  appId: '1:117643854786:web:d0fcc3f44a825e6f74d8c5b'
});

const messaging = firebase.messaging();

/* ==========================================
   INSTALL
========================================== */

self.addEventListener('install', event => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE_NAME);

      await Promise.all(
        APP_SHELL.map(async file => {
          try {
            const response = await fetch(file, {
              cache: 'reload'
            });

            if (response.ok) {
              await cache.put(file, response);
            }
          } catch (error) {
            console.warn('App shell cache failed:', file, error);
          }
        })
      );

      await self.skipWaiting();
    })()
  );
});

/* ==========================================
   ACTIVATE
========================================== */

self.addEventListener('activate', event => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();

      await Promise.all(
        keys
          .filter(key =>
            key.startsWith('annoor-madrasah-') &&
            key !== CACHE_NAME
          )
          .map(key => caches.delete(key))
      );

      await self.clients.claim();
    })()
  );
});

/* ==========================================
   FETCH - NETWORK FIRST
========================================== */

self.addEventListener('fetch', event => {
  const request = event.request;

  if (request.method !== 'GET') return;

  const url = new URL(request.url);

  // External Firebase and third-party requests are not cached.
  if (url.origin !== self.location.origin) return;

  // Do not intercept browser extension or unsupported schemes.
  if (!['http:', 'https:'].includes(url.protocol)) return;

  event.respondWith(
    (async () => {
      try {
        const response = await fetch(request);

        if (
          response &&
          response.ok &&
          response.status === 200
        ) {
          const cache = await caches.open(CACHE_NAME);

          await cache.put(request, response.clone());
        }

        return response;

      } catch (error) {
        const cached = await caches.match(request);

        if (cached) return cached;

        if (request.mode === 'navigate') {
          const appUrl = new URL('./index.html', self.registration.scope);
          const fallback = await caches.match(appUrl.href);

          if (fallback) return fallback;
        }

        return new Response(
          'ইন্টারনেট সংযোগ পাওয়া যাচ্ছে না। অনুগ্রহ করে আবার চেষ্টা করুন।',
          {
            status: 503,
            headers: {
              'Content-Type': 'text/plain; charset=utf-8'
            }
          }
        );
      }
    })()
  );
});

/* ==========================================
   BACKGROUND FIREBASE NOTIFICATION
========================================== */

messaging.onBackgroundMessage(payload => {

  const title =
    payload?.notification?.title ||
    payload?.data?.title ||
    'আন-নূর ইন্টারন্যাশনাল মাদরাসা';

  const body =
    payload?.notification?.body ||
    payload?.data?.body ||
    payload?.data?.message ||
    'মাদরাসা থেকে নতুন নোটিফিকেশন এসেছে।';

  const icon = new URL(
    '1000053910.jpg',
    self.registration.scope
  ).href;

  const notificationId =
    payload?.data?.notificationId ||
    payload?.data?.messageId ||
    'annoor-' + Date.now();

  return self.registration.showNotification(title, {
    body,
    icon,
    badge: icon,
    tag: notificationId,
    renotify: false,
    data: {
      url: payload?.data?.url || self.registration.scope
    }
  });
});

/* ==========================================
   NOTIFICATION CLICK
========================================== */

self.addEventListener('notificationclick', event => {

  event.notification.close();

  event.waitUntil(
    (async () => {

      const rawTarget =
        event.notification?.data?.url ||
        self.registration.scope;

      let target;

      try {
        target = new URL(
          rawTarget,
          self.registration.scope
        );

        // Keep notification navigation inside this website.
        if (target.origin !== self.location.origin) {
          target = new URL(self.registration.scope);
        }
      } catch (error) {
        target = new URL(self.registration.scope);
      }

      const windows = await self.clients.matchAll({
        type: 'window',
        includeUncontrolled: true
      });

      for (const client of windows) {
        if (client.url.startsWith(self.registration.scope)) {
          await client.focus();

          if ('navigate' in client) {
            await client.navigate(target.href);
          }

          return;
        }
      }

      await self.clients.openWindow(target.href);

    })()
  );
});
      
