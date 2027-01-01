// Halaman 503 bersama. Dipakai lewat iframe oleh semua aplikasi.
// ?gaya=robot  memakai satu gaya tetap   |   ?pilih  melihat semua gaya   |   tanpa keduanya: bergantian tiap dibuka
import { GAYA } from './gambar.js';

const $ = (id) => document.getElementById(id), q = new URLSearchParams(location.search), ids = Object.keys(GAYA);
let kini = ids.indexOf(q.get('gaya'));

if (kini < 0) {
  kini = Math.floor(Math.random() * ids.length);
  if (!q.has('pilih')) try {   // jangan mengulang gaya yang baru saja tampil
    const lalu = Number(localStorage.getItem('perbaikan_gaya') ?? -1);
    kini = (lalu + 1 + ids.length) % ids.length; localStorage.setItem('perbaikan_gaya', kini);
  } catch { /* penyimpanan diblokir: pakai yang acak */ }
  else kini = 0;
}

function tampil() {
  const id = ids[kini], g = GAYA[id];
  document.body.className = `g-${id}`;
  $('gambar').innerHTML = `<svg viewBox="0 0 400 300">${g.svg()}</svg>`;
  $('pesan').textContent = g.pesan;
  $('nama').textContent = `${kini + 1}/${ids.length} ${g.nama}`;
}
const geser = (n) => { kini = (kini + n + ids.length) % ids.length; tampil(); };

if (q.has('pilih')) {
  $('pilih').hidden = false;
  $('mundur').onclick = () => geser(-1); $('maju').onclick = () => geser(1);
  addEventListener('keydown', (e) => { if (e.key === 'ArrowLeft') geser(-1); if (e.key === 'ArrowRight') geser(1); });
}
tampil();
if (parent !== window) parent.postMessage('perbaikan-siap', '*');   // memberi tahu aplikasi bahwa animasinya sudah tampil
