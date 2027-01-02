// Penyimpanan catatan: selalu masuk ke perangkat dulu, lalu disamakan ke Google Sheet dan Drive pemilik bila ada internet.
import { adaSesi, apiSesi } from '../ai/api.js';
import { keMp3 } from './rekam.js';
import { teksBerjam } from './notulen.js';
let _db; const db = () => _db ??= new Promise((r, g) => { const q = indexedDB.open('qcode-catatan', 1); q.onupgradeneeded = () => { for (const t of ['isi', 'berkas', 'info']) q.result.createObjectStore(t); }; q.onsuccess = () => r(q.result); q.onerror = () => { _db = null; g(q.error); }; });
const jalan = async (toko, mode, f) => { const t = (await db()).transaction(toko, mode), q = f(t.objectStore(toko)); return new Promise((r, g) => { t.oncomplete = () => r(q?.result); t.onerror = t.onabort = () => g(t.error); }); };
const ambil = (t, k) => jalan(t, 'readonly', (s) => s.get(k)), taruh = (t, k, v) => jalan(t, 'readwrite', (s) => s.put(v, k)), buang = (t, k) => jalan(t, 'readwrite', (s) => s.delete(k));
export const idBaru = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8).padEnd(6, '0');
export const C = new Map(), status = { server: 'cek', kerja: new Map() };   // kerja: id catatan -> keterangan yang sedang diproses
let kotor = new Set(), antri = {}, urut = 0, kabar = () => {}; const simpanInfo = () => taruh('info', 'i', { kotor: [...kotor], antri, urut }).catch(() => {});
export const saatBerubah = (f) => { kabar = f; };

export async function muat() {
  const i = (await ambil('info', 'i').catch(() => null)) || {}; kotor = new Set(i.kotor); antri = i.antri || {}; urut = i.urut || 0;
  for (const c of (await jalan('isi', 'readonly', (s) => s.getAll())) || []) C.set(c.id, c); navigator.storage?.persist?.().catch(() => {});
}
export const baru = (x = {}) => ({ id: idBaru(), judul: '', jenis: 'catatan', isi: '', foto: [], rekam: [], rekap: null, ai: true, dibuat: Date.now(), diubah: Date.now(), ...x });
/** Simpan ke perangkat sekarang juga; pengiriman menyusul. */
export async function simpan(c) { c.diubah = Math.max(Date.now(), (c.diubah || 0) + 1); C.set(c.id, c); kotor.add(c.id); await taruh('isi', c.id, JSON.parse(JSON.stringify(c))); simpanInfo(); sebentar(); }
export async function hapus(c) { for (const b of [...c.foto, ...c.rekam]) buang('berkas', b.id).catch(() => {}); delete antri[c.id]; Object.assign(c, { hapus: 1, judul: '', isi: '', rekap: null }); await simpan(c); kabar(); }
export async function simpanBerkas(blob) { const id = idBaru(); await taruh('berkas', id, blob); return id; }
const alamat = new Map();
/** Alamat gambar atau suara; kalau tidak ada di perangkat ini, diambil dari Drive sekali saja. */
export async function bukaBerkas(x) {
  if (alamat.has(x.id)) return alamat.get(x.id); let b = await ambil('berkas', x.id).catch(() => null);
  if (!b) { if (!x.berkas) throw new Error('Berkasnya masih di perangkat lain.'); const d = await apiSesi('catBerkas', x.berkas), [k, isi] = d.split(','), t = atob(isi), a = new Uint8Array(t.length); for (let i = 0; i < t.length; i++) a[i] = t.charCodeAt(i); b = new Blob([a], { type: k.slice(5).split(';')[0] }); taruh('berkas', x.id, b).catch(() => {}); }
  const u = URL.createObjectURL(b); alamat.set(x.id, u); return u;
}
const keData = (b) => new Promise((r, g) => { const f = new FileReader(); f.onload = () => r(f.result); f.onerror = () => g(f.error); f.readAsDataURL(b); });

/* ---------- pekerjaan latar: unggah, salin rekaman, rekap ---------- */
/** apa: 'rekap' = salin semua rekaman lalu buat rekap; 'salin' = salin saja (rapat masih berjalan). */
export function mintaProses(c, apa) { if (!c.ai) return; antri[c.id] = apa === 'rekap' || antri[c.id] === 'rekap' ? 'rekap' : 'salin'; simpanInfo(); sebentar(); }
export const teksPenuh = (c) => [c.isi?.trim(), ...c.rekam.map((r) => r.teks && r.teks !== '[hening]' ? r.teks : '')].filter(Boolean).join('\n\n');
/** Penanda isi saat direkap, untuk tahu apakah rekapnya sudah ketinggalan. */
export const sidik = (c) => { let n = 7; for (const x of `${teksPenuh(c)}|${c.foto.map((f) => f.id)}|${c.jenis}`) n = (n * 31 + x.charCodeAt(0)) | 0; return n; };
let jam, sibuk = false, lagi = false; const sebentar = (ms = 900) => { clearTimeout(jam); jam = setTimeout(sinkron, ms); };
const kerja = (c, t) => { t ? status.kerja.set(c.id, t) : status.kerja.delete(c.id); kabar(c.id); };
async function unggah(c) {
  for (const [i, x] of [...c.foto, ...c.rekam].entries()) { if (x.berkas) continue; let b = await ambil('berkas', x.id); if (!b) continue; const suara = c.rekam.includes(x); if (suara && !/mpeg/.test(b.type)) { kerja(c, 'Merapikan rekaman…'); b = await keMp3(b).catch(() => b); await taruh('berkas', x.id, b); } if (c.ai || suara) kerja(c, suara ? 'Mengirim rekaman…' : 'Mengirim foto…');
    x.berkas = (await apiSesi('catUnggah', `${c.id}-${i + 1}.${suara ? (/mpeg/.test(b.type) ? 'mp3' : 'webm') : 'jpg'}`, await keData(b))).berkas; await simpan(c); }
}
async function proses(c, apa) {
  let lalu = ''; for (const [i, r] of c.rekam.entries()) { if (r.teks == null && r.berkas) { kerja(c, c.rekam.length > 1 ? `Menulis ucapan, bagian ${i + 1} dari ${c.rekam.length}…` : 'Menulis ucapan jadi teks…'); r.teks = (await apiSesi('catSalin', r.berkas, lalu)).teks || '[hening]'; await simpan(c); kabar(c.id); } lalu = (r.teks || '').slice(-400); }
  if (antri[c.id] !== apa) return; if (apa === 'rekap' && (teksPenuh(c).length > 15 || c.foto.length)) {
    kerja(c, 'Membuat rekap…'); const r = await apiSesi('catRekap', { jenis: c.jenis, judul: c.judul, teks: teksBerjam(c), foto: c.foto.map((f) => f.berkas).filter(Boolean), tanggal: new Date(c.dibuat).toLocaleString('id-ID', { dateStyle: 'full', timeStyle: 'short' }) });
    const dulu = new Set((c.rekap?.tugas || []).filter((t) => t.ok).map((t) => t.teks)); r.tugas.forEach((t) => { if (dulu.has(t.teks)) t.ok = 1; }); c.rekap = r; if (!c.judul.trim()) c.judul = r.judul; if (r.aplikasi && c.jenis === 'catatan') c.jenis = 'aplikasi';
  }
  if (apa === 'rekap') { c.dasar = sidik(c); await simpan(c); }
  delete antri[c.id]; simpanInfo();
}
const GAGAL = {};   // pesan galat terakhir tiap catatan
export const galatCat = (id) => GAGAL[id];
export async function sinkron() {
  if (sibuk) { lagi = true; return; } if (!adaSesi()) { status.server = 'masuk'; return kabar(); } if (!navigator.onLine) { status.server = 'luring'; return kabar(); } sibuk = true;
  try {
    for (const id of [...kotor]) { const c = C.get(id); if (!c) { kotor.delete(id); continue; } if (!c.hapus) await unggah(c); const t = c.diubah, r = await apiSesi('catSimpan', c); if (r.lama) await terima(r.lama); if (c.diubah === t || r.lama) kotor.delete(id); status.server = 'ok'; if (c.hapus && !kotor.has(id)) { C.delete(id); await buang('isi', id); } }
    for (let l = true; l;) { const r = await apiSesi('catAmbil', urut); for (const c of r.isi) await terima(c); if (r.urut < urut) urut = 0; else urut = r.urut; l = r.lagi; } status.server = 'ok'; simpanInfo();
    for (const [id, apa] of Object.entries(antri)) { const c = C.get(id); if (!c || c.hapus || !c.ai) { delete antri[id]; continue; } try { await unggah(c); delete GAGAL[id]; await proses(c, apa); } catch (e) { if (['net', 'sesi', 'pasang'].includes(e.kode) && e.message !== 'Kunci Gemini belum dipasang.') throw e; GAGAL[id] = e.message; delete antri[id]; simpanInfo(); } finally { kerja(c); } }
  } catch (e) { status.server = { net: 'luring', sesi: 'masuk', pasang: 'pasang' }[e.kode] || 'galat'; status.pesan = e.message; if (e.kode === 'net' || !e.kode) sebentar(30000); else console.warn(e); }
  finally { sibuk = false; status.kerja.clear(); kabar(); if (lagi || (kotor.size && status.server === 'ok')) { lagi = false; sebentar(400); } }
}
/** Terima versi dari perangkat lain kalau lebih baru. */
async function terima(c) { const p = C.get(c.id); if (p && p.diubah >= c.diubah) return; if (c.hapus) { C.delete(c.id); kotor.delete(c.id); await buang('isi', c.id); return; } if (p) { for (const k of Object.keys(p)) delete p[k]; Object.assign(p, c); } else C.set(c.id, c); kotor.delete(c.id); await taruh('isi', c.id, c); }
setInterval(() => { if (!document.hidden && status.server !== 'pasang') sinkron(); }, 45000); document.addEventListener('visibilitychange', () => { if (!document.hidden) sinkron(); }); addEventListener('online', () => sinkron());
export const belumTerkirim = (id) => kotor.has(id), diproses = (id) => antri[id];
