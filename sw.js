// Lưu app vào máy để mở được khi không có mạng (dịch vẫn cần mạng; câu mẫu + đổi tiền dùng offline được).
// Mỗi lần nâng cấp: tăng VERSION (và APP_VER trong index.html).
const VERSION = 'phien-dich-v1';
const FILES = ['./', './index.html', './manifest.webmanifest', './icons/icon-192.png', './icons/icon-512.png', './icons/apple-touch-icon.png'];
const PINYIN = 'https://cdn.jsdelivr.net/npm/pinyin-pro@3.26.0/dist/index.js';

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: 'reload' }))).then(() => c.add(PINYIN).catch(() => {}))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  const url = e.request.url;
  if (url === PINYIN) { e.respondWith(caches.match(url).then((r) => r || fetch(url))); return; }
  if (new URL(url).origin !== self.location.origin) return; // dịch, giọng đọc: luôn qua mạng
  e.respondWith(
    fetch(new Request(url, { cache: 'no-cache', credentials: 'same-origin' })).then((r) => {
      const copy = r.clone(); caches.open(VERSION).then((c) => c.put(e.request, copy)); return r;
    }).catch(() => caches.match(e.request, { ignoreSearch: true }).then((r) => r || caches.match('./index.html')))
  );
});
