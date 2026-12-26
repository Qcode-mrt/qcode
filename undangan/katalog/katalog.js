// Katalog untuk calon pemesan: lihat contoh hidup & pesan lewat WhatsApp.
import { JENIS, contoh, kemas } from '../data.js';
import { THEMES, KAT } from '../ornamen.js';
import { h, kartu, muat } from '../view.js';

const WA = '6285217058280', $ = (s) => document.querySelector(s);
const wa = (t) => `https://wa.me/${WA}?text=${encodeURIComponent(t)}`;
const S = { jenis: 'nikah', kat: 'semua', warna: {} };
document.querySelectorAll('[data-wa]').forEach(a => { a.href = wa(a.dataset.wa); a.target = '_blank'; a.rel = 'noopener noreferrer'; });

const contohKartu = (t, w) => kartu(contoh(S.jenis, t, w), 'sampul', '', { polos: true });

// Video promo: berputar tanpa suara saat terlihat, berhenti saat lewat (hemat kuota)
{
  const v = $('#promo'), putar = $('#vPutar'), suara = $('#vSuara'); let dijeda = matchMedia('(prefers-reduced-motion:reduce)').matches || navigator.connection?.saveData === true;
  const tulis = () => { putar.textContent = v.paused ? 'Putar video' : 'Jeda'; suara.textContent = v.muted ? 'Nyalakan suara' : 'Matikan suara'; suara.setAttribute('aria-pressed', String(!v.muted)); };
  const main = () => v.play().catch(() => {});   // sebagian HP menolak putar otomatis: tombol tetap bisa dipakai
  putar.addEventListener('click', () => { dijeda = !v.paused; dijeda ? v.pause() : main(); });
  suara.addEventListener('click', () => { v.muted = !v.muted; if (!v.muted) { if (v.paused) v.currentTime = 0; dijeda = false; main(); } });
  ['play', 'pause', 'volumechange'].forEach(e => v.addEventListener(e, tulis)); tulis();
  new IntersectionObserver(([e]) => { if (!e.isIntersecting) v.pause(); else if (!dijeda) main(); }, { threshold: .25 }).observe(v);
}

let mata;
function gambar() {
  const tombol = (peta, kunci) => Object.entries(peta).map(([k, l]) => h('button', { type: 'button', 'aria-pressed': String(S[kunci] === k), onclick: () => { S[kunci] = k; gambar(); } }, l.label || l));
  $('#jenis').replaceChildren(...tombol(JENIS, 'jenis')); $('#gaya').replaceChildren(...tombol(KAT, 'kat'));
  mata?.disconnect(); mata = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { mata.unobserve(e.target); e.target.gambar(); } }), { rootMargin: '500px' });
  const list = THEMES.filter(t => S.kat === 'semua' || t.kat === S.kat).sort((a, b) => b.cocok.includes(S.jenis) - a.cocok.includes(S.jenis));
  $('#gal').replaceChildren(...list.map(t => {
    const box = h('div', { class: 'kt' }), ket = h('small'), lihat = h('a', { class: 'b g', target: '_blank' }, 'Lihat contoh'), pesan = h('a', { class: 'b', target: '_blank', rel: 'noopener noreferrer' }, 'Pesan');
    const pilih = h('div', { class: 'wr', role: 'group', 'aria-label': `Warna ${t.nama}` }, t.warna.map((c, i) => h('button', { type: 'button', title: c.n, 'aria-label': `Warna ${c.n}`, style: `--a:${c.dark ? c.bg : c.c1 || c.bg2};--b:${c.r1 || c.acc}`, onclick: () => { S.warna[t.id] = i; segar(true); } })));
    const segar = (g) => {
      const i = S.warna[t.id] || 0, c = t.warna[i]; ket.textContent = c.n;
      lihat.href = `../#u=${kemas(contoh(S.jenis, t.id, i))}&to=${encodeURIComponent('Bapak Ahmad & Keluarga')}`;
      pesan.href = wa(`Halo QCode, saya mau pesan undangan ${JENIS[S.jenis].label.toLowerCase()}.\nDesain: ${t.nama} (warna ${c.n})`);
      [...pilih.children].forEach((b, j) => b.setAttribute('aria-pressed', String(j === i)));
      if (g) { box.replaceChildren(contohKartu(t.id, i)); muat(box); }
    };
    segar(false); box.gambar = () => segar(true); mata.observe(box);
    return h('article', {}, box, h('div', { class: 'nm' }, h('div', {}, h('h3', {}, t.nama), ket), pilih), h('div', { class: 'ak' }, lihat, pesan));
  }));
}
gambar();
document.fonts.ready.then(() => muat(document));
