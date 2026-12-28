// Lembar Belajar Anak: pilih paket atau lembar, beri nama anak, lalu kirim, unduh, atau cetak.
import { h } from '../dokumen/lembar.js';
import { tempel } from './gambar.js';
import { KATEGORI, LEMBAR, PAKET, halaman, lembarNama } from './lembar.js';
import { gambar, pdf, cetak } from './ekspor.js';
const KUNCI = 'qcode-belajar', $ = (s) => document.querySelector(s), app = $('#app');
const S = { anak: '', bawah: '', pilih: [], acak: {}, kat: 'paket', ...(() => { try { return JSON.parse(localStorage.getItem(KUNCI)); } catch { return null; } })() };
S.pilih = S.pilih.filter((i) => LEMBAR[i] || i.startsWith('nama:')); if (S.kat !== 'paket' && !KATEGORI[S.kat]) S.kat = 'paket';
if (KATEGORI[location.hash.slice(1)]) S.kat = location.hash.slice(1);
const simpan = () => { try { localStorage.setItem(KUNCI, JSON.stringify(S)); } catch { /* penyimpanan penuh: tetap jalan */ } };
let tk; const kabar = (t, lama = 4200) => { const e = $('#kabar'), wadah = $('#lihat').open ? $('#lihat') : document.body; if (e.parentNode !== wadah) wadah.append(e); e.textContent = t; e.classList.add('ada'); clearTimeout(tk); tk = setTimeout(() => e.classList.remove('ada'), lama); };
const IK = { kembali: 'M15 5l-7 7 7 7', rumah: 'M4 11.500L12 4.500l8 7M6.500 10v9.500h11V10', wa: 'M4 20l1.300-4A8 8 0 1 1 8.500 19zM9 9.500c.3 2.800 2.700 5 5.500 5.500', unduh: 'M12 4v11m-4.500-4L12 15.500 16.500 11M5 20h14', cetak: 'M7 9V4h10v5M7 17H4.500V9h15v8H17M7 14h10v6H7z', gambar: 'M4 5h16v14H4zM4 16l5-5 4 4 3-3 4 4', tutup: 'M6 6l12 12M18 6L6 18', acak: 'M4 12a8 8 0 0 1 14-5l2 2M20 4v5h-5M20 12a8 8 0 0 1-14 5l-2-2M4 20v-5h5', cek: 'M5 12.500l4.500 4.500L19 7.500', tambah: 'M12 5v14M5 12h14' };
const ik = (n) => h('i', { class: 'ik', html: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${IK[n]}"/></svg>` });
const lukisan = (id, kelas = '') => h('i', { class: `gm ${kelas}`, html: `<svg viewBox="0 0 200 200" aria-hidden="true">${tempel(id, 0, 0, 200, 'warna')}</svg>` });
const namaLembar = (id) => id.startsWith('nama:') ? `Nama: ${id.slice(5)}` : LEMBAR[id].nama, opsi = (paket) => ({ anak: /[,\n]/.test(S.anak) ? '' : S.anak.trim(), bawah: S.bawah.trim(), acak: S.acak, paket });
const daftarNama = () => { const l = [...new Set(S.anak.split(/[,\n]/).map((x) => x.trim()).filter(Boolean))]; return l.length ? l : ['Aisyah']; };

/* Lembar baru digambar saat terlihat, supaya daftar panjang tetap ringan di HP */
const mata = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { mata.unobserve(e.target); e.target.lukis(); } }), { rootMargin: '400px' });
const kertas = (id, paket) => { const e = h('div', { class: 'kr' }); e.lukis = () => { e.innerHTML = halaman(id, opsi(paket)); }; mata.observe(e); return e; };

/* ---------- daftar ---------- */
const alih = (id) => { const i = S.pilih.indexOf(id); if (i < 0) S.pilih.push(id); else S.pilih.splice(i, 1); simpan(); tandai(); };
const tandai = () => { document.querySelectorAll('.lb').forEach((e) => { const a = S.pilih.includes(e.dataset.id); e.classList.toggle('on', a); e.querySelector('.cn').setAttribute('aria-pressed', String(a)); }); const n = S.pilih.length; $('#bar').hidden = !n; $('#banyak').textContent = `${n} lembar dipilih`; };
const kartuLembar = (id) => h('li', { class: 'lb', 'data-id': id }, h('button', { type: 'button', class: 'bk', 'aria-label': `Lihat ${namaLembar(id)}`, onclick: () => buka([id], namaLembar(id)) }, kertas(id)), h('div', { class: 'jd' }, h('span', {}, namaLembar(id)), h('button', { type: 'button', class: 'cn', 'aria-label': `Pilih ${namaLembar(id)}`, onclick: () => alih(id) }, ik('cek'))));
const kartuPaket = ([k, p]) => h('li', {}, h('button', { type: 'button', class: 'pk', onclick: () => buka(['sampul', ...p.isi], p.nama, k) }, h('span', { class: 'pk-g' }, lukisan(p.g[1], 'ki'), lukisan(p.g[0]), lukisan(p.g[2], 'ka')), h('strong', {}, p.nama), h('span', {}, p.usia), h('small', {}, `${p.isi.length + 1} lembar`)));
function isiKategori() {
  if (S.kat === 'paket') return [h('ul', { class: 'pks' }, Object.entries(PAKET).map(kartuPaket))];
  const ids = S.kat === 'nama' ? daftarNama().map((n) => lembarNama(n).id) : Object.values(LEMBAR).filter((l) => l.kat === S.kat).map((l) => l.id);
  return [S.kat === 'nama' ? h('p', { class: 'ps' }, S.anak.trim() ? 'Banyak anak? Pisahkan dengan koma, tiap nama jadi satu lembar.' : 'Isi nama anak di atas. Sementara ini contohnya.') : null, h('button', { type: 'button', class: 'tt', onclick: (e) => { const semua = ids.every((i) => S.pilih.includes(i)); S.pilih = semua ? S.pilih.filter((i) => !ids.includes(i)) : [...new Set([...S.pilih, ...ids])]; simpan(); tandai(); e.target.textContent = semua ? `Pilih semua (${ids.length})` : 'Batal pilih semua'; } }, ids.every((i) => S.pilih.includes(i)) ? 'Batal pilih semua' : `Pilih semua (${ids.length})`), h('ul', { class: 'lbs' }, ids.map(kartuLembar))].filter(Boolean);
}
const gambarIsi = () => { mata.disconnect(); $('#isi').replaceChildren(...isiKategori()); tandai(); };
let jd; const isian = (k, l, p, m) => { const e = h('input', { type: 'text', placeholder: p, maxlength: m, autocomplete: 'off', oninput: () => { S[k] = e.value; clearTimeout(jd); jd = setTimeout(() => { simpan(); gambarIsi(); }, 350); } }); e.value = S[k]; return h('label', {}, h('span', {}, l), e); };
const chip = (k, n, g) => h('button', { type: 'button', 'aria-pressed': String(S.kat === k), 'data-k': k, onclick: () => { S.kat = k; simpan(); history.replaceState(null, '', k === 'paket' ? location.pathname : `#${k}`); document.querySelectorAll('.kt button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.k === k))); gambarIsi(); } }, lukisan(g), n);

/* ---------- lihat, kirim, cetak ---------- */
const unduh = (b, n) => { const u = URL.createObjectURL(b), a = h('a', { href: u, download: n }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 3e4); };
const bersih = (n) => n.replace(/[^\p{L}\p{N}]+/gu, ' ').trim(), lapor = (i, n) => { if (n > 2) kabar(`Menyiapkan lembar ${i} dari ${n}…`, 9e4); };
const AKSI = {
  bagi: async (l, n, p) => { const b = await pdf(l, opsi(p), lapor), f = new File([b], `${bersih(n)}.pdf`, { type: b.type }); if (navigator.canShare?.({ files: [f] })) { try { await navigator.share({ files: [f] }); return kabar('Selesai.'); } catch (e) { if (e.name === 'AbortError') return kabar('Batal dikirim.'); } } unduh(b, f.name); kabar('PDF sudah diunduh. Lampirkan berkasnya di WhatsApp.'); },
  pdf: async (l, n, p) => { unduh(await pdf(l, opsi(p), lapor), `${bersih(n)}.pdf`); kabar('PDF sudah diunduh.'); },
  gambar: async (l) => { unduh(await gambar(l[0], opsi()), `${bersih(namaLembar(l[0]))}.jpg`); kabar('Gambar sudah diunduh.'); },
  cetak: async (l, n, p) => { cetak(l, opsi(p)); },
};
async function kerja(b, k, ...a) { if (document.body.dataset.sibuk) return; document.body.dataset.sibuk = 1; b.classList.add('jalan'); try { await new Promise((r) => setTimeout(r, 30)); await AKSI[k](...a); } catch (e) { console.error(e); kabar('Gagal membuat berkas. Coba sekali lagi, atau pakai tombol Cetak.'); } finally { delete document.body.dataset.sibuk; b.classList.remove('jalan'); } }
function buka(l, judul, paket) {
  const d = $('#lihat'), t = (k, i, n, u) => h('button', { type: 'button', class: u ? 'tu' : 'tb', 'data-a': k, onclick: (e) => kerja(e.currentTarget, k, l, judul, paket) }, ik(i), n), satu = l.length === 1, bisaAcak = l.some((i) => LEMBAR[i]?.acak), isi = h('div', { class: `hl${satu ? ' satu' : ''}` }), lukis = () => { isi.replaceChildren(...l.map((i) => kertas(i, paket))); };
  d.replaceChildren(h('header', {}, h('button', { type: 'button', class: 'bl', 'aria-label': 'Tutup', onclick: () => d.close() }, ik('tutup')), h('a', { class: 'bl', href: '/', 'aria-label': 'Kembali ke QCode' }, ik('rumah')), h('h2', {}, judul), satu ? null : h('small', {}, `${l.length} lembar`)), h('div', { class: 'ak' }, t('bagi', 'wa', 'Kirim PDF ke WA', 1), t('cetak', 'cetak', 'Cetak'), t('pdf', 'unduh', 'PDF'), satu ? t('gambar', 'gambar', 'Gambar') : null, bisaAcak ? h('button', { type: 'button', class: 'tb', onclick: () => { l.forEach((i) => { if (LEMBAR[i]?.acak) S.acak[i] = (S.acak[i] || 0) + 1; }); simpan(); lukis(); kabar('Soalnya sudah diganti baru.', 2000); } }, ik('acak'), 'Soal baru') : null), isi);
  lukis(); d.showModal(); d.scrollTop = 0; history.pushState({ lihat: 1 }, '');
}
$('#lihat').addEventListener('close', () => { document.body.append($('#kabar')); $('#lihat').replaceChildren(); gambarIsi(); if (history.state?.lihat) history.back(); });
addEventListener('popstate', () => { if ($('#lihat').open) $('#lihat').close(); });

app.replaceChildren(h('header', { class: 'atas' }, h('a', { class: 'bl', href: '/', 'aria-label': 'Kembali ke QCode' }, ik('kembali')), h('h1', {}, 'Lembar Belajar Anak'), h('span', { class: 'hs' }, ['kelinci', 'gajah', 'singa'].map((g) => lukisan(g)))),
  h('main', {}, h('div', { class: 'is' }, isian('anak', 'Nama anak', 'Misal Aisyah', 200), isian('bawah', 'Tulisan kecil di bawah lembar', 'Misal nama toko', 60)), h('nav', { class: 'kt', 'aria-label': 'Jenis lembar' }, chip('paket', 'Paket siap kirim', 'hadiah'), Object.entries(KATEGORI).map(([k, [n, g]]) => chip(k, n, g))), h('div', { id: 'isi' })),
  h('div', { id: 'bar', hidden: true }, h('span', { id: 'banyak' }), h('button', { type: 'button', class: 'tt', onclick: () => { S.pilih = []; simpan(); gambarIsi(); } }, 'Kosongkan'), h('button', { type: 'button', class: 'tu', onclick: () => buka(S.pilih.length > 1 ? ['sampul', ...S.pilih] : [...S.pilih], S.pilih.length > 1 ? 'Buku Belajarku' : namaLembar(S.pilih[0])) }, 'Lihat & kirim')));
await Promise.all(['600 20px Fredoka', '500 20px Fredoka'].map((f) => document.fonts.load(f))).catch(() => {});
gambarIsi(); $('.kt [aria-pressed=true]')?.scrollIntoView({ block: 'nearest', inline: 'center' });
