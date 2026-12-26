// Foto dari galeri HP disimpan di IndexedDB peramban ini (localStorage terlalu kecil untuk foto).
const db = () => new Promise((ok, no) => { const r = indexedDB.open('qcode-undangan', 1); r.onupgradeneeded = () => r.result.createObjectStore('foto'); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
const jalan = async (mode, fn) => { const d = await db(); try { return await new Promise((ok, no) => { const t = d.transaction('foto', mode), q = fn(t.objectStore('foto')); t.oncomplete = () => ok(q.result); t.onerror = t.onabort = () => no(t.error); }); } finally { d.close(); } };
const sah = (a) => Array.isArray(a) ? a.filter(f => /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(f)).slice(0, 10) : [];

export const saring = sah;
export const ambil = async (id) => { try { return sah(await jalan('readonly', s => s.get(id))); } catch { return []; } };
export const taruh = (id, isi) => jalan('readwrite', s => isi.length ? s.put(isi, id) : s.delete(id));

// Kecilkan foto (sisi terpanjang 1280 px) supaya undangan cepat dibuka; data lokasi GPS di foto ikut terbuang
export const kecilkan = async (file) => {
  const b = await createImageBitmap(file, { imageOrientation: 'from-image' }), k = Math.min(1, 1280 / Math.max(b.width, b.height));
  const c = document.createElement('canvas'); c.width = Math.round(b.width * k); c.height = Math.round(b.height * k);
  c.getContext('2d').drawImage(b, 0, 0, c.width, c.height); b.close(); return c.toDataURL('image/jpeg', .78);
};
