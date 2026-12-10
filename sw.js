'use strict';

importScripts('./release.js');

const cachePrefix = 'garden:' + self.registration.scope + ':';
const cacheName = cachePrefix + self.GARDEN_VERSION;
const files = [
  './index.html', './style.css', './game.js', './levels.js', './trace.js', './paths.js', './release.js', './offline.js',
  './puzzle.js', './puzzle-volpe.webp', './puzzle-esploratrice.webp', './puzzle-robot.webp',
  './puzzle-drago.webp', './puzzle-razzo.webp', './puzzle-tartaruga.webp',
  './site.webmanifest', './icon-32.png', './icon-192.png', './icon-512.png', './apple-touch-icon.png'
];
const indexURL = new URL('./index.html', self.registration.scope).href;
const assetURLs = new Set(files.map(file => new URL(file, self.registration.scope).href));

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(cacheName);
    await cache.addAll(files.map(file => new Request(new URL(file, self.registration.scope), {
      cache: 'reload'
    })));
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(key => key.startsWith(cachePrefix) && key !== cacheName)
      .map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener('message', event => {
  if (event.data === 'ACTIVATE_UPDATE') event.waitUntil(self.skipWaiting());
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET' || !request.url.startsWith(self.registration.scope)) return;
  const url = new URL(request.url);
  const scope = new URL(self.registration.scope);
  const launch = request.mode === 'navigate' &&
    (url.pathname === scope.pathname || url.pathname === new URL(indexURL).pathname);
  if (!launch && !assetURLs.has(request.url)) return;
  event.respondWith((async () => {
    const cache = await caches.open(cacheName);
    return (await cache.match(launch ? indexURL : request)) || fetch(request);
  })());
});
