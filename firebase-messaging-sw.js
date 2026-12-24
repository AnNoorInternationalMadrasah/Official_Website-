/* Firebase Cloud Messaging background service worker for আন-নূর মাদরাসা.
   Must be hosted at the website root beside index.html as firebase-messaging-sw.js */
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
const BASE_URL = 'https://annoorinternationalmadrasah.github.io/Official_Website-/';

// ব্যাকগ্রাউন্ড নোটিফিকেশন রিসিভ এবং সাউন্ড/ভাইব্রেশনসহ দেখানো
messaging.onBackgroundMessage(payload => {
  const title = payload?.notification?.title || payload?.data?.title || 'আন-নূর ইন্টারন্যাশনাল মাদরাসা';
  const body = payload?.notification?.body || payload?.data?.body || 'নতুন আপডেট এসেছে';
  const icon = payload?.notification?.icon || `${BASE_URL}192.png`;
  const badge = `${BASE_URL}launchericon-96x96.png`;
  const tag = payload?.data?.notificationId || 'annoor-background';

  const options = {
    body: body,
    icon: icon,
    badge: badge,
    data: payload?.data || { url: BASE_URL },
    tag: tag,
    renotify: true,                // একই tag হলেও পুনরায় শব্দ ও ভাইব্রেশন হবে
    silent: false,                 // ডিভাইসের ডিফল্ট নোটিফিকেশন সাউন্ড বাজবে
    requireInteraction: true,      // ব্যবহারকারী দেখা না পর্যন্ত নোটিফিকেশন থাকবে
    vibrate: [250, 120, 250, 120, 250] // মোবাইলে ভাইব্রেশন প্যাটার্ন
  };

  return self.registration.showNotification(title, options);
});

// নোটিফিকেশনে ক্লিক করলে অ্যাপ বা সঠিক পেজ ওপেন করা
self.addEventListener('notificationclick', event => {
  event.notification.close();
  const target = event.notification?.data?.url || BASE_URL;

  event.waitUntil((async () => {
    const windows = await clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const client of windows) {
      if (client.url.startsWith(BASE_URL) && 'focus' in client) {
        await client.focus();
        if ('navigate' in client) {
          await client.navigate(target);
        }
        return;
      }
    }
    if (clients.openWindow) {
      await clients.openWindow(target);
    }
  })());
});
