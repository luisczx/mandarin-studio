// Service Worker: komplette App offline verfügbar. Bei neuen Versionen VERSION erhöhen.
const VERSION = 'ms-v1.5.0';
const AUDIO = 'ms-audio-v1'; // Aufnahmen: bleiben bei App-Updates erhalten
const CORE = [
  './', 'index.html', 'manifest.webmanifest', 'css/app.css',
  'icons/icon-192.png', 'icons/icon-512.png',
  'vendor/dexie.min.js', 'vendor/hanzi-writer.min.js', 'vendor/hanzilookup.min.js', 'vendor/mmah.json',
  'data/words.json', 'data/chars.json', 'data/dict.json', 'data/words-high.json', 'data/chars-high.json', 'data/audio/v1/index.json',
  'data/strokes/level-1.json', 'data/strokes/level-2.json', 'data/strokes/level-3.json',
  'js/app.js', 'js/ui.js', 'js/db.js', 'js/srs.js', 'js/tts.js', 'js/data.js', 'js/progress.js', 'js/exercises.js', 'js/reader.js', 'js/generate.js', 'js/backup.js', 'js/quests.js', 'js/journey.js',
  'js/content/grammar.js', 'js/content/grammar-1.js', 'js/content/grammar-2.js', 'js/content/grammar-3.js', 'js/content/sentences.js', 'js/content/stories.js', 'js/content/grammar-high.js', 'js/content/stories-high.js',
  'js/writing/pad.js', 'js/writing/strokes.js', 'js/writing/recognize.js', 'js/writing/task.js',
  'js/views/home.js', 'js/views/path.js', 'js/views/lesson.js', 'js/views/vocab.js', 'js/views/write.js', 'js/views/char.js',
  'js/views/grammar.js', 'js/views/review.js', 'js/views/pinyin.js', 'js/views/stats.js', 'js/views/settings.js',
  'js/views/read.js', 'js/views/similar.js', 'js/views/today.js',
];

// Große Strichdaten: nachladen, ohne dass ein Fehlschlag die Installation verhindert.
const LARGE = [4, 5, 6, 7].map((l) => `data/strokes/level-${l}.json`);

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(CORE).then(() => Promise.all(LARGE.map((u) => c.add(u).catch(() => {}))))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== VERSION && k !== 'ms-cdn' && k !== AUDIO).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});

self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET') return;
  if (url.hostname === 'cdn.jsdelivr.net') {
    // Strichdaten für Zeichen außerhalb des Lehrplans: cache-first
    e.respondWith(caches.open('ms-cdn').then(async (c) => (await c.match(e.request)) || fetch(e.request).then((r) => { if (r.ok) c.put(e.request, r.clone()); return r; })));
    return;
  }
  if (url.origin !== location.origin) return;
  if (url.pathname.includes('/data/audio/') && url.pathname.endsWith('.bin')) {
    // Aufnahmen ändern sich nie (neue Fassung = neuer Ordner): Cache zuerst
    e.respondWith(caches.open(AUDIO).then(async (c) => (await c.match(e.request)) || fetch(e.request).then((r) => { if (r.ok) c.put(e.request, r.clone()); return r; })));
    return;
  }
  // App-Dateien: Netzwerk zuerst (immer aktuell), offline aus dem Cache
  e.respondWith(caches.open(VERSION).then(async (c) => {
    try {
      const r = await fetch(e.request, { cache: 'no-cache' });
      if (r.ok) c.put(e.request, r.clone());
      return r;
    } catch (err) {
      return (await c.match(e.request, { ignoreSearch: true })) || (await c.match('index.html'));
    }
  }));
});
