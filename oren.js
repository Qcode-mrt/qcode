import { BULU } from './bulu.js';

// Kucing yang hidup di QCode. Menunggu di halaman masuk, ikut ke dashboard, mengejar kursor, lalu main di tombol.
// Kucingnya tidak pernah menghalangi klik (pointer-events:none). Elusan dibaca dari titik klik yang kosong.
const KUNCI = 'qcode.oren', $ = (s) => document.querySelector(s), acak = (a, b) => a + Math.random() * (b - a);
const TENANG = matchMedia('(prefers-reduced-motion:reduce)').matches;
const simpan = { get hidup() { try { return localStorage.getItem(KUNCI) !== '0'; } catch { return true; } }, set hidup(v) { try { localStorage.setItem(KUNCI, v ? '1' : '0'); } catch { /* diblokir */ } } };

const CSS = `
#oren{position:fixed;left:0;top:0;width:96px;height:96px;margin:-92px 0 0 -48px;z-index:58;pointer-events:none;will-change:transform;contain:layout style}
#oren[hidden]{display:none}#oren.masuk{z-index:91}@media(max-width:640px){#oren{width:76px;height:76px;margin:-73px 0 0 -38px}}
#oren svg{display:block;width:100%;height:100%;overflow:visible;filter:drop-shadow(0 3px 4px #0004)}
#oren .arah{transform-origin:60px 60px;transition:transform .16s}#oren.kiri .arah{transform:scaleX(-1)}
#oren .pz{display:none}#oren[data-p=lari] .p-lari,#oren[data-p=duduk] .p-duduk,#oren[data-p=tepuk] .p-duduk,#oren[data-p=tutup] .p-duduk,#oren[data-p=tidur] .p-tidur,#oren[data-p=gantung] .p-gantung{display:inline}#oren[data-p=gantung] .arah{animation:orAyun 1s ease-in-out infinite;transform-origin:60px -10px}#oren.puff .arah{animation:orPuff .5s}
#tikus{position:fixed;left:0;top:0;width:46px;height:34px;margin:-32px 0 0 -23px;z-index:57;pointer-events:none;will-change:transform}#tikus[hidden]{display:none}#tikus svg{display:block;width:100%;height:100%;overflow:visible;filter:drop-shadow(0 2px 3px #0004)}#tikus.kiri svg{transform:scaleX(-1)}#tikus .tk1,#tikus .tk2{transform-box:fill-box;transform-origin:50% 0;animation:orKaki .14s linear infinite alternate}#tikus .tk2{animation-direction:alternate-reverse}#tikus.henti .tk1,#tikus.henti .tk2{animation:none}#tikus .eko{transform-origin:12px 24px;animation:orEkor .5s ease-in-out infinite}#tikus.henti .kpl{transform-origin:34px 22px;animation:orEndus .22s ease-in-out infinite alternate}
#oren .kp{transition:transform .25s;transform-box:view-box}#oren[data-p=lari] .kp{transform:translate(28px,13px)}#oren[data-p=tidur] .kp{transform:translate(17px,35px) rotate(6deg)}
#oren .mnk{transform:translate(var(--px,0),var(--py,0));transition:transform .12s}
#oren .buka{transform-box:fill-box;transform-origin:center;animation:orKedip 4.300s infinite}#oren .rem{opacity:0}#oren.senang .rem,#oren[data-p=tidur] .rem{opacity:1}#oren.senang .buka,#oren[data-p=tidur] .buka{opacity:0}
#oren .tgn,#oren .mata-tutup{display:none}#oren[data-p=tepuk] .tgn,#oren[data-p=tutup] .mata-tutup{display:inline}#oren .tgn{transform-origin:72px 76px;animation:orTepuk .34s ease-in-out infinite alternate}#oren[data-p=tutup]:not(.intip) .mnk{opacity:0}#oren.intip .tk{transform:translateY(9px)}#oren .tk{transition:transform .2s}
#oren .bdn{transform-origin:60px 96px;animation:orNapas 2.600s ease-in-out infinite}#oren .ek{transform-origin:82px 88px;animation:orEkor 1.900s ease-in-out infinite}#oren .ek2{transform-origin:24px 68px;animation:orEkor .5s ease-in-out infinite}
#oren .k1,#oren .k2{transform-box:fill-box;transform-origin:50% 0;animation:orKaki .26s ease-in-out infinite alternate}#oren .k2{animation-direction:alternate-reverse}#oren[data-p=lari] .loncat{animation:orLoncat .26s ease-in-out infinite alternate}
#oren.geleng .kp{animation:orGeleng .5s 2}#oren.gelap .terang{opacity:0}#oren.gelap svg{filter:none}#oren .terang{transition:opacity .4s}#oren.gelap[data-p=gantung] .terang{opacity:.5}#oren.gelap[data-p=gantung] .kp .terang{opacity:1}#oren.gelap[data-p=gantung] svg{opacity:.8}
#oren .z{opacity:0;font:900 15px system-ui;fill:#7c6cf0;animation:orZ 3s infinite}#oren .z+.z{animation-delay:1s;font-size:20px}#oren[data-p=tidur] .zz{display:inline}#oren .zz{display:none}
#oren .blb{position:absolute;left:50%;bottom:100%;transform:translate(calc(-50% + var(--bx,0px)),6px) scale(.8);opacity:0;transition:.2s;white-space:nowrap;padding:6px 11px;border-radius:13px;background:#fff;color:#2b1a2e;font:700 13px/1.3 system-ui,sans-serif;box-shadow:0 4px 14px #0004}#oren .blb::after{content:"";position:absolute;left:calc(50% - var(--bx,0px));top:100%;margin-left:-6px;border:6px solid transparent;border-top-color:#fff;border-bottom:0}#oren.bicara .blb{opacity:1;transform:translate(calc(-50% + var(--bx,0px)),-2px)}
#oren .ht{position:absolute;left:50%;top:18px;width:20px;height:20px;margin-left:-10px;fill:#ff5d7d;filter:none!important;animation:orHati 1.300s ease-out both}
@keyframes orAyun{0%,100%{transform:rotate(-5deg)}50%{transform:rotate(5deg)}}@keyframes orPuff{0%{transform:scale(1)}45%{transform:scale(1.250,.8)}100%{transform:scale(1)}}@keyframes orEndus{to{transform:translateY(-1.500px) rotate(-5deg)}}
@keyframes orKedip{0%,94%,100%{transform:none}97%{transform:scaleY(.06)}}@keyframes orNapas{50%{transform:scaleY(1.035)}}@keyframes orEkor{0%,100%{transform:rotate(-9deg)}50%{transform:rotate(13deg)}}
@keyframes orKaki{from{transform:rotate(36deg)}to{transform:rotate(-36deg)}}@keyframes orLoncat{to{transform:translateY(-5px) rotate(-3deg)}}@keyframes orTepuk{from{transform:rotate(-30deg)}to{transform:rotate(24deg)}}
@keyframes orGeleng{25%{transform:translateX(-5px) rotate(-7deg)}75%{transform:translateX(5px) rotate(7deg)}}@keyframes orZ{0%{opacity:0;transform:translate(0,8px)}35%,60%{opacity:1}100%{opacity:0;transform:translate(8px,-12px)}}
@keyframes orHati{0%{opacity:0;transform:translate(0,0) scale(.3)}25%{opacity:1}100%{opacity:0;transform:translate(var(--hx),-58px) scale(1.200)}}
@media(prefers-reduced-motion:reduce){#oren *{animation:none!important}}`;

const T = '#2b1a2e';
const gambar = ({ b: O, h: H, g: G, k: K, m: M, t: C }) => `<svg viewBox="0 0 120 100" aria-hidden="true"><g class="arah">
<g class="terang"><g class="pz p-lari"><g class="loncat"><g class="ek2"><path d="M26 66C4 62 4 42 12 34" fill="none" stroke="${G}" stroke-width="9" stroke-linecap="round"/><path d="M10 40l2-6" stroke="${K}" stroke-width="9" stroke-linecap="round"/></g>
 <g stroke="${G}" stroke-width="10" stroke-linecap="round"><path class="k2" d="M36 74v17"/><path class="k1" d="M76 74v17"/></g><rect x="18" y="50" width="72" height="34" rx="17" fill="${O}"/><path d="M34 51v10M46 50v12M58 50v10" stroke="${G}" stroke-width="5" stroke-linecap="round"/><path d="M34 82h40" stroke="${K}" stroke-width="6" stroke-linecap="round"/><g stroke="${O}" stroke-width="10" stroke-linecap="round"><path class="k1" d="M30 74v17"/><path class="k2" d="M82 74v17"/></g></g></g>
<g class="pz p-duduk"><g class="ek"><path d="M82 88c22 2 28-14 20-26" fill="none" stroke="${G}" stroke-width="9" stroke-linecap="round"/><path d="M104 68l-2-6" stroke="${K}" stroke-width="9" stroke-linecap="round"/></g><g class="bdn"><path d="M30 96C26 66 40 46 60 46s34 20 30 50Z" fill="${O}"/>${C ? `<path d="M74 50c12 8 17 24 16 46-10-4-18-26-16-46Z" fill="${C}"/>` : ''}<path d="M31 78l9 2M30 87l9 1M89 78l-9 2M90 87l-9 1" stroke="${G}" stroke-width="4" stroke-linecap="round"/><ellipse cx="60" cy="80" rx="15" ry="17" fill="${K}"/></g><ellipse cx="49" cy="94" rx="10" ry="5.500" fill="${K}"/><ellipse cx="71" cy="94" rx="10" ry="5.500" fill="${K}"/></g>
<g class="pz p-gantung"><g class="ek"><path d="M70 108c22 4 30-10 24-22" fill="none" stroke="${G}" stroke-width="9" stroke-linecap="round"/></g><path d="M38 60C34 90 42 112 60 112s26-22 22-52Z" fill="${O}"/><ellipse cx="60" cy="88" rx="13" ry="18" fill="${K}"/><path d="M50 108v12M70 108v12" stroke="${O}" stroke-width="11" stroke-linecap="round"/><path d="M50 122v.1M70 122v.1" stroke="${K}" stroke-width="12" stroke-linecap="round"/><path d="M36 64L55-8M84 64L65-8" stroke="${O}" stroke-width="11" stroke-linecap="round"/><path d="M56-11v.1M64-11v.1" stroke="${K}" stroke-width="13" stroke-linecap="round"/></g>
<g class="pz p-tidur"><path d="M18 96C10 70 34 58 58 58s46 14 40 38Z" fill="${O}"/><path d="M36 64l3 9M50 60l2 9M64 60l-1 9" stroke="${G}" stroke-width="5" stroke-linecap="round"/><path d="M20 92c14 8 34 6 46 0" fill="none" stroke="${G}" stroke-width="9" stroke-linecap="round"/></g></g>
<g class="kp"><g class="terang"><path d="M25 24L27-4Q28-7 31-5L50 9ZM95 24L93-4Q92-7 89-5L70 9Z" fill="${O}"/><path d="M31 15l1-12 9 7zM89 15l-1-12-9 7z" fill="#ffb3a6"/><path d="M21 32C21 13 37 3 60 3s39 10 39 29-16 27-39 27S21 51 21 32Z" fill="${H}"/>${C ? `<path d="M62 3.100C82 3 96 11 98.500 27 88 27 76 24 72 15 69 9 64 8 62 3.100Z" fill="${C}"/><path d="M21 33C21 20 28 12 38 7 38 18 34 29 21 33Z" fill="${G}"/>` : ''}<path d="M60 4v11M51 5l2 9M69 5l-2 9" stroke="${G}" stroke-width="4" stroke-linecap="round"/><path d="M22 31l8 1M23 39l8-1M98 31l-8 1M97 39l-8-1" stroke="${G}" stroke-width="3" stroke-linecap="round"/><ellipse cx="60" cy="46" rx="17" ry="11" fill="${K}"/><ellipse cx="36" cy="44" rx="6" ry="3.500" fill="#ff8f7d" opacity=".55"/><ellipse cx="84" cy="44" rx="6" ry="3.500" fill="#ff8f7d" opacity=".55"/></g>
 <g class="buka"><ellipse cx="44" cy="30" rx="9" ry="9.500" fill="${M}"/><ellipse cx="76" cy="30" rx="9" ry="9.500" fill="${M}"/><g class="mnk"><ellipse cx="44" cy="31" rx="6" ry="7" fill="${T}"/><ellipse cx="76" cy="31" rx="6" ry="7" fill="${T}"/><circle cx="46.500" cy="28" r="2.300" fill="#fff"/><circle cx="78.500" cy="28" r="2.300" fill="#fff"/></g></g><path class="rem" d="M36 32q8-8 16 0M68 32q8-8 16 0" fill="none" stroke="${T}" stroke-width="3" stroke-linecap="round"/>
 <g class="terang"><path d="M56 40h8l-4 4z" fill="#e2607a"/><path d="M60 44v3M60 47q-4 4-8 1M60 47q4 4 8 1" fill="none" stroke="${T}" stroke-width="2" stroke-linecap="round"/><path d="M38 42l-22-3M38 46l-21 3M82 42l22-3M82 46l21 3" stroke="#fff" stroke-width="1.400" stroke-linecap="round"/>
 <g class="mata-tutup"><g class="tk" stroke-linecap="round"><path d="M38 66L44 36M82 66L76 36" stroke="${O}" stroke-width="14"/><path d="M44 33v.1M76 33v.1" stroke="${K}" stroke-width="19"/></g></g></g></g>
<g class="terang"><g class="tgn"><path d="M76 74L104 58" stroke="${O}" stroke-width="11" stroke-linecap="round"/><circle cx="105" cy="57" r="6.500" fill="${K}"/></g></g></g><g class="zz"><text class="z" x="92" y="40">z</text><text class="z" x="102" y="26">Z</text></g></svg>`;

const el = document.createElement('div');
el.id = 'oren'; el.hidden = true; el.setAttribute('aria-hidden', 'true'); el.innerHTML = '<i></i><span class="blb"></span>';
const tikus = document.createElement('div'); tikus.id = 'tikus'; tikus.hidden = true; tikus.setAttribute('aria-hidden', 'true');
tikus.innerHTML = '<svg viewBox="0 0 46 34"><path class="eko" d="M12 24C2 26 0 16-6 20" fill="none" stroke="#e79aa8" stroke-width="2.600" stroke-linecap="round"/><g stroke="#e79aa8" stroke-width="3.500" stroke-linecap="round"><path class="tk1" d="M16 27v5"/><path class="tk2" d="M21 27v5"/><path class="tk1" d="M30 27v5"/><path class="tk2" d="M34 27v5"/></g><path d="M8 27C6 14 18 9 28 12 38 14 44 21 46 25 46 28 42 29 38 29H12Q8 29 8 27Z" fill="#a9a3b8"/><g class="kpl"><circle cx="27" cy="10" r="7.500" fill="#a9a3b8"/><circle cx="27" cy="10" r="4.600" fill="#f4b3bf"/><circle cx="37" cy="19" r="2" fill="#2b1a2e"/><circle cx="37.600" cy="18.300" r=".7" fill="#fff"/><circle cx="45.500" cy="24.500" r="2" fill="#e2607a"/><path d="M40 25l7-4M40 26.500l8 1" stroke="#fff" stroke-width=".8"/></g></svg>';
document.head.append(Object.assign(document.createElement('style'), { textContent: CSS }));
document.body.append(tikus, el);

/** Ganti warna bulu. Tiap kali portal dibuka, bangun tidur, atau dielus dua kali. */
let warna = 0; try { warna = (Number(localStorage.getItem('qcode.bulu') ?? -1) + 1) % BULU.length || 0; } catch { /* diblokir */ }
function pakaiBulu(puff) { el.firstElementChild.innerHTML = gambar(BULU[warna]); try { localStorage.setItem('qcode.bulu', warna); } catch { /* diblokir */ } if (puff) sekali('puff', 520); }
const gantiBulu = () => { warna = (warna + 1 + Math.floor(Math.random() * (BULU.length - 1))) % BULU.length; pakaiBulu(true); };

const S = { mode: '', x: -80, y: 200, tx: 0, ty: 0, laju: 0, jangkar: null, sampai: null, aksi: 'diam', tunggu: 0, kejar: 0, lompat: null, rantai: 0 };
const kur = { x: innerWidth / 2, y: innerHeight / 2, t: 0, gerak: 0, sentuh: false };
const pose = (p) => { if (el.dataset.p !== p) el.dataset.p = p; };
const sekali = (k, ms) => { el.classList.remove(k); void el.offsetWidth; el.classList.add(k); clearTimeout(sekali[k]); sekali[k] = setTimeout(() => el.classList.remove(k), ms); };
const bicara = (t, ms = 2200) => {
  const b = el.querySelector('.blb'); b.textContent = t; const w = b.offsetWidth / 2 + 8;   // jangan keluar dari pinggir layar
  el.style.setProperty('--bx', `${Math.round(Math.max(w, Math.min(innerWidth - w, S.x)) - S.x)}px`); sekali('bicara', ms);
};
const hati = () => { sekali('senang', 1500); for (let i = 0; i < 4; i++) { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('viewBox', '-16 -14 32 26'); s.setAttribute('class', 'ht'); s.innerHTML = '<path d="M0 10C-18-4-11-16 0-8 11-16 18-4 0 10Z"/>'; s.style.setProperty('--hx', `${(i - 1.5) * 20}px`); s.style.animationDelay = `${i * 90}ms`; el.append(s); setTimeout(() => s.remove(), 1800); } };
/** Aplikasi yang sedang terbuka di dalam portal, kalau ada. */
const bingkai = () => $('#dsh')?.classList.contains('pg-alat') ? document.querySelector('#dAlat iframe:not([hidden])') : null;
/** Kotak elemen dalam ukuran layar portal, juga untuk elemen di dalam aplikasi. */
function kotak(e) {
  if (!e?.isConnected) return null; const r = e.getBoundingClientRect(); if (e.ownerDocument === document) return r;
  const f = e.ownerDocument.defaultView?.frameElement; if (!f || f.hidden) return null; const b = f.getBoundingClientRect(); return new DOMRect(r.x + b.x, r.y + b.y, r.width, r.height);
}
const terlihat = (e) => { const r = kotak(e); if (!r) return null; const a = e.getBoundingClientRect(), d = e.ownerDocument.elementFromPoint(a.x + a.width / 2, a.y + a.height / 2); if (d && !e.contains(d) && !d.contains(e)) return null; return r.width > 24 && r.height > 14 && r.top > 84 && r.top < innerHeight - 20 && r.left > -4 && r.right < innerWidth + 4 ? r : null; };

/** Pergi ke titik (x, y); lompat = melengkung ke atas, untuk naik ke tombol. */
function pergi(x, y, laju, sampai, lompat) {
  S.jangkar = null; S.sampai = sampai || null; S.laju = laju; S.aksi = 'jalan';
  S.tx = Math.max(30, Math.min(innerWidth - 30, x)); S.ty = Math.max(90, Math.min(innerHeight - 6, y));
  S.lompat = lompat ? { x: S.x, y: S.y, t: 0, d: Math.max(.32, Math.hypot(x - S.x, y - S.y) / 620) } : null; if (S.lompat) { S.tx = x; S.ty = y; }
}
const diam = (ms, p = 'duduk') => { S.aksi = 'diam'; S.tunggu = performance.now() + ms; pose(p); };

/** Naik ke tepi atas sebuah tombol, lalu menepuknya. */
function mainTombol(b) {
  const r = terlihat(b); if (!r) return diam(900);
  const f = Math.random() * .6 + .2, dasar = Math.min(innerHeight - 8, r.bottom + 30);
  const naik = () => { const q = terlihat(b); if (!q) return diam(800); pergi(q.left + q.width * f, q.top + 2, 0, () => {
    S.jangkar = { e: b, f }; const lanjut = S.rantai-- > 0; diam(lanjut ? 900 : 2200, 'tepuk'); let n = 0; const tepuk = () => { if (S.jangkar?.e !== b || n++ > 3) return; b.animate([{ rotate:'0deg' }, { rotate:'-2.500deg' }, { rotate:'2.500deg' }, { rotate:'0deg' }], 360); setTimeout(tepuk, 620); }; tepuk();
    if (Math.random() < .3) bicara(['Meong', 'Ini tombol apa?', 'Pencet jangan?'][Math.floor(Math.random() * 3)], 1700);
  }, true); };
  Math.hypot(r.left + r.width * f - S.x, r.top - S.y) > 300 ? pergi(r.left + r.width * f + (S.x < r.left ? -50 : 50), dasar, 250, naik) : naik();
}
function pilihan(dekat) {
  let semua; const f = bingkai();
  if (f) { try { semua = [...f.contentDocument.querySelectorAll('button,a[href],summary,[role=button],h1,h2')].slice(0, 160); } catch { semua = []; } semua.push(...document.querySelectorAll('#dNav .d-ni')); }
  else semua = [...document.querySelectorAll('#dsh .d-btn,#dsh .d-ico,#dsh .d-srch,#dsh .d-main button,#dsh .d-main a,#dHome article,#dNav .d-ni')];
  let c = semua.filter(e => e !== S.akhir && terlihat(e));
  if (dekat) { const d = c.filter(e => { const r = kotak(e); return Math.hypot(r.x + r.width / 2 - S.x, r.y - S.y) < 340; }); if (d.length) c = d; }
  return S.akhir = c[Math.floor(Math.random() * c.length)];
}
/** Kursor diam: main tombol, jalan-jalan, atau tidur. */
function bosan(kini) {
  const lama = kini - Math.max(kur.t, S.bangun || 0);
  if (lama > 45000) { if (S.aksi !== 'tidur') { S.aksi = 'tidur'; pose('tidur'); } S.tunggu = kini + 4000; return; }
  if (S.rantai > 0) { const b = pilihan(true); if (b) return mainTombol(b); } S.rantai = 0;
  const a = Math.random();
  if (a < .62) { S.rantai = Math.floor(Math.random() * 4); const b = pilihan(); if (b) return mainTombol(b); }
  if (a < .84) return pergi(acak(60, innerWidth - 60), acak(innerHeight * .45, innerHeight - 20), 110, () => diam(acak(1500, 3500)));
  diam(acak(1800, 3600));
}

/** Tombol di bawah menu samping untuk memanggil atau mengistirahatkan Si Oren. */
function tombol() {
  const k = $('#dLock'); if (!k) return; let t = $('#dOren');
  if (!t) {
    t = Object.assign(document.createElement('button'), { type: 'button', id: 'dOren', className: 'd-ni', title: 'Kucing yang main di layar' });
    t.dataset.an = 'oren'; t.style.setProperty('--k', '#e67a2b'); t.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 11V4l5 3a11 11 0 0 1 6 0l5-3v7a8 8 0 0 1-16 0Z"/><path d="M9 12v.5M15 12v.5M11 15.500l1 1 1-1"/></svg><span></span>';
    t.onclick = () => { simpan.hidup = !simpan.hidup; aturMode(); }; k.before(t);
  }
  const w = simpan.hidup ? 'Kucing: main' : 'Kucing: tidur', l = t.lastElementChild; if (l.textContent !== w) { l.textContent = w; t.setAttribute('aria-pressed', String(simpan.hidup)); }
}
const LOGIN = () => { const g = $('#login'); return g && !g.hidden ? g : null; };
function aturMode() {
  const g = LOGIN(), d = $('#dsh'), p = $('#portal');
  let m = '';
  if (simpan.hidup) {
    if (g && !(g.classList.contains('closing'))) m = 'masuk';
    // Tidak ikut ke halaman ibadah, murottal, dan cetak Yasin.
    else if (p && !p.hidden && !document.querySelector('.pst') && $('#cover')?.hidden !== false && !/pg-(ibadah|murottal)/.test(d.className) && !/\/percetakan\//.test(bingkai()?.src || '')) m = 'rumah';
  }
  tombol(); pasangTelinga(); if (m === S.mode) return;
  const dulu = S.mode; S.mode = m; el.hidden = !m; el.classList.toggle('masuk', m === 'masuk'); el.classList.remove('gelap', 'intip', 'bicara'); usir(); S.jangkar = null; S.lompat = null;
  if (m === 'masuk') { S.x = -60; S.y = innerHeight - 20; S.lit = null; S.pernah = 0; }
  if (m === 'rumah') {
    S.bangun = performance.now(); kur.gerak = 0; S.tikusNanti = S.bangun + acak(12000, 20000);
    if (dulu !== 'masuk') { S.x = -50; S.y = innerHeight * .7; }
    const s = $('#dGreet'), r = s && terlihat(s), j = new Date().getHours();
    pergi(r ? Math.min(r.left + 420, innerWidth - 110) : innerWidth * .5, r ? r.bottom + (innerWidth < 641 ? 165 : 105) : innerHeight * .6, 460, () => { diam(2600); if (dulu === 'masuk') { bicara(`Selamat ${j < 11 ? 'pagi' : j < 15 ? 'siang' : j < 18 ? 'sore' : 'malam'}! Aku ikut masuk.`, 3000); hati(); } });
  }
}

/** Lampu masih mati: kucingnya melompat ke tali, menggantung, lalu menariknya. */
function tarikLampu(kini, g) {
  const bola = $('#cordBead'), tali = $('#cordLine'), p = $('#lampPull'); if (!bola || !p) return;
  if (S.aksi === 'gantung') {
    const u = (kini - S.mulai) / 1000, dy = u < .5 ? 6 : Math.min(58, 6 + (u - .5) * 130); tali.setAttribute('y2', 150 + dy); bola.setAttribute('cy', 158 + dy);
    const r = bola.getBoundingClientRect(); S.x = r.x + r.width / 2; S.y = r.y + r.height / 2 + el.offsetHeight * 1.060;
    if (u > .95) p.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }));   // sama dengan menarik talinya
    return;
  }
  if (S.aksi !== 'diam' || S.pernah > 2 || kini < S.tarikNanti || p.matches(':active') || g.classList.contains('opening') && kini < S.tarikNanti + 1500) return;
  const r = bola.getBoundingClientRect(); pergi(r.x + r.width / 2, r.y + el.offsetHeight * 1.060, 0, () => { S.aksi = 'gantung'; S.mulai = performance.now(); pose('gantung'); }, true);
}

/* ---------- tikus kecil ---------- */
const Tk = { ada: false, x: 0, y: 0, tx: 0, ty: 0, henti: 0, lahir: 0, pergi: false };
function usir() { Tk.ada = false; tikus.hidden = true; }
function munculTikus(t) {
  const kiri = Math.random() < .5, batas = $('#dsh .d-side')?.getBoundingClientRect(), x0 = innerWidth > 900 && batas ? batas.right : 0;
  Object.assign(Tk, { ada: true, pergi: false, teman: 0, lahir: t, henti: 0, x0, x: kiri ? x0 + 4 : innerWidth + 24, y: acak(innerHeight * .35, innerHeight - 30) });
  tikus.hidden = false; arahTikus(); if (S.aksi === 'tidur') { S.bangun = t; gantiBulu(); } S.jangkar = null; S.lompat = null; S.rantai = 0; S.aksi = 'buru'; S.terkam = t + 2500; sekali('geleng', 500); bicara('Tikus!', 1200); el.classList.toggle('kiri', Tk.x < S.x); pose('duduk'); S.kaget = t + 650;
}
const arahTikus = () => { Tk.tx = acak(Tk.x0 + 40, innerWidth - 40); Tk.ty = acak(innerHeight * .25, innerHeight - 24); };
function kabur() { Tk.pergi = true; Tk.henti = 0; Tk.tx = Tk.x > innerWidth / 2 ? innerWidth + 60 : -60; Tk.ty = Tk.y + acak(-40, 40); }
function gerakTikus(t, dt) {
  const d = Math.hypot(S.x - Tk.x, S.y - Tk.y);
  if (Tk.teman) { if (t > Tk.teman) { Tk.teman = 0; kabur(); } }
  else {
    if (!Tk.pergi && t - Tk.lahir > 16000) kabur();
    if (!Tk.pergi && d < 110 && t > (Tk.belok || 0)) { Tk.belok = t + 420; Tk.henti = 0; const a = Math.atan2(Tk.y - S.y, Tk.x - S.x) + acak(-.9, .9); Tk.tx = Tk.x + Math.cos(a) * 320; Tk.ty = Tk.y + Math.sin(a) * 240; if (Tk.tx < Tk.x0 + 30 || Tk.tx > innerWidth - 30 || Tk.ty < 110 || Tk.ty > innerHeight - 12) arahTikus(); }
    if (t > Tk.henti) {
      const dx = Tk.tx - Tk.x, dy = Tk.ty - Tk.y, j = Math.hypot(dx, dy), l = (Tk.pergi ? 560 : d < 150 ? 470 : 300) * dt;
      if (j <= l) { Tk.x = Tk.tx; Tk.y = Tk.ty; if (Tk.pergi) { usir(); S.tikusNanti = t + (bingkai() ? acak(50000, 90000) : acak(28000, 55000)); if (S.aksi === 'buru') { diam(1600); if (!Tk.dapat) bicara('Yah, kabur', 1500); } Tk.dapat = false; return; } Tk.henti = t + acak(250, 1100); arahTikus(); }
      else { Tk.x += dx / j * l; Tk.y += dy / j * l; if (Math.abs(dx) > 3) tikus.classList.toggle('kiri', dx < 0); }
    }
    // Tertangkap: bukan dimakan, malah jadi teman sebentar.
    if (!Tk.pergi && t - Tk.lahir > 6000 && d < 46 && S.aksi === 'buru') { Tk.dapat = true; Tk.teman = t + 2400; Tk.y = S.y; Tk.x = S.x + (Tk.x < S.x ? -46 : 46); tikus.classList.toggle('kiri', Tk.x > S.x); S.lompat = null; el.classList.toggle('kiri', Tk.x < S.x); diam(3200); hati(); bicara('Dapat! Temenan yuk', 2200); }
  }
  tikus.classList.toggle('henti', !!Tk.teman || t < Tk.henti);
  tikus.style.transform = `translate3d(${Tk.x.toFixed(1)}px,${Tk.y.toFixed(1)}px,0)`;
}
function buruTikus(t, dt) {
  if (!Tk.ada) return void (S.aksi === 'buru' && diam(900)); if (t < S.kaget) return;
  const dx = Tk.x - S.x, dy = Tk.y - S.y, j = Math.hypot(dx, dy) || 1, v = Math.min(j / dt, 250 + j * .9, 620);
  if (Math.abs(dx) > 6) el.classList.toggle('kiri', dx < 0);
  if (S.lompat) return;
  if (t > S.terkam && j > 90 && j < 260) { S.terkam = t + acak(1800, 3200); pergi(Tk.x, Tk.y, 0, () => { S.aksi = 'buru'; }, true); return; }   // menerkam
  S.x += dx / j * v * dt; S.y += dy / j * v * dt; pose('lari');
}

/** Halaman masuk: duduk di tepi atas kartu, menutup mata saat sandi diketik. */
function diLogin(kini) {
  const g = LOGIN(); if (!g) return; const lit = g.classList.contains('lit'), kartu = $('#lgForm'), f = document.activeElement;
  if (lit !== S.lit) {
    const dariTali = S.aksi === 'gantung'; S.lit = lit; S.jangkar = null; el.classList.toggle('gelap', !lit);
    if (lit) { S.aksi = 'diam'; S.tunggu = kini + (dariTali ? 420 : 750); S.naik = true; S.seruan = dariTali ? 'Nah, terang. Silakan masuk' : 'Aku nungguin dari tadi'; }
    else { const r = $('#lamp').getBoundingClientRect(); S.x = r.left + r.width * (innerWidth < 641 ? .12 : .2); S.y = Math.min(innerHeight - 10, r.bottom - r.height * .02); S.aksi = 'diam'; pose('duduk'); S.tarikNanti = kini + (S.pernah ? 9000 : 3800); S.pernah = (S.pernah || 0) + 1; }
  }
  if (!lit) return tarikLampu(kini, g);
  if (S.aksi === 'jalan') return;
  if (S.naik && kini > S.tunggu) {
    S.naik = false; const r = kartu.getBoundingClientRect();
    return pergi(r.left + r.width * .8, r.top + 2, 0, () => { S.jangkar = { e: kartu, f: .8 }; diam(0); if (S.seruan) { bicara(S.seruan, 2600); S.seruan = ''; } }, true);
  }
  if (!S.jangkar) return;
  if (kini < (S.tepukSampai || 0)) return;
  const sandi = f?.id === 'lgPass'; pose(sandi ? 'tutup' : 'duduk'); el.classList.toggle('intip', sandi && f.type === 'text');
  if (sandi && !S.sandi) bicara('Aku nggak ngintip', 1800); S.sandi = sandi;
}

let lalu = 0, cek = 0;
function putar(t) {
  requestAnimationFrame(putar);
  const dt = Math.min(.05, (t - lalu) / 1000); lalu = t;
  if (t > cek) { cek = t + 250; aturMode(); }
  if (!S.mode) return;
  if (S.mode === 'masuk') diLogin(t);
  kur.gerak *= Math.pow(.25, dt);

  if (S.mode === 'rumah' && !TENANG) {
    if (!Tk.ada && t > S.tikusNanti && S.aksi !== 'jalan' && !document.querySelector('dialog[open]')) { if (t - (S.ketik || 0) < 5000) S.tikusNanti = t + 8000; else munculTikus(t); }   // jangan muncul saat sedang mengetik
    if (Tk.ada) gerakTikus(t, dt);
    if (S.aksi === 'buru') buruTikus(t, dt);
    const jauh = Math.hypot(kur.x - S.x, kur.y + 40 - S.y);
    // Kursor bergerak cukup jauh: bangun dan kejar. Setelah beberapa detik dia bosan dan main sendiri dulu.
    if (kur.gerak > 260 && jauh > 120 && t > S.kejar && !S.lompat && t - kur.t < 400 && S.aksi !== 'kejar' && S.aksi !== 'buru' && !Tk.ada) { if (S.aksi === 'tidur') gantiBulu(); S.rantai = 0; S.aksi = 'kejar'; S.jangkar = null; S.batas = t + 7000; }
    if (S.aksi === 'kejar') {
      const sx = kur.x + (S.x < kur.x ? -46 : 46), sy = Math.min(innerHeight - 6, kur.y + 44), dx = sx - S.x, dy = sy - S.y, j = Math.hypot(dx, dy);
      if (t > S.batas) { S.kejar = t + 9000; diam(1600); if (Math.random() < .5) bicara('Capek, istirahat dulu', 1600); }
      else if (j < 16) { if (!S.dapat) { S.dapat = t; pose('tepuk'); el.classList.toggle('kiri', kur.x < S.x); } if (t - S.dapat > 1900) { S.kejar = t + 5000; S.dapat = 0; diam(1500); if (Math.random() < .35) bicara('Kena!', 1300); } }
      else if (!S.dapat || j > 60) { S.dapat = 0; const v = Math.min(j / dt, 190 + j * 1.700, 760); S.x += dx / j * v * dt; S.y += dy / j * v * dt; if (Math.abs(dx) > 6) el.classList.toggle('kiri', dx < 0); pose('lari'); }
    } else if ((S.aksi === 'diam' || S.aksi === 'tidur') && t > S.tunggu) bosan(t);
  }

  if (S.aksi === 'jalan') {
    pose('lari');
    if (S.lompat) {
      const L = S.lompat; L.t = Math.min(1, L.t + dt / L.d); const e = L.t * L.t * (3 - 2 * L.t);
      S.x = L.x + (S.tx - L.x) * e; S.y = L.y + (S.ty - L.y) * e - Math.sin(L.t * Math.PI) * Math.max(44, Math.abs(S.tx - L.x) * .16); if (Math.abs(S.tx - L.x) > 8) el.classList.toggle('kiri', S.tx < L.x);
      if (L.t === 1) { S.lompat = null; S.aksi = 'diam'; const f = S.sampai; S.sampai = null; f?.(); }
    } else {
      const dx = S.tx - S.x, dy = S.ty - S.y, j = Math.hypot(dx, dy), l = S.laju * dt; if (Math.abs(dx) > 4) el.classList.toggle('kiri', dx < 0);
      if (j <= l || j < 2) { S.x = S.tx; S.y = S.ty; S.aksi = 'diam'; S.tunggu = t + 900; const f = S.sampai; S.sampai = null; f ? f() : pose('duduk'); } else { S.x += dx / j * l; S.y += dy / j * l; }
    }
  } else if (S.jangkar) {   // duduk di tombol: ikut kalau halamannya digulir, turun kalau tombolnya hilang dari layar
    const { e, f } = S.jangkar, r = kotak(e);
    if (r && r.width && (S.mode === 'masuk' || (r.top > 70 && r.top < innerHeight))) { S.x = r.left + r.width * f; S.y = r.top + 2; }
    else { S.jangkar = null; if (S.mode === 'rumah') pergi(S.x, Math.min(innerHeight - 20, Math.max(160, S.y)) + 20, 300, () => diam(1200)); }
  }
  // Mata mengikuti kursor, atau kolom yang sedang diisi
  const f = S.mode === 'masuk' && document.activeElement?.id === 'lgUser' ? document.activeElement.getBoundingClientRect() : null, mx = f ? f.left + Math.min(f.width - 20, 50 + document.activeElement.value.length * 9) : kur.x, my = f ? f.top + 20 : kur.y;
  const ex = mx - S.x, ey = my - (S.y - 60), ej = Math.hypot(ex, ey) || 1, m = Math.min(1, ej / 90) * 3, ar = el.classList.contains('kiri') ? -1 : 1;
  el.style.setProperty('--px', `${(ex / ej * m * ar).toFixed(1)}px`); el.style.setProperty('--py', `${(ey / ej * m).toFixed(1)}px`);
  el.style.transform = `translate3d(${S.x.toFixed(1)}px,${S.y.toFixed(1)}px,0)`;
}

const geser = (x, y) => { kur.gerak += Math.hypot(x - kur.x, y - kur.y); kur.x = x; kur.y = y; kur.t = performance.now(); };
function klik(e, ox, oy) {
  if (!S.mode || !e.isTrusted || !e.detail) return; const t = performance.now(), x = e.clientX + ox, y = e.clientY + oy, bebas = !e.target.closest?.('a,button,input,select,textarea,label,summary,canvas,[role=button],[contenteditable],iframe,dialog');
  const r = el.getBoundingClientRect(), kena = x > r.left + 8 && x < r.right - 8 && y > r.top && y < r.bottom, sentuh = e.pointerType === 'touch';
  if (sentuh) { kur.x = x; kur.y = y; kur.t = t; }
  if (kena && bebas && !el.classList.contains('gelap')) {
    hati(); if (t - (S.elus || 0) < 2500) { S.elus = 0; gantiBulu(); bicara('Ganti baju!', 1300); } else { S.elus = t; bicara(['Prrr', 'Meong', 'Lagi dong'][Math.floor(Math.random() * 3)], 1300); }
    if (S.aksi === 'tidur' || S.aksi === 'kejar') diam(1600); return;
  }
  if (S.mode === 'rumah' && sentuh && bebas && !S.lompat && !Tk.ada && !TENANG) { S.bangun = t; S.rantai = 0; pergi(x + (S.x < x ? -34 : 34), y + 34, 480, () => diam(1500, 'tepuk')); }   // di HP: lari ke tempat yang disentuh
}
function dengar(w, asal) {
  w.addEventListener('pointermove', (e) => { if (e.pointerType === 'touch') return; const [x, y] = asal(); geser(e.clientX + x, e.clientY + y); }, { passive: true, capture: true });
  w.addEventListener('click', (e) => klik(e, ...asal()), { passive: true });
  w.addEventListener('keydown', () => { S.ketik = performance.now(); }, { passive: true, capture: true });
}
dengar(window, () => [0, 0]);
/** Gerakan kursor di dalam aplikasi tidak sampai ke portal, jadi didengarkan langsung dari bingkainya. */
const sudah = new WeakSet();
function pasangTelinga() {
  const f = bingkai(); if (!f) return;
  try { const d = f.contentDocument; if (!d || d.readyState === 'loading' || sudah.has(d)) return; sudah.add(d); dengar(f.contentWindow, () => { const b = f.getBoundingClientRect(); return [b.x, b.y]; }); } catch { /* halaman luar */ }
}

// Salah sandi: geleng kepala
const salah = $('#lgErr'); if (salah) new MutationObserver(() => { if (salah.textContent && S.mode === 'masuk') { sekali('geleng', 1000); bicara('Yah, coba lagi', 2000); } }).observe(salah, { childList: true });

pakaiBulu(); pose('duduk'); requestAnimationFrame(putar);
