// アプリを更新したら、この番号を1つ上げてください（例: v1 → v2）
const VERSION = 'journal-v14';
// フォント（fonts/*.woff2）は版をまたいで使い回す。ファイルの中身を変えたら番号を上げる
const FONTS = 'journal-fonts-v1';
const CORE = ['./', 'index.html', 'ads.js', 'privacy.html', 'manifest.webmanifest', 'fonts/fonts.css', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/maskable-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(CORE)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== VERSION && k !== FONTS).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  // ページ本体：ネット優先（新しい版をすぐ反映）、つながらない時は保存済みの版
  // 控えを差し替えるのはアプリ本体（/ か /index.html）が正しく返った時だけ。
  // プライバシーポリシーやエラーページを本体の控えにしない
  if (req.mode === 'navigate') {
    const root = new URL(self.registration.scope).pathname;
    const isApp = url.pathname === root || url.pathname === root + 'index.html';
    e.respondWith(fetch(req).then(r => {
      if (isApp && r.ok && r.type === 'basic') {
        const a = r.clone(), b = r.clone();
        caches.open(VERSION).then(x => Promise.all([x.put('index.html', a), x.put('./', b)]));
      }
      return r;
    }).catch(() => caches.match(req, { ignoreSearch: isApp }).then(r => r || caches.match('index.html'))));
    return;
  }
  // それ以外（アイコン・フォントなど）：保存済み優先、なければ取得して保存
  // 日本語フォントは文字のまとまりごとのファイルで、画面に出た文字の分だけ取得・保存される
  if (url.origin === location.origin) {
    const box = url.pathname.endsWith('.woff2') ? FONTS : VERSION;
    e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(r => {
      if (r.ok) { const c = r.clone(); caches.open(box).then(x => x.put(req, c)); }
      return r;
    })));
  }
});
