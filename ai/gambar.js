// Pembuat gambar AI. Cloudflare lewat Apps Script bila sudah dipasang, selain itu layanan gratis Pollinations tanpa kunci.
import { api } from './api.js';
import { h } from './teks.js';

const UKURAN = { persegi: [768, 768], tegak: [576, 1024], lebar: [1024, 576] }, JEDA = 46e3, MAKS = 60;
const tidur = (ms) => new Promise((r) => setTimeout(r, ms));
let terakhir = 0;

/* ----- Gudang gambar di perangkat (IndexedDB) ----- */
let db;
const buka = () => db ||= new Promise((ya, tidak) => { const r = indexedDB.open('qcode-ai-gambar', 1); r.onupgradeneeded = () => r.result.createObjectStore('g'); r.onsuccess = () => ya(r.result); r.onerror = () => tidak(r.error); });
const pakai = async (mode, kerja) => { const t = (await buka()).transaction('g', mode).objectStore('g'); return new Promise((ya, tidak) => { const r = kerja(t); r.onsuccess = () => ya(r.result); r.onerror = () => tidak(r.error); }); };
const taruh = async (id, blob) => { try { await pakai('readwrite', (t) => t.put(blob, id)); const k = await pakai('readonly', (t) => t.getAllKeys()); for (const x of k.sort().slice(0, Math.max(0, k.length - MAKS))) await pakai('readwrite', (t) => t.delete(x)); } catch { /* mode privat: gambar hanya tampil sampai halaman ditutup */ } };
const sementara = new Map(), alamat = new Map();
export const ambilGambar = (id) => ambil(id);
const ambil = async (id) => sementara.get(id) || await pakai('readonly', (t) => t.get(id)).catch(() => null);

/* ----- Sumber gambar ----- */
async function dariCloudflare(g) {
  const { gambar } = await api('aiStatus', { gambar: { prompt: g.prompt, rasio: g.rasio, seed: g.seed } }), b = Uint8Array.from(atob(gambar), (c) => c.charCodeAt(0));
  return new Blob([b], { type: b[0] === 0x89 ? 'image/png' : b[0] === 0x52 ? 'image/webp' : 'image/jpeg' });
}
async function dariUmum(g, kabar) {
  // Jatah gratisnya satu gambar per 45 detik
  for (let s; (s = terakhir + JEDA - Date.now()) > 0;) { kabar(`Antre gambar gratis, ${Math.ceil(s / 1000)} detik lagi…`); await tidur(Math.min(s, 1000)); }
  kabar('Menggambar…'); terakhir = Date.now();
  const [w, t] = UKURAN[g.rasio]; g.url = `https://image.pollinations.ai/prompt/${encodeURIComponent(g.prompt.slice(0, 900))}?width=${w}&height=${t}&seed=${g.seed}&safe=true`;
  const r = await fetch(g.url, { signal: AbortSignal.timeout?.(120e3), referrerPolicy: 'no-referrer' }).catch((e) => { if (e.name === 'TimeoutError') throw new Error('Pembuat gambarnya terlalu lama. Coba lagi.'); throw new Error('Pembuat gambar gratis tidak bisa dihubungi. Coba lagi sebentar.'); });
  if (r.status === 429 || r.status === 402) throw new Error('Jatah gambar gratis sedang penuh. Tunggu sekitar 1 menit, lalu coba lagi.');
  const b = r.ok ? await r.blob() : null; if (!b || !/^image\//.test(b.type)) throw new Error('Gambarnya gagal dibuat. Coba lagi dengan kalimat lain.');
  return b;
}
/** Buat satu gambar. mesin = isi status.gambar dari server. */
export async function buatGambar({ prompt, rasio }, mesin, kabar = () => {}) {
  const g = { id: `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`, prompt: String(prompt || '').trim().slice(0, 1500), rasio: UKURAN[rasio] ? rasio : 'persegi', seed: Math.floor(Math.random() * 1e9) };
  if (!g.prompt) throw new Error('Belum ada keterangan gambarnya.'); kabar('Menggambar…');
  let blob; if (mesin === 'cloudflare') { try { blob = await dariCloudflare(g); } catch (e) { if (e.kode === 'sesi') throw e; } }
  blob ||= await dariUmum(g, kabar); sementara.set(g.id, blob); await taruh(g.id, blob); return g;
}

/* ----- Tampilan ----- */
/** Kartu gambar dengan tombol unduh, kirim, dan buat lagi. */
export function kartuGambar(g, ikon, lagi) {
  const [w, t] = UKURAN[g.rasio] || UKURAN.persegi, img = h('img', { alt: 'Gambar buatan AI', width: w, height: t }), aksi = h('div', { class: 'aksi' }), el = h('figure', { class: `gbr ${g.rasio}` }, img, aksi);
  const tb = (n, s, f) => h('button', { type: 'button', onclick: f }, ikon(n), h('span', {}, s));
  ambil(g.id).then((blob) => {
    if (!blob) { if (g.url) img.src = g.url; else img.replaceWith(h('p', { class: 'redup' }, 'Gambar ini sudah tidak tersimpan di perangkat.')); aksi.append(tb('ulang', 'Buat lagi', lagi)); return; }
    if (!alamat.has(g.id)) alamat.set(g.id, URL.createObjectURL(blob)); img.src = alamat.get(g.id);
    const nama = `Gambar QCode ${g.id}.${blob.type.split('/')[1].replace('jpeg', 'jpg')}`, file = new File([blob], nama, { type: blob.type });
    aksi.append(tb('unduh', 'Unduh', () => h('a', { href: img.src, download: nama }).click()), ...(navigator.canShare?.({ files: [file] }) ? [tb('kirimkan', 'Kirim', () => navigator.share({ files: [file] }).catch(() => {}))] : []), tb('ulang', 'Buat lagi', lagi));
  });
  return el;
}

/* ----- Jalan pintas untuk server yang belum punya alat buat_gambar ----- */
const MINTA = /^(?:(?:tolong|min|coba|bisa|bantu)[ ,]+)*(?:(?:bikin|buat|cipta)(?:kan|in)?|gambar(?:kan|in)|lukis(?:kan)?)\b(?:\s+\S+){0,3}?\s*\b(?:gambar|foto|ilustrasi|lukisan|logo|ikon|stiker|wallpaper|kartun|karikatur)\b|^(?:gambarkan|gambarin|lukiskan)\b/i, UBAH = /^(?:ganti|ubah|jadikan|jadiin|tambah|hapus|hilangkan|versi|lebih|kurang|warna|latar|background)\b/i;
export const mintaGambar = (teks, sebelumnya) => (MINTA.test(teks) && !/\b(?:caption|kata|teks|judul|pesan|ide|surat|jadwal|undangan|tabel)\b/i.test(teks)) || (!!sebelumnya && UBAH.test(teks));
export const ATURAN = 'Tolak gambar telanjang atau seksual, orang nyata yang disebut namanya, dokumen atau bukti palsu, dan kekerasan sadis. Kalau diminta tokoh film, anime, gim, atau logo merek, buat tokoh atau lambang baru yang asli, jangan meniru dan jangan sebut nama aslinya.';
export const perintahPrompt = (teks, sebelumnya) => `Ubah permintaan gambar ini menjadi prompt untuk model pembuat gambar. ${ATURAN}
Balas HANYA JSON satu baris: {"prompt":"deskripsi bahasa Inggris yang rinci: objek, gaya, cahaya, warna, komposisi","rasio":"persegi|tegak|lebar"} atau {"tolak":"alasan singkat bahasa Indonesia"}. Pakai tegak untuk story, status WA, atau poster; lebar untuk banner atau sampul.
${sebelumnya ? `Prompt gambar sebelumnya: ${sebelumnya}\nTerapkan perubahannya ke prompt itu.\n` : ''}Permintaan: ${teks}`;
export function bacaPrompt(jawaban) { try { return JSON.parse(jawaban.match(/\{[\s\S]*\}/)[0]); } catch { return { tolak: String(jawaban || '').trim() || 'Gambarnya belum bisa dibuat. Coba ceritakan lebih jelas.' }; } }
