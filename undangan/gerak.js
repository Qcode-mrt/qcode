// Animasi undangan online: pembuka sampul, gerak saat digulir, dan hiasan yang beterbangan.
// Semua gerak memakai transform/opacity/clip-path supaya tetap ringan di HP.
import { h } from './dom.js';
import { themeOf, paletteOf } from './ornamen.js';

export const PEMBUKA = { otomatis: 'Otomatis (sesuai desain)', amplop: 'Amplop & segel lilin', gerbang: 'Gerbang terbuka', tirai: 'Tirai panggung', mekar: 'Mekar & konfeti' };
/** Gaya pembuka: pilihan pemilik, atau yang paling cocok dengan jenis acara dan desainnya. */
export const gayaPembuka = (d) => PEMBUKA[d.bukaan] && d.bukaan !== 'otomatis' ? d.bukaan
  : d.jenis === 'ultah' || themeOf(d.tema).kat === 'anak' ? 'mekar' : { mewah: 'tirai', adat: 'gerbang', islami: 'gerbang' }[themeOf(d.tema).kat] || 'amplop';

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
  const daun = ['kiri', 'kanan'].map((s) => { const x = h('div', { class: `gb gb-${s}` }, h('div', { class: 'gb-in' }, [...c.childNodes].map((n) => n.cloneNode(true)), h('i', { class: 'gb-byg' }))); x.inert = true; return x; });
  const sinar = h('i', { class: 'gb-sinar' }), kunci = h('div', { class: 'gb-kunci' }, segel(d)); c.classList.add('belah'); c.replaceChildren(sinar, ...daun, kunci); const k = c.getBoundingClientRect();
  gerak(kunci, [{ transform: 'scale(0) rotate(-140deg)', opacity: 0 }, { transform: 'scale(1.12) rotate(6deg)', opacity: 1, offset: .75 }, { transform: 'none', opacity: 1 }], 620); await tidur(700);
  gerak(kunci, { transform: ['none', 'scale(1.5) rotate(90deg)'], opacity: [1, 0] }, 480); gerak(sinar, { opacity: [0, 1], transform: ['scaleX(.02)', 'scaleX(1)'] }, 900); await tidur(200);
  taburkan(k.left + k.width / 2, k.top + k.height * .5, 24);
  daun.forEach((x, i) => { gerak(x, { transform: ['perspective(1500px) rotateY(0)', `perspective(1500px) rotateY(${i ? -104 : 104}deg)`] }, 1500, { easing: 'cubic-bezier(.65,0,.25,1)' }); gerak(x.querySelector('.gb-byg'), { opacity: [0, 1] }, 1300); });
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

export function pasangGerak(root, isi) {
  const tenang = matchMedia('(prefers-reduced-motion:reduce)').matches, semua = [...isi.querySelectorAll('.up')]; if (tenang) { semua.forEach((e) => e.classList.add('in')); return; }
  // Yang masuk layar bersamaan muncul bergantian, dari atas ke bawah
  const io = new IntersectionObserver((es) => es.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top).forEach((e, i) => { e.target.style.setProperty('--td', `${Math.min(i, 7) * 120}ms`); e.target.classList.add('in'); io.unobserve(e.target); }), { threshold: .12, rootMargin: '0px 0px -7% 0px' }); semua.forEach((e) => io.observe(e));
  const hero = isi.querySelector('.ol-hero'), akhir = isi.querySelector('.ol-end'), hAtas = hero.querySelector('.or-t'), hBawah = hero.querySelector('.or-b'), hIsi = hero.querySelector('.ol-ci'), eB = akhir.querySelector('.or-b'), tl = isi.querySelector('.ol-tl'), foto = [...isi.querySelectorAll('.ol-ft img')], hs = [...isi.querySelectorAll('.ol-s>.hs')], bar = h('i', { class: 'ol-bar', 'aria-hidden': 'true' }); root.append(bar);
  let antre = false; const hitung = () => {
    antre = false; const H = innerHeight, y = scrollY, penuh = document.documentElement.scrollHeight - H, p = Math.min(1, y / (hero.offsetHeight || H)); bar.style.transform = `scaleX(${penuh > 0 ? Math.min(1, y / penuh) : 0})`;
    if (y < H * 1.2) { if (hAtas) hAtas.style.transform = `translateY(${-p * 34}%)`; if (hBawah) hBawah.style.transform = `translateY(${p * 12}%) scale(${1 + p * .14})`; hIsi.style.transform = `translateY(${p * 26}%) scale(${1 - p * .1})`; hIsi.style.opacity = String(Math.max(0, 1 - p * 1.25)); }
    const tampak = (e) => { const r = e.getBoundingClientRect(); return r.bottom > -80 && r.top < H + 80 ? (r.top + r.height / 2 - H / 2) / H : null; };
    foto.forEach((e) => { const t = tampak(e.parentNode); if (t != null) e.style.translate = `0 ${(-t * 7).toFixed(2)}%`; });
    hs.forEach((e) => { const t = tampak(e); if (t != null) e.style.translate = `0 ${(t * (e.classList.contains('bw') ? -26 : 26)).toFixed(1)}px`; });
    if (eB) { const r = akhir.getBoundingClientRect(); if (r.top < H) eB.style.transform = `translateY(${Math.max(0, (r.bottom - H) / r.height) * 42}%)`; }
    if (tl) { const r = tl.getBoundingClientRect(); tl.style.setProperty('--maju', Math.min(1, Math.max(0, (H * .72 - r.top) / r.height)).toFixed(3)); }
  };
  addEventListener('scroll', () => { if (!antre) { antre = true; requestAnimationFrame(hitung); } }, { passive: true }); addEventListener('resize', hitung); hitung();
}

/** Tombol gulir otomatis; berhenti begitu layar disentuh. */
export function gulirSendiri() {
  let jalan = false, y = 0, lalu = 0; const henti = () => { jalan = false; b.setAttribute('aria-pressed', 'false'); }, maju = (t) => { if (!jalan) return; const dt = Math.min(50, t - (lalu || t)); lalu = t; y += dt * .055; scrollTo({ top: y, behavior: 'instant' }); if (y >= document.documentElement.scrollHeight - innerHeight - 1) return henti(); requestAnimationFrame(maju); };
  const b = h('button', { class: 'ol-gsr', type: 'button', hidden: true, 'aria-label': 'Gulir otomatis', title: 'Gulir otomatis', 'aria-pressed': 'false', onclick: () => { if (jalan) return henti(); jalan = true; lalu = 0; y = scrollY; b.setAttribute('aria-pressed', 'true'); requestAnimationFrame(maju); } }, svg('0 0 24 24', '<path d="m6 6 6 6 6-6M6 13l6 6 6-6"/>', ''));
  ['wheel', 'touchstart', 'keydown', 'pointerdown'].forEach((e) => addEventListener(e, (x) => { if (jalan && !b.contains(x.target)) henti(); }, { passive: true })); return b;
}
