// Percetakan: rak produk, lalu satu meja kerja yang sama untuk semua produk.
import { h } from '../dokumen/lembar.js';
import { gambar, pdf, cetak } from '../kreasi/ekspor.js';
import { tempatCetak, namaKertas } from '../cetak/tempat.js';
import { muatFoto, simpanFoto, fotoKecil } from './simpanan.js';
await Promise.all(['600 20px Fredoka', '500 20px Fredoka', '500 20px "Playfair Display"', '400 20px "Great Vibes"', '400 20px Jost', '600 20px Jost', '500 20px Cinzel', '400 20px "DM Serif Display"', '500 20px "Barlow Condensed"', '700 20px "Barlow Condensed"', '400 20px Lora', '600 20px Lora', '800 20px Nunito', '600 20px "Albert Sans"', '800 20px "Albert Sans"'].map((f) => document.fonts.load(f)).concat(document.fonts.load('400 20px Amiri', 'ب'))).catch(() => {});
const { PRODUK, RAK } = await import('./daftar.js');
const KUNCI = 'qcode-percetakan', $ = (s) => document.querySelector(s), app = $('#app');
const S = (() => { try { return JSON.parse(localStorage.getItem(KUNCI)) || {}; } catch { return {}; } })(), FOTO = await muatFoto();
const simpan = () => { try { localStorage.setItem(KUNCI, JSON.stringify(S)); } catch { /* penyimpanan penuh: tetap jalan */ } };
let tk; const kabar = (t, lama = 4200) => { const e = $('#kabar'); e.textContent = t; e.classList.add('ada'); clearTimeout(tk); tk = setTimeout(() => e.classList.remove('ada'), lama); };
const IK = { toko: 'M4 10l1.500-5h13L20 10M4 10v9h16v-9M4 10h16M9 19v-5h6v5', kembali: 'M15 5l-7 7 7 7', wa: 'M4 20l1.300-4A8 8 0 1 1 8.500 19zM9 9.500c.3 2.800 2.700 5 5.500 5.500', unduh: 'M12 4v11m-4.500-4L12 15.500 16.500 11M5 20h14', cetak: 'M7 9V4h10v5M7 17H4.500V9h15v8H17M7 14h10v6H7z', gambar: 'M4 5h16v14H4zM4 16l5-5 4 4 3-3 4 4', tambah: 'M12 5v14M5 12h14', hitung: 'M6 3h12v18H6zM9 7h6M9 12h.01M12 12h.01M15 12h.01M9 16h.01M12 16h.01M15 16h.01', pesan: 'M5 5h14v11H10l-5 4z' };
const ik = (n) => h('i', { class: 'ik', html: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${IK[n]}"/></svg>` });
const mata = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { mata.unobserve(e.target); e.target.lukis(); } }), { rootMargin: '300px' });
/** Kertas yang baru digambar saat terlihat, supaya HP tidak berat. */
const kertas = (buat) => { const e = h('span', { class: 'kr' }); e.lukis = () => { const s = buat(), [, w, t] = /viewBox="0 0 ([\d.]+) ([\d.]+)"/.exec(s); e.style.aspectRatio = `${w}/${t}`; e.style.width = e.dataset.kotak ? `min(100%, calc(${e.dataset.kotak} * ${w / t}))` : '100%'; e.innerHTML = s; }; mata.observe(e); return e; };
const bawaan = (P) => Object.fromEntries(P.isian.map((f) => [f.k, f.d ?? '']));
export const opsi = (id) => { const P = PRODUK[id], o = { gaya: Object.keys(P.gaya)[0], warna: 0, ...bawaan(P), ...S[id] }; if (!P.gaya[o.gaya]) o.gaya = Object.keys(P.gaya)[0]; for (const f of P.isian) { if (f.t === 'foto') o[f.k] = FOTO[`${id}.${f.k}`]?.[0] || null; else if (f.t === 'fotos') o[f.k] = FOTO[`${id}.${f.k}`] || []; else if (f.t === 'pilih') { const l = typeof f.o === 'function' ? f.o(o) : f.o; if (!(o[f.k] in l)) o[f.k] = Object.keys(l)[0]; } } return o; };
/** Contoh isi dipakai di galeri selama kolomnya masih kosong. */
const pamer = (id, g, w) => { const P = PRODUK[id], o = opsi(id); for (const [k, v] of Object.entries(P.contoh || {})) if (!o[k]) o[k] = v; return P.pamer({ ...o, gaya: g ?? o.gaya, warna: w ?? (g && g !== o.gaya ? 0 : o.warna) }); };

/* ---------- unduh, kirim, cetak ---------- */
const unduh = (b, n) => { const u = URL.createObjectURL(b), a = h('a', { href: u, download: n }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 3e4); };
const lapor = (i, n) => { if (n > 2) kabar(`Menyiapkan lembar ${i} dari ${n}…`, 9e4); }, bersih = (n) => n.replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
const kirim = async (b, n, t) => { const f = new File([b], n, { type: b.type }); if (navigator.canShare?.({ files: [f] })) { try { await navigator.share({ files: [f] }); return kabar('Selesai.'); } catch (e) { if (e.name === 'AbortError') return kabar('Batal dikirim.'); } } unduh(b, n); kabar(t); };
const AKSI = {
  bagi: async (r, n) => (r.satuGambar ? kirim(await gambar(r.hal[0], r.mm), `${n}.jpg`, 'Gambar sudah diunduh. Lampirkan di WhatsApp.') : kirim(await pdf(r, lapor), `${n}.pdf`, 'PDF sudah diunduh. Lampirkan berkasnya di WhatsApp.')),
  pdf: async (r, n) => { unduh(await pdf(r, lapor), `${n}.pdf`); kabar('PDF sudah diunduh.'); },
  gambar: async (r, n) => { const l = [...new Set(r.hal)]; if (l.length > 14) return kabar('Lebih dari 14 lembar. Pakai tombol PDF supaya jadi satu berkas.'); for (const [i, s] of l.entries()) { lapor(i + 1, l.length); unduh(await gambar(s, r.mm), `${n}${l.length > 1 ? ` ${i + 1}` : ''}.jpg`); } kabar('Gambar sudah diunduh.'); },
  cetak: async (r) => cetak(r),
  toko: async (r, n) => { const l = r.hal.length; tempatCetak({ nama: n, rincian: [['Kertas', namaKertas(r.mm)], ['Isi file', `${l} halaman`]], catatan: r.catatan, buat: (lp) => pdf(r, lp, 1) }); },
};
let sibuk; async function kerja(b, k, r, n) { if (sibuk) return; sibuk = 1; b.classList.add('jalan'); try { await new Promise((ok) => setTimeout(ok, 30)); await AKSI[k](r, n); } catch (e) { console.error(e); kabar('Gagal membuat berkas. Coba sekali lagi, atau pakai tombol Cetak.'); } finally { sibuk = 0; b.classList.remove('jalan'); } }

/* ---------- rak produk ---------- */
const kepala = (n, balik) => h('header', { class: 'atas' }, balik ? h('button', { type: 'button', class: 'bl', 'aria-label': 'Semua produk', onclick: () => { location.hash = ''; } }, ik('kembali')) : h('a', { class: 'bl', href: '/', 'aria-label': 'Kembali ke QCode' }, ik('kembali')), h('h1', {}, n));
function rak() {
  document.title = 'Percetakan · QCode';
  app.replaceChildren(kepala('Percetakan'), h('main', {}, RAK.flatMap(([n, l]) => [h('h2', {}, n), h('ul', { class: 'rak' }, l.filter((id) => PRODUK[id]).map((id) => { const P = PRODUK[id], e = kertas(() => pamer(id)); e.dataset.kotak = 'var(--s,160px)'; return h('li', {}, h('button', { type: 'button', class: 'pr', onclick: () => { location.hash = id; } }, h('span', { class: 'meja' }, e), h('strong', {}, P.nama), h('small', {}, P.ket))); }))]),
    h('h2', {}, 'Untuk jualan'), h('div', { class: 'alat' }, h('a', { href: '#harga' }, ik('hitung'), h('span', {}, h('strong', {}, 'Kalkulator harga cetak'), h('small', {}, 'Hitung modal, harga jual, dan untung'))), h('a', { href: '/pesan/' }, ik('pesan'), h('span', {}, h('strong', {}, 'Halaman pesan'), h('small', {}, 'Bagikan ke pelanggan, pesanan masuk ke WA'))))));
}

/* ---------- meja kerja ---------- */
function meja(id) {
  const P = PRODUK[id], isi = h('div', { class: 'hl' }), nt = h('p', { class: 'nt' }), panel = h('div', { class: 'is' }), strip = h('div', { class: 'gy', role: 'group', 'aria-label': 'Desain' }); let hasil, jd, jg;
  document.title = `${P.nama} · QCode`;
  const lukis = () => { const o = opsi(id); try { hasil = P.buat(o); } catch (e) { console.error(e); return kabar('Ada isian yang belum bisa dibaca. Periksa lagi.'); } const { hal, mm } = hasil, u = [...new Set(hal)], tampil = u.slice(0, hasil.tampil || 40); isi.classList.toggle('satu', tampil.length === 1); isi.classList.toggle('gulir', tampil.length > 1); isi.style.setProperty('--mx', mm[1] > mm[0] ? '520px' : '900px'); const geser = isi.scrollLeft; isi.replaceChildren(...tampil.map((s, i) => h('figure', {}, kertas(() => s), hasil.nama?.[i] ? h('figcaption', {}, hasil.nama[i]) : null))); isi.scrollLeft = geser; nt.replaceChildren(h('b', {}, `${hal.length} lembar. `), hasil.catatan || '', hasil.sumber ? h('span', {}, h('br'), hasil.sumber) : ''); };
  const galeri = () => { const x = strip.scrollLeft, o = opsi(id); strip.replaceChildren(...Object.entries(P.gaya).map(([g, v]) => { const e = kertas(() => pamer(id, g)); e.dataset.kotak = '126px'; return h('button', { type: 'button', 'aria-pressed': String(g === o.gaya), onclick: () => { S[id] = { ...S[id], gaya: g, warna: 0 }; simpan(); strip.querySelectorAll('button').forEach((b, i) => b.setAttribute('aria-pressed', String(Object.keys(P.gaya)[i] === g))); if (P.gantiGaya) Object.assign(S[id], P.gantiGaya(g, S[id])); form(); lukis(); } }, h('span', { class: 'ld' }, e), v.nama); })); strip.scrollLeft = x; };
  const nanti = () => { clearTimeout(jd); clearTimeout(jg); jd = setTimeout(lukis, 320); jg = setTimeout(galeri, 1800); };
  const ubah = (k, v, langsung) => { S[id] = { ...S[id], [k]: v }; simpan(); if (langsung) { form(); lukis(); clearTimeout(jg); jg = setTimeout(galeri, 600); } else nanti(); };
  const foto = (f) => { const k = `${id}.${f.k}`, l = FOTO[k] || [], n = f.t === 'fotos' ? f.n || 12 : 1; const tulis = async (z) => { FOTO[k] = z; await simpanFoto(k, z); ubah('_', Date.now(), 1); }; return h('div', { class: `ft ${f.pj ? 'pj' : ''}` }, h('span', {}, f.l), h('div', { class: 'fl' }, l.map((x, i) => h('button', { type: 'button', 'aria-label': `Hapus foto ${i + 1}`, title: 'Hapus', onclick: () => tulis(l.filter((_, j) => j !== i)) }, h('img', { src: x.src, alt: '' }))), l.length < n ? h('label', { title: 'Ambil foto' }, ik('tambah'), h('input', { type: 'file', accept: 'image/*', multiple: n > 1, class: 'sr', 'aria-label': f.l, onchange: async (e) => { const b = [...l]; for (const x of [...e.target.files].slice(0, n - l.length)) { try { b.push(await fotoKecil(x, f.besar || (n > 1 ? 1500 : 1800))); } catch { kabar('Foto tidak bisa dibaca. Pakai JPG atau PNG.'); } } tulis(b); } })) : null)); };
  const kolom = (f) => {
    const o = opsi(id); if (f.if && !f.if(o)) return null; if (f.t === 'foto' || f.t === 'fotos') return foto(f);
    if (f.t === 'cek') return h('label', { class: 'ct' }, h('input', { type: 'checkbox', checked: !!o[f.k], onchange: (e) => ubah(f.k, e.target.checked, 1) }), f.l);
    const k = f.pj || f.t === 'area' ? 'pj' : null; if (f.t === 'pilih') { const l = typeof f.o === 'function' ? f.o(o) : f.o; return h('label', { class: k }, h('span', {}, f.l), h('select', { onchange: (e) => ubah(f.k, e.target.value, 1) }, Object.entries(l).map(([v, n]) => h('option', { value: v, selected: v === String(o[f.k]) }, n)))); }
    const e = f.t === 'area' ? h('textarea', { placeholder: f.p, maxlength: f.m || 4000, oninput: () => ubah(f.k, e.value) }) : h('input', { type: f.t === 'angka' ? 'number' : 'text', inputmode: f.t === 'angka' ? 'numeric' : null, placeholder: f.p, maxlength: f.m || 90, autocomplete: 'off', oninput: () => ubah(f.k, e.value) }); e.value = o[f.k] ?? ''; return h('label', { class: k }, h('span', {}, f.l), e);
  };
  const form = () => { const o = opsi(id), w = P.gaya[o.gaya].warna; panel.replaceChildren(...[w?.length > 1 ? h('fieldset', { class: 'wr' }, h('legend', {}, 'Warna'), w.map((c, i) => h('button', { type: 'button', 'aria-label': `Warna ${i + 1}`, 'aria-pressed': String(i === +o.warna), onclick: () => ubah('warna', i, 1) }, (P.contohWarna ? P.contohWarna(c) : [c[0], c[2], c[3]]).map((z) => h('i', { style: `background:${z}` }))))) : null, ...P.isian.map(kolom)].filter(Boolean)); };
  const t = (a, i, n, u) => h('button', { type: 'button', class: u ? 'tu' : 'tb', 'data-a': a, onclick: (e) => { clearTimeout(jd); lukis(); kerja(e.currentTarget, a, hasil, bersih(`${P.nama} ${P.berkas?.(opsi(id)) || ''}`)); } }, ik(i), n);
  app.replaceChildren(kepala(P.nama, 1), strip, h('div', { class: 'kj' }, panel, h('section', { class: 'hs' }, h('div', { class: 'ak' }, t('bagi', 'wa', 'Kirim ke WA', 1), t('cetak', 'cetak', 'Cetak'), t('pdf', 'unduh', 'PDF'), t('gambar', 'gambar', 'Gambar'), t('toko', 'toko', 'Bawa ke tempat cetak')), nt, isi)));
  galeri(); form(); lukis();
  P.siap?.().then(() => { if (location.hash.slice(1) === id) { lukis(); galeri(); } }).catch(() => kabar('Teks belum termuat. Periksa internet lalu muat ulang.'));
}
async function rute() { mata.disconnect(); scrollTo(0, 0); const r = location.hash.slice(1); if (r === 'harga') { const { harga } = await import('./hitung.js'); document.title = 'Kalkulator harga · QCode'; const e = harga(h, kabar); app.replaceChildren(kepala('Kalkulator harga cetak', 1), e); } else if (PRODUK[r]) meja(r); else rak(); }
addEventListener('hashchange', rute); rute();
