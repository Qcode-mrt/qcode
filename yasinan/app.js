// Buku Yasin dan tahlil untuk dibaca di HP: halaman dibalik seperti buku, posisi terakhir diingat.
import { BAB, BUKU, isiBab } from './bab.js';
import { sampul, sudut, bintang, bingkaiNomor } from './sampul.js';
const $ = (s) => document.querySelector(s), KUNCI = 'qcode.yasinan', TEMA = { zamrud: ['Zamrud', '#0d3b30', '#d9b560'], marun: ['Marun', '#5c1626', '#dfb36c'], kopi: ['Kopi', '#4a2f1b', '#d6a75c'], ungu: ['Ungu', '#33255c', '#e0bd74'], laut: ['Laut', '#0f4a55', '#dcb766'], mawar: ['Mawar', '#8a4a52', '#edc98b'], malam: ['Malam', '#16181f', '#c9a24f'] };
const S = { buku: 'yasin', warna: {}, pos: {}, bayi: '', ayahBayi: '', anak: 'l', arab: 30, kecil: 16, latin: true, arti: true, nyala: true, almarhum: '', jk: 'pria', bab: '', di: '' }; try { Object.assign(S, JSON.parse(localStorage.getItem(KUNCI))); } catch {} 
if (S.tema) { S.warna.yasin = S.tema; S.pos.yasin = { bab: S.bab, di: S.di, geser: S.geser }; delete S.tema; }   // simpanan versi lama
const tuju = new URLSearchParams(location.hash.slice(1)); if (BUKU[tuju.get('buku')]) S.buku = tuju.get('buku'); if (!BUKU[S.buku]) S.buku = 'yasin';
const ambilPos = () => { const p = S.pos[S.buku] || {}; S.bab = BUKU[S.buku].urut.includes(p.bab) ? p.bab : ''; S.di = p.di || ''; S.geser = p.geser || 0; }; ambilPos();
const simpan = () => { S.pos[S.buku] = { bab: S.bab, di: S.di, geser: S.geser }; try { localStorage.setItem(KUNCI, JSON.stringify(S)); } catch {} };
const h = (t, a = {}, ...isi) => { const e = document.createElement(t); for (const [k, v] of Object.entries(a)) { if (v === false || v == null) continue; if (k.startsWith('on')) e[k] = v; else if (k === 'html') e.innerHTML = v; else e.setAttribute(k, v === true ? '' : v); } e.append(...isi.flat().filter((x) => x != null)); return e; };
const IK = { rumah: 'M15 5l-7 7 7 7', daftar: 'M5 6h14M5 12h14M5 18h9', huruf: 'M3 19l5.500-14L14 19M5 14h7M15 19l3-8 3 8M16 16.500h4', tutup: 'M6 6l12 12M18 6L6 18', kiri: 'M14 6l-6 6 6 6', kanan: 'M10 6l6 6-6 6' }, ik = (n) => h('span', { html: `<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${IK[n].replace(/\.500/g, '.5')}"/></svg>` });
const buku = $('#buku'), meja = $('#meja'), SELA = 40, hitungan = {}; let html = '', jml = 1, kini = 0, per = 1, vw = 0, sibuk = false, diam = matchMedia('(prefers-reduced-motion:reduce)');
const warnaKini = () => (TEMA[S.warna[S.buku]] ? S.warna[S.buku] : BUKU[S.buku].warna), urutan = () => BUKU[S.buku].urut;
function pakaiTema() { document.documentElement.dataset.tema = warnaKini(); const c = getComputedStyle(document.documentElement); document.documentElement.style.setProperty('--nb', bingkaiNomor(c.getPropertyValue('--a').trim())); document.querySelector('meta[name=theme-color]').content = TEMA[warnaKini()][1]; }

/* ---------- halaman ---------- */
const bab = () => BAB[S.bab];
function hal(n, sisi = '') { // satu halaman kertas: bingkai, kepala, dan jendela ke kolom ke-n
  const e = h('div', { class: `lb ${sisi}` }), ada = n >= 0 && n < jml; e.append(h('div', { class: 'bg', html: sudut.repeat(4) }));
  if (ada) { const isi = h('div', { class: 'is', html }); isi.style.transform = `translateX(${-n * (vw + SELA)}px)`; e.append(h('div', { class: 'kp' }, h('span', {}, bab().n), h('span', { class: 'ar', lang: 'ar' }, bab().a)), h('div', { class: 'vp' }, isi), h('div', { class: 'kk' }, String(n + 1))); pasangHitung(isi); }
  return e;
}
const pasang = () => { buku.replaceChildren(...(per === 2 ? [hal(kini, 'kr'), hal(kini + 1, 'kn')] : [hal(kini, 'kn')])); };
function ukur() {
  const r = meja.getBoundingClientRect(); per = r.width >= 980 && r.width > r.height * 1.15 ? 2 : 1; const lt = Math.floor(Math.min(r.height - 12, 900)), lw = Math.floor(per === 2 ? Math.min((r.width - 150) / 2, lt * .78) : Math.min(r.width - 14, lt * .8)), px = lw < 420 ? 20 : 34; vw = lw - px * 2;
  buku.dataset.per = per; for (const [k, v] of Object.entries({ '--lw': lw, '--lt': lt, '--px': px, '--vw': vw, '--vt': lt - 46 - 44, '--uk': S.arab })) buku.style.setProperty(k, `${v}px`); buku.style.setProperty('--ul', S.kecil);
}
/** Hitung jumlah halaman dan cari halaman tempat potongan `di` berada. */
function hitungHalaman(di, geser = 0) {
  kini = 0; jml = 1; const e = hal(0); e.style.cssText = 'position:absolute;visibility:hidden'; buku.append(e); const isi = e.querySelector('.is'); jml = Math.max(1, Math.round((isi.scrollWidth + SELA) / (vw + SELA)));
  const t = di && isi.querySelector(`[data-i="${CSS.escape(di)}"]`); let n = 0; if (t) n = Math.floor((t.getClientRects()[0].left - isi.getBoundingClientRect().left + 4) / (vw + SELA)) + geser; e.remove(); return Math.min(Math.max(0, n), jml - 1);
}
/** Ayat pertama yang terlihat, untuk mengingat posisi. */
function catat() { const isi = buku.querySelector('.lb:not(.dn .lb) .is'); if (!isi) return; const v = isi.parentNode.getBoundingClientRect(); let ada; for (const a of isi.querySelectorAll('[data-i]')) { const R = [...a.getClientRects()], r = R.find((x) => x.left >= v.left - 4 && x.left < v.right - 4); if (!r) continue; const g = Math.round((v.left - R[0].left) / (vw + SELA)); if (!ada || !g) { S.di = a.dataset.i; S.geser = Math.max(0, g); } ada = 1; if (!g) break; } simpan(); }
function bilah() {
  const i = urutan().indexOf(S.bab), akhir = kini + per >= jml; $('#judul').replaceChildren(ik('daftar'), h('span', {}, bab().n)); $('#hal').textContent = `${kini + 1} / ${jml}`; $('#hal').setAttribute('aria-label', `Halaman ${kini + 1} dari ${jml}, buka daftar isi`);
  $('#maju').replaceChildren(akhir && urutan()[i + 1] ? BAB[urutan()[i + 1]].n.replace(/^(Surat|Sholat|Sholawat) /, '').slice(0, 16) : 'Lanjut', ik('kanan')); $('#maju').disabled = akhir && !urutan()[i + 1]; $('#mundur').replaceChildren(ik('kiri'), 'Balik'); $('#mundur').disabled = !kini && !i;
}
async function bukaBab(id, { di = '', geser = 0, akhir = false } = {}) {
  S.bab = id; try { html = await isiBab(id, S); } catch { html = '<p class="ak">Bab ini belum bisa dimuat. Cek sinyal, lalu buka lagi.</p>'; } await document.fonts.ready; ukur(); const n = hitungHalaman(di, geser); kini = akhir ? jml - 1 : n; if (per === 2) kini -= kini % 2; pasang(); catat(); bilah();
}
const ulang = async () => { const di = S.di, geser = S.geser || 0; html = await isiBab(S.bab, S); ukur(); kini = hitungHalaman(di, geser); if (per === 2) kini -= kini % 2; pasang(); bilah(); };
async function balik(a) {
  if (sibuk) return; const n = kini + a * per, i = urutan().indexOf(S.bab); sibuk = true;
  try {
    const lain = n < 0 || n >= jml, t = urutan()[i + a]; if (lain && !t) return;
    const depan = a > 0 ? hal(per === 2 ? kini + 1 : kini, 'kn') : per === 2 ? hal(kini, 'kr') : null, tetap = per === 2 ? (a > 0 ? hal(kini, 'kr') : hal(kini + 1, 'kn')) : null;
    if (lain) await bukaBab(t, { akhir: a < 0 }); else { kini = n; pasang(); catat(); bilah(); }
    if (diam.matches) return;
    /* helai yang sedang dibalik: sisi depan halaman lama, sisi belakang halaman baru */
    const d = h('div', { class: 'dn' }), L = [...buku.querySelectorAll('.lb')]; let dari, ke;
    if (per === 1) { d.append(a > 0 ? depan : hal(kini, 'kn')); d.style.cssText = 'left:0;transform-origin:left center'; [dari, ke] = a > 0 ? [0, -115] : [-115, 0]; }
    else if (a > 0) { d.append(depan, L[0].cloneNode(true)); d.style.cssText = 'left:var(--lw);transform-origin:left center'; L[0].replaceWith(tetap); [dari, ke] = [0, -180]; } else { d.append(depan, L[1].cloneNode(true)); d.style.cssText = 'left:0;transform-origin:right center'; L[1].replaceWith(tetap); [dari, ke] = [0, 180]; }
    buku.append(d); await d.animate([{ transform: `rotateY(${dari}deg)` }, { transform: `rotateY(${ke}deg)` }], { duration: per === 2 ? 620 : 420, easing: 'cubic-bezier(.45,.05,.35,1)' }).finished.catch(() => {}); pasang();
  } finally { buku.querySelectorAll('.dn').forEach((x) => x.remove()); sibuk = false; }
}

/* ---------- hitungan zikir ---------- */
function pasangHitung(isi) { isi.querySelectorAll('.ht').forEach((b) => { const n = hitungan[b.dataset.h] || 0, m = +b.dataset.m; b.classList.toggle('ok', n >= m); b.firstChild.textContent = n; b.lastChild.textContent = n >= m ? 'Sudah selesai' : `Ketuk tiap selesai (${m}×)`; }); }
buku.addEventListener('click', (e) => { const b = e.target.closest('.ht'); if (!b) return; const k = b.dataset.h, m = +b.dataset.m, n = hitungan[k] || 0; hitungan[k] = n >= m ? 0 : n + 1; navigator.vibrate?.(hitungan[k] === m ? [60, 50, 60] : 12); buku.querySelectorAll('.is').forEach(pasangHitung); });

/* ---------- sentuhan ---------- */
let m0 = null; meja.onpointerdown = (e) => { m0 = { x: e.clientX, y: e.clientY, t: e.target.closest('.ht') }; }; meja.onpointercancel = () => { m0 = null; };
meja.onpointerup = (e) => { if (!m0) return; const dx = e.clientX - m0.x, dy = e.clientY - m0.y, t = m0.t; m0 = null; if (Math.abs(dx) > 38 && Math.abs(dx) > Math.abs(dy) * 1.2) return balik(dx < 0 ? 1 : -1); if (t || Math.hypot(dx, dy) > 12) return; const r = meja.getBoundingClientRect(), p = (e.clientX - r.left) / r.width; if (p > .7) balik(1); else if (p < .3) balik(-1); };
addEventListener('keydown', (e) => { if ($('#baca').hidden || document.querySelector('dialog[open]')) return; if (['ArrowRight', 'PageDown'].includes(e.key)) balik(1); else if (['ArrowLeft', 'PageUp'].includes(e.key)) balik(-1); });
$('#maju').onclick = () => balik(1); $('#mundur').onclick = () => balik(-1);
let jt; addEventListener('resize', () => { clearTimeout(jt); jt = setTimeout(() => { if (!$('#baca').hidden) ulang(); }, 200); });

/* ---------- layar tetap menyala ---------- */
let kunciLayar; async function nyala() { try { if (S.nyala && !$('#baca').hidden && document.visibilityState === 'visible') { if (!kunciLayar || kunciLayar.released) kunciLayar = await navigator.wakeLock?.request('screen'); } else if (kunciLayar) { await kunciLayar.release(); kunciLayar = null; } } catch {} }
document.addEventListener('visibilitychange', nyala);

/* ---------- lembar ---------- */
const lembar = (d, judul, ...isi) => { d.replaceChildren(h('div', { class: 'kl' }, h('h2', {}, judul), h('button', { type: 'button', class: 'tt', 'aria-label': 'Tutup', onclick: () => d.close() }, ik('tutup'))), h('div', { class: 'dl' }, ...isi)); if (!d.open) d.showModal(); d.onclick = (e) => { if (e.target === d) d.close(); }; };
function daftarIsi() {
  const d = $('#isi'), b = bab(), ke = b?.ke && !$('#baca').hidden ? h('form', { class: 'ka' }, h('label', { for: 'kea' }, `Ke ayat (1–${b.ke})`), h('input', { id: 'kea', type: 'number', inputmode: 'numeric', min: 1, max: b.ke }), h('button', { type: 'submit' }, 'Buka')) : null;
  if (ke) ke.onsubmit = (e) => { e.preventDefault(); const n = Math.min(b.ke, Math.max(1, +ke.elements.kea.value || 1)); d.close(); bukaBab(S.bab, { di: String(n) }); };
  lembar(d, `Isi buku ${BUKU[S.buku].n}`, ke, ...BUKU[S.buku].kel.flatMap(([n, L]) => [h('h3', {}, n), h('ul', { class: 'df' }, L.map((k) => h('li', {}, h('button', { type: 'button', 'aria-current': k === S.bab && !$('#baca').hidden ? 'true' : null, onclick: () => { d.close(); masuk(k); } }, h('span', {}, BAB[k].n, BAB[k].s ? h('small', {}, BAB[k].s) : null), h('span', { class: 'ar', lang: 'ar' }, BAB[k].a)))))]));
  d.scrollTop = 0;
}
function tampilan() {
  const d = $('#tampilan'), terap = () => { simpan(); if (!$('#baca').hidden) ulang(); }, sak = (n, k, f = terap) => { const c = h('input', { type: 'checkbox', onchange: () => { S[k] = c.checked; f(); } }); c.checked = S[k]; return h('label', { class: 'sk' }, n, c); }, ger = (n, k, a, b) => h('label', { class: 'sk' }, n, h('input', { type: 'range', min: a, max: b, value: S[k], onchange: (e) => { S[k] = +e.target.value; terap(); } }));
  const ketik = (k, n) => { const e = h('input', { type: 'text', maxlength: 60, placeholder: n, 'aria-label': n, onchange: () => { S[k] = e.value.trim(); terap(); gambarSampul(); } }); e.value = S[k]; return e; }, dua = (k, L) => h('div', { class: 'pl' }, L.map(([v, n]) => h('button', { type: 'button', 'aria-pressed': String(v === S[k]), onclick: () => { S[k] = v; terap(); tampilan(); } }, n)));
  lembar(d, 'Tampilan', sak('Bacaan latin', 'latin'), sak('Arti Indonesia', 'arti'), ger('Huruf Arab', 'arab', 22, 48), ger('Latin dan arti', 'kecil', 14, 24), sak('Layar tetap menyala', 'nyala', () => { simpan(); nyala(); }),
    h('h3', {}, 'Warna buku'), h('div', { class: 'wr' }, Object.entries(TEMA).map(([k, [n, w, e]]) => h('button', { type: 'button', 'aria-pressed': String(k === warnaKini()), onclick: () => { S.warna[S.buku] = k; simpan(); pakaiTema(); gambarSampul(); tampilan(); } }, h('i', { style: `background:${w};border-color:${e}` }), n))),
    ...(S.buku === 'yasin' ? [h('h3', {}, 'Didoakan untuk'), h('div', { class: 'al' }, ketik('almarhum', 'Nama almarhum, boleh kosong'), dua('jk', [['pria', 'Almarhum'], ['wanita', 'Almarhumah']]))] : S.buku === 'akikah' ? [h('h3', {}, 'Nama bayi'), h('div', { class: 'al' }, ketik('bayi', 'Nama bayi'), ketik('ayahBayi', 'Nama ayah'), dua('anak', [['l', 'Laki-laki'], ['p', 'Perempuan']]))] : []),
    h('p', { class: 'ct' }, 'Bacaan latin hanya alat bantu, yang benar mengikuti huruf Arabnya. Susunan bacaan bisa berbeda di tiap daerah, tanyakan ke ustaz setempat bila ragu.'));
}
$('#judul').onclick = $('#hal').onclick = daftarIsi; $('#atur').append(ik('huruf')); $('#atur').onclick = tampilan; $('#keSampul').append(ik('rumah')); $('#keSampul').onclick = () => history.back();

/* ---------- sampul ---------- */
const sebut = () => { const n = /^\d+$/.test(S.di) ? `, ayat ${S.di}` : ''; return `${BAB[S.bab].n}${n}`; };
function gambarSampul() {
  const b = { id: S.buku, ...BUKU[S.buku] }, awal = b.urut[0], nama = S.buku === 'akikah' && S.bayi ? S.bayi.replace(/[<>&]/g, '') : ''; $('#sampul').classList.remove('buka'); $('#sampul').replaceChildren(h('div', { class: 'rk', role: 'group', 'aria-label': 'Pilih buku' }, Object.entries(BUKU).map(([k, x]) => h('button', { type: 'button', 'aria-pressed': String(k === S.buku), onclick: () => { simpan(); S.buku = k; ambilPos(); simpan(); pakaiTema(); gambarSampul(); } }, x.n))), h('div', { class: 'bk' }, h('div', { class: 'ld' }), h('button', { type: 'button', class: 'kv', 'aria-label': 'Buka buku', html: sampul(b, nama), onclick: () => masuk(awal) })),
    h('div', { class: 'tb' }, S.bab ? h('button', { type: 'button', class: 'ut', onclick: () => masuk(S.bab, S.di, S.geser) }, 'Lanjut membaca', h('small', {}, sebut())) : null, h('button', { type: 'button', class: S.bab ? 'kd' : 'ut', onclick: () => masuk(awal) }, S.bab ? 'Mulai dari awal' : 'Mulai membaca'), h('div', { class: 'dua' }, h('button', { type: 'button', class: 'kd', onclick: daftarIsi }, 'Daftar isi'), h('button', { type: 'button', class: 'kd', onclick: tampilan }, 'Tampilan'))));
}
async function masuk(id, di = '', geser = 0) {
  if ($('#baca').hidden) { if (!diam.matches) { $('#sampul').classList.add('buka'); await new Promise((r) => setTimeout(r, 620)); } $('#sampul').hidden = true; $('#baca').hidden = false; history.pushState({ baca: 1 }, ''); nyala(); }
  await bukaBab(id, { di, geser });
}
addEventListener('popstate', () => { document.querySelectorAll('dialog[open]').forEach((d) => d.close()); if (!$('#baca').hidden) { catat(); $('#baca').hidden = true; $('#sampul').hidden = false; gambarSampul(); nyala(); } });
pakaiTema(); gambarSampul(); history.replaceState(null, '', location.pathname); if (BUKU[S.buku].urut.includes(tuju.get('bab'))) masuk(tuju.get('bab'));
navigator.serviceWorker?.register('sw.js').catch(() => {});
