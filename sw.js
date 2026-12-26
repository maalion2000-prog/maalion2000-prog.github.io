// アプリを更新したら、この番号を1つ上げてください（例: v1 → v2）
const VERSION = 'journal-v16';
// フォント（fonts/*.woff2）は版をまたいで使い回す。ファイルの中身を変えたら番号を上げる
const FONTS = 'journal-fonts-v1';
const CORE = ['./', 'index.html', 'ads.js', 'privacy.html', 'manifest.webmanifest', 'fonts/fonts.css', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/maskable-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(CORE.map(u => new Request(u, { cache: 'no-cache' })))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== VERSION && k !== FONTS).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  // アプリ本体：保存済みの版をすぐ出し、裏で新しい版を取っておく（新しい版は次に開いた時に出る）
  // ネットの返事を待つと、電波が弱い所で立ち上がりが遅くなるため
  // プライバシーポリシーなど他のページ：ネット優先、つながらない時は保存済みの版
  if (req.mode === 'navigate') {
    const root = new URL(self.registration.scope).pathname;
    const isApp = url.pathname === root || url.pathname === root + 'index.html';
    if (!isApp) {
      e.respondWith(fetch(req).catch(() => caches.match(req).then(r => r || caches.match('index.html'))));
      return;
    }
    // 控えを差し替えるのは、本体が正しく返った時だけ（エラーページなどを控えにしない）
    const net = fetch(req);
    const save = net.then(async r => {
      if (!r.ok || r.type !== 'basic') return;
      const a = r.clone(), b = r.clone();
      if (!(await caches.has(VERSION))) return; // 新しい版に入れ替わった後は、古い保存場所を作り直さない
      const c = await caches.open(VERSION);
      await Promise.all([c.put('index.html', a), c.put('./', b)]);
    }).catch(() => {});
    e.waitUntil(save);
    e.respondWith(caches.open(VERSION).then(c => c.match('index.html')).then(hit => hit || net));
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
