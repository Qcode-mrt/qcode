// Poster peringatan: pilih contoh, ubah kata, gambar, latar, warna, lalu cetak. Semua dikerjakan di HP sendiri.
import { h } from '../dokumen/lembar.js';
import { gambar, pdf, cetak } from '../kreasi/ekspor.js';
import { tempatCetak, namaKertas } from '../cetak/tempat.js';
import { fotoKecil } from '../percetakan/simpanan.js';
import { IKON } from './ikon.js';
import { BAGIAN, ISI, JENIS, kataJenis, LATAR, WARNA } from './isi.js';
import { GAYA, buat, susun } from './gaya.js';

const app = document.querySelector('#app'), KM = 'qcode-rambu-merek', $ = (q) => document.querySelector(q);
let tk; const kabar = (t) => { const e = $('#kabar'); e.textContent = t; e.classList.add('ada'); clearTimeout(tk); tk = setTimeout(() => e.classList.remove('ada'), 3500); };
const M = (() => { try { return JSON.parse(localStorage.getItem(KM)) || {}; } catch { return {}; } })(), simpanMerek = () => { try { localStorage.setItem(KM, JSON.stringify(M)); } catch { /* penyimpanan penuh: cukup untuk sekarang */ } };
// [nama, lebar, tinggi, kertas cetak, kolom, baris] untuk posisi tegak
const UK = { a4: ['A4', 210, 297], a3: ['A3', 297, 420], a5: ['A5, isi 2', 148.5, 210, [297, 210], 2, 1], a6: ['A6, isi 4', 105, 148.5, [210, 297], 2, 2] };
const POLA = Object.keys(GAYA), PW = Object.keys(WARNA), PL = Object.keys(LATAR), COCOK = { awas: ['kuning', 'hitam', 'oranye', 'krem'], larang: ['merah', 'putih', 'krem', 'hitam'], wajib: ['biru', 'putih', 'tosca', 'kuning'], darurat: ['hijau', 'mint', 'putih', 'hitam'], api: ['merah', 'hitam', 'oranye', 'kuning'], ingat: ['tosca', 'krem', 'ungu', 'mint', 'pink', 'oranye', 'hijau'] };
const dasar = () => ({ nama: M.nama || '', logo: M.logo || '', logoR: M.logoR || 1, redup: 55, uk: 'a4', arah: 0 });
/** Poster contoh ke-i; gaya dan warnanya dibuat bergantian supaya tidak seragam. */
function contoh(i, geser = 0) { const [ikon, jenis, judul, isi] = ISI[i], n = i + geser, w = COCOK[jenis], g = POLA[n % POLA.length]; return { ...dasar(), ikon, jenis, label: g !== 'rambu' && judul.toUpperCase().startsWith(JENIS[jenis][1].split(' ')[0]) ? '' : kataJenis(jenis, judul), judul, isi, gaya: g, warna: w[(Math.floor(n / 3) + i) % w.length], latar: g === 'komik' ? 'sinar' : ['polos', 'gudang', 'gradasi', 'garis', 'kantor', 'titik', 'pabrik', 'polos', 'kotak', 'ombak', 'bata'][(n * 3) % 11] }; }
const mm = (S) => { const [, l, t] = UK[S.uk]; return S.arah ? [t, l] : [l, t]; };

/* ---------- galeri ---------- */
let bagian = 'semua', cari = '', putar = 0, lihat; const siap = Promise.all(['QAnton', 'QBangers', '800 20px QBrico', 'QCaveat', 'QLilita', '800 20px QUnbound', 'QSerif', '700 20px QBarlow'].map((f) => document.fonts.load(/px/.test(f) ? f : `20px ${f}`))).catch(() => {});
const cocok = () => ISI.map((x, i) => i).filter((i) => (bagian === 'semua' || ISI[i][4] === bagian) && (!cari || ISI[i].slice(2, 4).join(' ').toLowerCase().includes(cari)));
function galeri() {
  const kisi = h('div', { class: 'kisi' }), cip = h('div', { class: 'cip', role: 'group', 'aria-label': 'Bagian' }, Object.entries({ semua: 'Semua', ...BAGIAN }).map(([k, n]) => h('button', { type: 'button', 'data-k': k, onclick: () => { bagian = k; isiKisi(); } }, n))), semua = h('button', { type: 'button', class: 'b', onclick: () => sekaligus(semua) }), lain = h('button', { type: 'button', class: 'b', onclick: () => { putar += 1; isiKisi(); } }, 'Ganti gayanya');
  const nama = h('input', { type: 'text', maxlength: 60, placeholder: 'Nama perusahaan (boleh kosong)', 'aria-label': 'Nama perusahaan', oninput: () => { M.nama = nama.value; simpanMerek(); clearTimeout(nama.j); nama.j = setTimeout(isiKisi, 400); } }); nama.value = M.nama || ''; const q = h('input', { type: 'search', placeholder: 'Cari, misalnya helm', 'aria-label': 'Cari poster', oninput: () => { cari = q.value.trim().toLowerCase(); isiKisi(); } }); q.value = cari;
  function isiKisi() {
    for (const b of cip.children) b.setAttribute('aria-pressed', String(b.dataset.k === bagian)); lihat?.disconnect(); lihat = new IntersectionObserver((es) => es.forEach((e) => { if (!e.isIntersecting) return; lihat.unobserve(e.target); e.target.innerHTML = buat(contoh(+e.target.dataset.i, putar), [210, 297]); }), { rootMargin: '400px' });
    const L = cocok(); semua.textContent = `Unduh ${L.length} poster ini jadi PDF`; semua.hidden = lain.hidden = !L.length;
    kisi.replaceChildren(...L.map((i) => { const b = h('button', { type: 'button', 'data-i': i, 'aria-label': ISI[i][2], onclick: () => sunting(contoh(i, putar)) }); lihat.observe(b); return b; })); if (!L.length) kisi.append(h('p', { class: 'kosong', style: 'grid-column:1/-1' }, 'Belum ada contohnya. ', h('button', { type: 'button', class: 'b', onclick: () => sunting({ ...contoh(ISI.length - 1), judul: cari ? cari[0].toUpperCase() + cari.slice(1) : 'Judul', isi: '' }) }, 'Bikin sendiri')));
  }
  app.replaceChildren(h('header', { class: 'at' }, h('a', { href: '../poster/' }, '← Studio Poster'), h('h1', {}, 'Poster peringatan'), h('div', { class: 'mrk' }, nama, h('button', { type: 'button', class: 'b', onclick: async (e) => { const b = e.currentTarget; if (M.logo) { M.logo = ''; simpanMerek(); b.textContent = 'Pasang logo'; return isiKisi(); } if (await pasangLogo()) { b.textContent = 'Lepas logo'; isiKisi(); } } }, M.logo ? 'Lepas logo' : 'Pasang logo'))), h('main', { class: 'gl' }, q, h('div', { style: 'height:12px' }), cip, h('div', { class: 'br satu' }, lain, semua), kisi)); isiKisi();
}
async function sekaligus(b) { const n = b.textContent; b.disabled = true; try { unduh(await pdf({ hal: cocok().map((i) => buat(contoh(i, putar), [210, 297])), mm: [210, 297] }, (i, j) => { b.textContent = `Menyiapkan ${i} dari ${j}…`; }), `Poster Peringatan ${BAGIAN[bagian] || 'Lengkap'}.pdf`); kabar('PDF sudah diunduh'); } catch (e) { console.error(e); kabar('PDF gagal dibuat. Coba pilih satu bagian saja.'); } finally { b.disabled = false; b.textContent = n; } }

const pilihBerkas = () => new Promise((r) => { const i = h('input', { type: 'file', accept: 'image/*' }); i.onchange = () => r(i.files[0]); i.oncancel = () => r(null); i.click(); });
const ukuran = async (src) => { const g = new Image(); g.src = src; await g.decode(); return g.width / g.height; };
async function pasangLogo() { const f = await pilihBerkas(); if (!f) return false; try { const { src } = await fotoKecil(f, 500); M.logo = src; M.logoR = await ukuran(src); simpanMerek(); return true; } catch { kabar('Gambar ini tidak bisa dibuka'); return false; } }
function unduh(b, n) { const a = h('a', { href: URL.createObjectURL(b), download: n }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 60000); }

/* ---------- ubah ---------- */
let S, tab = 'kata';
function sunting(s, lanjut) {
  S = s; lihat?.disconnect(); if (!lanjut) { tab = 'kata'; if (!history.state?.ubah) history.pushState({ ubah: 1 }, ''); }
  const pm = h('div', { class: 'pm', role: 'img', 'aria-label': 'Pratinjau poster' }), pn = h('div', { class: 'pn' }), lukis = () => { const [l, t] = mm(S); pm.innerHTML = buat(S, [l, t]); pm.style.setProperty('--r', l / t); };
  const set = (x, ulang = 1) => { Object.assign(S, x); lukis(); if (ulang) isi(); };
  const teks = (k, n, baris, maks) => { const e = h(baris ? 'textarea' : 'input', { id: `t-${k}`, type: baris ? null : 'text', rows: baris, maxlength: maks, oninput: () => { set({ [k]: e.value }, 0); if (k === 'nama') { M.nama = e.value; simpanMerek(); } } }); e.value = S[k] || ''; return [h('label', { for: `t-${k}` }, n), e]; };
  const mini = (x, n, tekan) => { const b = h('button', { type: 'button', 'aria-pressed': String(tekan), html: buat({ ...S, ...x }, mm(S)), onclick: () => set(x) }); b.append(n); return b; };
  const PN = {
    kata: () => [teks('label', 'Kata di atas', 0, 24), teks('judul', 'Judul', 2, 80), teks('isi', 'Kalimat', 3, 220), teks('nama', 'Nama perusahaan', 0, 60), h('div', { class: 'br', style: 'margin-top:12px' }, h('button', { type: 'button', class: 'b', onclick: async () => { if (await pasangLogo()) set({ logo: M.logo, logoR: M.logoR }); } }, S.logo ? 'Ganti logo' : 'Pasang logo'), S.logo && h('button', { type: 'button', class: 'b', onclick: () => { M.logo = ''; simpanMerek(); set({ logo: '' }); } }, 'Lepas logo'))],
    latar: () => [h('div', { class: 'br' }, h('button', { type: 'button', class: 'b u', onclick: async () => { const f = await pilihBerkas(); if (!f) return; try { const { src } = await fotoKecil(f, 1800); set({ foto: src, latar: 'foto' }); } catch { kabar('Foto ini tidak bisa dibuka'); } } }, S.foto ? 'Ganti foto' : 'Pakai foto sendiri'), S.foto && S.latar !== 'foto' && h('button', { type: 'button', class: 'b', onclick: () => set({ latar: 'foto' }) }, 'Pasang lagi fotonya')),
      S.latar === 'foto' && (() => { const r = h('input', { type: 'range', min: 0, max: 90, value: S.redup, id: 'rdp', oninput: () => set({ redup: +r.value }, 0) }); return [h('label', { for: 'rdp' }, 'Lapisan warna di atas foto'), r]; })(), h('h2', {}, 'Latar gambar'), h('div', { class: 'ps' }, PL.map((k) => mini({ latar: k }, LATAR[k], S.latar === k)))],
    warna: () => [h('div', { class: 'wr' }, PW.map((k) => h('button', { type: 'button', 'aria-label': k, 'aria-pressed': String(S.warna === k), style: `background:linear-gradient(135deg,${WARNA[k][0]} 62%,${WARNA[k][2]} 62%)`, onclick: () => set({ warna: k }) })))],
    gambar: () => [h('h2', {}, 'Bentuk rambu'), h('div', { class: 'cip' }, Object.entries(JENIS).map(([k, [n]]) => h('button', { type: 'button', 'aria-pressed': String(S.jenis === k), onclick: () => set({ jenis: k, ...((S.label === 'LARANGAN' || Object.values(JENIS).some((j) => j[1] === S.label)) && { label: kataJenis(k, S.judul) }) }) }, k === 'ingat' ? 'Tanpa rambu' : n))), h('h2', {}, 'Gambar'), h('div', { class: 'ik' }, h('button', { type: 'button', 'aria-pressed': String(S.ikon === 'tanpa'), onclick: () => set({ ikon: 'tanpa' }) }, 'Kosong'), Object.keys(IKON).map((k) => h('button', { type: 'button', 'aria-label': k, 'aria-pressed': String(S.ikon === k), html: `<svg viewBox="0 0 200 200">${IKON[k]('#17130a', '#fff')}</svg>`, onclick: () => set({ ikon: k }) })))],
    gaya: () => [h('div', { class: 'ps' }, POLA.map((k) => mini({ gaya: k }, GAYA[k].nama, S.gaya === k)))],
    ukuran: () => [h('h2', {}, 'Kertas'), h('div', { class: 'cip' }, Object.entries(UK).map(([k, [n]]) => h('button', { type: 'button', 'aria-pressed': String(S.uk === k), onclick: () => set({ uk: k }) }, n))), h('h2', {}, 'Posisi'), h('div', { class: 'cip' }, ['Tegak', 'Melebar'].map((n, i) => h('button', { type: 'button', 'aria-pressed': String(+S.arah === i), onclick: () => set({ arah: i }) }, n)))],
  };
  const tb = h('div', { class: 'tb', role: 'group', 'aria-label': 'Yang diubah' }, [['kata', 'Kata'], ['gaya', 'Gaya'], ['latar', 'Latar'], ['warna', 'Warna'], ['gambar', 'Gambar'], ['ukuran', 'Ukuran']].map(([k, n]) => h('button', { type: 'button', 'data-k': k, onclick: () => { tab = k; isi(); } }, n)));
  const isi = () => { for (const b of tb.children) b.setAttribute('aria-pressed', String(b.dataset.k === tab)); const g = pn.querySelector('.cip')?.scrollLeft; pn.replaceChildren(tb, ...PN[tab]().flat(3).filter(Boolean)); if (g) { const c = pn.querySelector('.cip'); if (c) c.scrollLeft = g; } };
  const judul = () => (S.judul || 'Poster').replace(/[^\p{L}\p{N} ]+/gu, ' ').replace(/\s+/g, ' ').trim().slice(0, 50) || 'Poster';
  const hasil = () => { const [, , , kt, kol, br] = UK[S.uk], m = mm(S); if (!kt) return { hal: [buat(S, m)], mm: m }; const k = S.arah ? [kt[1], kt[0]] : kt; return { hal: [susun(buat(S, m), m, k, S.arah ? br : kol, S.arah ? kol : br)], mm: k }; };
  const jalan = (f) => async (e) => { const b = e.currentTarget, n = b.textContent; b.disabled = true; b.textContent = 'Tunggu…'; try { await f(); } catch (x) { if (x.name !== 'AbortError') { console.error(x); kabar('Belum berhasil. Coba sekali lagi.'); } } finally { b.disabled = false; b.textContent = n; } };
  const tbl = (n, c, f) => h('button', { type: 'button', class: c, onclick: jalan(f) }, n);
  app.replaceChildren(h('div', { class: 'sn' }, h('div', { class: 'hd' }, h('button', { type: 'button', class: 'b', onclick: () => history.back() }, '← Contoh lain'), h('button', { type: 'button', class: 'b', onclick: () => set({ gaya: POLA[(POLA.indexOf(S.gaya) + 1 + Math.floor(Math.random() * (POLA.length - 1))) % POLA.length], warna: PW[Math.floor(Math.random() * PW.length)], ...(S.latar !== 'foto' && { latar: PL[Math.floor(Math.random() * PL.length)] }) }) }, 'Acak')), pm, pn,
    h('div', { class: 'ak' }, tbl('PDF', 'b u', async () => { unduh(await pdf(hasil(), null, 1), `${judul()}.pdf`); kabar('PDF sudah diunduh'); }), tbl('Kirim', 'b', async () => { const b = await gambar(buat(S, mm(S)), mm(S)), f = new File([b], `${judul()}.jpg`, { type: 'image/jpeg' }); if (navigator.canShare?.({ files: [f] })) await navigator.share({ files: [f] }); else { unduh(b, f.name); kabar('Gambarnya sudah diunduh'); } }), tbl('Cetak', 'b', () => cetak(hasil())), tbl('Ke percetakan', 'b', async () => { const r = hasil(); tempatCetak({ nama: judul(), rincian: [['Kertas', namaKertas(r.mm)], ['Isi file', '1 halaman']], catatan: 'Untuk dipasang di luar atau tempat basah, minta dilaminasi.', buat: (l) => pdf(r, l, 1) }); }))));
  lukis(); isi(); scrollTo(0, 0);
}
addEventListener('popstate', () => { if (S) { S = null; galeri(); } });
if (history.state?.ubah) history.replaceState(null, '');
await siap; galeri();
