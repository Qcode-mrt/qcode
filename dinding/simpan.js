// Kolase dan foto disimpan di perangkat (IndexedDB), tidak dikirim ke mana pun.
let _db; const db = () => _db ??= new Promise((r, g) => { const q = indexedDB.open('qcode-dinding', 1); q.onupgradeneeded = () => q.result.createObjectStore('isi'); q.onsuccess = () => r(q.result); q.onerror = () => { _db = null; g(q.error); }; });
const jalan = async (mode, f) => { const t = (await db()).transaction('isi', mode), q = f(t.objectStore('isi')); return new Promise((r, g) => { t.oncomplete = () => r(q?.result); t.onerror = t.onabort = () => g(t.error); }); };
export const baca = (k) => jalan('readonly', (s) => s.get(k)).catch(() => null), hapus = (k) => jalan('readwrite', (s) => s.delete(k)).catch(() => null), tulis = (k, v) => jalan('readwrite', (s) => s.put(v, k)).catch(() => null);
