// Buku Yasin tetap bisa dibuka tanpa sinyal: pakai jaringan dulu, kalau tidak ada pakai simpanan terakhir.
const N = 'yasinan-2', ISI = ['./', 'app.css', 'app.js', 'bab.js', 'sampul.js', 'ibadah.js', 'isi.js', 'gambar.js', 'tahlil.json', 'ayat.json', 'amma.json', 'pilihan.json', '../percetakan/yasin.json', '../undangan/fonts/amiri-arabic-400-normal.woff2', '../dokumen/fonts/lora-latin-400-normal.woff2', '../dokumen/fonts/lora-latin-600-normal.woff2', '../dokumen/fonts/dm-serif-display-latin-400-normal.woff2'];
addEventListener('install', (e) => e.waitUntil(caches.open(N).then((c) => c.addAll(ISI)).then(() => skipWaiting())));
addEventListener('activate', (e) => e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((n) => n.startsWith('yasinan-') && n !== N).map((n) => caches.delete(n)))).then(() => clients.claim())));
addEventListener('fetch', (e) => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith(caches.open(N).then(async (c) => { const ada = await c.match(e.request, { ignoreSearch: true }); if (ada && u.pathname.endsWith('.woff2')) return ada; try { const r = await fetch(e.request, ada ? { signal: AbortSignal.timeout(4000) } : {}); if (r.ok) c.put(e.request, r.clone()); return r; } catch (g) { if (ada) return ada; throw g; } }));
});
