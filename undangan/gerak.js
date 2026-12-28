// Animasi undangan online: pembuka sampul, gerak saat digulir, dan hiasan yang beterbangan.
// Semua gerak memakai transform/opacity/clip-path supaya tetap ringan di HP.
import { h } from './dom.js';
import { themeOf, paletteOf } from './ornamen.js';

export const PEMBUKA = { otomatis: 'Otomatis (sesuai desain)', amplop: 'Amplop & segel lilin', gerbang: 'Gerbang terbuka', tirai: 'Tirai panggung', mekar: 'Mekar & konfeti' };
/** Gaya pembuka: pilihan pemilik, atau yang paling cocok dengan jenis acara dan desainnya. */
export const gayaPembuka = (d) => PEMBUKA[d.bukaan] && d.bukaan !== 'otomatis' ? d.bukaan
  : themeOf(d.tema).buka && d.jenis !== 'ultah' ? themeOf(d.tema).buka : d.jenis === 'ultah' || themeOf(d.tema).kat === 'anak' ? 'mekar' : { mewah: 'tirai', adat: 'gerbang', islami: 'gerbang' }[themeOf(d.tema).kat] || 'amplop';

const tidur = (ms) => new Promise((r) => setTimeout(r, ms));
const HALUS = 'cubic-bezier(.22,.8,.2,1)', BERAT = 'cubic-bezier(.7,0,.2,1)';
const gerak = (el, k, ms, o = {}) => el?.animate(k, { duration: ms, easing: HALUS, fill: 'both', ...o });
const inisial = (d) => [d.a, d.b].map((o) => (o?.panggil || '').trim()[0]?.toUpperCase()).filter(Boolean).slice(0, d.jenis === 'nikah' ? 2 : 1);
const svg = (vb, isi, cls) => { const t = document.createElement('template'); t.innerHTML = `<svg class="${cls}" viewBox="${vb}" preserveAspectRatio="none" aria-hidden="true">${isi}</svg>`; return t.content.firstChild; };   // hanya bentuk milik kita

/* ═══════ AMPLOP ═══════ */
const LILIN = 'M50 3c9 0 12 5 20 7s13 2 17 10 1 13 5 21 6 13 2 21-8 9-11 17-6 13-15 14-13 5-21 4-14 2-21-3-13-4-17-12-3-13-6-21-4-13 1-20 4-13 9-20 10-6 17-11S41 3 50 3Z';
const segel = (d, cls = '') => h('span', { class: `amp-g ${cls}` }, svg('0 0 100 100', `<path d="${LILIN}" fill="var(--lilin)"/><circle cx="50" cy="50" r="33" fill="none" stroke="#000" stroke-opacity=".22" stroke-width="3"/><circle cx="50" cy="51.500" r="33" fill="none" stroke="#fff" stroke-opacity=".3" stroke-width="1.500"/>`, ''), h('b', {}, inisial(d).join('')));
export const amplop = (d, isiSurat) => h('div', { class: 'amp', 'aria-hidden': 'true' },
  h('i', { class: 'amp-b' }), h('div', { class: 'amp-s' }, isiSurat),
  svg('0 0 300 200', '<path d="M0 0 158 112 0 200Z" fill="var(--k2)"/><path d="M300 0 142 112 300 200Z" fill="var(--k2)"/><path d="M0 200 136 98q14-9 28 0l136 102Z" fill="var(--k1)" stroke="var(--k3)" stroke-width="1"/>', 'amp-d'),
  h('div', { class: 'amp-t' }, svg('0 0 300 130', '<path d="M0 0h300L166 122q-16 13-32 0Z" fill="var(--k1)" stroke="var(--k3)" stroke-width="1"/>', '')), segel(d));

async function bukaAmplop(c, d, taburkan) {
  const a = c.querySelector('.amp'), ci = c.querySelector('.ol-ci'), q = (s) => a.querySelector(s), kotak = c.getBoundingClientRect(), r = a.getBoundingClientRect(), z = r.width / a.offsetWidth || 1;
  a.classList.add('diam'); [...ci.children].filter((x) => x !== a).forEach((x) => gerak(x, { opacity: 0 }, 350));
  // Amplop maju ke tengah layar
  gerak(a, { transform: `translate(${(kotak.left + kotak.width / 2 - r.left - r.width / 2) / z}px,${(kotak.top + kotak.height * .58 - r.top - r.height / 2) / z}px) scale(1.14)` }, 800, { easing: BERAT });
  await tidur(330);
  const g = q('.amp-g'), kiri = segel(d, 'l'), kanan = segel(d, 'r'); g.after(kiri, kanan); g.remove();   // segel lilin patah dua
  gerak(kiri, [{ transform: 'none' }, { transform: 'translate(-7%,2%) rotate(-5deg)', offset: .3 }, { transform: 'translate(-70%,190%) rotate(-48deg)', opacity: 0 }], 850, { easing: 'ease-in' }); gerak(kanan, [{ transform: 'none' }, { transform: 'translate(7%,2%) rotate(5deg)', offset: .3 }, { transform: 'translate(70%,190%) rotate(48deg)', opacity: 0 }], 850, { easing: 'ease-in' });
  await tidur(330);
  const t = q('.amp-t'); gerak(t, { transform: ['perspective(900px) rotateX(0)', 'perspective(900px) rotateX(180deg)'] }, 760, { easing: 'cubic-bezier(.5,0,.3,1)' });
  await tidur(400); t.style.zIndex = 0; t.classList.add('amp-tb'); await tidur(180);
  taburkan(r.left + r.width / 2, kotak.top + kotak.height * .5, 26);
  const s = q('.amp-s'); gerak(s, { transform: ['none', 'translateY(-74%)'] }, 760, { easing: BERAT }); await tidur(700);
  // Surat keluar, lalu mendekat sampai memenuhi layar
  s.style.zIndex = 9; const p = s.getBoundingClientRect(), besar = Math.max(kotak.width / p.width, kotak.height / p.height) * 1.15, sy = (kotak.top + kotak.height / 2 - p.top - p.height / 2) / (p.height / s.offsetHeight);
  gerak(s.firstChild, { opacity: 0 }, 420, { delay: 160 }); gerak(s, { transform: ['translateY(-74%) scale(1)', `translateY(calc(-74% + ${sy}px)) scale(${besar.toFixed(2)})`] }, 850, { easing: 'cubic-bezier(.6,0,.3,1)' });
  c.querySelectorAll(':scope>.or-t').forEach((o) => gerak(o, { transform: 'translateY(-60%)', opacity: 0 }, 700)); c.querySelectorAll(':scope>.or-b').forEach((o) => gerak(o, { transform: 'translateY(60%)', opacity: 0 }, 700));
  await tidur(600); return 520;
}

/* ═══════ GERBANG ═══════ : sampulnya sendiri yang terbelah jadi dua daun pintu */
async function bukaGerbang(c, d, taburkan) {
  const daun = ['kiri', 'kanan'].map((s) => { const x = h('div', { class: `grb grb-${s}` }, h('div', { class: 'grb-in' }, [...c.childNodes].map((n) => n.cloneNode(true)), h('i', { class: 'grb-byg' }))); x.inert = true; return x; });
  const sinar = h('i', { class: 'grb-sinar' }), kunci = h('div', { class: 'grb-kunci' }, segel(d)); c.classList.add('belah'); c.replaceChildren(sinar, ...daun, kunci); const k = c.getBoundingClientRect();
  gerak(kunci, [{ transform: 'scale(0) rotate(-140deg)', opacity: 0 }, { transform: 'scale(1.12) rotate(6deg)', opacity: 1, offset: .75 }, { transform: 'none', opacity: 1 }], 620); await tidur(700);
  gerak(kunci, { transform: ['none', 'scale(1.5) rotate(90deg)'], opacity: [1, 0] }, 480); gerak(sinar, { opacity: [0, 1], transform: ['scaleX(.02)', 'scaleX(1)'] }, 900); await tidur(200);
  taburkan(k.left + k.width / 2, k.top + k.height * .5, 24);
  daun.forEach((x, i) => { gerak(x, { transform: ['perspective(1500px) rotateY(0)', `perspective(1500px) rotateY(${i ? -104 : 104}deg)`] }, 1500, { easing: 'cubic-bezier(.65,0,.25,1)' }); gerak(x.querySelector('.grb-byg'), { opacity: [0, 1] }, 1300); });
  await tidur(420); gerak(sinar, { opacity: [1, 0] }, 900, { delay: 250 }); return 1150;
}

/* ═══════ TIRAI ═══════ : tirai menutup, lalu terbuka ke samping */
async function bukaTirai(c, d, taburkan) {
  const kiri = h('i', { class: 'tr tr-l' }), kanan = h('i', { class: 'tr tr-r' }), atas = h('i', { class: 'tr-a' }), w = h('div', { class: 'tr-w' }, kiri, kanan, atas); c.append(w); const k = c.getBoundingClientRect();
  gerak(atas, { transform: ['translateY(-110%)', 'none'] }, 650); gerak(kiri, { transform: ['translateX(-102%)', 'none'] }, 720, { easing: BERAT }); await gerak(kanan, { transform: ['translateX(102%)', 'none'] }, 720, { easing: BERAT }).finished;
  [...c.children].forEach((x) => { if (x !== w) x.remove(); }); c.classList.add('belah'); await tidur(180);
  const buka = { duration: 1500, easing: 'cubic-bezier(.6,0,.2,1)', fill: 'both' }; kiri.animate([{ transform: 'none' }, { transform: 'scaleX(.42) skewX(3deg)', offset: .55 }, { transform: 'translateX(-60%) scaleX(.2) skewX(0)' }], buka); kanan.animate([{ transform: 'none' }, { transform: 'scaleX(.42) skewX(-3deg)', offset: .55 }, { transform: 'translateX(60%) scaleX(.2) skewX(0)' }], buka);
  gerak(atas, { transform: ['none', 'translateY(-115%)'] }, 700, { delay: 850, easing: 'ease-in' }); await tidur(350); taburkan(k.left + k.width / 2, k.top + k.height * .42, 24); return 1200;
}

/* ═══════ MEKAR ═══════ : lingkaran melebar dari tombol, diiringi konfeti */
async function bukaMekar(c, d, taburkan, isi) {
  const k = c.getBoundingClientRect(), b = c.querySelector('.ol-btn').getBoundingClientRect(), x = b.left + b.width / 2 - k.left, y = b.top + b.height / 2 - k.top, R = Math.hypot(k.width, k.height), z = k.width / c.offsetWidth || 1;
  const cincin = h('div', { class: 'mk', style: `left:${x / z}px;top:${y / z}px` }, Array.from({ length: 12 }, (_, i) => h('i', { style: `transform:rotate(${i * 30}deg) translateY(-50px)` }))); c.append(cincin);
  await gerak(c.querySelector('.ol-btn'), { transform: ['none', 'scale(.86)', 'scale(1.1)'] }, 260).finished;
  taburkan(k.left + x, k.top + y, 46, true); gerak(cincin, { transform: ['translate(-50%,-50%) scale(0) rotate(0)', `translate(-50%,-50%) scale(${(R / z / 52).toFixed(1)}) rotate(110deg)`], opacity: [1, 1, .2] }, 1250, { easing: 'cubic-bezier(.55,.05,.3,1)' });
  isi.classList.add('atas'); const m = gerak(isi, { clipPath: [`circle(0px at ${x / z}px ${y / z}px)`, `circle(${R / z}px at ${x / z}px ${y / z}px)`] }, 1200, { easing: 'cubic-bezier(.55,.05,.3,1)' });
  m.finished.catch(() => {}).then(() => { c.remove(); m.cancel(); isi.classList.remove('atas'); }); await tidur(450); return 850;
}

/** Jalankan pembuka. mulai() dipanggil saat isi undangan mulai kelihatan. */
export async function bukaSampul(c, isi, root, d, mulai) {
  let sudah = false; const tampil = () => { if (!sudah) { sudah = true; mulai(); } }, jaga = setTimeout(() => { tampil(); c.remove(); }, 5200);   // apa pun yang terjadi, tamu tidak boleh tertahan di sampul
  try { const sisa = await { amplop: bukaAmplop, gerbang: bukaGerbang, tirai: bukaTirai, mekar: bukaMekar }[gayaPembuka(d)](c, d, (x, y, n, pesta) => tabur(root, d, x, y, n, pesta), isi); tampil(); if (c.querySelector('.amp')) gerak(c, { opacity: [1, 0] }, sisa, { easing: 'ease' }); await tidur(sisa); } catch (e) { console.warn('pembuka', e); tampil(); }
  clearTimeout(jaga); c.remove();
}

/* ═══════ TABURAN ═══════ */
const warnaTabur = (d) => { const p = paletteOf(d); return [p.acc, p.r1 || p.c2 || p.acc, p.c1 && !p.dark ? p.c1 : p.acc]; };
/** Semburan sekali: kelopak/daun/bintang mengikuti desain; pesta = tambah konfeti warna-warni. */
export function tabur(root, d, x, y, n = 24, pesta = false) {
  const w = [...warnaTabur(d), ...(pesta ? ['#ff6b81', '#ffd166', '#4ecdc4', '#7a7bff'] : [])], o = root.getBoundingClientRect(), z = o.width / root.offsetWidth || 1, wadah = h('div', { class: `ol-hj ${themeOf(d.tema).drift} smb`, 'aria-hidden': 'true' }); root.append(wadah);
  for (let i = 0; i < n; i++) {
    const a = Math.PI * 2 * i / n + Math.random() * .5, j = 90 + Math.random() * 190, s = .7 + Math.random() * .9, e = h('i', { class: pesta && i % 2 ? 'knf' : '', style: `left:${(x - o.left) / z}px;top:${y / z}px;--z:${s};--w:${w[i % w.length]}` }), X = Math.cos(a) * j, Y = Math.sin(a) * j * .9 - 70, R = Math.random() * 720 - 360; wadah.append(e);
    e.animate([{ transform: 'translate(-50%,-50%) scale(.2)', opacity: 0 }, { transform: `translate(${X * .75}px,${Y}px) scale(1) rotate(${R * .5}deg)`, opacity: .95, offset: .3, easing: 'cubic-bezier(.3,0,.7,1)' }, { transform: `translate(${X * 1.15}px,${Y + 330 + Math.random() * 160}px) rotate(${R}deg)`, opacity: 0 }], { duration: 2300 + Math.random() * 1300, easing: 'cubic-bezier(.1,.8,.3,1)', fill: 'both' });
  }
  setTimeout(() => wadah.remove(), 3800);
}
/** Jatuh pelan selama undangan dibaca. Tiga lapis: jauh, tengah, dekat. */
export function hujan(root, d) {
  const w = warnaTabur(d); root.append(h('div', { class: `ol-hj ${themeOf(d.tema).drift}`, 'aria-hidden': 'true' }, Array.from({ length: 15 }, (_, i) => { const l = i % 3; return h('span', { style: `left:${(i * 37 + 5) % 100}%;animation-duration:${[17, 13, 9][l] + i * 5 % 5}s;animation-delay:${-(i * 1.7)}s` }, h('i', { style: `--w:${w[i % 3]};--z:${[.5, .8, 1.2][l]};opacity:${[.35, .55, .7][l]};animation-duration:${3 + i % 3}s;animation-delay:${-i}s` })); })));
}

/* ═══════ GERAK SAAT DIGULIR ═══════ */
/** Pecah judul jadi per kata supaya muncul berurutan. Pembaca layar tetap membaca teks utuh. */
export const kataan = (el) => { const t = el.textContent; el.setAttribute('aria-label', t); el.replaceChildren(...t.split(' ').flatMap((k, i) => [i ? ' ' : '', h('span', { class: 'kt', 'aria-hidden': 'true', style: `--i:${i}` }, k)])); return el; };
export const garisHias = () => svg('0 0 200 20', '<path pathLength="1" d="M100 10H4"/><path pathLength="1" d="M100 10h96"/><path pathLength="1" class="dm" d="m100 3 7 7-7 7-7-7Z"/><circle cx="82" cy="10" r="1.800"/><circle cx="118" cy="10" r="1.800"/>', 'grs-h');

/* ───── Benda bergambar untuk tiap bagian ───── */
/** Dua cincin yang saling mendekat lalu bertaut mengikuti guliran. */
export const cincin = () => svgUtuh('0 0 200 110', `<g class="cc-a"><circle cx="76" cy="62" r="34"/><path class="pm" d="m76 28-9-9 5-8h8l5 8Z"/></g><g class="cc-b"><circle cx="124" cy="62" r="34"/></g><g class="cc-a"><path d="M100 38a34 34 0 0 1 7 40"/></g><g class="cc-k">${[[100, 12], [70, 4], [130, 4], [42, 22], [158, 22]].map(([x, y]) => `<path d="m${x} ${y - 8} 2 6 6 2-6 2-2 6-2-6-6-2 6-2Z"/>`).join('')}</g>`, 'cc');
/** Kotak kado yang tutupnya terbuka saat terlihat. */
export const kado = () => svgUtuh('0 0 160 150', `<g class="kd-k">${[[80, 40, 0], [52, 48, 1], [108, 48, 2], [36, 62, 3], [124, 62, 4]].map(([x, y, n]) => `<path style="--n:${n};--x:${(x - 80) * .9}px" d="M${x} ${y}c-6-7-14-2-10 5 2 4 6 6 10 10 4-4 8-6 10-10 4-7-4-12-10-5Z"/>`).join('')}</g><g class="kd-b"><path d="M30 74h100v64q0 6-6 6H36q-6 0-6-6Z" class="d"/><path d="M70 74h20v70H70Z" class="p"/></g><g class="kd-t"><path d="M22 54h116q4 0 4 4v16H18V58q0-4 4-4Z" class="d2"/><path d="M68 54h24v20H68Z" class="p"/><path class="pt" d="M80 54C60 50 46 40 52 30s22 0 28 24c6-24 22-34 28-24s-8 20-28 24Z"/></g>`, 'kd');
export const capSegel = (d) => h('div', { class: 'cap', 'aria-hidden': 'true' }, segel(d));
const svgUtuh = (vb, isi, cls) => { const e = svg(vb, isi, cls); e.setAttribute('preserveAspectRatio', 'xMidYMid meet'); return e; };
/** Teks dipecah per kata; tintanya terisi mengikuti guliran. */
export const tinta = (el) => { const t = el.textContent; el.setAttribute('aria-label', t); el.classList.add('tnt'); el.replaceChildren(...t.split(/\s+/).flatMap((k, i) => [i ? ' ' : '', h('span', { 'aria-hidden': 'true' }, k)])); return el; };
/** Pesawat kertas dari tombol yang dipencet. */
export function terbangkan(btn) {
  if (matchMedia('(prefers-reduced-motion:reduce)').matches) return; const r = btn.getBoundingClientRect(), e = h('div', { class: 'ol-psw', 'aria-hidden': 'true', style: `left:${r.left + r.width / 2}px;top:${r.top}px` }, gambarTeman.pesawat()); (btn.closest('.ol') || document.body).append(e);
  e.animate([{ transform: 'translate(-50%,-50%) scale(.3) rotate(0)', opacity: 0 }, { transform: 'translate(-70%,-90px) scale(1.2) rotate(-14deg)', opacity: 1, offset: .3 }, { transform: `translate(${innerWidth * .55}px,${-innerHeight * .75}px) scale(.6) rotate(-30deg)`, opacity: 0 }], { duration: 1700, easing: 'cubic-bezier(.4,0,.5,1)', fill: 'both' }).finished.then(() => e.remove(), () => e.remove());
}

/* ───── Teman perjalanan: terbang menemani tamu dari atas sampai penutup ───── */
const gambarTeman = {
  kupu: () => svgUtuh('0 0 60 50', '<g class="sy sy-l"><path d="M29 25C22 6 4 2 3 14s12 15 26 13Z"/><path d="M29 27C17 27 8 33 12 42s15 0 17-13Z"/><circle cx="13" cy="15" r="3.500"/></g><g class="sy sy-r"><path d="M31 25C38 6 56 2 57 14S45 29 31 27Z"/><path d="M31 27c12 0 21 6 17 15s-15 0-17-13Z"/><circle cx="47" cy="15" r="3.500"/></g><path class="bd" d="M30 16v22M30 17l-5-9M30 17l5-9"/>', 'tm-kupu'),
  merpati: () => svgUtuh('0 0 70 50', '<path class="bl" d="M66 20l-8-4c-3-6-11-6-14 0-6 9-18 12-28 10L3 21c1 6 5 10 9 12-3 1-5 1-8 1 6 6 15 9 25 8 15-1 27-9 30-19Z"/><path class="sy-m" d="M44 26C38 12 26 3 14 2c2 7 5 12 9 16-3 0-6 0-9-1 6 9 16 14 27 13Z"/><circle cx="53" cy="17" r="1.500" class="mt"/>', 'tm-merpati'),
  pesawat: () => svgUtuh('0 0 60 50', '<path class="bl" d="M57 4 3 24l17 7Z"/><path class="bl" d="m57 4-31 30 17 9Z"/><path class="dl" d="m57 4-37 27 1 15 5-12Z"/>', 'tm-pesawat'),
};
function teman(root, d) {
  const kat = themeOf(d.tema).kat, jenis = themeOf(d.tema).teman || (kat === 'anak' || d.jenis === 'ultah' ? 'pesawat' : kat === 'bunga' || kat === 'modern' ? 'kupu' : 'merpati');
  const e = h('div', { class: `ol-tmn ${jenis}`, 'aria-hidden': 'true' }, h('div', {}, gambarTeman[jenis]())); const wadah = h('div', { class: 'ol-hj', 'aria-hidden': 'true' }); root.append(wadah, e); const w = warnaTabur(d);
  let x = -.1, y = .3, tx = x, ty = y, jalan = false, sebelum = 0, jejak = 0; const L = () => Math.min(root.offsetWidth, 480), T = () => innerHeight / (root.getBoundingClientRect().width / root.offsetWidth || 1);
  const maju = () => {
    const dx = tx - x, dy = ty - y; x += dx * .075; y += dy * .075; const arah = Math.max(-1, Math.min(1, dx * 7)); sebelum += (arah - sebelum) * .12;
    e.style.transform = `translate(${(x * L()).toFixed(1)}px,${(y * T()).toFixed(1)}px) rotate(${(sebelum * 16).toFixed(1)}deg)${jenis !== 'kupu' && dx < -.004 ? ' scaleX(-1)' : ''}`;
    if ((jejak += Math.abs(dx) + Math.abs(dy)) > 2.2) { jejak = 0; const s = h('i', { class: 'jjk', 'aria-hidden': 'true', style: `left:${(x * 100).toFixed(1)}%;top:${(y * T() + 16).toFixed(0)}px;background:${w[Math.floor(Math.random() * 3)]}` }); wadah.append(s); setTimeout(() => s.remove(), 1500); }
    if (Math.abs(dx) + Math.abs(dy) > .002) requestAnimationFrame(maju); else jalan = false;
  };
  return (a, b) => { tx = a; ty = b; if (!jalan) { jalan = true; requestAnimationFrame(maju); } };
}

/** Menyalakan semua gerak setelah sampul terbuka. */
export function pasangGerak(root, isi, d) {
  const semua = [...isi.querySelectorAll('.up')], $ = (s) => isi.querySelector(s), $$ = (s) => [...isi.querySelectorAll(s)];
  if (matchMedia('(prefers-reduced-motion:reduce)').matches) { semua.forEach((e) => e.classList.add('in')); return; }
  root.classList.add('hidup'); const jepit = (n, a = 0, b = 1) => Math.min(b, Math.max(a, n));
  // Yang masuk layar bersamaan muncul bergantian, dari atas ke bawah
  const io = new IntersectionObserver((es) => es.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top).forEach((e, i) => { e.target.style.setProperty('--td', `${Math.min(i, 7) * 120}ms`); e.target.classList.add('in'); io.unobserve(e.target); }), { threshold: .12, rootMargin: '0px 0px -7% 0px' });
  const hero = $('.ol-hero'), akhir = $('.ol-end'), hAtas = hero.querySelector('.or-t'), hBawah = hero.querySelector('.or-b'), hIsi = hero.querySelector('.ol-ci'), eB = akhir.querySelector('.or-b'), tl = $('.ol-tl'), kutip = $('.ol-kutip'), kata = $$('.tnt>span'), cc = $('.cc'), gal = $('.ol-gal'), jalur = $('.ol-jlr'), kartu = $$('.ol-krt'), alt = $$('.ol-s.alt'), hs = $$('.hs'), foto = $$('.ol-ft:not(.ol-jlr) img'), bar = h('i', { class: 'ol-bar', 'aria-hidden': 'true' }); root.append(bar);
  if (tl) tl.append(h('li', { class: 'hti-w', role: 'presentation', 'aria-hidden': 'true' }, svgUtuh('0 0 24 24', '<path d="M12 21C5 16 2 12 2 8c0-6 7-7 10-2 3-5 10-4 10 2 0 4-3 8-10 13Z"/>', 'hti')));
  let latar = [], senja = []; const cariLatar = () => { latar = [...document.querySelectorAll('.ol>.pmd .pmd-l,.ol-kiri .pmd-l')]; senja = [...document.querySelectorAll('.ol>.pmd .pmd-sj,.ol-kiri .pmd-sj')]; };
  const terbang = teman(root, d), figs = jalur ? [...jalur.children] : [], hit = $('.ol-hit');

  // Bagian yang "dipegang" layar sementara isinya bergerak. Kalau isinya lebih tinggi dari layar, biarkan mengalir biasa.
  let lebih = 0; const ukur = () => {
    cariLatar();
    const H = innerHeight / skala();
    for (const s of [kutip, gal]) { if (!s) continue; const l = s.querySelector('.lekat'); if (!l) continue; s.classList.add('dipegang'); s.classList.remove('rapat'); const ruang = l.clientHeight, sesak = () => { l.style.height = 'auto'; const perlu = l.offsetHeight; l.style.height = ''; return perlu > ruang + 2; };
      if (sesak()) { s.classList.add('rapat'); if (sesak()) s.classList.remove('dipegang', 'rapat'); } }
    if (jalur) { lebih = Math.max(0, jalur.scrollWidth - jalur.parentNode.clientWidth); gal.style.height = gal.classList.contains('dipegang') ? `calc(100*var(--vl) + ${Math.round(lebih * 1.15)}px)` : ''; }
    const muat = kartu.length > 1 && kartu.every((k) => k.offsetHeight < H * .84); $('.ol-tpk')?.classList.toggle('susun', muat); kartu.forEach((k, i) => k.style.setProperty('--atas', `${Math.max(12, (H - k.offsetHeight) / 2 - 14) + i * 14}px`)); hitung();
  };
  const skala = () => root.getBoundingClientRect().width / root.offsetWidth || 1;

  let antre = false; const hitung = () => {
    antre = false; const H = innerHeight, y = scrollY, penuh = document.documentElement.scrollHeight - H, p = jepit(y / (hero.offsetHeight * skala() || H)); bar.style.transform = `scaleX(${penuh > 0 ? jepit(y / penuh) : 0})`;
    const kotak = (e) => e.getBoundingClientRect(), dekat = (r) => r.bottom > -100 && r.top < H + 100, tahan = (r) => jepit(-r.top / Math.max(1, r.height - H));
    if (y < H * 1.2) { if (hAtas) hAtas.style.transform = `translateY(${-p * 34}%)`; if (hBawah) hBawah.style.transform = `translateY(${p * 12}%) scale(${1 + p * .14})`; hIsi.style.transform = `translateY(${p * 26}%) scale(${1 - p * .1})`; hIsi.style.opacity = String(jepit(1 - p * 1.25)); }
    // Lembar latar melebar dari tengah saat naik ke layar
    alt.forEach((e) => { const r = kotak(e); if (dekat(r)) { const b = 1 - jepit((H - r.top) / (H * .55)); e.style.clipPath = b > .001 ? `inset(0 ${(b * 11).toFixed(2)}% 0 round ${(b * 46).toFixed(0)}px)` : 'none'; } });
    // Kutipan: tinta terisi kata demi kata
    if (kutip) { const r = kotak(kutip); if (dekat(r)) { const m = kutip.classList.contains('dipegang') ? jepit(tahan(r) * 1.18 + .06) : jepit((H * .8 - r.top) / (H * .75)); kata.forEach((k, i) => { k.style.opacity = String(jepit(m * (kata.length + 5) - i, .14, 1).toFixed(2)); }); } }
    // Cincin bertaut
    if (cc) { const r = kotak(cc); if (dekat(r)) { const m = jepit((H * .96 - r.top) / (H * .46)); cc.style.setProperty('--m', (1 - m).toFixed(3)); cc.classList.toggle('taut', m > .97); } }
    // Kartu acara menumpuk: yang lama mundur saat yang baru datang
    if (kartu.length > 1) kartu.forEach((k, i) => { const n = kartu[i + 1]; if (!n || !k.parentNode.classList.contains('susun')) return k.style.scale = ''; const a = kotak(k), b = kotak(n), t = jepit(1 - (b.top - a.top) / (a.height * .95)); k.style.scale = (1 - t * .09).toFixed(3); k.style.setProperty('--gelap', (t * .5).toFixed(2)); });
    // Galeri berjalan ke samping
    if (jalur && gal.classList.contains('dipegang')) { const r = kotak(gal); if (dekat(r)) { const m = tahan(r); jalur.style.transform = `translateX(${(-m * lebih).toFixed(1)}px)`; const W = kotak(gal); figs.forEach((f) => { const q = kotak(f), t = jepit((q.left + q.width / 2 - W.left - W.width / 2) / W.width, -1, 1); f.style.transform = `perspective(900px) rotateY(${(-t * 26).toFixed(1)}deg) scale(${(1 - Math.abs(t) * .1).toFixed(3)})`; f.querySelector('img').style.translate = `${(-t * 6).toFixed(1)}% 0`; }); const ke = `${Math.min(figs.length, Math.round(m * (figs.length - 1)) + 1)} / ${figs.length}`; if (hit.textContent !== ke) hit.textContent = ke; } }
    const geser = (e, f) => { const r = kotak(e); if (dekat(r)) f((r.top + r.height / 2 - H / 2) / H); };
    foto.forEach((e) => geser(e.parentNode, (t) => { e.style.translate = `0 ${(-t * 7).toFixed(2)}%`; }));
    hs.forEach((e) => geser(e, (t) => { e.style.translate = `0 ${(t * (e.classList.contains('bw') ? -26 : 26)).toFixed(1)}px`; }));
    if (tl) { const r = kotak(tl); if (dekat(r)) tl.style.setProperty('--maju', jepit((H * .66 - r.top) / r.height).toFixed(3)); }
    latar.forEach((l) => { const m = penuh > 0 ? jepit(y / penuh) : 0; l.style.transform = `translateY(${(-m * l.dataset.d * 7 + Math.sin(m * 7) * l.dataset.d * 1.2).toFixed(2)}%) scale(${(1.02 + m * l.dataset.d * .3).toFixed(4)})`; }); senja.forEach((e) => { e.style.opacity = penuh > 0 ? (jepit(y / penuh * 1.25 - .25) * .85).toFixed(3) : 0; });
    const ra = kotak(akhir); if (eB && ra.top < H) eB.style.transform = `translateY(${jepit((ra.bottom - H) / ra.height) * 42}%)`;
    // Teman terbang: singgah di kiri, menyeberang, singgah di kanan; di akhir hinggap di atas nama
    const nm = akhir.querySelector('.k-nama'), rn = nm && kotak(nm), o = kotak(root);
    if (rn && rn.top < H * .82) terbang(jepit((rn.right - o.left) / o.width - .1, .1, .84), (rn.top - 34 * skala()) / H);
    else { const s = Math.sin(y / H * 1.75 + 2.2), sisi = Math.sign(s) * Math.abs(s) ** .3; terbang(.455 + .425 * sisi, .3 + .2 * Math.sin(y / H * 2.6)); }
  };
  semua.forEach((e) => io.observe(e)); ukur(); document.fonts.ready.then(ukur); isi.querySelectorAll('img').forEach((i) => i.complete || i.addEventListener('load', ukur)); if (jalur) new MutationObserver(() => { figs.splice(0, figs.length, ...jalur.children); ukur(); }).observe(jalur, { childList: true });
  addEventListener('scroll', () => { if (!antre) { antre = true; requestAnimationFrame(hitung); } }, { passive: true }); addEventListener('resize', ukur);
  // Penutup: segel dicap, lalu kembang api
  const cap = akhir.querySelector('.cap'); new IntersectionObserver((es, o) => { if (!es.some((e) => e.isIntersecting)) return; o.disconnect(); cap.classList.add('jatuh'); const r = root.getBoundingClientRect(); [[.5, .42, 620], [.22, .3, 1200], [.78, .26, 1650], [.5, .2, 2200]].forEach(([a, b, t], i) => setTimeout(() => tabur(root, d, r.left + r.width * a, innerHeight * b, 22, i > 0), t)); }, { threshold: .9 }).observe(cap);
}

/** Tombol gulir otomatis; berhenti begitu layar disentuh. */
export function gulirSendiri() {
  let jalan = false, y = 0, lalu = 0; const henti = () => { jalan = false; b.setAttribute('aria-pressed', 'false'); }, maju = (t) => { if (!jalan) return; const dt = Math.min(50, t - (lalu || t)); lalu = t; y += dt * .085; scrollTo({ top: y, behavior: 'instant' }); if (y >= document.documentElement.scrollHeight - innerHeight - 1) return henti(); requestAnimationFrame(maju); };
  const b = h('button', { class: 'ol-gsr', type: 'button', hidden: true, 'aria-label': 'Gulir otomatis', title: 'Gulir otomatis', 'aria-pressed': 'false', onclick: () => { if (jalan) return henti(); jalan = true; lalu = 0; y = scrollY; b.setAttribute('aria-pressed', 'true'); requestAnimationFrame(maju); } }, svg('0 0 24 24', '<path d="m6 6 6 6 6-6M6 13l6 6 6-6"/>', ''));
  ['wheel', 'touchstart', 'keydown', 'pointerdown'].forEach((e) => addEventListener(e, (x) => { if (jalan && !b.contains(x.target)) henti(); }, { passive: true })); return b;
}
