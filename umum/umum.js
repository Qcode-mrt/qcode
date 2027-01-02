// Dipakai bersama oleh Hitung & Pesanan, Serah Terima Shift, dan Hitung Muat Truk.
export { h } from '../ai/teks.js';
import { h } from '../ai/teks.js';

export const $ = (q, a = document) => a.querySelector(q);
export const rp = (n) => `${n < 0 ? '-' : ''}Rp${Math.abs(Math.round(n)).toLocaleString('id-ID')}`;
export const ribu = (n, d = 0) => Number(n).toLocaleString('id-ID', { maximumFractionDigits: d });
/** Angka dari isian orang Indonesia: "1.500" = 1500, "2,5" = 2.5. */
export const angka = (s) => { let t = String(s ?? '').trim().replace(/[^\d.,-]/g, ''); t = /,/.test(t) ? t.replace(/\./g, '').replace(',', '.') : /^\d{1,3}(\.\d{3})+$/.test(t) ? t.replace(/\./g, '') : t; return Math.max(0, parseFloat(t) || 0); };
export const baca = (k, bawaan) => { try { const d = JSON.parse(localStorage.getItem(k)); return d ?? bawaan; } catch { return bawaan; } };
export const tulis = (k, d) => { try { localStorage.setItem(k, JSON.stringify(d)); return true; } catch { kabar('Penyimpanan browser penuh atau diblokir. Belum tersimpan.'); return false; } };
export const hariIni = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const tgl = (s, o = { weekday: 'short', day: 'numeric', month: 'short' }) => { const [a, b, c] = s.split('-').map(Number); return new Date(a, b - 1, c).toLocaleDateString('id-ID', o); };

let jam;
/** Pesan singkat di bawah layar; batal = fungsi untuk tombol Batalkan. */
export function kabar(teks, batal) {
  let k = $('#kabar'); if (!k) { k = h('div', { id: 'kabar', role: 'status' }); document.body.append(k); }
  k.replaceChildren(teks); if (batal) k.append(h('button', { type: 'button', onclick: () => { batal(); k.classList.remove('ada'); } }, 'Batalkan')); k.classList.add('ada'); clearTimeout(jam); jam = setTimeout(() => k.classList.remove('ada'), batal ? 6000 : 3200);
}
let dlg;
export function lembar(judul, ...isi) {
  if (!dlg) { dlg = h('dialog', { class: 'lembar', 'aria-labelledby': 'jdl' }); dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); }); document.body.append(dlg); }
  dlg.replaceChildren(h('div', { class: 'lb' }, h('h2', { id: 'jdl' }, judul), ...isi)); if (!dlg.open) dlg.showModal(); dlg.scrollTop = 0; return dlg;
}
export const tutup = () => dlg?.close();
export function unduh(nama, isi, jenis) { const a = h('a', { download: nama, href: URL.createObjectURL(new Blob([isi], { type: jenis })) }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); }
/** Buka WA dengan teks siap kirim. Nomor boleh kosong: nanti pilih kontak sendiri. */
export function wa(teks, nomor = '') { const n = nomor.replace(/\D/g, '').replace(/^0/, '62'); window.open(`https://wa.me/${n}?text=${encodeURIComponent(teks)}`, '_blank', 'noopener'); }
export const isian = (label, at, ket) => { const e = h(at.daftar ? 'select' : at.baris ? 'textarea' : 'input', { autocomplete: 'off', ...(at.daftar || at.baris ? {} : { type: 'text' }), ...at, daftar: null, baris: null, nilai: null }, at.daftar ? at.daftar.map(([v, n]) => h('option', { value: v }, n)) : null); e.value = at.nilai ?? (at.daftar ? at.daftar[0][0] : ''); const l = h('label', {}, h('span', {}, label), e, ket ? h('small', {}, ket) : null); l.isi = e; return l; };
let amati;
/** Di HP hasil hitungan ada di bawah isian, jadi ringkasannya menempel di bawah layar sampai hasilnya kelihatan. */
export function ringkasan(teks, tujuan) {
  let b = $('.rk'); if (!teks) return b?.remove(); if (!b) { b = h('button', { type: 'button', class: 'rk' }); document.body.append(b); } b.replaceChildren(h('b', {}, teks), h('span', {}, 'Lihat hasil')); b.onclick = () => tujuan.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' });
  amati?.disconnect(); amati = new IntersectionObserver(([e]) => b.classList.toggle('pergi', e.isIntersecting || e.boundingClientRect.top < 0), { rootMargin: '0px 0px -120px' }); amati.observe(tujuan);
}
/** Simpan dan masukkan cadangan; gabung(data) mengembalikan false kalau berkasnya bukan miliknya. */
export function cadangan(nama, data, gabung) {
  const f = h('input', { type: 'file', accept: '.json,application/json', hidden: true, onchange: async () => { try { if (gabung(JSON.parse(await f.files[0].text())) === false) throw 0; tutup(); kabar('Cadangan dimasukkan.'); } catch { kabar('File itu bukan cadangan halaman ini.'); } } });
  lembar('Cadangan', h('p', {}, 'Data halaman ini hanya tersimpan di browser ini. Simpan cadangannya untuk dipindah ke HP atau laptop lain.'), f, h('div', { class: 'tb' }, h('button', { type: 'button', onclick: () => unduh(`${nama}-${hariIni()}.json`, JSON.stringify(data(), null, 1), 'application/json') }, 'Simpan cadangan'), h('button', { type: 'button', onclick: () => f.click() }, 'Masukkan cadangan'), h('button', { type: 'button', onclick: tutup }, 'Tutup')));
}
