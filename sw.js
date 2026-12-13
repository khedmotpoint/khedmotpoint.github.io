/* খেদমত পয়েন্ট — Web Push service worker */
'use strict';

self.addEventListener('install', function (event) {
  self.skipWaiting();
});

self.addEventListener('activate', function (event) {
  event.waitUntil(self.clients.claim());
});

self.addEventListener('push', function (event) {
  var data = {};
  try {
    data = event.data ? event.data.json() : {};
  } catch (e) {
    data = { body: event.data ? event.data.text() : '' };
  }
  var title = data.title || 'খেদমত পয়েন্ট';
  var options = {
    body: data.body || 'আপনার জেলায় নতুন খেদমতের পোস্ট এসেছে।',
    icon: data.icon || undefined,
    badge: data.badge || undefined,
    lang: 'bn',
    tag: data.tag || 'khedmot-new-post',
    renotify: true,
    data: { url: data.url || './#/jobs' }
  };
  event.waitUntil(self.registration.showNotification(title, options));
});

self.addEventListener('notificationclick', function (event) {
  event.notification.close();
  var target = (event.notification.data && event.notification.data.url) || './#/jobs';
  var targetUrl = new URL(target, self.registration.scope).href;
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (clients) {
      for (var i = 0; i < clients.length; i++) {
        var client = clients[i];
        if (client.url.indexOf(self.registration.scope) === 0 && 'focus' in client) {
          if ('navigate' in client) client.navigate(targetUrl);
          return client.focus();
        }
      }
      if (self.clients.openWindow) return self.clients.openWindow(targetUrl);
    })
  );
});

/* Push subscription বদলে গেলে (ব্রাউজার নিজে রিনিউ করলে) নতুনটা আবার সাবস্ক্রাইব করে রাখা।
   সার্ভারে আপডেট সাইট খুললেই syncPushSubscription() দিয়ে হয়ে যাবে। */
self.addEventListener('pushsubscriptionchange', function (event) {
  event.waitUntil(
    self.registration.pushManager.subscribe(
      event.oldSubscription && event.oldSubscription.options
        ? event.oldSubscription.options
        : { userVisibleOnly: true }
    ).catch(function () {})
  );
});
