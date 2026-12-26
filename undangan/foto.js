// Foto dari galeri HP disimpan di IndexedDB peramban ini (localStorage terlalu kecil untuk foto).
const db = () => new Promise((ok, no) => { const r = indexedDB.open('qcode-undangan', 1); r.onupgradeneeded = () => r.result.createObjectStore('foto'); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
const jalan = async (mode, fn) => { const d = await db(); try { return await new Promise((ok, no) => { const t = d.transaction('foto', mode), q = fn(t.objectStore('foto')); t.oncomplete = () => ok(q.result); t.onerror = t.onabort = () => no(t.error); }); } finally { d.close(); } };
const sah = (a) => Array.isArray(a) ? a.filter(f => /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(f)).slice(0, 10) : [];

export const saring = sah;
const LAGU = /^data:audio\/(?:mpeg|mp4);base64,[A-Za-z0-9+/=]+$/;
export const saringLagu = (s) => LAGU.test(s || '') ? s : '';

// Foto tiap mempelai + lagu, disimpan terpisah dari foto galeri
export const ambilLain = async (id) => { try { const [a, b, lagu] = await Promise.all(['a', 'b', 'lagu'].map(k => jalan('readonly', s => s.get(`${id}:${k}`)))); return { muka: { a: sah([a])[0] || '', b: sah([b])[0] || '' }, lagu: saringLagu(lagu) }; } catch { return { muka: { a: '', b: '' }, lagu: '' }; } };
export const taruhLain = (id, k, isi) => jalan('readwrite', s => isi ? s.put(isi, `${id}:${k}`) : s.delete(`${id}:${k}`));
export const hapusSemua = (id) => Promise.all([taruh(id, []), ...['a', 'b', 'lagu'].map(k => taruhLain(id, k, ''))]);
export const bacaLagu = (f) => new Promise((ok, no) => {
  const m4a = /\.m4a$/i.test(f.name) || /mp4|m4a/.test(f.type), mp3 = /\.mp3$/i.test(f.name) || f.type === 'audio/mpeg';
  if (!m4a && !mp3) return no(new Error('Pilih berkas lagu MP3 atau M4A.'));
  if (f.size > 6 * 1048576) return no(new Error('Lagunya terlalu besar. Maksimal 6 MB, coba potong jadi 1–2 menit.'));
  const r = new FileReader(); r.onerror = () => no(new Error('Lagu tidak bisa dibaca.')); r.onload = () => ok(`data:audio/${mp3 ? 'mpeg' : 'mp4'};base64,${String(r.result).split(',')[1]}`); r.readAsDataURL(f);
});
export const ambil = async (id) => { try { return sah(await jalan('readonly', s => s.get(id))); } catch { return []; } };
export const taruh = (id, isi) => jalan('readwrite', s => isi.length ? s.put(isi, id) : s.delete(id));

// Kecilkan foto (sisi terpanjang 1280 px) supaya undangan cepat dibuka; data lokasi GPS di foto ikut terbuang
export const kotakkan = async (file, n = 480) => {   // potong persegi, agak ke atas supaya wajah masuk
  const b = await createImageBitmap(file, { imageOrientation: 'from-image' }), s = Math.min(b.width, b.height), c = document.createElement('canvas'); c.width = c.height = n;
  c.getContext('2d').drawImage(b, (b.width - s) / 2, (b.height - s) * .25, s, s, 0, 0, n, n); b.close(); return c.toDataURL('image/jpeg', .82);
};
export const kecilkan = async (file) => {
  const b = await createImageBitmap(file, { imageOrientation: 'from-image' }), k = Math.min(1, 1280 / Math.max(b.width, b.height));
  const c = document.createElement('canvas'); c.width = Math.round(b.width * k); c.height = Math.round(b.height * k);
  c.getContext('2d').drawImage(b, 0, 0, c.width, c.height); b.close(); return c.toDataURL('image/jpeg', .78);
};
