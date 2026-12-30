// Label menu minuman: pilih menu, isi harga, jadi satu lembar siap cetak dan potong.
import { h } from '../dokumen/lembar.js';
import { Desain, muat, kanvas, siapHuruf } from './mesin.js';
import { GEROBAK, MINUMAN, cariMinuman } from './gerobak.js';

const $ = (s) => document.querySelector(s), app = $('#app'), KUNCI = 'qcode-label-es', MM = [210, 297], TEPI = 6;
let tk; const kabar = (t, lama = 4500) => { const e = $('#kabar'); e.textContent = t; e.classList.add('ada'); clearTimeout(tk); tk = setTimeout(() => e.classList.remove('ada'), lama); };
const IK = { kembali: 'M15 5l-7 7 7 7', hapus: 'M6 6l12 12M18 6L6 18', unduh: 'M12 4v11M7 11l5 5 5-5M5 20h14', cetak: 'M7 9V4h10v5M7 17H4v-7h16v7h-3M7 14h10v6H7z', kirim: 'M21 4L10 15M21 4l-7 17-4-6-6-4z' };
const ik = (n) => h('i', { class: 'ik', html: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${IK[n]}"/></svg>` });
// kol x baris per lembar A4; stiker bulat selalu persegi
const ISI = { besar: ['Besar', 2, 2], sedang: ['Sedang', 3, 3], kecil: ['Kecil', 4, 4], poster: ['Satu lembar', 1, 1] }, GAYA = { label: 'Label', lucu: 'Ceria', segar: 'Es batu', bulat: 'Bulat' };
const AWAL = { gaya: 'label', isi: 'sedang', nama: '', menu: ['es-teh', 'es-jeruk', 'es-lemontea', 'es-coklat', 'es-taro', 'es-thaitea', 'es-matcha', 'es-cappuccino', 'es-milktea'].map((id) => ({ id, nama: MINUMAN[id][0], harga: '5000' })) };
const S = (() => { try { const s = JSON.parse(localStorage.getItem(KUNCI)); return s && Array.isArray(s.menu) && GAYA[s.gaya] && ISI[s.isi] ? { ...AWAL, ...s, menu: s.menu.filter((m) => MINUMAN[m.id]).slice(0, 64) } : structuredClone(AWAL); } catch { return structuredClone(AWAL); } })();
const simpan = () => { try { localStorage.setItem(KUNCI, JSON.stringify(S)); } catch { /* penyimpanan penuh */ } };
const peta = new Map(), gambar = (n) => { if (!peta.has(n)) peta.set(n, muat(`benda/${n}.webp`).catch(() => { peta.delete(n); return null; })); return peta.get(n); };

const susunan = () => { const [, a, b] = ISI[S.isi]; return S.gaya === 'bulat' ? { kol: a, br: a === 1 ? 1 : Math.floor((MM[1] - TEPI * 2) / ((MM[0] - TEPI * 2) / a)) } : { kol: a, br: b }; };
async function satu(m, gaya, lebar, rasio) {
  const c = kanvas(lebar, lebar * rasio), d = new Desain(c, 1080 * rasio, { nama: S.nama, judul: m.nama, harga: m.harga, label: '', sub: m.harga ? '' : 'Segar', geser: {}, potong: true, daftar: '' }, { benda: await gambar(m.id), esbatu: await gambar('esbatu') });
  GEROBAK[gaya].gambar(d, GEROBAK[gaya].warna[MINUMAN[m.id][2]]); return c;
}
/** Semua lembar A4; dpi 60 untuk pratinjau, 300 untuk cetak. */
async function lembar(dpi) {
  await siapHuruf(); const { kol, br } = susunan(), k = dpi / 25.4, w = (MM[0] - TEPI * 2) / kol, t = S.gaya === 'bulat' ? w : (MM[1] - TEPI * 2) / br, sela = 1.2, rasio = (t - sela * 2) / (w - sela * 2), hasil = [], n = kol * br, L = S.menu.filter((m) => m.nama.trim()); if (!L.length) return [];
  for (let p = 0; p < L.length; p += n) {
    const c = kanvas(MM[0] * k, MM[1] * k), g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.imageSmoothingQuality = 'high'; const y0 = TEPI + (MM[1] - TEPI * 2 - t * br) / 2;
    for (let i = 0; i < n && p + i < L.length; i++) { const x = TEPI + (i % kol) * w, y = y0 + Math.floor(i / kol) * t, s = await satu(L[p + i], S.gaya, Math.round((w - sela * 2) * k), rasio); g.drawImage(s, (x + sela) * k, (y + sela) * k, (w - sela * 2) * k, (t - sela * 2) * k); }
    // garis potong tipis di antara label
    g.strokeStyle = '#b9b2a6'; g.lineWidth = Math.max(1, .15 * k); g.setLineDash([1.2 * k, 1.2 * k]); g.beginPath(); for (let i = 0; i <= kol; i++) { g.moveTo((TEPI + i * w) * k, y0 * k); g.lineTo((TEPI + i * w) * k, (y0 + t * br) * k); } for (let j = 0; j <= br; j++) { g.moveTo(TEPI * k, (y0 + j * t) * k); g.lineTo((MM[0] - TEPI) * k, (y0 + j * t) * k); } if (n > 1) g.stroke(); hasil.push(c);
  }
  return hasil;
}

const lbr = h('div', { class: 'lbr', 'aria-label': 'Pratinjau lembar cetak' }), info = h('p', { class: 'redup' }), daftar = h('ul', { class: 'mn' }), rakGaya = h('div', { class: 'gy', role: 'group', 'aria-label': 'Desain label' }), rakIsi = h('div', { class: 'plh', role: 'group', 'aria-label': 'Ukuran label' });
let giliran = 0, jam; const segar = (tunda = 0) => { simpan(); clearTimeout(jam); jam = setTimeout(async () => { const n = ++giliran, L = await lembar(110); if (n !== giliran) return; lbr.replaceChildren(...L); const { kol, br } = susunan(); info.textContent = L.length ? `${L.length} lembar A4, ${kol * br} label per lembar. Garis putus-putus itu garis potong.` : 'Tambah menu dulu, nanti lembarnya muncul di sini.'; }, tunda); };

function isiDaftar() {
  daftar.replaceChildren(...S.menu.map((m, i) => { const im = h('img', { src: `benda/${m.id}.webp`, alt: '' }), nm = h('input', { maxlength: 24, 'aria-label': 'Nama menu', oninput: () => { m.nama = nm.value; segar(350); } }), hg = h('input', { maxlength: 14, 'aria-label': `Harga ${m.nama}`, placeholder: 'Harga', oninput: () => { m.harga = hg.value; segar(350); } }); nm.value = m.nama; hg.value = m.harga;
    return h('li', {}, h('button', { type: 'button', class: 'gb', 'aria-label': `Ganti gambar ${m.nama}`, title: 'Ganti gambar', onclick: () => pilih((id) => { m.id = id; isiDaftar(); segar(); }) }, im), nm, hg, h('button', { type: 'button', class: 'hp', 'aria-label': `Hapus ${m.nama}`, onclick: () => { S.menu.splice(i, 1); isiDaftar(); segar(); } }, ik('hapus'))); }));
}
function pilih(ok) {
  const d = h('dialog', { class: 'dlg', 'aria-label': 'Pilih gambar minuman', onclose: () => d.remove(), onclick: (e) => { if (e.target === d) d.close(); } }, h('div', { class: 'kepala' }, h('h2', {}, 'Pilih minuman'), h('button', { type: 'button', class: 'tb bulat polos', 'aria-label': 'Tutup', onclick: () => d.close() }, ik('hapus'))), h('div', { class: 'pg' }, Object.entries(MINUMAN).map(([id, [n]]) => h('button', { type: 'button', onclick: () => { d.close(); ok(id); } }, h('img', { src: `benda/${id}.webp`, alt: '', loading: 'lazy' }), n)))); document.body.append(d); d.showModal();
}
async function isiGaya() { rakGaya.replaceChildren(...Object.entries(GAYA).map(([id, n]) => h('button', { type: 'button', 'data-g': id, 'aria-pressed': String(S.gaya === id), onclick: () => { S.gaya = id; for (const b of rakGaya.children) b.setAttribute('aria-pressed', String(b.dataset.g === id)); segar(); } }, n))); await siapHuruf(); for (const b of rakGaya.children) b.prepend(await satu({ id: 'es-jeruk', nama: 'Es Jeruk', harga: '5000' }, b.dataset.g, 240, b.dataset.g === 'bulat' ? 1.43 : 1.43)); }
const isiIsi = () => rakIsi.replaceChildren(...Object.entries(ISI).map(([id, [n]]) => h('button', { type: 'button', 'aria-pressed': String(S.isi === id), onclick: () => { S.isi = id; isiIsi(); segar(); } }, n)));

const keBlob = (c) => new Promise((ya, tidak) => c.toBlob((b) => b ? ya(b) : tidak(Error('Gambarnya gagal dibuat. Tutup aplikasi lain lalu coba lagi.')), 'image/jpeg', .92));
const unduh = (f) => { const u = URL.createObjectURL(f), a = h('a', { href: u, download: f.name }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 6e4); };
const jalan = (f) => async (e) => { const b = e.currentTarget; if (b.disabled) return; b.disabled = true; b.classList.add('sibuk'); try { await f(); } catch (x) { if (x.name !== 'AbortError') kabar(x.message || 'Gagal. Coba lagi.'); } finally { b.disabled = false; b.classList.remove('sibuk'); } };
async function berkasPdf() { kabar('Menyiapkan lembar cetak…', 60000); const L = await lembar(300); if (!L.length) throw Error('Tambah menu dulu.'); const { pdf } = await import('../cetak/ekspor.js'), b = await pdf(L, MM, null, async (c) => new Uint8Array(await (await keBlob(c)).arrayBuffer())); return new File([b], 'Label Menu Minuman.pdf', { type: 'application/pdf' }); }
const cetak = jalan(async () => { kabar('Menyiapkan lembar cetak…', 60000); const L = await lembar(300); if (!L.length) throw Error('Tambah menu dulu.'); $('#cetak')?.remove(); $('#kertas')?.remove(); document.head.append(h('style', { id: 'kertas' }, `@page{margin:0;size:210mm 297mm}#cetak{display:none}@media print{#cetak{display:block}#cetak img{display:block;width:210mm;height:296.8mm;break-after:page}}`)); const im = await Promise.all(L.map(async (c) => { const i = h('img', { src: URL.createObjectURL(await keBlob(c)), alt: '' }); await i.decode(); return i; })); document.body.append(h('div', { id: 'cetak' }, im)); $('#kabar').classList.remove('ada'); print(); });
const kirim = jalan(async () => { const f = await berkasPdf(); if (navigator.canShare?.({ files: [f] })) { $('#kabar').classList.remove('ada'); try { return await navigator.share({ files: [f] }); } catch (e) { if (e.name === 'AbortError') return; } } unduh(f); kabar('PDF sudah diunduh. Kirim berkasnya ke tukang cetak lewat WA.', 6000); });

const nama = h('input', { id: 'nm', maxlength: 28, placeholder: 'Contoh: Es Teh Bu Sri', oninput: () => { S.nama = nama.value; segar(350); } }); nama.value = S.nama;
app.replaceChildren(h('header', { class: 'bar' }, h('a', { class: 'tb polos', href: './' }, ik('kembali'), 'Studio Poster')), h('main', { class: 'lk' },
  h('div', { class: 'isi' }, h('section', {}, h('h1', {}, 'Label menu minuman'), h('p', {}, 'Isi nama dan harganya, cetak di kertas stiker A4, lalu tempel di gerobak.')),
    h('section', { class: 'sek' }, h('h2', {}, 'Desain'), rakGaya), h('section', { class: 'sek' }, h('h2', {}, 'Ukuran label'), rakIsi),
    h('section', { class: 'sek bawah' }, h('h2', {}, 'Menu dan harga'), daftar, h('div', { class: 'plh' }, h('button', { type: 'button', onclick: () => pilih((id) => { if (S.menu.length >= 64) return kabar('Paling banyak 64 menu.'); S.menu.push({ id, nama: MINUMAN[id][0], harga: S.menu.at(-1)?.harga || '5000' }); isiDaftar(); segar(); }) }, '+ Tambah menu'), h('button', { type: 'button', onclick: () => { const ada = new Set(S.menu.map((m) => m.id)); for (const id of Object.keys(MINUMAN)) if (!ada.has(id)) S.menu.push({ id, nama: MINUMAN[id][0], harga: '5000' }); isiDaftar(); segar(); } }, 'Masukkan semua'))),
    h('section', { class: 'sek kolom bawah' }, h('label', { for: 'nm' }, 'Nama usaha (tampil di desain Bulat dan Es batu)'), nama)),
  h('div', { class: 'lihat' }, info, lbr, h('div', { class: 'aks' }, h('button', { type: 'button', class: 'tb', onclick: kirim }, ik('kirim'), 'Kirim PDF'), h('button', { type: 'button', class: 'tb utama', onclick: cetak }, ik('cetak'), 'Cetak')))));
isiDaftar(); isiIsi(); isiGaya(); segar();
