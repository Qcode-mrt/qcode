// Katalog untuk calon pemesan: lihat contoh hidup & pesan lewat WhatsApp.
import { WA } from '../../wa.js';
import { JENIS, contoh, kemas } from '../data.js';
import { THEMES, KAT } from '../ornamen.js';
import { h, kartu, muat } from '../view.js';
import { PAKET, TAMBAHAN, rp } from './harga.js';

const $ = (s) => document.querySelector(s);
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

// Pilih paket dulu, lalu WhatsApp terbuka dengan pesanan yang sudah tertulis
function bukaPesan({ tema, warna, paket = S.paket || (tema && ['sunat', 'aqiqah', 'ultah'].includes(S.jenis) ? 'hemat' : 'lengkap') }) {
  const c = tema?.warna[warna], kirim = h('a', { class: 'b', target: '_blank', rel: 'noopener noreferrer' }, 'Lanjut ke WhatsApp');
  const segar = () => { const p = PAKET.find(x => x.id === S.paket); kirim.href = wa([`Halo QCode, saya mau pesan undangan ${tema ? JENIS[S.jenis].label.toLowerCase() : ''}`.trim() + '.', tema && `Desain: ${tema.nama} (warna ${c.n})`, `Paket: ${p.nama} (${rp(p.harga)})`, !tema && 'Desain: belum pilih, minta saran ya'].filter(Boolean).join('\n')); };
  S.paket = paket;
  const dlg = h('dialog', { class: 'psn', 'aria-labelledby': 'jPsn', onclose: () => dlg.remove(), onclick: (e) => { if (e.target === dlg) dlg.close(); } }, h('div', {},
    h('h3', { id: 'jPsn' }, 'Pilih paket'), h('p', {}, tema ? `${tema.nama}, warna ${c.n}` : 'Desainnya bisa dipilih belakangan.'),
    h('fieldset', {}, h('legend', {}, 'Paket'), PAKET.map(p => h('label', {}, h('input', { type: 'radio', name: 'paket', checked: p.id === paket, onchange: () => { S.paket = p.id; segar(); } }), h('span', {}, h('b', {}, p.nama), h('small', {}, p.untuk)), h('strong', {}, rp(p.harga))))),
    h('div', { class: 'ak' }, h('button', { type: 'button', class: 'b g', onclick: () => dlg.close() }, 'Batal'), kirim)));
  segar(); document.body.append(dlg); dlg.showModal();
}
$('#paket').append(...PAKET.map(p => h('article', { class: p.unggul ? 'unggul' : '' }, h('h3', {}, p.nama), h('p', { class: 'hrg' }, rp(p.harga)), h('p', { class: 'utk' }, p.untuk), h('ul', {}, p.isi.map(x => h('li', {}, x))), h('button', { type: 'button', class: `b${p.unggul ? '' : ' g'}`, onclick: () => bukaPesan({ paket: p.id }) }, `Pesan paket ${p.nama}`))));
$('#tambahan').append(...TAMBAHAN.map(([n, v]) => h('div', {}, h('dt', {}, n), h('dd', {}, rp(v)))));

let mata;
function gambar() {
  const tombol = (peta, kunci) => Object.entries(peta).map(([k, l]) => h('button', { type: 'button', 'aria-pressed': String(S[kunci] === k), onclick: () => { S[kunci] = k; gambar(); } }, l.label || l));
  $('#jenis').replaceChildren(...tombol(JENIS, 'jenis')); $('#gaya').replaceChildren(...tombol(KAT, 'kat'));
  mata?.disconnect(); mata = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { mata.unobserve(e.target); e.target.gambar(); } }), { rootMargin: '500px' });
  const list = THEMES.filter(t => S.kat === 'semua' || t.kat === S.kat).sort((a, b) => b.cocok.includes(S.jenis) - a.cocok.includes(S.jenis));
  $('#gal').replaceChildren(...list.map(t => {
    const box = h('div', { class: 'kt' }), ket = h('small'), lihat = h('a', { class: 'b g', target: '_blank' }, 'Lihat contoh'), pesan = h('button', { type: 'button', class: 'b', onclick: () => bukaPesan({ tema: t, warna: S.warna[t.id] || 0 }) }, 'Pesan');
    const pilih = h('div', { class: 'wr', role: 'group', 'aria-label': `Warna ${t.nama}` }, t.warna.map((c, i) => h('button', { type: 'button', title: c.n, 'aria-label': `Warna ${c.n}`, style: `--a:${c.dark ? c.bg : c.c1 || c.bg2};--b:${c.r1 || c.acc}`, onclick: () => { S.warna[t.id] = i; segar(true); } })));
    const segar = (g) => {
      const i = S.warna[t.id] || 0, c = t.warna[i]; ket.textContent = c.n;
      lihat.href = `../#u=${kemas(contoh(S.jenis, t.id, i))}&to=${encodeURIComponent('Bapak Ahmad & Keluarga')}`;
      [...pilih.children].forEach((b, j) => b.setAttribute('aria-pressed', String(j === i)));
      if (g) { box.replaceChildren(contohKartu(t.id, i)); muat(box); }
    };
    segar(false); box.gambar = () => segar(true); mata.observe(box);
    return h('article', {}, box, h('div', { class: 'nm' }, h('div', {}, h('h3', {}, t.nama), ket), pilih), h('div', { class: 'ak' }, lihat, pesan));
  }));
}
gambar();
document.fonts.ready.then(() => muat(document));
