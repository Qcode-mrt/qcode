// Kirim ke Status: pilih satu video, lalu kirim ke WA, Instagram, TikTok, dan Facebook lewat menu kirim HP. Video tidak diunggah ke server kita.
import { h } from '../dokumen/lembar.js';

const $ = (s) => document.querySelector(s), app = $('#app');
let tk; const kabar = (t, lama = 5500) => { const e = $('#kabar'); e.textContent = t; e.classList.add('ada'); clearTimeout(tk); tk = setTimeout(() => e.classList.remove('ada'), lama); };
const IK = { kembali: 'M15 5l-7 7 7 7', film: 'M4 6h11v12H4zM15 10l5-3v10l-5-3', wa: 'M4 20l1.300-4A8 8 0 1 1 8.500 19zM9 9.500c.3 2.800 2.700 5 5.500 5.500', ig: 'M8 4h8a4 4 0 0 1 4 4v8a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4V8a4 4 0 0 1 4-4zM12 8.500a3.500 3.500 0 1 0 0 7 3.500 3.500 0 0 0 0-7M16.700 7.300v0', tt: 'M10 11.500a3.700 3.700 0 1 0 3.500 3.700V4c.5 2.600 2.300 4.200 5 4.500', fb: 'M14.500 20v-7h3l.5-3h-3.500V8.200c0-1 .5-1.700 1.800-1.700H18V4h-2.300c-2.700 0-4.200 1.500-4.200 4v2H9v3h2.500v7', salin: 'M9 9h10v11H9zM5 15V4h10' };
const ik = (n) => h('i', { class: 'ik', html: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${IK[n]}"/></svg>` });
// maks = panjang satu status dalam detik; web = halaman unggah untuk komputer
const TUJUAN = [
  { id: 'wa', nama: 'Status WhatsApp', maks: 90, warna: '#1b8f4d', cara: 'Pilih WhatsApp, lalu Status saya', web: 'https://web.whatsapp.com/' },
  { id: 'ig', nama: 'Story Instagram', maks: 60, warna: '#c2307a', cara: 'Pilih Instagram, lalu Cerita atau Stories', web: 'https://www.instagram.com/' },
  { id: 'tt', nama: 'TikTok', maks: 600, warna: '#14121a', cara: 'Pilih TikTok, lalu tempel caption-nya', web: 'https://www.tiktok.com/upload' },
  { id: 'fb', nama: 'Story Facebook', maks: 60, warna: '#2f62c9', cara: 'Pilih Facebook, lalu Cerita atau Stories', web: 'https://www.facebook.com/stories/create' },
];
const KC = 'qcode-status-caption', menit = (d) => d < 60 ? `${Math.round(d)} detik` : `${Math.floor(d / 60)} menit${Math.round(d % 60) ? ` ${Math.round(d % 60)} detik` : ''}`, mb = (b) => `${(b / 1048576).toFixed(1).replace('.', ',')} MB`;
const bacaCaption = () => { try { return localStorage.getItem(KC) || ''; } catch { return ''; } }, simpanCaption = (t) => { try { localStorage.setItem(KC, t); } catch { /* penyimpanan terblokir */ } };
let V = null, sudah = new Set();   // V = { file, url, lama, lebar, tinggi, bagian: { detik: [File] } }

const unduh = (f) => { const u = URL.createObjectURL(f), a = h('a', { href: u, download: f.name }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 6e4); };
const potonganDari = (T) => V.lama <= T.maks + .5 ? [V.file] : V.bagian[T.maks] || null;

/** Buka menu kirim HP. Caption ikut disalin karena Instagram dan TikTok mengabaikan teks kiriman. */
async function kirim(T, file, kunci) {
  const teks = $('#cp').value.trim(); if (teks) navigator.clipboard?.writeText(teks).catch(() => {});
  if (!navigator.canShare?.({ files: [file] })) { unduh(file); open(T.web, '_blank', 'noopener'); sudah.add(kunci); daftar(); return kabar('Video sudah diunduh. Unggah berkasnya di halaman yang terbuka.', 8000); }
  const p = teks && T.id === 'wa' ? { files: [file], text: teks } : { files: [file] };
  try { await navigator.share(navigator.canShare(p) ? p : { files: [file] }); sudah.add(kunci); daftar(); }
  catch (e) { if (e.name === 'AbortError') return; unduh(file); kabar('Menu kirim tidak terbuka, jadi videonya disimpan ke galeri. Kirim dari sana.', 8000); }
}

/** Bagi video jadi beberapa bagian langsung di HP. */
async function bagi(T, tombol) {
  const n = Math.ceil(V.lama / T.maks), tiap = V.lama / n, M = await import('./lib/potong.js'), hasil = []; let kunci; tombol.disabled = true;
  try {
    kunci = await navigator.wakeLock?.request('screen').catch(() => null);
    for (let i = 0; i < n; i++) {
      const target = new M.BufferTarget(), output = new M.Output({ format: new M.Mp4OutputFormat({ fastStart: 'in-memory' }), target }), input = new M.Input({ source: new M.BlobSource(V.file), formats: [M.MP4, M.QTFF, M.WEBM, M.MATROSKA] });
      const c = await M.Conversion.init({ input, output, trim: { start: i * tiap, end: Math.min(V.lama, (i + 1) * tiap) } });
      if (!c.isValid) throw new Error('tidak didukung'); c.onProgress = (p) => { tombol.textContent = `Membagi ${Math.round((i + p) / n * 100)}%`; }; await c.execute();
      hasil.push(new File([target.buffer], `${V.file.name.replace(/\.[^.]+$/, '')} bagian ${i + 1}.mp4`, { type: 'video/mp4' }));
    }
    V.bagian[T.maks] = hasil; kabar(`Selesai, jadi ${n} bagian.`);
  } catch (e) { console.error(e); kabar('Video ini tidak bisa dibagi di browser ini. Potong dulu di galeri HP.', 8000); }
  finally { kunci?.release().catch(() => {}); daftar(); }
}

function daftar() {
  const ul = $('.tj'); if (!ul) return;
  ul.replaceChildren(...TUJUAN.map((T) => {
    const f = potonganDari(T), n = Math.ceil(V.lama / T.maks), tb = (label, k, aksi) => h('button', { type: 'button', class: sudah.has(k) ? 'sudah' : null, onclick: aksi }, sudah.has(k) ? `${label} lagi` : label);
    const isi = !f ? [h('button', { type: 'button', onclick: (e) => bagi(T, e.currentTarget) }, `Bagi jadi ${n}`)] : f.length === 1 ? [tb('Kirim', T.id, () => kirim(T, f[0], T.id))] : f.map((x, i) => tb(`Bagian ${i + 1}`, `${T.id}${i}`, () => kirim(T, x, `${T.id}${i}`)));
    return h('li', { class: !f || f.length > 1 ? 'lb' : null, style: `--w:${T.warna}` }, ik(T.id), h('div', {}, h('b', {}, T.nama), h('small', {}, !f ? `Paling lama ${menit(T.maks)}, videomu ${menit(V.lama)}` : T.cara)), h('div', { class: 'bt' }, isi));
  }));
}

async function pakai(file) {
  if (!file) return; if (!/^video\//.test(file.type)) return kabar('Itu bukan video. Pilih berkas video.');
  const url = URL.createObjectURL(file), v = h('video', { src: url, controls: true, playsinline: true, preload: 'metadata' });
  try { await new Promise((ok, no) => { v.onloadedmetadata = ok; v.onerror = no; setTimeout(no, 15000); }); } catch { URL.revokeObjectURL(url); return kabar('Video ini tidak bisa dibuka di HP ini. Coba video lain.'); }
  if (V) URL.revokeObjectURL(V.url); V = { file, url, lama: Number.isFinite(v.duration) ? v.duration : 0, lebar: v.videoWidth, tinggi: v.videoHeight, bagian: {} }; sudah = new Set(); layar(v);
}
const pemilih = (isi, kelas) => { const i = h('input', { type: 'file', accept: 'video/*', class: 'sr', onchange: () => pakai(i.files[0]) }); return h('label', { class: kelas }, isi, i); };

function layar(video) {
  const kepala = h('header', { class: 'atas' }, h('a', { class: 'bl', href: '/', 'aria-label': 'Kembali ke QCode' }, ik('kembali')), h('h1', {}, 'Kirim ke Status'));
  if (!video) { app.replaceChildren(kepala, h('main', {}, pemilih([ik('film'), h('b', {}, 'Pilih video'), h('span', {}, 'Sekali pilih, bisa dikirim ke WhatsApp, Instagram, TikTok, dan Facebook.')], 'pilihV'), h('p', { class: 'catat', style: 'margin-top:16px' }, 'Belum punya video? ', h('a', { href: '../video/', style: 'color:var(--k)' }, 'Bikin dulu di Bikin Video')))); return; }
  const cp = h('textarea', { id: 'cp', rows: 3, maxlength: 2000, placeholder: 'Tulis caption di sini', oninput: () => simpanCaption(cp.value) }); cp.value = bacaCaption();
  app.replaceChildren(kepala, h('main', { class: 'st' }, h('div', { class: 'layar' }, video, h('div', { class: 'ket' }, h('span', {}, `${menit(V.lama)}, ${mb(V.file.size)}`), pemilih('Ganti video'))),
    h('div', { class: 'isi' }, V.lebar > V.tinggi && h('p', { class: 'catat' }, 'Videomu melebar, jadi di status akan ada ruang kosong di atas dan bawah.'), h('label', { class: 'f' }, 'Caption', cp), h('ul', { class: 'tj' }), h('p', { class: 'catat' }, 'Caption otomatis tersalin saat kamu pencet Kirim. Tinggal tempel kalau belum muncul.'))));
  daftar();
}
layar();
