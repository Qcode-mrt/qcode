import { BULU } from './bulu.js';

// Kucing yang hidup di QCode. Menunggu di halaman masuk, ikut ke dashboard, mengejar kursor, lalu main di tombol.
// Kucingnya tidak pernah menghalangi klik (pointer-events:none). Elusan dibaca dari titik klik yang kosong.
const KUNCI = 'qcode.oren', $ = (s) => document.querySelector(s), acak = (a, b) => a + Math.random() * (b - a);
const TENANG = matchMedia('(prefers-reduced-motion:reduce)').matches;
const baca = (k) => { try { return localStorage.getItem(k) !== '0'; } catch { return true; } }, tulis = (k, v) => { try { localStorage.setItem(k, v ? '1' : '0'); } catch { /* diblokir */ } };
const simpan = { get tidur() { return !baca('qcode.orenmelek'); }, set tidur(v) { tulis('qcode.orenmelek', !v); }, get tikus() { return baca('qcode.tikus'); }, set tikus(v) { tulis('qcode.tikus', v); }, get hidup() { try { return localStorage.getItem(KUNCI) !== '0'; } catch { return true; } }, set hidup(v) { try { localStorage.setItem(KUNCI, v ? '1' : '0'); } catch { /* diblokir */ } } };

const CSS = `
#oren{position:fixed;left:0;top:0;width:96px;height:96px;margin:-92px 0 0 -48px;z-index:58;pointer-events:none;will-change:transform;contain:layout style}
#oren[hidden]{display:none}#oren.masuk{z-index:91}@media(max-width:640px){#oren{width:76px;height:76px;margin:-73px 0 0 -38px}}
#oren svg{display:block;width:100%;height:100%;overflow:visible;transform:rotate(var(--mr,0deg));transform-origin:50% 92%;filter:drop-shadow(0 3px 4px #0004)}
#oren .arah{transform-origin:60px 60px;transition:transform .16s}#oren.kiri .arah{transform:scaleX(-1)}
#oren .pz{display:none}#oren[data-p=lari] .p-lari,#oren[data-p=duduk] .p-duduk,#oren[data-p=tepuk] .p-duduk,#oren[data-p=tutup] .p-duduk,#oren[data-p=tidur] .p-tidur,#oren[data-p=gantung] .p-gantung{display:inline}#oren[data-p=gantung] .arah{animation:orAyun 1s ease-in-out infinite;transform-origin:60px -10px}#oren.puff svg{animation:orPuff .5s}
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
#oren.mendarat svg{animation:orDarat .2s ease-out}#oren.udara .k1,#oren.udara .k2,#oren.udara .loncat{animation:none!important}#oren.udara .k1{transform:rotate(46deg)}#oren.udara .k2{transform:rotate(-46deg)}#oren.pelan:not(.udara) :is(.k1,.k2){animation-duration:.42s}#oren.pelan .loncat{animation-duration:.42s!important}#oren.santai:not(.udara) :is(.k1,.k2){animation-duration:.62s}#oren.santai .loncat{animation-duration:.62s!important}
#tikus svg{transform:rotate(var(--mr,0deg))}#tikus.kiri svg{transform:rotate(var(--mr,0deg)) scaleX(-1)}
@keyframes orDarat{0%{transform:scale(1.140,.82)}60%{transform:scale(.97,1.040)}100%{transform:none}}
#oren .alis,#oren .cemberut{display:none}#oren.kesal :is(.alis,.cemberut){display:inline}#oren.kesal .senyum{display:none}#oren.kesal :is(.ek,.ek2){animation-duration:.45s}#oren.kesal .buka{animation:none;transform:scaleY(.72)}
#oren[data-p=makan] .p-duduk{display:inline}#oren[data-p=makan] .kp{animation:orMakan .5s ease-in-out infinite alternate}@keyframes orMakan{from{transform:translate(20px,26px) rotate(16deg)}to{transform:translate(22px,33px) rotate(20deg)}}
#oren.ulat .arah{transform:none}#oren.ulat svg{animation:orUlat 1.400s ease-in-out}@keyframes orUlat{30%{transform:scale(1.220,.74)}65%{transform:scale(.88,1.160)}}
.orBrg{position:fixed;left:0;top:0;pointer-events:none;z-index:56;will-change:transform}.orBrg svg{display:block;overflow:visible;filter:drop-shadow(0 2px 3px #0004)}.orBrg[hidden]{display:none}#orBantal{z-index:57;transition:opacity .4s}
#orenPanel .op-a{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-bottom:12px}#orenPanel .op-a button{min-height:64px;display:grid;justify-items:center;align-content:center;gap:4px;border:0;border-radius:13px;background:#e67a2b1f}#orenPanel .op-a svg{width:30px;height:24px}
#orenPanel{position:fixed;z-index:120;width:min(316px,calc(100vw - 16px));padding:14px;border-radius:18px;background:var(--card,#fff);color:var(--ink,#1f2937);border:1px solid var(--line,#e5e7eb);box-shadow:0 18px 50px #0005;font-family:var(--d-font,system-ui)}#orenPanel b{display:block;font-size:15px;margin-bottom:8px}
#orenPanel .op-w{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin-bottom:8px}#orenPanel button{font:600 12.500px var(--d-font,system-ui);color:inherit;cursor:pointer}#orenPanel .op-w button{display:grid;justify-items:center;gap:2px;padding:7px 2px 6px;border-radius:13px;border:2px solid transparent;background:color-mix(in srgb,currentColor 6%,transparent)}#orenPanel .op-w button[aria-pressed=true]{border-color:#e67a2b}#orenPanel .op-w svg{width:46px;height:37px}
#orenPanel .op-s{display:flex;width:100%;min-height:44px;align-items:center;justify-content:space-between;gap:10px;padding:0 4px;border:0;background:none;font-size:14px}#orenPanel .op-s i{flex:none;width:44px;height:26px;border-radius:99px;background:#9ca3af;position:relative;transition:.2s}#orenPanel .op-s i::after{content:"";position:absolute;left:3px;top:3px;width:20px;height:20px;border-radius:50%;background:#fff;transition:.2s}#orenPanel .op-s[aria-checked=true] i{background:#16a34a}#orenPanel .op-s[aria-checked=true] i::after{left:21px}#orenPanel button:focus-visible{outline:3px solid #e67a2b;outline-offset:1px}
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
 <g class="alis"><path d="M34 17l17 7M86 17l-17 7" fill="none" stroke="${T}" stroke-width="4" stroke-linecap="round"/></g><g class="terang"><path d="M56 40h8l-4 4z" fill="#e2607a"/><path class="cemberut" d="M53 51q7-6 14 0" fill="none" stroke="${T}" stroke-width="2.400" stroke-linecap="round"/><path class="senyum" d="M60 44v3M60 47q-4 4-8 1M60 47q4 4 8 1" fill="none" stroke="${T}" stroke-width="2" stroke-linecap="round"/><path d="M38 42l-22-3M38 46l-21 3M82 42l22-3M82 46l21 3" stroke="#fff" stroke-width="1.400" stroke-linecap="round"/>
 <g class="mata-tutup"><g class="tk" stroke-linecap="round"><path d="M38 66L44 36M82 66L76 36" stroke="${O}" stroke-width="14"/><path d="M44 33v.1M76 33v.1" stroke="${K}" stroke-width="19"/></g></g></g></g>
<g class="terang"><g class="tgn"><path d="M76 74L104 58" stroke="${O}" stroke-width="11" stroke-linecap="round"/><circle cx="105" cy="57" r="6.500" fill="${K}"/></g></g></g><g class="zz"><text class="z" x="92" y="40">z</text><text class="z" x="102" y="26">Z</text></g></svg>`;

const el = document.createElement('div');
el.id = 'oren'; el.hidden = true; el.setAttribute('aria-hidden', 'true'); el.innerHTML = '<i></i><span class="blb"></span>';
const tikus = document.createElement('div'); tikus.id = 'tikus'; tikus.hidden = true; tikus.setAttribute('aria-hidden', 'true');
tikus.innerHTML = '<svg viewBox="0 0 46 34"><path class="eko" d="M12 24C2 26 0 16-6 20" fill="none" stroke="#e79aa8" stroke-width="2.600" stroke-linecap="round"/><g stroke="#e79aa8" stroke-width="3.500" stroke-linecap="round"><path class="tk1" d="M16 27v5"/><path class="tk2" d="M21 27v5"/><path class="tk1" d="M30 27v5"/><path class="tk2" d="M34 27v5"/></g><path d="M8 27C6 14 18 9 28 12 38 14 44 21 46 25 46 28 42 29 38 29H12Q8 29 8 27Z" fill="#a9a3b8"/><g class="kpl"><circle cx="27" cy="10" r="7.500" fill="#a9a3b8"/><circle cx="27" cy="10" r="4.600" fill="#f4b3bf"/><circle cx="37" cy="19" r="2" fill="#2b1a2e"/><circle cx="37.600" cy="18.300" r=".7" fill="#fff"/><circle cx="45.500" cy="24.500" r="2" fill="#e2607a"/><path d="M40 25l7-4M40 26.500l8 1" stroke="#fff" stroke-width=".8"/></g></svg>';
document.head.append(Object.assign(document.createElement('style'), { textContent: CSS }));
document.body.append(tikus, el);

/** Warna bulu dipilih sendiri lewat tombol Kucing. */
let warna = 0; try { warna = Number(localStorage.getItem('qcode.bulu2')) || 0; if (!BULU[warna]) warna = 0; } catch { /* diblokir */ }
function pakaiBulu(puff) { el.firstElementChild.innerHTML = gambar(BULU[warna]); try { localStorage.setItem('qcode.bulu2', warna); } catch { /* diblokir */ } if (puff) sekali('puff', 520); }

const S = { mode: '', x: -80, y: 200, tx: 0, ty: 0, P: null, v: 0, aksi: 'diam', tunggu: 0, kejar: 0, lompat: null, udara: null, rantai: 0 };
const kur = { x: innerWidth / 2, y: innerHeight / 2, t: 0, gerak: 0 };
const pose = (p) => { if (el.dataset.p !== p) el.dataset.p = p; };
const sekali = (k, ms) => { el.classList.remove(k); void el.offsetWidth; el.classList.add(k); clearTimeout(sekali[k]); sekali[k] = setTimeout(() => el.classList.remove(k), ms); };
const bicara = (t, ms = 2200) => {
  const b = el.querySelector('.blb'); b.textContent = t; const w = b.offsetWidth / 2 + 8;   // jangan keluar dari pinggir layar
  el.style.setProperty('--bx', `${Math.round(Math.max(w, Math.min(innerWidth - w, S.x)) - S.x)}px`); sekali('bicara', ms);
};
const hati = () => { sekali('senang', 1500); for (let i = 0; i < 4; i++) { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('viewBox', '-16 -14 32 26'); s.setAttribute('class', 'ht'); s.innerHTML = '<path d="M0 10C-18-4-11-16 0-8 11-16 18-4 0 10Z"/>'; s.style.setProperty('--hx', `${(i - 1.5) * 20}px`); s.style.animationDelay = `${i * 90}ms`; el.append(s); setTimeout(() => s.remove(), 1800); } };
const diam = (ms, p = 'duduk') => { S.aksi = 'diam'; S.v = 0; S.tunggu = performance.now() + ms; pose(p); };

/* ---------- lantai: tempat kucing dan tikus boleh berpijak ---------- */
/** Aplikasi yang sedang terbuka di dalam portal, kalau ada. */
const bingkai = () => $('#dsh')?.classList.contains('pg-alat') ? document.querySelector('#dAlat iframe:not([hidden])') : null;
/** Kotak elemen dalam ukuran layar portal, juga untuk elemen di dalam aplikasi. */
function kotak(e) {
  if (!e?.isConnected) return null; const r = e.getBoundingClientRect(); if (e.ownerDocument === document) return r;
  const f = e.ownerDocument.defaultView?.frameElement; if (!f || f.hidden) return null; const b = f.getBoundingClientRect(); return new DOMRect(r.x + b.x, r.y + b.y, r.width, r.height);
}
const kiriLayar = () => { const r = innerWidth > 900 && $('#dsh .d-side')?.getBoundingClientRect(); return r && r.width && r.right < innerWidth / 2 ? r.right : 0; };
/** Ukuran terbaru satu lantai; null kalau sudah hilang dari layar. */
function segar(P) {
  if (!P) return null; if (P.dasar) { P.x1 = kiriLayar() + 8; P.x2 = innerWidth - 8; P.y = innerHeight - 5; return P; }
  const r = kotak(P.e); if (!r || r.width < 60) return null; P.x1 = r.left; P.x2 = r.right; P.y = P.bawah ? r.bottom - 7 : r.top + 2;
  return P.y > 96 && P.y < innerHeight - 24 && P.x2 > 20 && P.x1 < innerWidth - 20 ? P : null;
}
const DASAR = { dasar: true }; let daftar = [DASAR], daftarSampai = 0;
function lantai() {
  const t = performance.now(); if (t < daftarSampai) return daftar; daftarSampai = t + 600;
  const f = bingkai(); let semua = [];
  if (f) { try { semua = [...f.contentDocument.querySelectorAll('button,a[href],summary,[role=button],section,article,figure')].slice(0, 260); } catch { /* halaman luar */ } }
  else semua = [...document.querySelectorAll('#lg,#dsh .d-main :is(.d-card,.d-tile,.d-app,.d-kpi,.d-btn,.lg-b,.lg-n,article,button,li,.az-br)')];
  semua.push(...document.querySelectorAll('#dNav .d-ni,#dsh .d-foot .d-me'));   // menu samping juga boleh dinaiki
  const L = [segar(DASAR)];
  for (const e of semua) {
    const P = segar({ e, bawah: e.id === 'lg' }); if (!P || P.x2 - P.x1 < 76) continue; const a = e.getBoundingClientRect(); if (a.height < 26) continue;
    const d = e.ownerDocument.elementFromPoint(a.x + a.width / 2, P.bawah ? a.bottom - 4 : Math.max(2, a.y + 6)); if (d && !e.contains(d) && !d.contains(e)) continue;   // tertutup benda lain
    if (L.some(q => Math.abs(q.y - P.y) < 9 && q.x1 <= P.x1 + 6 && q.x2 >= P.x2 - 6)) continue;
    L.push(P); if (L.length > 72) break;
  }
  return daftar = L;
}
const jepit = (x, P, s = 20) => Math.max(P.x1 + Math.min(s, (P.x2 - P.x1) / 2), Math.min(P.x2 - Math.min(s, (P.x2 - P.x1) / 2), x));
const sama = (a, b) => !!a && !!b && (a === b || (a.dasar && b.dasar) || (!!a.e && a.e === b.e));
/** Lantai terbaik untuk mendekati titik (x, y): di bawah titik itu dan paling dekat. */
function lantaiDekat(x, y) {
  let baik = DASAR, nilai = Infinity;
  for (const P of lantai()) { const jx = Math.max(0, P.x1 - x, x - P.x2), dy = P.y - y, n = jx * 2 + (dy < -12 ? -dy * 3 + 60 : dy); if (n < nilai) { nilai = n; baik = P; } }
  return baik;
}

/* ---------- lari dan lompat ---------- */
const arah = (o, dx) => { if (Math.abs(dx) > 2) o.el.classList.toggle('kiri', dx < 0); };
function loncat(o, Q, x, tambah = 0) {
  const naik = o.y - Q.y, dx = x - o.x; o.udara = { Q, x0: o.x, y0: o.y, x, h: Math.max(naik > 20 ? 26 : 20, Math.abs(dx) * .12) + tambah, t: 0, d: .36 + Math.hypot(dx, naik) / 800 + tambah / 700 }; o.rencana = null; arah(o, dx);
}
/** Cari jalan lewat pijakan terdekat (Dijkstra). Satu lompatan paling jauh 170 ke samping dan 230 ke atas, jadi tidak ada lompatan menyeberangi layar. */
function rute(P, G, x0, gx) {
  const L = [P, ...lantai().filter(q => !sama(q, P) && !sama(q, G)), G], n = L.length, biaya = Array(n).fill(Infinity), xs = Array(n).fill(0), asal = Array(n).fill(-1), beres = Array(n).fill(false); biaya[0] = 0; xs[0] = x0;
  for (;;) {
    let i = -1; for (let k = 0; k < n; k++) if (!beres[k] && biaya[k] < Infinity && (i < 0 || biaya[k] < biaya[i])) i = k;
    if (i < 0) return null; if (i === n - 1) { while (asal[i] > 0) i = asal[i]; return L[i]; } beres[i] = true; const A = L[i];
    for (let k = 1; k < n; k++) {
      if (beres[k]) continue; const B = L[k], sela = Math.max(0, B.x1 - A.x2, A.x1 - B.x2), naik = A.y - B.y; if (sela > 170 || naik > 340 || (sela > 90 && naik > 150)) continue;
      const x = jepit(k === n - 1 ? gx : xs[i], B), c = biaya[i] + Math.abs(x - xs[i]) + Math.abs(naik) * .9 + 30 + (naik > 230 ? 500 : 0); if (c < biaya[k]) { biaya[k] = c; xs[k] = x; asal[k] = i; }
    }
  }
}
/** Satu langkah menuju lantai G di titik gx. Selalu berpijak: lari mendatar, lalu lompat ke lantai lain. true = sampai. */
function langkah(o, dt, G, gx, laju) {
  const U = o.udara;
  if (U) {
    const Q = segar(U.Q) || segar(DASAR), y1 = Q.y; U.t = Math.min(1, U.t + dt / U.d); const u = U.t, s = y1 < U.y0 ? 1 - (1 - u) * (1 - u) : u * u, yl = o.y, xl = o.x;
    o.x = U.x0 + (U.x - U.x0) * u; o.y = U.y0 + (y1 - U.y0) * s - 4 * U.h * u * (1 - u);
    const sudut = Math.max(-26, Math.min(22, Math.atan2(o.y - yl, Math.abs(o.x - xl) + 1.5) * 32)); o.el.style.setProperty('--mr', `${(o.el.classList.contains('kiri') ? -sudut : sudut).toFixed(1)}deg`);
    o.el.classList.add('udara'); if (u < 1) return false;
    o.udara = null; o.P = Q; o.y = Q.y; o.el.classList.remove('udara'); o.el.style.setProperty('--mr', '0deg'); o.darat = performance.now(); if (o === S) sekali('mendarat', 200); return false;
  }
  const P = segar(o.P); if (!P) { const Q = lantaiDekat(o.x, o.y); loncat(o, Q, Q.dasar ? Math.max(Q.x1 + 20, Math.min(Q.x2 - 20, o.x)) : jepit(o.x, Q)); return false; }   // lantainya hilang (digulir): turun
  o.y = P.y; if (!segar(G)) return true;
  o.v += (laju - o.v) * Math.min(1, dt * 5); const maju = (x) => { const dx = x - o.x, l = o.v * dt; arah(o, dx); if (Math.abs(dx) <= l + 1) { o.x = x; return true; } o.x += Math.sign(dx) * l; return false; };
  if (sama(P, G)) { o.rencana = null; return maju(gx); }
  // Beda lantai: pilih pijakan antara kalau terlalu tinggi, lari ke titik tolak, lalu lompat
  let R = o.rencana; const kini = performance.now();
  if (!R || R.sampai < kini || !sama(R.G, G)) {
    const Q = rute(P, G, o.x, gx); if (!Q) return true;   // tidak ada jalan ke sana
    // Mendarat di titik yang paling dekat, menolak sedikit sebelum tepinya
    const pas = Math.max(Math.min(o.x, gx), Math.min(Math.max(o.x, gx), jepit(sama(Q, G) ? gx : o.x, Q))), x = jepit(Math.abs(pas - jepit(pas, P)) > 150 ? jepit(pas, P) : pas, Q), sisi = Math.sign(x - o.x) || 1, jauh = Math.min(105, 45 + Math.abs(P.y - Q.y) * .25);
    R = o.rencana = { G, Q, x, tolak: Math.max(P.x1 + 6, Math.min(P.x2 - 6, Math.abs(x - o.x) < jauh ? o.x : x - sisi * jauh)), sampai: kini + 6000 };
  }
  if (maju(R.tolak)) { if (!segar(R.Q)) { o.rencana = null; return false; } loncat(o, R.Q, jepit(R.x, R.Q)); }
  return false;
}
function gayaLari() { pose('lari'); el.classList.toggle('pelan', S.v < 190); el.classList.toggle('santai', S.v < 125); }
/** Kucing pergi ke lantai G, lalu menjalankan f. */
const ke = (G, x, laju, f) => { S.aksi = 'pergi'; S.G = G; S.gx = x; S.laju = laju; S.f = f || (() => diam(1200)); S.rencana = null; };

/* ---------- tingkah di dashboard dan aplikasi ---------- */
function mainTombol(P) {
  const b = P.e; S.akhir = b;
  ke(P, jepit(P.x1 + (P.x2 - P.x1) * acak(.15, .85), P), 105, () => {
    const lanjut = S.rantai-- > 0; diam(lanjut ? 800 : 2300, 'tepuk'); let n = 0;
    const tepuk = () => { if (!sama(S.P, P) || S.aksi !== 'diam' || n++ > 2) return; b.animate([{ rotate: '0deg' }, { rotate: '-1.5deg' }, { rotate: '1.5deg' }, { rotate: '0deg' }], 340); setTimeout(tepuk, 600); }; tepuk();
    if (Math.random() < .25) bicara(['Meong', 'Ini tombol apa?', 'Pencet jangan?'][Math.floor(Math.random() * 3)], 1700);
  });
}
function pilihan(dekat) {
  let c = lantai().filter(P => P.e && !P.bawah && P.e !== S.akhir && !sama(P, S.P)); if (!c.length) return null;
  if (dekat) { const d = c.filter(P => Math.hypot(jepit(S.x, P) - S.x, P.y - S.y) < 320); if (d.length) c = d; }
  if (!dekat && Math.random() < .4) { const m = c.filter(P => P.e.closest('.d-side')); if (m.length) c = m; }   // cukup sering main ke menu samping
  return c[Math.floor(Math.random() * c.length)];
}
/** Kursor diam: lompat dari tombol ke tombol, jalan-jalan, atau tidur. */
function bosan(kini) {
  if (kini - Math.max(kur.t, S.bangun || 0) > 45000) { if (S.aksi !== 'tidur') { S.aksi = 'tidur'; pose('tidur'); } S.tunggu = kini + 4000; return; }
  if (S.rantai > 0) { const P = pilihan(true); if (P) return mainTombol(P); } S.rantai = 0;
  const a = Math.random();
  if (a < .6) { S.rantai = Math.floor(Math.random() * 4); const P = pilihan(); if (P) return mainTombol(P); }
  if (a < .85) { const P = segar(S.P) || DASAR; return ke(P, jepit(acak(P.x1, P.x2), P), 80, () => diam(acak(1500, 3500))); }
  diam(acak(1800, 3600));
}
function kejarKursor(t, dt) {
  if (t > S.batas) { S.kejar = t + 9000; diam(1800); if (Math.random() < .5) bicara('Capek, istirahat dulu', 1600); return; }
  if (!S.udara && (!S.G || t > (S.nilik || 0))) { S.nilik = t + 200; S.G = lantaiDekat(kur.x, kur.y + 30); S.gx = jepit(kur.x + (S.x < kur.x ? -30 : 30), S.G); }
  if (S.udara || !sama(S.P, S.G) || Math.abs(S.gx - S.x) > 14) { S.dapat = 0; if (langkah(S, dt, S.G, S.gx, 150) && !sama(S.P, S.G)) { S.G = S.P; S.gx = jepit(kur.x, S.P); S.nilik = t + 900; } gayaLari(); return; }
  langkah(S, dt, S.G, S.x, 0); arah(S, kur.x - S.x); if (!S.dapat) { S.dapat = t; S.lonjak = t + 250; } pose('tepuk');
  const tinggi = S.y - 74 - kur.y; if (tinggi > 10 && tinggi < 170 && t > S.lonjak) { S.lonjak = t + 1000; loncat(S, S.P, S.x, Math.min(130, tinggi + 16)); pose('tepuk'); }   // kursornya di atas: melonjak menggapai
  else if (t - S.dapat > 2600) { S.kejar = t + 5000; S.dapat = 0; diam(1500); if (Math.random() < .4) bicara('Kena!', 1300); }
}

/* ---------- tikus kecil ---------- */
const Tk = { el: tikus, ada: false, x: 0, y: 0, v: 0, P: null, udara: null, teman: 0 };
function usir() { Tk.ada = false; Tk.udara = null; tikus.hidden = true; }
function munculTikus(t) {
  const kiri = !kiriLayar() && Math.random() < .5;
  Object.assign(Tk, { ada: true, pulang: false, dapat: false, teman: 0, lahir: t, henti: 0, belok: 0, v: 0, udara: null, rencana: null, P: DASAR, x: kiri ? -24 : innerWidth + 24, y: innerHeight - 5 });
  tujuanTikus(); tikus.hidden = false; if (S.aksi === 'tidur') S.bangun = t;
  S.rantai = 0; S.aksi = 'buru'; S.v = 0; S.kaget = t + 750; if (!S.udara) { pose('duduk'); arah(S, Tk.x - S.x); } sekali('geleng', 500); bicara('Tikus!', 1200);
}
/** Tikus memilih satu tujuan lalu lari sampai tujuan itu, menjauhi kucing. */
function tujuanTikus() {
  const L = lantai().filter(P => P.dasar || P.x2 - P.x1 > 90), P0 = Tk.P, c = [];
  for (const P of L) for (const x of [P.x1 + 24, (P.x1 + P.x2) / 2, P.x2 - 24]) { const jauhKucing = Math.hypot(x - S.x, P.y - S.y), jarak = Math.hypot(x - Tk.x, P.y - Tk.y); if (jarak < 130 || jarak > 760) continue; c.push({ P, x, n: Math.min(jauhKucing, 420) - jarak * .25 + (sama(P, P0) ? 60 : 0) - (Math.sign(x - Tk.x) === Math.sign(S.x - Tk.x) && Math.abs(P.y - S.y) < 40 ? 260 : 0) + Math.random() * 170 }); }
  c.sort((a, b) => b.n - a.n); const g = c[0] || { P: DASAR, x: acak(kiriLayar() + 40, innerWidth - 40) }; Tk.G = g.P; Tk.gx = jepit(g.x, segar(g.P) || segar(DASAR)); Tk.rencana = null;
}
function gerakTikus(t, dt) {
  const d = Math.hypot(S.x - Tk.x, S.y - Tk.y);
  if (Tk.teman) { const P = segar(Tk.P); if (P) Tk.y = P.y; if (t > Tk.teman) { Tk.teman = 0; Tk.pulang = true; } }
  else {
    if (!Tk.pulang && t - Tk.lahir > 24000) Tk.pulang = true;
    if (Tk.pulang) { Tk.G = DASAR; Tk.gx = kiriLayar() || Tk.x > innerWidth / 2 ? innerWidth + 50 : -50; Tk.henti = 0; }
    else if (d < 130 && !Tk.udara && t > Tk.belok && (t < Tk.henti || (Tk.gx - Tk.x) * (S.x - Tk.x) > 0)) { Tk.belok = t + 900; Tk.henti = 0; tujuanTikus(); }
    if (t > Tk.henti && langkah(Tk, dt, Tk.G, Tk.gx, Tk.pulang ? 270 : d < 200 ? 225 : 165)) {
      if (Tk.pulang) { usir(); S.tikusNanti = t + (bingkai() ? acak(50000, 90000) : acak(28000, 55000)); if (S.aksi === 'buru') { diam(1800); if (!Tk.dapat) bicara('Yah, kabur', 1500); } return; }
      Tk.henti = t + acak(350, 1000); Tk.v = 0; tujuanTikus();
    }
    // Tertangkap: bukan dimakan, malah jadi teman sebentar.
    if (!Tk.pulang && !Tk.udara && !S.udara && t - Tk.lahir > 9000 && sama(S.P, Tk.P) && Math.abs(S.x - Tk.x) < 52 && S.aksi === 'buru') { Tk.dapat = true; Tk.teman = t + 2400; Tk.x = S.x + (Tk.x < S.x ? -46 : 46); tikus.classList.toggle('kiri', Tk.x > S.x); arah(S, Tk.x - S.x); diam(3200); hati(); bicara('Dapat! Temenan yuk', 2200); }
  }
  tikus.classList.toggle('henti', !!Tk.teman || t < Tk.henti);
  tikus.style.transform = `translate3d(${Tk.x.toFixed(1)}px,${Tk.y.toFixed(1)}px,0)`;
}
function buruTikus(t, dt) {
  if (!Tk.ada) return diam(900); if (t < S.kaget && !S.udara) { const P = segar(S.P); if (P) S.y = P.y; return; }
  const G = Tk.udara ? Tk.udara.Q : Tk.P, tx = Tk.udara ? Tk.udara.x : Tk.x, gx = segar(G) ? (G.dasar ? Math.max(G.x1 + 20, Math.min(G.x2 - 20, tx)) : jepit(tx, G)) : S.x, awal = t - Tk.lahir < 9000, dekat = sama(S.P, Tk.P) && Math.abs(Tk.x - S.x) < 95;
  if (langkah(S, dt, G, gx, awal && dekat ? 120 : awal ? 205 : 255) && !sama(S.P, G)) { S.v = 0; pose('duduk'); arah(S, Tk.x - S.x); } else gayaLari();
}

/* ---------- bantal, ikan, dan bola ---------- */
const IKAN = '<path d="M2 14C9 3 24 2 33 12L42 4q3 10 0 20L33 16C24 26 9 25 2 14Z" fill="#5aa9d6"/><path d="M6 17q12 9 24 1" fill="none" stroke="#c9e8f7" stroke-width="3" stroke-linecap="round"/><circle cx="11" cy="12" r="2" fill="#2b1a2e"/>', BOLA = '<circle cx="16" cy="16" r="15" fill="#e2607a"/><path d="M4 10q12 9 25 3M2 18q14 9 28 2M12 2q-7 14 3 28" fill="none" stroke="#b93f5b" stroke-width="2.500" stroke-linecap="round"/>';
const barang = (w, t, isi) => { const d = document.createElement('div'); d.className = 'orBrg'; d.hidden = true; d.setAttribute('aria-hidden', 'true'); d.innerHTML = `<svg width="${w}" height="${t}" viewBox="0 0 ${w} ${t}">${isi}</svg>`; el.before(d); return d; };
const bantal = barang(116, 40, '<ellipse cx="58" cy="30" rx="57" ry="10" fill="#8a5a8f"/><path d="M4 26C4 8 24 4 58 4s54 4 54 22-20 12-54 12S4 40 4 26Z" fill="#b98ac0"/><ellipse cx="58" cy="15" rx="42" ry="9" fill="#ecd6ef"/>'), dIkan = barang(44, 28, IKAN), dBola = barang(32, 32, `<g class="gl">${BOLA}</g>`); bantal.id = 'orBantal';
const Br = { jenis: '', x: 0, y: 0, vx: 0, vy: 0, sudut: 0 };
const xBantal = () => innerWidth - 74;
function taruhBantal(ada) { bantal.hidden = !ada; if (ada) bantal.style.transform = `translate3d(${xBantal() - 58}px,${innerHeight - 42}px,0)`; }
function beresBarang() { Br.jenis = ''; dIkan.hidden = dBola.hidden = true; }
/** Barang jatuh dari atas, memantul di dasar layar. */
function lempar(jenis) {
  if (simpan.tidur) bangunkan(); usir(); beresBarang(); const k = kiriLayar(), t = performance.now(), w = innerWidth - k;
  Object.assign(Br, { jenis, x: jenis === 'bola' ? k + w * .25 : k + w * acak(.35, .65), y: 120, vx: jenis === 'bola' ? 190 : 0, vy: 0, sudut: 0, sisa: 4, lahir: t }); (jenis === 'bola' ? dBola : dIkan).hidden = false;
  S.bangun = t; S.rantai = 0; S.tikusNanti = t + 30000; S.aksi = jenis; S.v = 0; S.rencana = null; bicara(jenis === 'bola' ? 'Bola!' : 'Ikan!', 1300);
}
function gerakBarang(t, dt) {
  const dasar = innerHeight - 5, r = Br.jenis === 'bola' ? 16 : 12, k = kiriLayar(); Br.vy += 1500 * dt; Br.y += Br.vy * dt; Br.x += Br.vx * dt;
  if (Br.y > dasar - r) { Br.y = dasar - r; Br.vy = Br.vy > 130 ? -Br.vy * .5 : 0; Br.vx *= Math.pow(.55, dt); if (Math.abs(Br.vx) < 8) Br.vx = 0; }
  if (Br.x < k + r + 4) { Br.x = k + r + 4; Br.vx = Math.abs(Br.vx) * .7; } if (Br.x > innerWidth - r - 4) { Br.x = innerWidth - r - 4; Br.vx = -Math.abs(Br.vx) * .7; }
  Br.sudut += Br.vx * dt * 3.5; const d = Br.jenis === 'bola' ? dBola : dIkan; d.style.transform = `translate3d(${(Br.x - (Br.jenis === 'bola' ? 16 : 22)).toFixed(1)}px,${(Br.y - (Br.jenis === 'bola' ? 16 : 14)).toFixed(1)}px,0) rotate(${Br.jenis === 'bola' ? Br.sudut.toFixed(0) : 0}deg)`;
}
function keBarang(t, dt) {
  const bola = Br.jenis === 'bola', G = DASAR; segar(G);
  if (S.makan) { if (t > S.makan) { S.makan = 0; beresBarang(); diam(3000); hati(); bicara('Enyak! Lagi dong', 2000); } return; }
  if (t - Br.lahir > 40000) { beresBarang(); return diam(1200); }
  const sisi = S.x < Br.x ? -1 : 1, gx = Math.max(G.x1 + 20, Math.min(G.x2 - 20, Br.x + sisi * (bola ? 30 : 44)));
  langkah(S, dt, G, gx, bola ? 190 : 120);
  if (S.udara || S.P !== G || Math.abs(S.x - gx) > 12 || Br.y < innerHeight - (bola ? 60 : 20) || (!bola && Math.abs(Br.vy) > 40)) { if (Math.abs(S.x - gx) > 3 || S.udara) gayaLari(); else pose('duduk'); return; }
  arah(S, Br.x - S.x);
  if (!bola) { S.makan = t + 3800; pose('makan'); return; }
  if (!S.pukul) { S.pukul = t + 420; pose('tepuk'); return; } if (t < S.pukul) return;   // ditepuk, lalu menggelinding lagi
  S.pukul = 0; if (Br.sisa-- > 0) { const mentok = Br.x < G.x1 + 130 ? 1 : Br.x > G.x2 - 130 ? -1 : -sisi; Br.vx = mentok * acak(210, 340); Br.vy = -acak(160, 330); } else { beresBarang(); diam(2600); hati(); bicara('Seru!', 1500); }
}

/* ---------- disuruh tidur ---------- */
/** Jalan pelan ke bantal sambil kesal, sempat berhenti dan menggerutu. */
function suruhTidur() {
  simpan.tidur = true; usir(); beresBarang(); S.makan = S.pukul = 0; if (S.mode !== 'rumah') return; taruhBantal(true); S.rantai = 0; el.classList.remove('senang'); el.classList.add('kesal'); diam(1300); S.aksi = 'ngambek';
  bicara(['Huh, lagi seru juga', 'Yah, belum ngantuk', 'Iya, iya'][Math.floor(Math.random() * 3)], 1900); S.tunggu = performance.now() + 1700;
  const tidur = () => { el.classList.remove('kesal'); arah(S, -5); S.aksi = 'bobok'; pose('tidur'); };
  S.lanjut = () => { segar(DASAR); const jauh = Math.abs(xBantal() - S.x); ke(DASAR, xBantal(), 58, tidur); S.berhenti = jauh > 60 ? performance.now() + Math.max(900, Math.min(3600, jauh / 58 * 450)) : 0; };
}
function bangunkan() { simpan.tidur = false; taruhBantal(false); el.classList.remove('kesal'); S.lanjut = null; S.berhenti = 0; if (S.mode === 'rumah') { S.bangun = performance.now(); S.kejar = S.bangun + 4000; diam(2200); sekali('ulat', 1450); bicara('Hoaam', 1500); } }

/* ---------- tombol dan pilihan warna ---------- */
const kepala = (w) => `<svg viewBox="14 -10 92 74" aria-hidden="true"><path d="M25 24L27-4Q28-7 31-5L50 9ZM95 24L93-4Q92-7 89-5L70 9Z" fill="${w.b}"/><path d="M21 32C21 13 37 3 60 3s39 10 39 29-16 27-39 27S21 51 21 32Z" fill="${w.h}"/>${w.t ? `<path d="M62 3.100C82 3 96 11 98.500 27 88 27 76 24 72 15 69 9 64 8 62 3.100Z" fill="${w.t}"/>` : ''}<path d="M60 4v11M51 5l2 9M69 5l-2 9" stroke="${w.g}" stroke-width="4" stroke-linecap="round"/><ellipse cx="60" cy="46" rx="17" ry="11" fill="${w.k}"/><circle cx="44" cy="31" r="6" fill="${T}"/><circle cx="76" cy="31" r="6" fill="${T}"/><path d="M56 40h8l-4 4z" fill="#e2607a"/></svg>`;
let panel;
function bukaPanel(b) {
  if (panel) return tutupPanel(); panel = document.createElement('div'); panel.id = 'orenPanel'; panel.setAttribute('role', 'dialog'); panel.setAttribute('aria-label', 'Pengaturan kucing');
  const isi = () => {
    panel.innerHTML = `<div class="op-a"><button type="button" data-a="ikan"><svg viewBox="0 0 44 28" aria-hidden="true">${IKAN}</svg>Kasih ikan</button><button type="button" data-a="bola"><svg viewBox="0 0 32 32" aria-hidden="true">${BOLA}</svg>Lempar bola</button><button type="button" data-a="tidur"><svg viewBox="0 0 116 40" aria-hidden="true"><path d="M4 26C4 8 24 4 58 4s54 4 54 22-20 12-54 12S4 40 4 26Z" fill="#b98ac0"/><ellipse cx="58" cy="15" rx="42" ry="9" fill="#ecd6ef"/></svg>${simpan.tidur ? 'Bangunkan' : 'Suruh tidur'}</button></div><b>Warna kucing</b><div class="op-w">${BULU.map((w, i) => `<button type="button" data-w="${i}" aria-pressed="${i === warna}">${kepala(w)}<span>${w.nama}</span></button>`).join('')}</div>
      <button type="button" class="op-s" data-s="hidup" role="switch" aria-checked="${simpan.hidup}"><span>Tampilkan kucing</span><i></i></button><button type="button" class="op-s" data-s="tikus" role="switch" aria-checked="${simpan.tikus}"><span>Tikus kecil muncul</span><i></i></button>`;
  };
  panel.addEventListener('click', (e) => {
    const a = e.target.closest('[data-a]')?.dataset.a;
    if (a) { tutupPanel(); if (!simpan.hidup) { simpan.hidup = true; aturMode(); } $('#dsh').classList.remove('open'); a !== 'tidur' ? lempar(a) : simpan.tidur ? bangunkan() : suruhTidur(); return; }
    const w = e.target.closest('[data-w]'), s = e.target.closest('[data-s]'); if (w) { warna = Number(w.dataset.w); pakaiBulu(true); } if (s) { simpan[s.dataset.s] = !simpan[s.dataset.s]; if (!simpan.tikus) { usir(); if (S.aksi === 'buru') diam(600); } aturMode(); }
    if (w || s) { const k = w ? `[data-w="${w.dataset.w}"]` : `[data-s="${s.dataset.s}"]`; isi(); panel.querySelector(k).focus(); }
  });
  isi(); document.body.append(panel); const r = b.getBoundingClientRect(); panel.style.left = `${Math.max(8, Math.min(innerWidth - panel.offsetWidth - 8, r.left - 20))}px`; panel.style.bottom = `${Math.max(8, innerHeight - r.top + 8)}px`; b.setAttribute('aria-expanded', 'true');
  setTimeout(() => { addEventListener('pointerdown', luar, true); addEventListener('keydown', esc, true); });
}
function tutupPanel() { panel?.remove(); panel = null; $('#dOren')?.setAttribute('aria-expanded', 'false'); removeEventListener('pointerdown', luar, true); removeEventListener('keydown', esc, true); }
const luar = (e) => { if (!panel?.contains(e.target) && !e.target.closest?.('#dOren')) tutupPanel(); }, esc = (e) => { if (e.key === 'Escape') { tutupPanel(); $('#dOren')?.focus(); } };
/** Tombol "Kucing" di bawah menu samping. */
function tombol() {
  const k = $('#dLock'); if (!k || $('#dOren')) return;
  const t = Object.assign(document.createElement('button'), { type: 'button', id: 'dOren', className: 'd-ni', title: 'Warna dan pengaturan kucing' });
  t.dataset.an = 'oren'; t.style.setProperty('--k', '#e67a2b'); t.setAttribute('aria-expanded', 'false');
  t.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 11V4l5 3a11 11 0 0 1 6 0l5-3v7a8 8 0 0 1-16 0Z"/><path d="M9 12v.5M15 12v.5M11 15.500l1 1 1-1"/></svg><span>Kucing</span>';
  t.onclick = () => bukaPanel(t); k.before(t);
}

/* ---------- halaman masuk ---------- */
/** Lompatan bebas, hanya dipakai di halaman masuk (ke tali lampu dan ke atas kartu). */
function pergi(x, y, f) { S.aksi = 'jalan'; S.sampai = f; S.jangkar = null; S.tx = x; S.ty = y; S.lompat = { x: S.x, y: S.y, t: 0, d: Math.max(.4, Math.hypot(x - S.x, y - S.y) / 520) }; }
const LOGIN = () => { const g = $('#login'); return g && !g.hidden ? g : null; };
function aturMode() {
  const g = LOGIN(), d = $('#dsh'), p = $('#portal');
  let m = '';
  if (g && !g.classList.contains('closing')) m = 'masuk';   // di halaman masuk kucingnya selalu ada
  // Tidak ikut ke halaman ibadah, murottal, dan cetak Yasin.
  else if (simpan.hidup && !g && p && !p.hidden && !document.querySelector('.pst') && $('#cover')?.hidden !== false && !/pg-(ibadah|murottal)/.test(d.className) && !/\/percetakan\//.test(bingkai()?.src || '')) m = 'rumah';
  tombol(); pasangTelinga(); if (m === S.mode || (g && !m && S.mode === 'masuk')) return;
  const dulu = S.mode; S.mode = m; el.hidden = !m; el.classList.toggle('masuk', m === 'masuk'); el.classList.remove('gelap', 'intip', 'bicara', 'udara', 'pelan'); el.style.setProperty('--mr', '0deg'); usir(); beresBarang(); taruhBantal(false); el.classList.remove('kesal'); S.makan = S.pukul = S.berhenti = 0; S.lanjut = null; S.jangkar = null; S.lompat = null; S.udara = null; S.rencana = null; S.v = 0;
  if (m === 'masuk') { S.x = -60; S.y = innerHeight - 20; S.lit = null; S.pernah = 0; S.aksi = 'diam'; }
  if (m === 'rumah') {
    S.bangun = performance.now(); kur.gerak = 0; S.tikusNanti = S.bangun + acak(12000, 20000); daftarSampai = 0;
    if (dulu === 'masuk') S.P = null; else { S.P = DASAR; S.x = innerWidth + 50; S.y = innerHeight - 5; }   // dari login: turun ke kartu terdekat
    if (simpan.tidur) { S.P = DASAR; segar(DASAR); S.x = xBantal(); S.y = DASAR.y; S.aksi = 'bobok'; taruhBantal(true); arah(S, -5); pose('tidur'); return; }
    const L = lantai(), G = L.find(P => P.bawah) || DASAR, j = new Date().getHours(); segar(G);
    ke(G, jepit(G.x1 + (innerWidth < 641 ? 230 : 440), G), 165, () => { diam(2600); if (dulu === 'masuk') { bicara(`Selamat ${j < 11 ? 'pagi' : j < 15 ? 'siang' : j < 18 ? 'sore' : 'malam'}! Aku ikut masuk.`, 3000); hati(); } });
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
  const r = bola.getBoundingClientRect(); pergi(r.x + r.width / 2, r.y + el.offsetHeight * 1.060, () => { S.aksi = 'gantung'; S.mulai = performance.now(); pose('gantung'); });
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
    return pergi(r.left + r.width * .8, r.top + 2, () => { S.jangkar = { e: kartu, f: .8 }; diam(0); if (S.seruan) { bicara(S.seruan, 2600); S.seruan = ''; } });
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

  if (S.mode === 'rumah') {
    if (TENANG) { beresBarang(); if (S.aksi === 'ngambek') { el.classList.remove('kesal'); S.aksi = 'bobok'; pose('tidur'); S.P = DASAR; S.x = xBantal(); } const P = segar(S.P) || DASAR; S.P = P; S.x = jepit(S.aksi === 'pergi' ? S.gx : S.x, segar(P)); S.y = P.y; if (S.aksi === 'pergi') { S.P = S.G; S.f(); } }
    else {
      // Tikus tidak muncul saat sedang mengetik
      if (simpan.tikus && !simpan.tidur && !Br.jenis && !Tk.ada && t > S.tikusNanti && S.aksi !== 'pergi' && !S.udara && !panel && !document.querySelector('dialog[open]')) { if (t - (S.ketik || 0) < 5000) S.tikusNanti = t + 8000; else munculTikus(t); }
      if (Tk.ada) gerakTikus(t, dt);
      // Kursor bergerak cukup jauh: bangun dan kejar. Setelah beberapa detik dia bosan dan main sendiri dulu.
      if (kur.gerak > 260 && t > S.kejar && t - kur.t < 400 && !Tk.ada && !Br.jenis && !simpan.tidur && !['kejar', 'buru'].includes(S.aksi) && !S.udara && Math.hypot(kur.x - S.x, kur.y + 40 - S.y) > 120) { S.aksi = 'kejar'; S.rantai = 0; S.G = null; S.rencana = null; S.dapat = 0; S.batas = t + 15000; }
      if (Br.jenis) gerakBarang(t, dt);
      if (S.aksi === 'bobok') { segar(DASAR); S.P = DASAR; S.y = DASAR.y - 5; S.x = xBantal(); if (bantal.hidden || S.lebar !== innerWidth + innerHeight) { S.lebar = innerWidth + innerHeight; taruhBantal(true); } }
      else if (S.aksi === 'ngambek') { const P = segar(S.P); if (S.udara) langkah(S, dt, DASAR, S.x, 0); else if (P) S.y = P.y; if (t > S.tunggu && !S.udara && S.lanjut) S.lanjut(); }
      else if (S.aksi === 'pergi' && S.berhenti && t > S.berhenti && !S.udara) { pose('duduk'); arah(S, innerWidth / 2 - S.x); if (!S.gerutu) { S.gerutu = t + 1700; S.v = 0; bicara('Hmph', 1500); sekali('geleng', 600); } else if (t > S.gerutu) { S.gerutu = S.berhenti = 0; } }
      else if (S.aksi === 'ikan' || S.aksi === 'bola') keBarang(t, dt);
      else if (S.aksi === 'buru') buruTikus(t, dt);
      else if (S.aksi === 'kejar') kejarKursor(t, dt);
      else if (S.aksi === 'pergi') { const tiba = langkah(S, dt, S.G, S.gx, S.laju); gayaLari(); if (tiba) { S.v = 0; S.f(); } }
      else { if (S.udara || !segar(S.P)) { langkah(S, dt, DASAR, S.x, 0); pose('lari'); if (!S.udara) pose('duduk'); } else S.y = S.P.y; if (t > S.tunggu && !S.udara) bosan(t); }   // kartunya digulir: ikut, atau turun kalau hilang
    }
  } else if (S.aksi === 'jalan') {
    pose('lari'); const L = S.lompat; L.t = Math.min(1, L.t + dt / L.d); const e = L.t * L.t * (3 - 2 * L.t);
    S.x = L.x + (S.tx - L.x) * e; S.y = L.y + (S.ty - L.y) * e - Math.sin(L.t * Math.PI) * 44; arah(S, S.tx - L.x); el.classList.add('udara');
    if (L.t === 1) { S.lompat = null; S.aksi = 'diam'; el.classList.remove('udara'); const f = S.sampai; S.sampai = null; f?.(); }
  } else if (S.jangkar) { const r = kotak(S.jangkar.e); if (r) { S.x = r.left + r.width * S.jangkar.f; S.y = r.top + 2; } }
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
    hati(); bicara(['Prrr', 'Meong', 'Lagi dong'][Math.floor(Math.random() * 3)], 1300);
    if (S.mode === 'rumah' && !S.udara && !simpan.tidur && !Br.jenis && S.aksi !== 'buru') { S.bangun = t; diam(1600); } return;
  }
  if (S.mode === 'rumah' && sentuh && bebas && !S.udara && !Tk.ada && !Br.jenis && !simpan.tidur && !TENANG) { S.bangun = t; S.rantai = 0; S.aksi = 'kejar'; S.G = null; S.rencana = null; S.dapat = 0; S.batas = t + 9000; }   // di HP: lari ke tempat yang disentuh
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

S.el = el; pakaiBulu(); pose('duduk'); requestAnimationFrame(putar);
