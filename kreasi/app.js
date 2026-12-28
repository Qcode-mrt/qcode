// Stiker Dinding & Buku: pilih desain, atur, lalu kirim, unduh, atau cetak.
import { h } from '../dokumen/lembar.js';
import { NAMA } from '../belajar/gambar.js';
import { gambar, pdf, cetak } from './ekspor.js';
await Promise.all(['600 20px Fredoka', '500 20px Fredoka', '500 20px "Playfair Display"', '400 20px "Great Vibes"'].map((f) => document.fonts.load(f))).catch(() => {});
document.fonts.load('700 20px Naskh', 'ب').catch(() => {});
const { GAYA } = await import('./poster.js');
const { STIKER, KELOMPOK, UKURAN, KALIMAT, susunStiker, pamerStiker } = await import('./stiker.js'), { SAMPUL, ISI, KERTAS, BUKU, susunBuku, lembarSampul } = await import('./buku.js');
const KUNCI = 'qcode-kreasi', $ = (s) => document.querySelector(s), app = $('#app'), MENU = { stiker: 'Stiker Dinding', poster: 'Poster Belajar', gambar: 'Buku Gambar', tulis: 'Buku Tulis' };
const S = { nama: '', kelas: '', sekolah: '', pelajaran: '', toko: '', kel: 'semua', jenis: 'stiker', atur: {}, ...(() => { try { return JSON.parse(localStorage.getItem(KUNCI)); } catch { return null; } })() };
if (MENU[location.hash.slice(1)]) S.jenis = location.hash.slice(1); if (!MENU[S.jenis]) S.jenis = 'stiker'; if (!KELOMPOK[S.kel]) S.kel = 'semua';
const buku = () => !!BUKU[S.jenis], kelompok = () => Object.entries(KELOMPOK).filter(([k]) => k.startsWith('p-') === (S.jenis === 'poster'));
const simpan = () => { try { localStorage.setItem(KUNCI, JSON.stringify(S)); } catch { /* penyimpanan penuh: tetap jalan */ } };
let tk; const kabar = (t, lama = 4200) => { const e = $('#kabar'), w = $('#lihat').open ? $('#lihat') : document.body; if (e.parentNode !== w) w.append(e); e.textContent = t; e.classList.add('ada'); clearTimeout(tk); tk = setTimeout(() => e.classList.remove('ada'), lama); };
const IK = { kembali: 'M15 5l-7 7 7 7', wa: 'M4 20l1.300-4A8 8 0 1 1 8.500 19zM9 9.500c.3 2.800 2.700 5 5.500 5.500', unduh: 'M12 4v11m-4.500-4L12 15.500 16.500 11M5 20h14', cetak: 'M7 9V4h10v5M7 17H4.500V9h15v8H17M7 14h10v6H7z', gambar: 'M4 5h16v14H4zM4 16l5-5 4 4 3-3 4 4', tutup: 'M6 6l12 12M18 6L6 18' };
const ik = (n) => h('i', { class: 'ik', html: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${IK[n]}"/></svg>` });
const mata = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { mata.unobserve(e.target); e.target.lukis(); } }), { rootMargin: '400px' });
const kertas = (buat, rasio) => { const e = h('span', { class: 'kr', style: rasio ? `aspect-ratio:${rasio}` : null }); e.lukis = () => { e.innerHTML = buat(); }; mata.observe(e); return e; };

/* Pilihan tiap desain disimpan terpisah; data anak dan toko dipakai bersama */
const opsi = (k) => ({ ukuran: '1', warna: 0, bahasa: 'satu', gaya: STIKER[k]?.gaya, utama: '', huruf: 'empat', tulisan: k === 'tulis-tipografi' ? 'Bismillah Sebelum Makan' : k === 'tulis-anak' ? `Kamar ${S.nama.trim() || 'Aisyah'}` : k === 'tulis-garishalus' ? 'Senyum, Salam, Sapa' : 'Rumahku Surgaku', kertas: 'a5', halaman: 32, kali: true, ...(BUKU[S.jenis] && { isi: BUKU[S.jenis].isi }), ...S.atur[k], nama: S.nama, kelas: S.kelas, sekolah: S.sekolah, pelajaran: S.pelajaran, toko: S.toko, jenis: S.jenis, judul: S.atur[k]?.judul?.trim() || BUKU[S.jenis]?.nama });
const ubah = (k, n, v) => { (S.atur[k] ||= {})[n] = v; simpan(); };
let jd; const nanti = (f) => { clearTimeout(jd); jd = setTimeout(f, 300); };
const isian = (l, nilai, p, pakai, x = {}) => { const e = h('input', { type: 'text', placeholder: p, maxlength: x.m || 60, autocomplete: 'off', list: x.list, oninput: () => pakai(e.value) }); e.value = nilai; return h('label', { class: x.k }, h('span', {}, l), e); };
const pilih = (l, nilai, o, pakai, k) => h('label', { class: k }, h('span', {}, l), h('select', { onchange: (e) => pakai(e.target.value) }, Object.entries(o).map(([v, n]) => h('option', { value: v, selected: v === String(nilai) }, n))));

/* ---------- galeri ---------- */
const kartu = (kunci, nama, ket, buat) => h('li', {}, h('button', { type: 'button', class: 'kb', onclick: () => buka(kunci) }, kertas(buat), h('strong', {}, nama), ket ? h('small', {}, ket) : null));
function gambarIsi() {
  mata.disconnect(); if (buku()) return $('#isi').replaceChildren(h('ul', { class: 'bk' }, Object.entries(SAMPUL).map(([k, s]) => { const id = `${S.jenis}-${k}`; return kartu(id, s[0], '3 warna', () => lembarSampul({ ...opsi(id), sampul: k, kali: false })); })));
  $('#isi').replaceChildren(...kelompok().filter(([k]) => S.kel === 'semua' || S.kel === k).flatMap(([k, n]) => [h('h2', {}, n), h('ul', { class: 'st' }, Object.entries(STIKER).filter(([, s]) => s.kel === k).map(([id, s]) => kartu(id, s.nama, s.ket, () => pamerStiker(id, opsi(id)))))]));
}
function halamanUtama() {
  const ada = buku(), data = (k, l, p) => isian(l, S[k], p, (v) => { S[k] = v; nanti(() => { simpan(); gambarIsi(); }); });
  app.replaceChildren(h('header', { class: 'atas' }, h('a', { class: 'bl', href: '/', 'aria-label': 'Kembali ke QCode' }, ik('kembali')), h('h1', {}, 'Stiker, Poster & Buku')),
    h('nav', { class: 'jn', 'aria-label': 'Jenis' }, Object.entries(MENU).map(([k, n]) => h('button', { type: 'button', 'aria-pressed': String(k === S.jenis), onclick: () => { S.jenis = k; S.kel = 'semua'; simpan(); history.replaceState(null, '', `#${k}`); halamanUtama(); } }, n))),
    h('main', {}, h('div', { class: 'is' }, data('nama', 'Nama anak', 'Misal Aisyah'), S.jenis === 'poster' ? data('toko', 'Nama toko di bawah', 'Boleh kosong') : null, ada ? [data('kelas', 'Kelas', 'Misal 1A'), data('sekolah', 'Sekolah', 'Misal SDN 1'), S.jenis === 'tulis' ? data('pelajaran', 'Pelajaran', 'Misal Matematika') : null, data('toko', 'Nama toko di belakang', 'Boleh kosong')] : null),
      ada ? null : h('nav', { class: 'kt', 'aria-label': 'Kelompok' }, Object.entries({ semua: 'Semua', ...Object.fromEntries(kelompok()) }).map(([k, n]) => h('button', { type: 'button', 'aria-pressed': String(k === S.kel), onclick: (e) => { S.kel = k; simpan(); e.currentTarget.parentNode.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b === e.currentTarget))); gambarIsi(); } }, n))), h('div', { id: 'isi' })));
  gambarIsi();
}

/* ---------- lihat, atur, kirim, cetak ---------- */
const unduh = (b, n) => { const u = URL.createObjectURL(b), a = h('a', { href: u, download: n }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 3e4); };
const bersih = (n) => n.replace(/[^\p{L}\p{N}]+/gu, ' ').trim(), lapor = (i, n) => { if (n > 2) kabar(`Menyiapkan lembar ${i} dari ${n}…`, 9e4); };
const AKSI = {
  bagi: async (r, n) => { const b = await pdf(r, lapor), f = new File([b], `${n}.pdf`, { type: b.type }); if (navigator.canShare?.({ files: [f] })) { try { await navigator.share({ files: [f] }); return kabar('Selesai.'); } catch (e) { if (e.name === 'AbortError') return kabar('Batal dikirim.'); } } unduh(b, f.name); kabar('PDF sudah diunduh. Lampirkan berkasnya di WhatsApp.'); },
  pdf: async (r, n) => { unduh(await pdf(r, lapor), `${n}.pdf`); kabar('PDF sudah diunduh.'); },
  gambar: async (r, n) => { const l = [...new Set(r.hal)]; if (l.length > 12) return kabar('Lebih dari 12 lembar. Pakai tombol PDF supaya jadi satu berkas.'); for (const [i, s] of l.entries()) { lapor(i + 1, l.length); unduh(await gambar(s, r.mm), `${n}${l.length > 1 ? ` ${i + 1}` : ''}.jpg`); } kabar('Gambar sudah diunduh.'); },
  cetak: async (r) => { cetak(r); },
};
async function kerja(b, k, r, n) { if (document.body.dataset.sibuk) return; document.body.dataset.sibuk = 1; b.classList.add('jalan'); try { await new Promise((ok) => setTimeout(ok, 30)); await AKSI[k](r, n); } catch (e) { console.error(e); kabar('Gagal membuat berkas. Coba sekali lagi, atau pakai tombol Cetak.'); } finally { delete document.body.dataset.sibuk; b.classList.remove('jalan'); } }
const pilihWarna = (k, daftar, lukis) => h('fieldset', { class: 'wr' }, h('legend', {}, 'Warna'), daftar.map((w, i) => h('button', { type: 'button', 'aria-label': `Warna ${i + 1}`, 'aria-pressed': String((S.atur[k]?.warna || 0) === i), onclick: (e) => { ubah(k, 'warna', i); e.currentTarget.parentNode.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b === e.currentTarget))); lukis(); } }, w.slice(0, 3).map((c) => h('i', { style: `background:${c}` })))));
function buka(k) {
  const d = $('#lihat'), buku = !STIKER[k], sampul = k.replace(/^(gambar|tulis)-/, ''), s = buku ? null : STIKER[k], nama = buku ? `${BUKU[S.jenis].nama} ${SAMPUL[sampul][0]}` : `${s.poster ? 'Poster' : 'Stiker'} ${s.nama}`, isi = h('div', { class: 'hl' }), catatan = h('p', { class: 'nt' }); let hasil;
  const berkas = () => bersih(`${nama} ${S.nama}`), t = (a, i, n, u) => h('button', { type: 'button', class: u ? 'tu' : 'tb', 'data-a': a, onclick: (e) => kerja(e.currentTarget, a, hasil, berkas()) }, ik(i), n);
  const lukis = () => {
    const o = opsi(k); mata.disconnect(); hasil = buku ? susunBuku({ ...o, sampul, halaman: +o.halaman }) : susunStiker(k, o); const { hal, mm } = hasil, rasio = `${mm[0]}/${mm[1]}`; isi.classList.toggle('lb', buku);
    if (buku) { const lembar = o.halaman / 4; isi.replaceChildren(...['Sampul luar (kiri belakang, kanan depan)', 'Sampul bagian dalam', `Isi buku, ${o.halaman} halaman`].map((x, i) => h('figure', {}, kertas(() => hal[i], rasio), h('figcaption', {}, x)))); catatan.textContent = `Cetak bolak-balik dengan pilihan "balik di sisi pendek": 1 lembar sampul (kertas tebal) dan ${lembar} lembar isi. Tumpuk, lipat di tengah, lalu staples.`; } else {
      isi.replaceChildren(...hal.map((x) => { const e = kertas(() => x, rasio); if (hal.length === 1) e.classList.add('satu'); return e; }));
      catatan.textContent = s.tinggi ? 'Empat lembar A4 disambung jadi 1 meter. Saat mencetak pilih ukuran asli (100%) supaya angka cm-nya benar.' : o.ukuran[0] === 'u' ? `Satu berkas ukuran besar, cocok dikirim ke tempat cetak${s.poster ? '' : ' stiker'}.` : s.poster ? `${hal.length} lembar A4${hal.length > 1 ? ', disambung jadi satu poster besar' : ''}. Kertas art paper 150 gram atau dilaminasi supaya awet.` : `${hal.length} lembar A4. Pakai kertas stiker vinyl supaya tahan air dan gampang dilepas.${s.kel === 'tema' || s.kel === 'huruf' ? ' Gunting mengikuti garis abu-abu.' : ''}`; }
  };
  const teks = (n, l, p, x) => isian(l, S.atur[k]?.[n] ?? opsi(k)[n], p, (v) => { ubah(k, n, v); nanti(lukis); }, x), anak = () => isian('Nama anak', S.nama, 'Misal Aisyah', (v) => { S.nama = v; simpan(); nanti(lukis); }), sel = (n, l, o, x) => pilih(l, opsi(k)[n], o, (v) => { ubah(k, n, v); lukis(); }, x), ada = (n) => s?.atur.includes(n);
  const atur = buku ? [teks('judul', 'Judul di sampul', BUKU[S.jenis].nama, { m: 40 }), pilihWarna(k, SAMPUL[sampul][1], lukis), sel('isi', 'Isi buku', Object.fromEntries([...Object.entries(ISI).filter(([, x]) => x[1] === S.jenis), ...Object.entries(ISI).filter(([, x]) => x[1] !== S.jenis)].map(([i, x]) => [i, x[0]])), 'pj'), sel('kertas', 'Ukuran buku', Object.fromEntries(Object.entries(KERTAS).map(([i, x]) => [i, x[0]])), 'pj'), sel('halaman', 'Jumlah halaman', Object.fromEntries([16, 20, 24, 32, 40, 48].map((n) => [n, `${n} halaman`]))), S.jenis === 'tulis' ? h('label', { class: 'ct' }, h('input', { type: 'checkbox', checked: opsi(k).kali, onchange: (e) => { ubah(k, 'kali', e.target.checked); lukis(); } }), 'Tabel perkalian di belakang') : null]
    : [ada('gaya') ? sel('gaya', 'Gaya', Object.fromEntries(Object.entries(GAYA).map(([i, x]) => [i, x.nama]))) : null, ada('bahasa') ? sel('bahasa', 'Bahasa', { satu: 'Indonesia', dua: 'Indonesia + Inggris' }) : null, ada('nama') ? anak() : null, ada('toko') ? isian('Nama toko', S.toko, 'Boleh kosong', (v) => { S.toko = v; simpan(); nanti(lukis); }) : null, ada('tulisan') ? teks('tulisan', 'Tulisan', 'Tulis bebas', { m: 80, k: 'pj', list: 'kalimat' }) : null, ada('tulisan') ? h('datalist', { id: 'kalimat' }, KALIMAT.map((x) => h('option', { value: x }))) : null, ada('utama') ? sel('utama', 'Gambar besarnya', Object.fromEntries(s.utama.map((g) => [g, NAMA[g]]))) : null, ada('ukuran') ? sel('ukuran', s.poster ? 'Ukuran poster' : 'Ukuran gambar besar', UKURAN, 'pj') : null, ada('huruf') ? sel('huruf', 'Besar huruf', { empat: '4 huruf per lembar', satu: '1 huruf per lembar' }) : null, ada('warna') ? pilihWarna(k, s.warna, lukis) : null];
  if (buku && S.atur[k]?.judul == null) atur[0].querySelector('input').value = BUKU[S.jenis].nama;
  d.replaceChildren(h('header', {}, h('button', { type: 'button', class: 'bl', 'aria-label': 'Tutup', onclick: () => d.close() }, ik('tutup')), h('h2', {}, nama)), h('div', { class: 'ak' }, t('bagi', 'wa', 'Kirim PDF ke WA', 1), t('cetak', 'cetak', 'Cetak'), t('pdf', 'unduh', 'PDF'), t('gambar', 'gambar', 'Gambar')), h('div', { class: 'at' }, atur), catatan, isi);
  d.showModal(); d.scrollTop = 0; lukis(); history.pushState({ lihat: 1 }, '');
}
$('#lihat').addEventListener('close', () => { clearTimeout(jd); document.body.append($('#kabar')); $('#lihat').replaceChildren(); halamanUtama(); if (history.state?.lihat) history.back(); });
addEventListener('popstate', () => { if ($('#lihat').open) $('#lihat').close(); });
halamanUtama();
