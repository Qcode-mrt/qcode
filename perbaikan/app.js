// Halaman 503 bersama. Dipakai lewat iframe oleh semua aplikasi.
// ?gaya=paus  memakai satu gaya tetap   |   ?pilih  melihat semua gaya   |   tanpa keduanya: bergantian tiap dibuka
import { GAYA } from './gambar.js';
import { BULU } from '../bulu.js';

const $ = (id) => document.getElementById(id), q = new URLSearchParams(location.search), ids = Object.keys(GAYA), svg = $('gambar');
let kini = ids.indexOf(q.get('gaya'));

if (kini < 0 && q.has('pilih')) kini = 0;
else if (kini < 0) {
  kini = Math.floor(Math.random() * ids.length);
  try {   // jangan mengulang gaya yang baru saja tampil
    const lalu = Number(localStorage.getItem('perbaikan_gaya') ?? kini - 1);
    kini = ((lalu + 1) % ids.length + ids.length) % ids.length || 0; localStorage.setItem('perbaikan_gaya', kini);
  } catch { /* penyimpanan diblokir: pakai yang acak */ }
}

function tampil() {
  const id = ids[kini], g = GAYA[id];
  document.body.className = `g-${id}`;
  let w = BULU[0]; try { w = BULU[Number(localStorage.getItem('qcode.bulu2'))] || w; } catch { /* diblokir */ }
  const ganti = { '#f6973f':w.b, '#f9a552':w.h, '#d96d20':w.g, '#e67a2b':w.g };   // warna bulu mengikuti pilihan di QCode
  svg.innerHTML = g.svg().replace(/#f6973f|#f9a552|#d96d20|#e67a2b/g, (x) => ganti[x]);
  $('pesan').textContent = g.pesan.replace('Oren', w.nama);
  $('nama').textContent = `${kini + 1}/${ids.length} ${g.nama}`;
}
const geser = (n) => { kini = (kini + n + ids.length) % ids.length; tampil(); };

// Mata kucing mengikuti jari atau tetikus, latar ikut bergeser sedikit.
addEventListener('pointermove', (e) => {
  const mx = e.clientX / innerWidth * 2 - 1, my = e.clientY / innerHeight * 2 - 1;
  svg.style.setProperty('--mx', mx.toFixed(3)); svg.style.setProperty('--my', my.toFixed(3));
  const m = svg.querySelector('.manik')?.getBoundingClientRect(); if (!m) return;
  const dx = e.clientX - m.x - m.width / 2, dy = e.clientY - m.y - m.height / 2, j = Math.hypot(dx, dy) || 1, t = Math.min(1, j / 120);
  svg.style.setProperty('--px', `${(dx / j * 6 * t).toFixed(1)}px`); svg.style.setProperty('--py', `${(dy / j * 5 * t).toFixed(1)}px`);
}, { passive: true });

// Disentuh: kucingnya merem senang dan keluar hati.
let nanti;
svg.addEventListener('click', (e) => {
  const k = e.target.closest('.oren'); if (!k) return;
  k.classList.add('senang'); clearTimeout(nanti); nanti = setTimeout(() => k.classList.remove('senang'), 1800);
  const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse());
  for (let i = 0; i < 5; i++) {
    const g = document.createElementNS('http://www.w3.org/2000/svg', 'g'), h = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    g.setAttribute('transform', `translate(${p.x + (i - 2) * 24} ${p.y - 20 - (i % 2) * 18}) scale(${1 + (i % 3) * .35})`);
    h.setAttribute('d', 'M0 8C-16-4-10-16 0-8 10-16 16-4 0 8Z'); h.setAttribute('class', `hati h${i}`);
    g.append(h); svg.append(g); h.addEventListener('animationend', () => g.remove());
  }
});

if (q.has('pilih')) {
  $('pilih').hidden = false;
  $('mundur').onclick = () => geser(-1); $('maju').onclick = () => geser(1);
  addEventListener('keydown', (e) => { if (e.key === 'ArrowLeft') geser(-1); if (e.key === 'ArrowRight') geser(1); });
}
tampil();
if (parent !== window) parent.postMessage('perbaikan-siap', '*');   // memberi tahu aplikasi bahwa animasinya sudah tampil
