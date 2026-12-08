/* Firebase Cloud Messaging background service worker for আন-নূর মাদরাসা.
   Must be hosted at the website root beside index.html. */
importScripts('https://www.gstatic.com/firebasejs/9.23.0/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/9.23.0/firebase-messaging-compat.js');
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
messaging.onBackgroundMessage(payload => {
  const title = payload?.notification?.title || payload?.data?.title || 'আন-নূর ইন্টারন্যাশনাল মাদরাসা';
  const options = {
    body: payload?.notification?.body || payload?.data?.body || 'নতুন আপডেট এসেছে',
    icon: '1000053910.jpg',
    badge: '1000053910.jpg',
    data: payload?.data || {},
    tag: payload?.data?.notificationId || 'annoor-background'
  };
  return self.registration.showNotification(title, options);
});
self.addEventListener('notificationclick', event => {
  event.notification.close();
  const target = event.notification?.data?.url || './';
  event.waitUntil((async () => {
    const windows = await clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const client of windows) {
      if ('focus' in client) { await client.focus(); if ('navigate' in client) await client.navigate(target); return; }
    }
    if (clients.openWindow) await clients.openWindow(target);
  })());
});
