import { BULU } from './bulu.js';
import { RUMAH, SELIMUT } from './rumah.js';

// Kucing yang hidup di QCode. Menunggu di halaman masuk, ikut ke dashboard, mengejar kursor, lalu main di tombol.
// Kucingnya tidak pernah menghalangi klik (pointer-events:none). Elusan dibaca dari titik klik yang kosong.
const KUNCI = 'qcode.oren', $ = (s) => document.querySelector(s), acak = (a, b) => a + Math.random() * (b - a);
const TENANG = matchMedia('(prefers-reduced-motion:reduce)').matches;
const baca = (k) => { try { return localStorage.getItem(k) !== '0'; } catch { return true; } }, tulis = (k, v) => { try { localStorage.setItem(k, v ? '1' : '0'); } catch { /* diblokir */ } };
const simpan = { get anak() { return baca('qcode.anakkucing'); }, set anak(v) { tulis('qcode.anakkucing', v); }, get tidur() { return !baca('qcode.orenmelek'); }, set tidur(v) { tulis('qcode.orenmelek', !v); }, get tikus() { return baca('qcode.tikus'); }, set tikus(v) { tulis('qcode.tikus', v); }, get hidup() { try { return localStorage.getItem(KUNCI) !== '0'; } catch { return true; } }, set hidup(v) { try { localStorage.setItem(KUNCI, v ? '1' : '0'); } catch { /* diblokir */ } } };

const CSS = `
.orn{position:fixed;left:0;top:0;width:96px;height:96px;margin:-92px 0 0 -48px;z-index:58;pointer-events:none;will-change:transform;contain:layout style}
.orn[hidden]{display:none}.orn.masuk{z-index:91}@media(max-width:640px){.orn{width:76px;height:76px;margin:-73px 0 0 -38px}}
.orn svg{display:block;width:100%;height:100%;overflow:visible;transform:rotate(var(--mr,0deg));transform-origin:50% 92%;filter:drop-shadow(0 3px 4px #0004)}
.orn .arah{transform-origin:60px 60px;transition:transform .16s}.orn.kiri .arah{transform:scaleX(-1)}
.orn .pz{display:none}.orn[data-p=lari] .p-lari,.orn[data-p=duduk] .p-duduk,.orn[data-p=tepuk] .p-duduk,.orn[data-p=tutup] .p-duduk,.orn[data-p=tidur] .p-tidur,.orn[data-p=gantung] .p-gantung{display:inline}.orn[data-p=gantung] .arah{animation:orAyun 1s ease-in-out infinite;transform-origin:60px -10px}.orn.puff svg{animation:orPuff .5s}
#tikus{position:fixed;left:0;top:0;width:46px;height:34px;margin:-32px 0 0 -23px;z-index:57;pointer-events:none;will-change:transform}#tikus[hidden]{display:none}#tikus svg{display:block;width:100%;height:100%;overflow:visible;filter:drop-shadow(0 2px 3px #0004)}#tikus.kiri svg{transform:scaleX(-1)}#tikus .tk1,#tikus .tk2{transform-box:fill-box;transform-origin:50% 0;animation:orKaki .14s linear infinite alternate}#tikus .tk2{animation-direction:alternate-reverse}#tikus.henti .tk1,#tikus.henti .tk2{animation:none}#tikus .eko{transform-origin:12px 24px;animation:orEkor .5s ease-in-out infinite}#tikus.henti .kpl{transform-origin:34px 22px;animation:orEndus .22s ease-in-out infinite alternate}
.orn .kp{transition:transform .25s;transform-box:view-box}.orn:is([data-p=lari],[data-p=makan]) .kp{display:none}.orn[data-p=tidur] .kp{transform:translate(31px,40px) rotate(5deg) scale(.9)}#oren.rumah[data-p=tidur] .kp{transform:translate(27px,27px) rotate(-5deg) scale(.86)}body:has(#dMeMenu:not([hidden])) :is(.orn,.orBrg,#tikus,.orJejak){opacity:0!important}@media(max-width:900px){body:has(#dsh.open) .orBrg:not(#orBantal,#orSelimut){opacity:0}}
.orn .mnk{transform:translate(var(--px,0),var(--py,0));transition:transform .12s}
.orn .buka{transform-box:fill-box;transform-origin:center;animation:orKedip 4.300s infinite}.orn .rem{opacity:0}.orn.senang .rem,.orn[data-p=tidur] .rem{opacity:1}.orn.senang .buka,.orn[data-p=tidur] .buka{opacity:0}
.orn .tgn,.orn .mata-tutup{display:none}.orn[data-p=tepuk] .tgn,.orn[data-p=tutup] .mata-tutup{display:inline}.orn .tgn{transform-origin:72px 76px;animation:orTepuk .34s ease-in-out infinite alternate}.orn[data-p=tutup]:not(.intip) .mnk{opacity:0}.orn.intip .tk{transform:translateY(9px)}.orn .tk{transition:transform .2s}
.orn .bdn{transform-origin:60px 96px;animation:orNapas 2.600s ease-in-out infinite}.orn .ek{transform-origin:82px 88px;animation:orEkor 1.900s ease-in-out infinite}.orn .ek2{transform-origin:24px 68px;animation:orEkor .5s ease-in-out infinite}
.orn .k1,.orn .k2{transform-box:fill-box;transform-origin:50% 0;animation:orKaki .36s ease-in-out infinite alternate}.orn .k2{animation-direction:alternate-reverse}.orn[data-p=lari] .loncat{animation:orLoncat .36s ease-in-out infinite alternate}
.orn.geleng .kp{animation:orGeleng .5s 2}.orn.gelap .terang{opacity:0}.orn.gelap svg{filter:none}.orn .terang{transition:opacity .4s}.orn.gelap[data-p=gantung] .terang{opacity:.5}.orn.gelap[data-p=gantung] .kp .terang{opacity:1}.orn.gelap[data-p=gantung] svg{opacity:.8}
.orn .z{opacity:0;font:900 15px system-ui;fill:#7c6cf0;animation:orZ 3s infinite}.orn .z+.z{animation-delay:1s;font-size:20px}.orn[data-p=tidur] .zz{display:inline}.orn .zz{display:none}
.orn .blb{position:absolute;left:50%;bottom:100%;transform:translate(calc(-50% + var(--bx,0px)),6px) scale(.8);opacity:0;transition:.2s;width:max-content;max-width:210px;text-align:center;text-wrap:balance;padding:6px 11px;border-radius:13px;background:#fff;color:#2b1a2e;font:700 13px/1.3 system-ui,sans-serif;box-shadow:0 4px 14px #0004}.orn .blb::after{content:"";position:absolute;left:calc(50% - var(--bx,0px));top:100%;margin-left:-6px;border:6px solid transparent;border-top-color:#fff;border-bottom:0}.orn.bicara .blb{opacity:1;transform:translate(calc(-50% + var(--bx,0px)),-2px)}
.orn .ht{position:absolute;left:50%;top:18px;width:20px;height:20px;margin-left:-10px;fill:#ff5d7d;filter:none!important;animation:orHati 1.300s ease-out both}
@keyframes orAyun{0%,100%{transform:rotate(-5deg)}50%{transform:rotate(5deg)}}@keyframes orPuff{0%{transform:scale(1)}45%{transform:scale(1.250,.8)}100%{transform:scale(1)}}@keyframes orEndus{to{transform:translateY(-1.500px) rotate(-5deg)}}
@keyframes orKedip{0%,94%,100%{transform:none}97%{transform:scaleY(.06)}}@keyframes orNapas{50%{transform:scaleY(1.035)}}@keyframes orEkor{0%,100%{transform:rotate(-9deg)}50%{transform:rotate(13deg)}}
@keyframes orKaki{from{transform:rotate(36deg)}to{transform:rotate(-36deg)}}@keyframes orLoncat{to{transform:translateY(-5px) rotate(-3deg)}}@keyframes orTepuk{from{transform:rotate(-30deg)}to{transform:rotate(24deg)}}
@keyframes orGeleng{25%{transform:translateX(-5px) rotate(-7deg)}75%{transform:translateX(5px) rotate(7deg)}}@keyframes orZ{0%{opacity:0;transform:translate(0,8px)}35%,60%{opacity:1}100%{opacity:0;transform:translate(8px,-12px)}}
@keyframes orHati{0%{opacity:0;transform:translate(0,0) scale(.3)}25%{opacity:1}100%{opacity:0;transform:translate(var(--hx),-58px) scale(1.200)}}
.orn.mendarat svg{animation:orDarat .2s ease-out}.orn.udara .k1,.orn.udara .k2,.orn.udara .loncat{animation:none!important}.orn.udara .k1{transform:rotate(46deg)}.orn.udara .k2{transform:rotate(-46deg)}.orn.pelan:not(.udara) :is(.k1,.k2){animation-duration:.52s}.orn.pelan .loncat{animation-duration:.52s!important}.orn.santai:not(.udara) :is(.k1,.k2){animation-duration:.8s}.orn.santai .loncat{animation-duration:.8s!important}
#tikus svg{transform:rotate(var(--mr,0deg))}#tikus.kiri svg{transform:rotate(var(--mr,0deg)) scaleX(-1)}
@keyframes orDarat{0%{transform:scale(1.140,.82)}60%{transform:scale(.97,1.040)}100%{transform:none}}
.orn .alis,.orn .cemberut{display:none}.orn.kesal :is(.alis,.cemberut){display:inline}.orn.kesal .senyum{display:none}.orn.kesal :is(.ek,.ek2){animation-duration:.45s}.orn.kesal .buka{animation:none;transform:scaleY(.72)}
.orn[data-p=makan] .p-lari{display:inline}.orn[data-p=makan] :is(.k1,.k2){animation:none}.orn .kps{transform-box:view-box;transform-origin:84px 58px;transition:transform .25s}.orn[data-p=makan] .kps{animation:orMakan .5s ease-in-out infinite alternate}@keyframes orMakan{from{transform:translate(0,14px) rotate(26deg)}to{transform:translate(0,18px) rotate(32deg)}}
.orn .mangsa{display:none}.orn.gigit .mangsa{display:inline}.orn.gigit .mg-ek{transform-box:fill-box;transform-origin:100% 0;animation:orEkor .7s ease-in-out infinite}.orn .bayi{display:none}.orn.angkat .bayi{display:inline}.orn.angkat .kps{transform:translate(-6px,-19px) rotate(-5deg)}.orn.angkat .payung{display:none!important}.orn .bayi-ay{transform-origin:0 0;animation:orBayi 1.300s ease-in-out infinite}@keyframes orBayi{0%,100%{transform:rotate(-8deg)}50%{transform:rotate(9deg)}}#anak.digendong svg{visibility:hidden}.orn.cium .kps{animation:orCium .55s ease-in-out infinite alternate}@keyframes orCium{from{transform:translate(0,8px) rotate(13deg)}to{transform:translate(4px,14px) rotate(21deg)}}.orn.lembut .tgn{animation:orElus .9s ease-in-out infinite alternate!important}@keyframes orElus{from{transform:rotate(-12deg)}to{transform:rotate(10deg)}}.orn.rumah svg{scale:var(--rm,1);transform-origin:50% 92%}
.orn.ulat .arah{transform:none}.orn.ulat svg{animation:orUlat 1.400s ease-in-out}@keyframes orUlat{30%{transform:scale(1.220,.74)}65%{transform:scale(.88,1.160)}}
.orBrg{position:fixed;left:0;top:0;pointer-events:none;z-index:56;will-change:transform}.orBrg svg{display:block;overflow:visible;filter:drop-shadow(0 2px 3px #0004)}.orBrg[hidden]{display:none}#dsh.ada-rumah .d-side .d-foot{margin-top:122px}@media(min-width:901px){#dsh.kecil.ada-rumah .d-side .d-foot{margin-top:66px}}#orBantal{z-index:57;transform-origin:0 0}#orBantal svg{transform-origin:50% 100%}#orBantal.mini .pot{display:none}#orSelimut{z-index:60;transform-origin:0 0}#orSelimut svg{transform-origin:60% 100%}#anak.rumah{z-index:59}#orBantal .cahya{animation:orCahya 3s ease-in-out infinite}@keyframes orCahya{50%{opacity:.25}}
#orenPanel .op-a{display:grid;grid-template-columns:repeat(2,1fr);gap:6px;margin-bottom:12px}#orenPanel .op-a button{min-height:64px;display:grid;justify-items:center;align-content:center;gap:4px;border:0;border-radius:13px;background:#e67a2b1f}#orenPanel .op-a svg{width:30px;height:24px}
.orn.umpet{clip-path:inset(-170px -170px 3px -170px)}.orn.umpet>i{display:block;width:100%;height:100%;translate:0 calc(var(--sk)*100%)}.orn.umpet.samping{clip-path:inset(-170px -170px -20px 0)}.orn.umpet.samping>i{translate:calc(var(--sk)*-102%) 0}
#tikus.intai.lubang{clip-path:inset(-40px -40px 3px -40px)}#tikus.intai.lubang svg{translate:0 calc(var(--tt,0)*100%)}
.orn .hdp{display:none}.orn.joget .hdp{display:inline}.orn.joget .topi{display:none}.orn.joget>i,.orn.khusyuk>i{display:block;width:100%;height:100%;transform-origin:50% 92%}
.orn.joget>i{animation:orGoyang 1s ease-in-out infinite}.orn.joget[data-g="1"]>i{animation:orLonjak .5s ease-out infinite alternate}.orn.joget[data-g="2"]>i{animation:orPutar 2s ease-in-out infinite}
@keyframes orGoyang{0%,100%{transform:rotate(-9deg)}50%{transform:rotate(9deg) translateY(-3px)}}@keyframes orLonjak{from{transform:scale(1.050,.94)}to{transform:translateY(-9px) scale(.97,1.040)}}@keyframes orPutar{0%,40%{transform:rotate(-6deg)}50%{transform:scaleX(.1)}60%,90%{transform:scaleX(-1) rotate(-6deg)}100%{transform:rotate(-6deg)}}
.orn.khusyuk .buka{opacity:0}.orn.khusyuk .rem{opacity:1!important;display:inline!important}.orn.khusyuk>i{animation:orNapas 4s ease-in-out infinite}@keyframes orNapas{50%{transform:scale(1.012,.985)}}
#orenPanel .op-w.op-r{grid-template-columns:repeat(3,1fr)}#orenPanel .op-w.op-r svg{width:70px;height:54px}.orJejak{position:fixed;z-index:55;pointer-events:none;color:#ffb35c}.orJejak svg{position:absolute;left:-10px;top:3px;fill:currentColor;animation:orJjk 1.400s ease-out both}.orJejak i{position:absolute;left:-4px;top:-7px;width:8px;height:8px;border-radius:50%;background:#fff;opacity:.8;animation:orDebu .5s ease-out both;--dx:-24px}.orJejak i:nth-child(2){--dx:24px}.orJejak i:nth-child(3){--dx:12px;scale:.7}@keyframes orDebu{to{transform:translate(var(--dx),-9px) scale(1.700);opacity:0}}@keyframes orJjk{0%{opacity:0;transform:scale(.4)}18%,55%{opacity:.9;transform:none}100%{opacity:0}}#orBantal .asap circle{animation:orAsap 3.400s ease-in-out infinite}#orBantal .asap circle+circle{animation-delay:-1.600s}@keyframes orAsap{0%{opacity:0;transform:translateY(8px)}40%{opacity:.7}100%{opacity:0;transform:translate(6px,-14px)}}@media(prefers-reduced-motion:reduce){#orBantal .asap circle{animation:none}}
#orenPanel{max-height:calc(100dvh - 16px);overflow:auto;position:fixed;z-index:120;width:min(316px,calc(100vw - 16px));padding:14px;border-radius:18px;background:var(--card,#fff);color:var(--ink,#1f2937);border:1px solid var(--line,#e5e7eb);box-shadow:0 18px 50px #0005;font-family:var(--d-font,system-ui)}#orenPanel b{display:block;font-size:15px;margin-bottom:8px}
#orenPanel .op-w{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin-bottom:8px}#orenPanel button{font:600 12.500px var(--d-font,system-ui);color:inherit;cursor:pointer}#orenPanel .op-w button{display:grid;justify-items:center;gap:2px;padding:7px 2px 6px;border-radius:13px;border:2px solid transparent;background:color-mix(in srgb,currentColor 6%,transparent)}#orenPanel .op-w button[aria-pressed=true]{border-color:#e67a2b}#orenPanel .op-w svg{width:46px;height:37px}
#orenPanel .op-s{display:flex;width:100%;min-height:44px;align-items:center;justify-content:space-between;gap:10px;padding:0 4px;border:0;background:none;font-size:14px}#orenPanel .op-s i{flex:none;width:44px;height:26px;border-radius:99px;background:#9ca3af;position:relative;transition:.2s}#orenPanel .op-s i::after{content:"";position:absolute;left:3px;top:3px;width:20px;height:20px;border-radius:50%;background:#fff;transition:.2s}#orenPanel .op-s[aria-checked=true] i{background:#16a34a}#orenPanel .op-s[aria-checked=true] i::after{left:21px}#orenPanel button:focus-visible{outline:3px solid #e67a2b;outline-offset:1px}
@media(prefers-reduced-motion:reduce){.orn *{animation:none!important}}
.orn .nyl{opacity:0}.orn.gelap .nyl{opacity:1}.orn.gelap .bm{transform-box:fill-box;transform-origin:center;transform:scale(.62)}
.orn :is(.topi,.payung){display:none}.orn.malam .topi{display:inline}.orn.hujan:is([data-p=duduk],[data-p=lari],[data-p=tepuk]) .payung{display:inline}.orn.hujan:not([data-p=tidur]) .topi{display:none}
.orn[data-p=gantung]:not(.masuk) .blb{bottom:auto;top:132%}.orn[data-p=gantung]:not(.masuk) .blb::after{top:auto;bottom:100%;border:6px solid transparent;border-bottom-color:#fff;border-top:0}
#anak{width:60px;height:60px;margin:-57px 0 0 -30px;z-index:58}#anak .topi{display:none!important}@media(max-width:640px){#anak{width:50px;height:50px;margin:-48px 0 0 -25px}}`;

const T = '#2b1a2e';
/** Gumpalan berbulu: elips dengan n jumbai setinggi amp, ujungnya condong searah putaran. */
let lebat = 1;   // panjang bulu ras yang sedang digambar
const bulu = (cx, cy, rx, ry, n, amp, condong = .2) => {
  amp *= lebat; if (lebat > 1.2) condong += .12;
  const p = (a, k) => `${(cx + Math.cos(a) * (rx + k)).toFixed(1)} ${(cy + Math.sin(a) * (ry + k)).toFixed(1)}`, l = Math.PI * 2 / n; let d = `M${p(0, 0)}`;
  for (let i = 0; i < n; i++) { const a = i * l, t = amp * (i % 3 === 1 ? 1.250 : i % 3 ? .8 : 1); d += `Q${p(a + l * .22, t * .7)} ${p(a + l * (.5 + condong), t)}Q${p(a + l * .8, t * .25)} ${p(a + l, 0)}`; } return `${d}Z`;
};
const garisTepi = (w) => `stroke="${w.g}" stroke-width="1.500" stroke-linejoin="round"`;
/** Telinga depan menurut ras. Telinga lipat digambar belakangan, menempel di kepala. */
const TELINGA = (w) => { const { b, k: K, g: G, q, c } = w, O = c === 'topeng' ? G : b, L = garisTepi(w); if (q === 'lipat') return ''; const sk = { besar: [1.08, 1.3], kecil: [.86, .74], kuncung: [1.04, 1.22] }[q] || [1, 1], dalam = c === 'topeng' ? '#b98d80' : '#ffb7b0';
 return [0, 1].map((i) => `<g transform="${i ? 'translate(120 0) scale(-1 1) ' : ''}translate(37 19) scale(${sk}) translate(-37 -19)"><path d="M22 24C18 10 20-3 26-8Q29-10 33-7C41-3 47 3 51 9Z" fill="${O}" ${L}/><path d="M27 15C25 7 26 1 29-3 35 0 40 4 43 9Z" fill="${dalam}"/>${w.f === 0 ? '' : `<path d="M29 14c0-6 2-9 4-11M34 13c1-4 3-6 4-8" stroke="${K}" stroke-width="${lebat > 1.2 ? 3.4 : 2.6}" stroke-linecap="round" fill="none"/>`}${q === 'kuncung' ? `<path d="M26-7C25-13 22-16 19-18M28.500-8C28-14 26-18 24-21" stroke="${G}" stroke-width="2.600" stroke-linecap="round" fill="none"/>` : ''}</g>`).join(''); };
/** Corak muka: belang, polos, totol, kerut, atau topeng gelap seperti siam. */
const CORAK = (w) => { const { g: G, k: K, c, d } = w, garis = `<g stroke="${G}" stroke-linecap="round" fill="none" opacity=".85"><path d="M60 9v8" stroke-width="4.500"/><path d="M50 10l2 6M70 10l-2 6" stroke-width="3.600"/><path d="M17 45l6 1M19 52l6-1M103 45l-6 1M101 52l-6-1" stroke-width="2.600"/></g>`;
 return (c === 'topeng' ? `<path d="M60 17C76 17 95 25 95 41 95 56 78 64 60 64S25 56 25 41C25 25 44 17 60 17Z" fill="${G}" opacity=".32"/><path d="M60 24C74 24 90 29 90 41 90 54 76 61 60 61S30 54 30 41C30 29 46 24 60 24Z" fill="${G}" opacity=".9"/>` : c === 'kerut' ? `<path d="M46 12q14 5 28 0M49 18q11 4 22 0M53 24q7 2.500 14 0M21 53q5 3 9 2M99 53q-5 3-9 2" fill="none" stroke="${G}" stroke-width="2" stroke-linecap="round" opacity=".75"/>` : c === 'polos' ? '' : c === 'totol' ? `${garis}<g fill="${G}" opacity=".8"><circle cx="40" cy="15" r="2.600"/><circle cx="80" cy="15" r="2.600"/><circle cx="31" cy="21" r="2.200"/><circle cx="89" cy="21" r="2.200"/></g>` : garis)
  + (d === 'segitiga' ? `<path d="M60 14C62 27 67 38 78 50 76 60 68 64 60 64S44 60 42 50C53 38 58 27 60 14Z" fill="${K}"/>` : ''); };
const LIPAT = (w) => w.q !== 'lipat' ? '' : `<g fill="${w.b}" ${garisTepi(w)}><path d="M20 23C18 9 31-1 47 5 47 14 39 21 30 21 26 21 23 24 20 23Z"/><path d="M100 23C102 9 89-1 73 5 73 14 81 21 90 21 94 21 97 24 100 23Z"/></g><path d="M25 19C29 15 37 14 42 8M95 19C91 15 83 14 78 8" fill="none" stroke="${w.g}" stroke-width="1.600" stroke-linecap="round" opacity=".6"/>`;
const MUKA = (w) => { const { b: O, h: H, g: G, k: K, t: C } = w, L = garisTepi(w); return `${TELINGA(w)}
 ${w.d === 'tembam' ? `<path d="${bulu(60, 42, 50, 24, 24, 5)}" fill="${H}" ${L}/>` : ''}<path d="${bulu(60, 36, 46, 29, 24, 6.5)}" fill="${H}" ${L}/>${lebat < .7 ? (w.d === 'tembam' ? `<path d="${bulu(60, 42, 49, 23, 24, 4)}" fill="${H}"/>` : '') : `<path d="M17 42C6 44 2 50-2 50 4 54 4 56 1 60 8 59 11 62 10 67 17 63 22 65 24 69 27 64 31 62 34 62ZM103 42c11 2 15 8 19 8-6 4-6 6-3 10-7-1-10 2-9 7-7-4-12-2-14 2-3-5-7-7-10-7Z" fill="${H}" ${L}/>`}${lebat < .7 ? '' : `<path d="M16 40C30 22 90 22 104 40L92 62H28Z" fill="${H}"/>`}
 ${C ? `<path d="M64 6C88 6 101 17 103 33 93 34 81 29 76 20 73 14 69 11 64 6Z" fill="${C}"/><path d="M17 34C18 20 28 11 41 8 42 19 34 32 17 34Z" fill="${G}"/>` : ''}
 ${lebat < .5 ? '' : `<path d="M54 7C52-1 56-6 60-9 60-4 63-4 67-8 67-2 66 3 66 7Z" fill="${H}" ${L}/><path d="M53 8q7-3 14 0z" fill="${H}"/>`}${CORAK(w)}${LIPAT(w)}
 ${w.d === 'pesek' ? `<ellipse cx="60" cy="52" rx="21" ry="11" fill="${w.c === 'topeng' ? '#8f7264' : K}"/>` : w.c === 'topeng' && !w.d ? `<ellipse cx="60" cy="53" rx="16" ry="9" fill="#8a6656"/>` : `<ellipse cx="60" cy="53" rx="17" ry="10" fill="${K}"/>`}<ellipse cx="29" cy="50" rx="7" ry="4" fill="#ff8f8a" opacity=".6"/><ellipse cx="91" cy="50" rx="7" ry="4" fill="#ff8f8a" opacity=".6"/>`; };
const MATA = (x, I, M, y = 37) => `<ellipse class="nyl" cx="${x}" cy="${y}" rx="11" ry="12" fill="${M}"/><g class="bm"><ellipse cx="${x}" cy="${y}" rx="10" ry="11" fill="${T}"/><path d="M${x - 8} ${y + 4}a8 6.500 0 0 0 16 0 9 5 0 0 1-16 0Z" fill="${I}"/><circle cx="${x + 3.200}" cy="${y - 5}" r="3.800" fill="#fff"/><circle cx="${x - 3.800}" cy="${y + 4}" r="1.900" fill="#fff"/></g>`;
const PAYUNG = '<g class="payung" transform="rotate(-13 100 62)"><path d="M104-12V58q0 7-7 7" fill="none" stroke="#7a4a2a" stroke-width="4" stroke-linecap="round"/><path d="M36-14C42-52 82-72 104-72S166-52 172-14Q161-24 149-14 138-24 127-14 115-24 104-14 93-24 81-14 70-24 59-14 47-24 36-14Z" fill="#e5484d"/><path d="M81-14C82-46 94-66 104-72 114-66 126-46 127-14 115-24 104-14 104-14S93-24 81-14Z" fill="#ffd873"/><path d="M104-72v-7" stroke="#7a4a2a" stroke-width="4" stroke-linecap="round"/></g>';
/** Anak kucing yang digendong di tengkuk: badan meringkuk, kaki dan ekor ditekuk, mata merem. Titik (0,0) ada di tengkuknya. */
const BAYI = (w) => { const { b: O, h: H, g: G, k: K, t: C } = w, L = garisTepi(w), U = w.c === 'topeng' ? G : O, asal = lebat; lebat = w.f ?? 1; const hasil = `<g transform="translate(114 55)"><g class="bayi-ay">
 <path d="M6 40C20 46 30 38 25 27" fill="none" stroke="${G}" stroke-width="9.500" stroke-linecap="round"/><path d="M6 40C20 46 30 38 25 27" fill="none" stroke="${O}" stroke-width="7" stroke-linecap="round"/><path d="M25.500 31l-1-5" stroke="${K}" stroke-width="7" stroke-linecap="round"/>
 <path d="${bulu(0, 22, 14, 19, 16, 3.5)}" fill="${O}" ${L}/>${C ? `<path d="M-13 14C-6 8 2 12 1 22-5 28-14 24-13 14Z" fill="${C}"/>` : ''}<path d="${bulu(6, 24, 7, 12, 11, 3)}" fill="${K}"/>
 <path d="M10 22q9 1 8 8M6 36q9 2 12-3" fill="none" stroke="${O}" stroke-width="7" stroke-linecap="round"/><path d="M18 30v.1M18 33v.1" stroke="${K}" stroke-width="7.500" stroke-linecap="round"/>
 ${w.q === 'lipat' ? '' : `<path d="M5 4L6-9 15-2ZM20-1L28-8 27 6Z" fill="${U}" ${L}/>`}<path d="${bulu(17, 10, 14, 12, 16, 3)}" fill="${H}" ${L}/>${w.c === 'topeng' ? `<ellipse cx="19" cy="13" rx="10" ry="7.500" fill="${G}" opacity=".85"/>` : ''}${w.q === 'lipat' ? `<path d="M4 5Q6-3 14-2 12 4 4 5ZM30 5Q29-4 21-3 23 3 30 5Z" fill="${O}" ${L}/>` : ''}${C ? `<path d="M18-1C26 0 31 5 31 11 25 11 19 6 18-1Z" fill="${C}"/>` : ''}<ellipse cx="21" cy="15" rx="7" ry="4.500" fill="${K}"/><path d="M9 11q3.500 3.500 7 0M23 11q3.500 3.500 6.500 0" fill="none" stroke="${T}" stroke-width="1.900" stroke-linecap="round"/><path d="M19.500 13h3l-1.500 2z" fill="#ef6f86"/><ellipse cx="9" cy="15.500" rx="3" ry="1.800" fill="#ff8f8a" opacity=".7"/></g></g>`; lebat = asal; return hasil; };
const gambar = (w, w2) => { lebat = w.f ?? 1; const { b: O, h: H, g: G, k: K, m: M, t: C, i: I } = w, L = garisTepi(w), tp = w.c === 'topeng', U = tp ? G : O, KK = tp && w.d !== 'segitiga' ? G : K, I2 = w.i2 || I, rm = tp || w.nama === 'Tuksedo' ? '#fff3e4' : T, polos = w.c === 'polos' || tp;
/** Corak badan: totol di titik-titik x y, kerut, atau belang bawaan. */
const corak = (titik, belang) => polos ? '' : w.c === 'totol' ? titik.map(([x, y], i) => `<ellipse cx="${x}" cy="${y}" rx="${i % 2 ? 3.4 : 4.2}" ry="${i % 2 ? 2.8 : 3.3}" fill="#b9742f" stroke="${G}" stroke-width="2.400" stroke-dasharray="6 1.600"/>`).join('') : w.c === 'kerut' ? titik.slice(0, 3).map(([x, y]) => `<path d="M${x - 5} ${y - 4}q7 3 10 0M${x - 4} ${y + 1}q6 3 9 0" fill="none" stroke="${G}" stroke-width="1.800" stroke-linecap="round" opacity=".7"/>`).join('') : belang;
const kaki = (x, y) => `<ellipse cx="${x}" cy="${y}" rx="10" ry="5.800" fill="${KK}" ${L}/><path d="M${x - 3} ${y + 1}v3M${x + 3} ${y + 1}v3" stroke="${G}" stroke-width="1.300" stroke-linecap="round"/>`;
const tungkai = (k, x, warna) => `<g class="${k}"><path d="M${x} ${w.p ? '80v8' : '74v14'}" stroke="${warna}" stroke-width="${lebat < .4 && w.d !== 'tembam' ? 10.5 : 13}" stroke-linecap="round"/><ellipse cx="${x + 1.500}" cy="92" rx="8" ry="4.600" fill="${KK}" stroke="${G}" stroke-width="1.200"/></g>`;
const ekor = (x, y, r, rx, ry) => { if (w.e === 'pendek') return `<g transform="rotate(${r} ${x} ${y})"><path d="${bulu(x, y + ry * .5, 7.5, 9, 12, 7)}" fill="${U}" ${L}/><path d="M${x - 4} ${y + ry * .4}h8" stroke="${G}" stroke-width="3" stroke-linecap="round" opacity=".7"/></g>`;
 if (w.e === 'tipis') { const j = `M${x} ${y + ry}C${x - 7} ${y + ry * .2} ${x + 9} ${y - ry * .3} ${x + 2} ${y - ry}`; return `<g transform="rotate(${r} ${x} ${y})" fill="none" stroke-linecap="round"><path d="${j}" stroke="${G}" stroke-width="${w.f ? 11 : 8}"/><path d="${j}" stroke="${U}" stroke-width="${w.f ? 8.5 : 5.6}"/>${w.c === 'totol' ? `<path d="${j}" stroke="${G}" stroke-width="8.500" stroke-dasharray="4 9" stroke-linecap="butt"/>` : ''}</g>`; }
 if (w.e === 'kemoceng') { rx *= 1.3; ry *= 1.1; } return `<g transform="rotate(${r} ${x} ${y})"><path d="${bulu(x, y, rx, ry, 16, 5.5, .3)}" fill="${U}" ${L}/><path d="M${x - rx * .5} ${y - ry * .35}Q${x} ${y - ry * .2} ${x + rx * .5} ${y - ry * .35}L${x + rx * .6} ${y - ry * .75} ${x} ${y - ry - 4} ${x - rx * .6} ${y - ry * .75}Z" fill="${tp ? G : K}"/><path d="M${x} ${y + ry * .5}V${y}" stroke="${G}" stroke-width="3" stroke-linecap="round" opacity=".5"/></g>`; };
const lonceng = (x, y) => `<path d="M${x} ${y}l-9-5v10zM${x} ${y}l9-5v10z" fill="#e5484d"/><circle cx="${x}" cy="${y}" r="4.500" fill="#ffcf4a" stroke="#c98a12" stroke-width="1.200"/>`;
const ts = { besar: [1.05, 1.28], kecil: [.86, .76], kuncung: [1, 1.2] }[w.q] || [1, 1];
return `<svg viewBox="0 0 120 100" aria-hidden="true"><g class="arah">
<g class="pz p-lari"><g class="loncat"><g class="terang"><g class="ek2">${ekor(9, 44, -24, 9, 20)}</g>${tungkai('k2', 32, G)}${tungkai('k1', 72, G)}<g${w.p ? ' transform="translate(0 6)"' : ''}><path d="${bulu(50, 65, 34, 16, 20, 5)}" fill="${O}" ${L}/>${C ? `<path d="M30 50C42 46 52 50 54 60 44 66 32 62 30 50Z" fill="${C}"/>` : `${corak([[30, 60], [42, 54], [54, 60], [66, 55], [42, 68], [64, 68]], `<path d="M32 52q3 5 1 10M44 50q3 5 1 11M56 50q3 5 1 10" stroke="${G}" stroke-width="4" stroke-linecap="round" fill="none" opacity=".8"/>`)}`}<path d="${bulu(48, 78, 24, 4, 12, 4)}" fill="${K}"/></g>${tungkai('k1', 24, O)}${tungkai('k2', 80, O)}<path d="${bulu(84, 64, 12, 15, 12, 5)}" fill="${K}"/></g>
 <g class="kps"><g${w.p ? ' transform="translate(0 6)"' : ''}><g class="terang">${w.q === 'lipat' ? '' : `<g transform="translate(104 24) scale(${ts}) translate(-104 -24)"><path d="M98 23C98 14 103 7 109 4 113 9 114 17 111 26Z" fill="${G}" ${L}/></g>`}<path d="${bulu(92, 40, 24, 21, 18, 5)}" fill="${H}" ${L}/>${w.q === 'lipat' ? `<path d="M73 31C71 17 83 11 97 18 95 26 87 29 80 28Z" fill="${O}" ${L}/>` : `<g transform="translate(85 25) scale(${ts}) translate(-85 -25)"><path d="M73 29C68 18 70 8 75 2Q78 0 81 2C89 7 95 14 97 21Z" fill="${U}" ${L}/><path d="M77 24C74 16 75 10 78 6 84 10 88 15 90 20Z" fill="#ffb7b0"/><path d="M79 23c0-5 1-8 3-10M84 21c0-3 1-5 2-6" stroke="${K}" stroke-width="2.400" stroke-linecap="round" fill="none"/>${w.q === 'kuncung' ? `<path d="M76 1C74-5 71-8 68-10M78 0C77-6 75-10 73-13" stroke="${G}" stroke-width="2.600" stroke-linecap="round" fill="none"/>` : ''}</g>`}${C ? `<path d="M74 32C76 22 84 18 94 19 94 30 86 36 74 32Z" fill="${C}"/>` : ''}${tp ? `<path d="M100 26C112 24 122 34 122 50 116 62 100 63 92 54 86 42 90 29 100 26Z" fill="${G}" opacity=".9"/>` : polos || w.c === 'kerut' ? '' : '<path d="M100 20q3 4 2 8M108 22q2 3 1 6" stroke="' + G + '" stroke-width="3.400" stroke-linecap="round" fill="none"/>'}
 ${lebat < .7 ? '' : `<path d="M74 44C66 47 62 54 58 55 64 58 64 61 62 65 68 63 72 65 72 70 78 65 84 65 88 68 90 62 94 60 96 58Z" fill="${H}" ${L}/><path d="M74 42L98 40 96 60 82 62Z" fill="${H}"/>`}<path d="M104 46C112 42 122 46 122 52S114 62 105 60 98 50 104 46Z" fill="${tp && !w.d ? '#8a6656' : K}" stroke="${G}" stroke-width="1.200"/><path d="M116 44q6 0 6.500 3-1 4-4.500 3.500-3-2-2-6.500Z" fill="#ef6f86"/><path class="senyum" d="M118 51q-2 5-8 4" fill="none" stroke="${T}" stroke-width="2" stroke-linecap="round"/><path class="cemberut" d="M118 57q-3-5-8-2" fill="none" stroke="${T}" stroke-width="2.200" stroke-linecap="round"/><ellipse cx="92" cy="53" rx="6" ry="3.600" fill="#ff8f8a" opacity=".6"/><path d="M108 52l-14 4M108 55l-12 7" stroke="${T}" stroke-opacity=".35" stroke-width="1.300" stroke-linecap="round"/></g>
 <g class="buka"><g transform="translate(104 38) scale(.78 .84) translate(-39 -37)">${MATA(39, I, M)}</g></g><path class="rem" d="M96 39q8-8 15 0" fill="none" stroke="${rm}" stroke-width="3" stroke-linecap="round"/><path class="alis" d="M95 24l16 6" stroke="${T}" stroke-width="4" stroke-linecap="round"/>
 <g class="mangsa"><g transform="translate(115 60) rotate(14) scale(1.250)"><path class="mg-ek" d="M-13 2C-22 2-20 12-25 14-30 16-28 24-34 23" fill="none" stroke="#e79aa8" stroke-width="2.800" stroke-linecap="round"/><path d="M-8 6l-2 7M-3 7l-1 7M7 7l1 7M11 5l3 6" stroke="#e79aa8" stroke-width="2.400" stroke-linecap="round"/><path d="M-14 1C-14-7-4-8 4-7 13-6 20-2 23 4 20 9 8 10-3 9-11 9-14 6-14 1Z" fill="#a9a3b8" stroke="#7d768f" stroke-width="1.200"/><circle cx="11" cy="-6" r="5.500" fill="#a9a3b8" stroke="#7d768f" stroke-width="1.200"/><circle cx="11" cy="-6" r="3" fill="#f4b3bf"/><path d="M14 0l4 3M18 0l-4 3" stroke="#2b1a2e" stroke-width="1.500" stroke-linecap="round"/><circle cx="23.500" cy="4" r="1.900" fill="#e2607a"/></g><path d="M101 49C106 43 122 44 123 51 122 57 117 59 111 58 105 59 100 56 101 49Z" fill="${K}" stroke="${G}" stroke-width="1.200"/><path d="M116 44q6 0 6.500 3-1 4-4.500 3.500-3-2-2-6.500Z" fill="#ef6f86"/><path d="M110 57l1.500 4.500 2-4.500z" fill="#fff" stroke="${G}" stroke-width=".6"/></g>
 ${w2 ? `<g class="bayi">${BAYI(w2)}<path d="M101 49C106 43 122 44 123 51 122 57 117 59 111 58 105 59 100 56 101 49Z" fill="${K}" stroke="${G}" stroke-width="1.200"/><path d="M116 44q6 0 6.500 3-1 4-4.500 3.500-3-2-2-6.500Z" fill="#ef6f86"/></g>` : ''}
 <g class="terang"><g transform="translate(38 6)">${PAYUNG}</g><g class="topi"><path d="M72 20C76-14 96-26 62-34 92-34 112-14 112 16Q92 8 72 20Z" fill="#6c5ce0"/><circle cx="92" cy="-6" r="2.800" fill="#ffe08a"/><path d="M71 21Q92 9 113 17" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round"/><circle cx="61" cy="-33" r="7" fill="#fff"/></g></g></g></g></g></g>
<g class="terang"><g class="pz p-duduk"><g class="ek">${ekor(101, 72, 18, 10, 22)}</g><g class="bdn"><path d="${bulu(60, 78, 28, 18, 20, 5)}" fill="${O}" ${L}/>${C ? `<path d="M72 62c14 4 20 16 16 30-12-2-20-16-16-30Z" fill="${C}"/>` : `${corak([[37, 76], [84, 78], [38, 87], [82, 88]], `<path d="M34 78l7 1M33 86l7 0M86 78l-7 1M87 86l-7 0" stroke="${G}" stroke-width="3.400" stroke-linecap="round" opacity=".8"/>`)}`}<path d="${bulu(60, 74, 17, 14, 14, 5)}" fill="${K}"/>${lonceng(60, 70)}</g>${kaki(47, 94)}${kaki(73, 94)}</g>
<g class="pz p-gantung"><g class="ek">${ekor(92, 104, 62, 8, 19)}</g><path d="${bulu(60, 90, 22, 23, 18, 5)}" fill="${O}" ${L}/><path d="${bulu(60, 86, 13, 16, 12, 4)}" fill="${K}"/><path d="M49 110v10M71 110v10" stroke="${O}" stroke-width="13" stroke-linecap="round"/><path d="M49 122v.1M71 122v.1" stroke="${KK}" stroke-width="14" stroke-linecap="round"/><path d="M30 62C26 30 40 4 55-8M90 62C94 30 80 4 65-8" fill="none" stroke="${O}" stroke-width="12" stroke-linecap="round"/><path d="M56-11v.1M64-11v.1" stroke="${KK}" stroke-width="14" stroke-linecap="round"/></g>
<g class="pz p-tidur"><path d="${bulu(57, 77, 44, 18, 24, 5)}" fill="${O}" ${L}/>${C ? `<path d="M20 66C30 56 44 58 48 68 38 78 24 78 20 66Z" fill="${C}"/>` : `${corak([[24, 70], [36, 66], [44, 76], [28, 82], [56, 68]], `<path d="M30 62q4 5 2 10M43 59q4 5 2 10" stroke="${G}" stroke-width="4" stroke-linecap="round" fill="none" opacity=".8"/>`)}`}${ekor(36, 91, 86, 8, 24)}</g></g>
<g class="kp"><g class="terang">${PAYUNG}${MUKA(w)}</g>
 <g class="buka"><g class="mnk">${MATA(39, I, M)}${MATA(81, I2, M)}</g></g><path class="rem" d="M30 39q9-9 18 0M72 39q9-9 18 0" fill="none" stroke="${rm}" stroke-width="3.200" stroke-linecap="round"/>
 <g class="alis"><path d="M28 20l17 7M92 20l-17 7" fill="none" stroke="${T}" stroke-width="4" stroke-linecap="round"/></g><g class="terang"><g${w.d === 'pesek' ? ' transform="translate(0 -4)"' : ''}><path d="M56.500 46.500q3.500-2 7 0-1 3.500-3.500 4-2.500-.5-3.500-4Z" fill="#ef6f86"/><path class="cemberut" d="M54 58q6-5 12 0" fill="none" stroke="${T}" stroke-width="2.200" stroke-linecap="round"/><path class="senyum" d="M60 50.500v2M60 52.500q-3 4-7 1.500M60 52.500q3 4 7 1.500" fill="none" stroke="${tp && !w.d ? '#fff3e4' : T}" stroke-width="2" stroke-linecap="round"/></g><path d="M20 53l-17-1M21 57l-16 4M100 53l17-1M99 57l16 4" stroke="${T}" stroke-opacity=".3" stroke-width="1.300" stroke-linecap="round"/>
 <g class="mata-tutup"><g class="tk" stroke-linecap="round"><path d="M32 72L39 42M88 72L81 42" stroke="${O}" stroke-width="15"/><path d="M39 38v.1M81 38v.1" stroke="${KK}" stroke-width="23"/></g></g>
 <g class="hdp"><path d="M15 34C10-26 110-26 105 34" fill="none" stroke="#26324f" stroke-width="8" stroke-linecap="round"/><rect x="4" y="22" width="19" height="30" rx="9" fill="#e5484d" stroke="#26324f" stroke-width="3"/><rect x="97" y="22" width="19" height="30" rx="9" fill="#e5484d" stroke="#26324f" stroke-width="3"/></g>
 <g class="topi"><path d="M22 15C34-26 74-36 114-8 98-12 92-4 95 9Q58-6 22 15Z" fill="#6c5ce0"/><circle cx="52" cy="-8" r="3" fill="#ffe08a"/><circle cx="72" cy="-14" r="2.500" fill="#ffe08a"/><path d="M21 16Q58-6 98 10" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round"/><circle cx="115" cy="-6" r="7.500" fill="#fff"/></g></g></g>
<g class="terang"><g class="tgn"><path d="M78 76L103 60" stroke="${O}" stroke-width="13" stroke-linecap="round"/><circle cx="105" cy="58" r="8" fill="${KK}" ${L}/></g></g></g><g class="zz"><text class="z" x="100" y="40">z</text><text class="z" x="110" y="26">Z</text></g></svg>`; };

const el = document.createElement('div');
el.id = 'oren'; el.className = 'orn'; el.hidden = true; el.setAttribute('aria-hidden', 'true'); el.innerHTML = '<i></i><span class="blb"></span>';
const tikus = document.createElement('div'); tikus.id = 'tikus'; tikus.hidden = true; tikus.setAttribute('aria-hidden', 'true');
tikus.innerHTML = '<svg viewBox="0 0 46 34"><path class="eko" d="M12 24C2 26 0 16-6 20" fill="none" stroke="#e79aa8" stroke-width="2.600" stroke-linecap="round"/><g stroke="#e79aa8" stroke-width="3.500" stroke-linecap="round"><path class="tk1" d="M16 27v5"/><path class="tk2" d="M21 27v5"/><path class="tk1" d="M30 27v5"/><path class="tk2" d="M34 27v5"/></g><path d="M8 27C6 14 18 9 28 12 38 14 44 21 46 25 46 28 42 29 38 29H12Q8 29 8 27Z" fill="#a9a3b8"/><g class="kpl"><circle cx="27" cy="10" r="7.500" fill="#a9a3b8"/><circle cx="27" cy="10" r="4.600" fill="#f4b3bf"/><circle cx="37" cy="19" r="2" fill="#2b1a2e"/><circle cx="37.600" cy="18.300" r=".7" fill="#fff"/><circle cx="45.500" cy="24.500" r="2" fill="#e2607a"/><path d="M40 25l7-4M40 26.500l8 1" stroke="#fff" stroke-width=".8"/></g></svg>';
document.head.append(Object.assign(document.createElement('style'), { textContent: CSS }));
const anak = document.createElement('div'); anak.id = 'anak'; anak.className = 'orn'; anak.hidden = true; anak.setAttribute('aria-hidden', 'true'); anak.innerHTML = '<i></i><span class="blb"></span>'; anak.dataset.p = 'duduk';
document.body.append(tikus, anak, el);

/** Warna bulu dipilih sendiri lewat tombol Kucing. */
let warna = 0; try { warna = Number(localStorage.getItem('qcode.bulu2')) || 0; if (!BULU[warna]) warna = 0; } catch { /* diblokir */ }
const SERASI = [2, 5, 0, 1, 4, 7, 4, 5], anaknya = () => BULU[SERASI[warna] ?? warna];   // kucing ras: anaknya serupa induknya
function pakaiBulu(puff) { el.firstElementChild.innerHTML = gambar(BULU[warna], anaknya()); anak.firstElementChild.innerHTML = gambar(anaknya()); try { localStorage.setItem('qcode.bulu2', warna); } catch { /* diblokir */ } if (puff) sekali('puff', 520); }

const S = { mode: '', x: -80, y: 200, tx: 0, ty: 0, P: null, v: 0, aksi: 'diam', tunggu: 0, kejar: 0, lompat: null, udara: null, rantai: 0 };
const kur = { x: innerWidth / 2, y: innerHeight / 2, t: 0, gerak: 0 };
const pose = (p) => { if (el.dataset.p !== p) el.dataset.p = p; };
const sekali = (k, ms) => { el.classList.remove(k); void el.offsetWidth; el.classList.add(k); clearTimeout(sekali[k]); sekali[k] = setTimeout(() => el.classList.remove(k), ms); };
const bicara = (t, ms = 2200) => {
  const b = el.querySelector('.blb'); b.textContent = t; const w = S.lb = b.offsetWidth / 2 + 8;   // jangan keluar dari pinggir layar
  el.style.setProperty('--bx', `${Math.round(Math.max(w, Math.min(innerWidth - w, S.x)) - S.x)}px`); sekali('bicara', ms);
};
const hati = (e = el) => { if (e === el) sekali('senang', 1500); for (let i = 0; i < 4; i++) { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('viewBox', '-16 -14 32 26'); s.setAttribute('class', 'ht'); s.innerHTML = '<path d="M0 10C-18-4-11-16 0-8 11-16 18-4 0 10Z"/>'; s.style.setProperty('--hx', `${(i - 1.5) * 20}px`); s.style.animationDelay = `${i * 90}ms`; e.append(s); setTimeout(() => s.remove(), 1800); } };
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
  if (P.titik) { const r = kotak(P.e); if (!r) return null; const c = r.x + r.width / 2; P.x1 = c - 30; P.x2 = c + 30; P.y = r.y + 3; return P.y > 96 && P.y < innerHeight - 24 ? P : null; }
  const r = kotak(P.e); if (!r || r.width < (P.rumah ? 30 : 60)) return null; P.x1 = r.left; P.x2 = r.right; P.y = P.bawah ? r.bottom - 7 : r.top + 2;
  if (P.laci) return P;   // menu HP yang tertutup: rumahnya memang di luar layar
  return P.y > 96 && P.y < innerHeight - 24 && P.x2 > 20 && P.x1 < innerWidth - 20 ? P : null;
}
const LAJU = .68;   // kecepatan semua gerakan; kecilkan kalau masih terlalu cepat
const DASAR = { dasar: true }; let daftar = [DASAR], daftarSampai = 0;
function lantai() {
  const t = performance.now(); if (t < daftarSampai) return daftar; daftarSampai = t + 600;
  const f = bingkai(); let semua = [];
  if (f) { try { semua = [...f.contentDocument.querySelectorAll('button,a[href],summary,[role=button],section,article,figure')].slice(0, 260); } catch { /* halaman luar */ } }
  else semua = [...document.querySelectorAll('#lg,#dsh .d-main :is(.d-card,.d-tile,.d-app,.d-kpi,.d-btn,.lg-b,.lg-wd,.hx-pills span,.hx-bar,.hx-slots span,article,button,li,.az-br)')];
  semua.push(...document.querySelectorAll('#dNav .d-ni,#dsh .d-side .d-foot'));   // menu samping juga boleh dinaiki
  const L = [segar(DASAR)];
  if (!f) for (const e of document.querySelectorAll('#dHome [data-titik]')) { const P = segar({ e, titik: true }), a = P && document.elementFromPoint((P.x1 + P.x2) / 2, P.y + 1); if (P && e.closest('svg').contains(a)) L.push(P); }   // titik grafik 7 hari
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
const TINGGI = 165;   // lebih tinggi dari ini tidak dilompati, tapi merosot atau memanjat pelan
function loncat(o, Q, x, tambah = 0) {
  if (!TENANG && o !== Tk && Math.abs(Q.y - o.y) > TINGGI) { o.selip = { Q, x, x0: o.x, y0: o.y, u: 0, d: .5 + Math.abs(Q.y - o.y) / 300 }; o.rencana = null; o.v = 0; o.el.style.setProperty('--mr', '0deg'); return; }
  const naik = o.y - Q.y, dx = x - o.x; o.udara = { Q, x0: o.x, y0: o.y, x, h: Math.max(naik > 20 ? 26 : 20, Math.abs(dx) * .12) + tambah, t: 0, d: .42 + Math.hypot(dx, naik) / 620 + tambah / 700 }; o.rencana = null; arah(o, dx);
}
/** Cari jalan lewat pijakan terdekat (Dijkstra). Satu lompatan paling jauh 170 ke samping dan 230 ke atas, jadi tidak ada lompatan menyeberangi layar. */
function rute(P, G, x0, gx) {
  const L = [P, ...lantai().filter(q => !sama(q, P) && !sama(q, G)), G], n = L.length, biaya = Array(n).fill(Infinity), xs = Array(n).fill(0), asal = Array(n).fill(-1), beres = Array(n).fill(false); biaya[0] = 0; xs[0] = x0;
  for (;;) {
    let i = -1; for (let k = 0; k < n; k++) if (!beres[k] && biaya[k] < Infinity && (i < 0 || biaya[k] < biaya[i])) i = k;
    if (i < 0) return null; if (i === n - 1) { while (asal[i] > 0) i = asal[i]; return L[i]; } beres[i] = true; const A = L[i];
    for (let k = 1; k < n; k++) {
      if (beres[k]) continue; const B = L[k], sela = Math.max(0, B.x1 - A.x2, A.x1 - B.x2), naik = A.y - B.y; if (sela > 170 || naik > 340 || (sela > 90 && naik > 150)) continue;
      const x = jepit(k === n - 1 ? gx : xs[i], B), c = biaya[i] + Math.abs(x - xs[i]) + Math.abs(naik) * .9 + 30 + (naik > 230 ? 500 : 0) + (naik < -TINGGI ? 420 - naik : 0); if (c < biaya[k]) { biaya[k] = c; xs[k] = x; asal[k] = i; }
    }
  }
}
/** Kotak yang diinjak melesak lalu memantul, ikonnya ikut meloncat, dan jejak kakinya tertinggal sebentar. */
function injak(Q, o) {
  if (TENANG || !Q.e || Q.dasar || Q.rumah) return; const e = Q.e, b = o === S ? 1 : .5, besar = e.offsetHeight > 150, t = (besar ? 3 : 7) * b, puncak = (y, k = 0) => ({ transform: `translateY(${y}px) rotate(${k}deg)` });
  const r = kotak(e), sisi = r && !besar && r.width < 420 ? Math.max(-1, Math.min(1, (o.x - r.left - r.width / 2) / (r.width / 2))) * 1.600 * b : 0;   // miring ke sisi yang diinjak
  if (!Q.bawah) e.animate([puncak(0), { ...puncak(t, sisi), offset: .22 }, { ...puncak(-t * .55, -sisi * .5), offset: .5 }, { ...puncak(t * .2, sisi * .2), offset: .75 }, puncak(0)], { duration: 560, easing: 'ease-out', composite: 'add' });
  if (!besar) for (const g of [...e.querySelectorAll('svg')].slice(0, 1)) g.animate([puncak(0), { ...puncak(-9 * b, -12), offset: .35 }, { ...puncak(2, 7), offset: .68 }, puncak(0)], { duration: 620, delay: 90, easing: 'ease-out', composite: 'add' });
  const j = document.createElement('div'); j.className = 'orJejak'; j.setAttribute('aria-hidden', 'true'); j.style.cssText = `left:${o.x.toFixed(0)}px;top:${Q.y.toFixed(0)}px`; j.innerHTML = '<i></i><i></i><i></i><svg viewBox="-10 -10 20 18" width="20" height="18"><ellipse cy="3" rx="5" ry="4"/><circle cx="-6" cy="-3" r="2.200"/><circle cx="-2" cy="-6" r="2.200"/><circle cx="2.500" cy="-6" r="2.200"/><circle cx="6.500" cy="-3" r="2.200"/></svg>'; if (o !== S) j.style.scale = '.65';
  el.before(j); setTimeout(() => j.remove(), 1500);
}
/** Satu langkah menuju lantai G di titik gx. Selalu berpijak: lari mendatar, lalu lompat ke lantai lain. true = sampai. */
function langkah(o, dt, G, gx, laju) {
  laju *= LAJU;
  if (o.selip) {   // terlalu tinggi untuk dilompati: merosot atau memanjat sambil berpegangan
    const L = o.selip, Q = segar(L.Q) || segar(DASAR), x = Q.x2 - Q.x1 < 40 ? (Q.x1 + Q.x2) / 2 : jepit(L.x, Q); L.u = Math.min(1, L.u + dt / L.d); const e = L.u * L.u * (3 - 2 * L.u); o.x = L.x0 + (x - L.x0) * Math.min(1, e * 1.600); o.y = L.y0 + (Q.y - L.y0) * e;
    if (L.u === 1) { o.selip = null; o.P = Q; o.x = x; o.y = Q.y; injak(Q, o); } return false;
  }
  const U = o.udara;
  if (U) {
    const Q = segar(U.Q) || segar(DASAR), y1 = Q.y; U.t = Math.min(1, U.t + dt / U.d); const u = U.t, s = y1 < U.y0 ? 1 - (1 - u) * (1 - u) : u * u, yl = o.y, xl = o.x;
    o.x = U.x0 + (U.x - U.x0) * u; o.y = U.y0 + (y1 - U.y0) * s - 4 * U.h * u * (1 - u);
    const sudut = Math.max(-26, Math.min(22, Math.atan2(o.y - yl, Math.abs(o.x - xl) + 1.5) * 32)); o.el.style.setProperty('--mr', `${(o.el.classList.contains('kiri') ? -sudut : sudut).toFixed(1)}deg`);
    o.el.classList.add('udara'); if (u < 1) return false;
    o.udara = null; o.P = Q; o.y = Q.y; o.el.classList.remove('udara'); o.el.style.setProperty('--mr', '0deg'); o.darat = performance.now(); if (o === S) sekali('mendarat', 200); injak(Q, o); return false;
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
function gayaLari() { if (S.selip) return pose('gantung'); pose('lari'); el.classList.toggle('pelan', S.v < 150); el.classList.toggle('santai', S.v < 95); }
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
  if (Math.random() < .5) { const a = c.filter(P => P.titik || P.e.matches('.hx-pills span,.lg-jam,.hx-slots span,li')); if (a.length) c = a; }   // suka main di kotak angka
  if (dekat) { const d = c.filter(P => Math.hypot(jepit(S.x, P) - S.x, P.y - S.y) < 320); if (d.length) c = d; }
  if (!dekat && Math.random() < .4) { const m = c.filter(P => P.e.closest('.d-side')); if (m.length) c = m; }   // cukup sering main ke menu samping
  return c[Math.floor(Math.random() * c.length)];
}
/* ---------- kapan kelihatan ---------- */
// Kebanyakan waktu induknya sembunyi dan sesekali mengintip. Dia keluar penuh saat baru bangun, tiap jam dan setengah jam, ada tikus, ada kabar, atau dipanggil.
const keluar = (ms) => { S.keluar = Math.max(S.keluar || 0, performance.now() + ms); };
function jamMain() { const d = new Date(), k = `${d.getHours()}.${d.getMinutes() < 30 ? 0 : 1}`; if (d.getMinutes() % 30 > 1 || S.slot === k) return false; S.slot = k; keluar(100000); return true; }
/** Pindah ke tempat sembunyi lain tanpa kelihatan. */
function pindahUmpet(t) {
  const T = tempatUmpet(S, null, true), P = segar(T.P); if (!P) return; S.P = P; S.x = T.x; S.y = P.y; S.smp = T.smp; if (T.smp) arah(S, 5); else el.classList.toggle('kiri', Math.random() < .5);
  S.pindah = t + acak(45000, 90000); S.intipNanti = t + acak(6000, 14000);
}
function ngumpet() {
  const T = tempatUmpet(S); ke(T.P, T.x, 130, () => { const t = performance.now(); if (!sama(S.P, T.P) || S.P.e?.closest?.('.d-side')) return diam(900); S.v = 0; S.smp = T.smp; S.skT = 1; if (T.smp) arah(S, 5); pose('duduk'); S.aksi = 'umpet'; S.intipSampai = 0; S.intipNanti = t + acak(5000, 11000); S.pindah = t + acak(45000, 90000); kegiatanAnak(t); });
}
/** Selagi induknya sembunyi: anaknya jalan-jalan sendiri, atau ikut sembunyi dan mengintip. */
function kegiatanAnak(t) {
  if (!simpan.anak || An.udara || An.selip || !['ikut', 'sendiri', 'umpet'].includes(An.mode)) return; An.skT = 0; An.habis = t + acak(35000, 60000);
  if (Math.random() < .6) { An.mode = 'sendiri'; An.santai = true; An.jeda = 0; jauhi(An, { x: An.x, y: An.y }); } else { An.mode = 'umpet'; An.tiba = false; An.T = tempatUmpet(An, S); An.rencana = null; }
}
function diUmpet(t) {
  if (jamMain() || t < (S.keluar || 0)) { S.skT = 0; const halo = ['Jalan-jalan dulu ah', 'Main yuk'][Math.floor(Math.random() * 2)]; if (An.mode === 'umpet' || An.mode === 'sendiri') { An.mode = 'ikut'; An.skT = 0; An.diam = false; } diam(1400); return bicara(halo, 1800); }
  if (malam() && t - kur.t > 20000) { S.skT = 0; return pulangTidur(true); }
  const P = segar(S.P); if (!P) { if (S.sk > .9) pindahUmpet(t); else S.skT = 1; return; } S.y = P.y; if (S.smp) S.x = P.x1 - 8 + el.offsetWidth / 2 + 2;
  if (t > S.intipNanti) { S.intipNanti = t + acak(11000, 24000); S.intipSampai = t + acak(1800, 3400); if (Math.random() < .22) bicara(['Ba!', 'Hihi', 'Meong'][Math.floor(Math.random() * 3)], 1300); }
  S.skT = t < S.intipSampai ? INTIP(S) : 1; if (t > S.pindah && S.skT === 1 && S.sk > .95) { pindahUmpet(t); if (t > (An.habis || 0)) kegiatanAnak(t); }
}
/** Kursor diam: lompat dari tombol ke tombol, jalan-jalan, atau tidur. */
function bosan(kini) {
  jamMain(); if (kini > (S.keluar || 0) && !kabar) return malam() ? pulangTidur(true) : ngumpet();
  if (S.rantai > 0) { const P = pilihan(true); if (P) return mainTombol(P); } S.rantai = 0;
  if (simpan.anak && An.mode === 'ikut' && !An.udara && !An.selip && segar(An.P)) { const k = Math.random(); if (k < .15) return elusAnak(); if (k < .28) return mainKejar(); if (k < .44) return petakUmpet(Math.random() < .3); }
  const a = Math.random();
  if (a < .7) { S.rantai = 1 + Math.floor(Math.random() * 4); const P = pilihan(); if (P) return mainTombol(P); }
  if (a < .88) { const P = segar(S.P) || DASAR; return ke(P, jepit(acak(P.x1, P.x2), P), 80, () => diam(acak(1500, 3500))); }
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
const Tk = { el: tikus, ada: false, x: 0, y: 0, v: 0, P: null, udara: null, b: null };
function usir() { Tk.intai = 0; tikus.classList.remove('intai', 'lubang'); dMangsa.hidden = true; Tk.ada = false; Tk.udara = null; tikus.hidden = true; dLubang.hidden = true; }
const jadwalTikus = (t) => { S.tikusNanti = t + (bingkai() ? acak(150000, 260000) : acak(90000, 170000)); };
function lubang(x, y, ms = 900) { dLubang.hidden = false; dLubang.style.transform = `translate3d(${(x - 26).toFixed(1)}px,${(y - 9).toFixed(1)}px,0)`; dLubang.firstElementChild.animate([{ transform: 'scale(0)' }, { transform: 'scale(1)', offset: .2 }, { transform: 'scale(1)', offset: .8 }, { transform: 'scale(0)' }], { duration: ms }).onfinish = () => { dLubang.hidden = true; }; }
/** Muncul dari mana saja: pinggir kiri, pinggir kanan, atau lubang di salah satu kartu. */
function munculTikus(t) {
  const b = S.aksi === 'bobok' ? An : S, L = lantai().filter(P => P.x2 - P.x1 > 90), x0 = kiriLayar(), c = Math.random();
  Object.assign(Tk, { ada: true, pulang: false, lahir: t, henti: 0, belok: 0, v: 0, udara: null, rencana: null, b }); const jauh = L.filter(P => Math.hypot(jepit(b.x, P) - b.x, P.y - b.y) > 130);
  if (c < .2) { Tk.P = DASAR; Tk.x = innerWidth + 24; Tk.y = innerHeight - 5; }
  else if (c < .42 && !x0) { Tk.P = DASAR; Tk.x = -24; Tk.y = innerHeight - 5; }
  else { const P = (c < .6 && L.find(q => q.dasar)) || jauh[Math.floor(Math.random() * jauh.length)] || DASAR; segar(P); Tk.P = P; Tk.x = c < .6 ? P.x1 + 40 : acak(P.x1 + 26, P.x2 - 26); Tk.y = P.y; Tk.henti = t + 900; lubang(Tk.x, Tk.y, 3900); }
  jauhi(Tk, b); tikus.hidden = false; Tk.intai = t + 3400; Tk.dariLubang = c >= .42 || !!x0 && c >= .2; if (!Tk.dariLubang) Tk.x += Tk.x < 0 ? 30 : -30; tikus.classList.add('intai'); tikus.classList.toggle('lubang', Tk.dariLubang);
}
/** Setelah menengok kiri kanan, tikusnya keluar dan kucingnya baru sadar. */
function tikusKeluar(t) {
  const b = Tk.b; Tk.intai = 0; Tk.lahir = t; Tk.henti = t + 250; tikus.classList.remove('intai', 'lubang'); tikus.style.setProperty('--tt', '0');
  if (b === S ? !['diam', 'kejar', 'tidur', 'umpet'].includes(S.aksi) || S.udara : S.aksi !== 'bobok') { usir(); jadwalTikus(t); return; }
  keluar(14000); if (b === S) { if (S.aksi === 'tidur') S.bangun = t; netral(); S.rantai = 0; S.aksi = 'buru'; S.v = 0; S.kaget = t + 750; if (!S.udara) { pose('duduk'); arah(S, Tk.x - S.x); } sekali('geleng', 500); bicara('Tikus!', 1200); }
  else { An.mode = 'buru'; An.kaget = t + 700; An.diam = false; anak.classList.remove('rumah'); An.tidurDulu = false; celoteh('Tikus!', 1300); }
}
/** Pilih satu tujuan lari yang menjauhi pengejar b. Dipakai tikus dan anak kucing. */
function jauhi(o, b) {
  const L = lantai().filter(P => P.dasar || P.x2 - P.x1 > 90), c = [];
  for (const P of L) for (const x of [P.x1 + 24, (P.x1 + P.x2) / 2, P.x2 - 24]) { const jb = Math.hypot(x - b.x, P.y - b.y), jarak = Math.hypot(x - o.x, P.y - o.y); if (jarak < 130 || jarak > 760) continue; c.push({ P, x, n: Math.min(jb, 420) - jarak * .25 + (sama(P, o.P) ? 60 : 0) - (Math.sign(x - o.x) === Math.sign(b.x - o.x) && Math.abs(P.y - b.y) < 40 ? 260 : 0) + Math.random() * 170 }); }
  c.sort((a, d) => d.n - a.n); const g = c[0] || { P: DASAR, x: acak(kiriLayar() + 40, innerWidth - 40) }; o.G = g.P; o.gx = jepit(g.x, segar(g.P) || segar(DASAR)); o.rencana = null;
}
function gerakTikus(t, dt) {
  if (Tk.intai) {   // kepalanya saja: tengok kiri, tengok kanan, sembunyi, muncul lagi
    const u = 3400 - (Tk.intai - t), P = segar(Tk.P); if (P) Tk.y = P.y; const naik = u < 500 ? u / 500 : u < 1900 ? 1 : u < 2200 ? 1 - (u - 1900) / 300 : u < 2600 ? (u - 2200) / 400 : 1;
    tikus.style.setProperty('--tt', (1 - naik * .62).toFixed(3)); tikus.classList.toggle('kiri', Math.floor(u / 480) % 2 === 1); tikus.classList.add('henti'); tikus.style.transform = `translate3d(${Tk.x.toFixed(1)}px,${Tk.y.toFixed(1)}px,0)`; if (t > Tk.intai) tikusKeluar(t); return;
  }
  const b = Tk.b, d = Math.hypot(b.x - Tk.x, b.y - Tk.y);
  if (!Tk.pulang && t - Tk.lahir > 36000) { Tk.pulang = true; Tk.henti = 0; if (Math.random() < .35) { Tk.G = DASAR; Tk.gx = innerWidth + 50; } else jauhi(Tk, b); }
  else if (!Tk.pulang && d < 130 && !Tk.udara && t > Tk.belok && (t < Tk.henti || (Tk.gx - Tk.x) * (b.x - Tk.x) > 0) && t - Tk.lahir > 900) { Tk.belok = t + 900; Tk.henti = 0; jauhi(Tk, b); }
  if (t > Tk.henti && langkah(Tk, dt, Tk.G, Tk.gx, Tk.pulang ? 270 : d < 200 ? 225 : 165)) {
    if (Tk.pulang) { lubang(Tk.x, Tk.y, 700); usir(); dLubang.hidden = false; jadwalTikus(t); if (b === S) { diam(1800); bicara('Yah, kabur', 1500); } else { An.mode = 'ikut'; celoteh('Yah, kabur', 1400); } return; }
    Tk.henti = t + acak(350, 1000); Tk.v = 0; jauhi(Tk, b);
  }
  if (!Tk.pulang && !Tk.udara && !b.udara && t - Tk.lahir > (b === S ? 8000 : 9500) && sama(b.P, Tk.P) && Math.abs(b.x - Tk.x) < 54 && (b === S ? S.aksi === 'buru' : An.mode === 'buru')) return tangkap(b, t);
  tikus.classList.toggle('henti', t < Tk.henti); tikus.style.transform = `translate3d(${Tk.x.toFixed(1)}px,${Tk.y.toFixed(1)}px,0)`;
}
/** Tertangkap: digigit, dibawa, lalu dimakan. */
function tangkap(b, t) {
  const kiri = b.el.classList.contains('kiri'); debu(Tk.x, Tk.y); usir(); jadwalTikus(t); b.el.classList.add('gigit');
  if (b === S) {
    bicara('Hap! Dapat!', 1700); S.aksi = 'jeda'; S.tunggu = t + 1500; pose('lari');
    S.lanjut = () => { S.lanjut = null; const A = simpan.anak && An.mode === 'ikut' && segar(An.P) && !An.udara;
      if (A) { An.mode = 'tunggu'; const sisi = S.x < An.x ? -1 : 1; ke(An.P, jepit(An.x + sisi * 56, An.P), 110, () => { el.classList.remove('gigit'); arah(S, An.x - S.x); diam(3900); S.aksi = 'jeda'; bicara('Nih, buat kamu', 1700); const tx = (S.x + An.x) / 2; dMangsa.hidden = false; dMangsa.style.transform = `translate3d(${(tx - 24).toFixed(1)}px,${(An.y - 24).toFixed(1)}px,0)`; setTimeout(() => { An.lahap = performance.now() + 2600; celoteh('Nyam nyam!', 2200); }, 900); setTimeout(() => { dMangsa.hidden = true; if (An.mode === 'tunggu') An.mode = 'ikut'; }, 3500); S.lanjut = () => { S.lanjut = null; diam(1200); }; }); }
      else { const P = segar(S.P) || DASAR; ke(P, jepit(S.x + (kiri ? -110 : 110), P), 90, () => { el.classList.remove('gigit'); diam(2200); bicara('Nyam, enak', 1700); }); } };
  } else { celoteh('Dapat! Dapat!', 1600); An.mode = 'setor'; }
}
function debu(x, y) { for (let i = 0; i < 7; i++) { const d = document.createElement('i'), a = Math.PI + Math.PI * i / 6; d.style.cssText = `position:fixed;left:${x - 7}px;top:${y - 14}px;width:14px;height:14px;border-radius:50%;background:#cfc8dc;z-index:59;pointer-events:none`; document.body.append(d); d.animate([{ transform: 'scale(.4)', opacity: .9 }, { transform: `translate(${Math.cos(a) * 34}px,${Math.sin(a) * 24}px) scale(1.300)`, opacity: 0 }], { duration: 520, easing: 'ease-out' }).onfinish = () => d.remove(); } }
function buruTikus(t, dt) {
  if (!Tk.ada) return diam(900); if (t < S.kaget && !S.udara) { const P = segar(S.P); if (P) S.y = P.y; return; }
  if (kejar(S, Tk, t, dt, t - Tk.lahir < 8000, 205, 258)) { S.v = 0; pose('duduk'); arah(S, Tk.x - S.x); } else gayaLari();
}
/** o mengejar m. awal = masih menjaga jarak. true = tidak ada jalan ke sana. */
function kejar(o, m, t, dt, awal, pelan, cepat) {
  const G = m.udara ? m.udara.Q : m.P, tx = m.udara ? m.udara.x : m.x, gx = segar(G) ? (G.dasar ? Math.max(G.x1 + 20, Math.min(G.x2 - 20, tx)) : jepit(tx, G)) : o.x, dekat = sama(o.P, m.P) && Math.abs(m.x - o.x) < 95;
  return langkah(o, dt, G, gx, awal && dekat ? 120 : awal ? pelan : cepat) && !sama(o.P, G);
}

/* ---------- bantal, ikan, dan bola ---------- */
const IKAN = '<path d="M2 14C9 3 24 2 33 12L42 4q3 10 0 20L33 16C24 26 9 25 2 14Z" fill="#5aa9d6"/><path d="M6 17q12 9 24 1" fill="none" stroke="#c9e8f7" stroke-width="3" stroke-linecap="round"/><circle cx="11" cy="12" r="2" fill="#2b1a2e"/>', BOLA = '<circle cx="16" cy="16" r="15" fill="#e2607a"/><path d="M4 10q12 9 25 3M2 18q14 9 28 2M12 2q-7 14 3 28" fill="none" stroke="#b93f5b" stroke-width="2.500" stroke-linecap="round"/>';
const barang = (w, t, isi) => { const d = document.createElement('div'); d.className = 'orBrg'; d.hidden = true; d.setAttribute('aria-hidden', 'true'); d.innerHTML = `<svg width="${w}" height="${t}" viewBox="0 0 ${w} ${t}">${isi}</svg>`; el.before(d); return d; };
let gayaRumah = 0; try { gayaRumah = Number(localStorage.getItem('qcode.rumah')) || 0; if (!RUMAH[gayaRumah]) gayaRumah = 0; } catch { /* diblokir */ }
const selimut = barang(226, 132, SELIMUT(RUMAH[gayaRumah].kain)); selimut.id = 'orSelimut';
const bantal = barang(226, 132, RUMAH[gayaRumah].isi), dIkan = barang(44, 28, IKAN), dIkan2 = barang(44, 28, IKAN), dMangsa = barang(48, 26, '<path d="M14 14C4 14 6 22-2 22" fill="none" stroke="#e79aa8" stroke-width="2.600" stroke-linecap="round"/><path d="M12 16C12 8 22 7 30 8 39 9 45 13 47 19 44 24 32 25 21 24 14 24 12 21 12 16Z" fill="#a9a3b8" stroke="#7d768f"/><circle cx="35" cy="9" r="5.500" fill="#a9a3b8" stroke="#7d768f"/><circle cx="35" cy="9" r="3" fill="#f4b3bf"/><path d="M38 15l4 3M42 15l-4 3" stroke="#2b1a2e" stroke-width="1.500" stroke-linecap="round"/>'), dLubang = barang(52, 16, '<ellipse cx="26" cy="8" rx="25" ry="7.500" fill="#2b2230"/><ellipse cx="26" cy="10" rx="19" ry="4.500" fill="#120d15"/>'), dBola = barang(32, 32, `<g class="gl">${BOLA}</g>`); bantal.id = 'orBantal';
const Br = { jenis: '', x: 0, y: 0, vx: 0, vy: 0, sudut: 0 }, I2 = { ada: false, x: 0, y: 0, vy: 0 };   // I2: ikan jatah anaknya
/** Rumah kucing selalu di menu samping, tepat di atas kartu nama. Menunya dikecilkan: rumahnya ikut mengecil. Di HP menunya laci, jadi kucingnya pulang lewat pinggir kiri layar. */
const RUMAH_P = { e: null, rumah: true };
function tempat() {
  const m = $('#dsh .d-side .d-foot'), R = m?.getBoundingClientRect(), laci = innerWidth <= 900; RUMAH_P.laci = laci;
  if (R && R.width > 40 && (laci || R.left >= 0)) { const mini = R.width < 150, k = mini ? Math.min(.46, R.width / 158) : .9; if (RUMAH_P.e !== m) RUMAH_P.e = m; return { k, P: RUMAH_P, kiri: R.left + R.width / 2 - (mini ? 136 : 142) * k, mini, laci, dalam: true }; }
  const k = innerWidth < 641 ? .6 : .9; return { k, P: DASAR, kiri: kiriLayar() - 50 * k, mini: false, dalam: false };
}
const xBantal = () => { const r = tempat(); return r.kiri + 143 * r.k; }, xKasur = () => { const r = tempat(); return r.kiri + 101 * r.k; };   // induk di tengah pintu, anaknya meringkuk di depannya
/** Rumahnya muncul dari bawah saat waktunya tidur, hilang saat dibangunkan. Di menu samping, isinya bergeser memberi tempat. */
function taruhBantal(ada) {
  const baru = ada && bantal.hidden; $('#dsh')?.classList.toggle('ada-rumah', ada); bantal.hidden = !ada; if (!ada) { selimut.hidden = true; for (const x of [el, anak]) x.classList.remove('rumah'); return; }
  const r = tempat(); if (!segar(r.P)) return; bantal.classList.toggle('mini', r.mini); const kecil = innerWidth < 641; for (const x of [el, anak]) x.style.setProperty('--rm', (r.k * (kecil ? 1.260 : 1) * (x === anak ? 1.060 : 1)).toFixed(3));
  bantal.style.transform = selimut.style.transform = `translate3d(${r.kiri.toFixed(1)}px,${(r.P.y + 3 - 132 * r.k).toFixed(1)}px,0) scale(${r.k})`; if (baru && !TENANG) bantal.firstElementChild.animate([{ transform: 'translateY(100%) scale(.7,.3)' }, { transform: 'translateY(-7%) scale(.96,1.080)', offset: .7 }, { transform: 'none' }], { duration: 620, easing: 'ease-out' });
}
/** Ganti gaya rumah; kalau rumahnya sedang tampil, langsung berubah di tempat. */
function pakaiRumah(i) {
  gayaRumah = i; try { localStorage.setItem('qcode.rumah', i); } catch { /* diblokir */ }
  bantal.firstElementChild.innerHTML = RUMAH[i].isi; selimut.firstElementChild.innerHTML = SELIMUT(RUMAH[i].kain);
  if (!bantal.hidden && !TENANG) bantal.firstElementChild.animate([{ transform: 'scale(.82,.7)' }, { transform: 'scale(1.040,1.080)', offset: .6 }, { transform: 'none' }], { duration: 420, easing: 'ease-out' });
}
function pakaiSelimut() { if (!selimut.hidden) return; selimut.hidden = false; if (!TENANG) selimut.firstElementChild.animate([{ transform: 'translateY(16px) scale(.9,.2)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 700, easing: 'ease-out' }); }
function beresBarang() { Br.jenis = ''; dIkan.hidden = dBola.hidden = true; }
function gerakIkan2(dt) {
  if (An.mode !== 'ikan') { I2.ada = false; dIkan2.hidden = true; return; } const d = innerHeight - 14; I2.vy += 1500 * dt; I2.y += I2.vy * dt; if (I2.y > d) { I2.y = d; I2.vy = I2.vy > 130 ? -I2.vy * .45 : 0; }
  dIkan2.style.transform = `translate3d(${(I2.x - 22).toFixed(1)}px,${(I2.y - 12).toFixed(1)}px,0) scale(.74)`;
}
/** Barang jatuh dari atas, memantul di dasar layar. */
function lempar(jenis) {
  if (simpan.tidur || S.aksi === 'bobok') bangunkan(); keluar(50000); netral(); usir(); beresBarang(); const k = kiriLayar(), t = performance.now(), w = innerWidth - k;
  Object.assign(Br, { jenis, x: jenis === 'bola' ? k + w * .25 : k + w * acak(.35, .65), y: 120, vx: jenis === 'bola' ? 190 : 0, vy: 0, sudut: 0, sisa: 4, lahir: t }); (jenis === 'bola' ? dBola : dIkan).hidden = false;
  S.bangun = t; S.rantai = 0; S.tikusNanti = t + 30000; S.aksi = jenis; S.v = 0; S.rencana = null; bicara(jenis === 'bola' ? 'Bola!' : 'Ikan!', 1300);
  if (jenis === 'ikan' && simpan.anak && !TENANG) { Object.assign(I2, { ada: true, x: Br.x + (Br.x > k + w / 2 ? -1 : 1) * Math.min(150, w * .34), y: 60, vy: 0 }); dIkan2.hidden = false; An.mode = 'ikan'; An.lahap = 0; An.rencana = null; An.v = 0; celoteh('Aku juga!', 1500); }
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
  if (t - Br.lahir > 60000) { beresBarang(); return diam(1200); }
  const sisi = S.x < Br.x ? -1 : 1, gx = Math.max(G.x1 + 20, Math.min(G.x2 - 20, Br.x + sisi * (bola ? 30 : 44)));
  langkah(S, dt, G, gx, bola ? 190 : 120);
  if (S.udara || S.P !== G || Math.abs(S.x - gx) > 12 || Br.y < innerHeight - (bola ? 60 : 20) || (!bola && Math.abs(Br.vy) > 40)) { if (Math.abs(S.x - gx) > 3 || S.udara) gayaLari(); else pose('duduk'); return; }
  arah(S, Br.x - S.x);
  if (!bola) { S.makan = t + 3800; pose('makan'); return; }
  if (!S.pukul) { S.pukul = t + 420; pose('tepuk'); return; } if (t < S.pukul) return;   // ditepuk, lalu menggelinding lagi
  S.pukul = 0; if (Br.sisa-- > 0) { const mentok = Br.x < G.x1 + 130 ? 1 : Br.x > G.x2 - 130 ? -1 : -sisi; Br.vx = mentok * acak(210, 340); Br.vy = -acak(160, 330); } else { beresBarang(); diam(2600); hati(); bicara('Seru!', 1500); }
}

/* ---------- pengingat, cuaca, dan jam ---------- */
const jamIni = () => new Date().getHours(), malam = () => { const j = jamIni(); return j >= 22 || j < 5; };
let kabar = null, kabarSudah = '';
/** Dari portal: ada notifikasi aplikasi yang belum dibaca. */
addEventListener('qcode:kabar', (e) => { const d = e.detail; if (!d?.belum) { kabar = null; kabarSudah = ''; return; } if (d.kunci === kabarSudah) return; kabar = { ...d, mulai: performance.now() + (S.mode === 'rumah' ? 1500 : 9000) }; });
addEventListener('qcode:cuaca', (e) => { for (const x of [el, anak]) x.classList.toggle('hujan', !!e.detail?.basah); });
addEventListener('qcode:minum', (e) => { if (S.mode !== 'rumah' || simpan.tidur) return; if (S.aksi === 'bobok') bangunkan(); S.bangun = performance.now(); if (S.aksi === 'umpet') { S.intipSampai = S.bangun + 5600; S.intipNanti = S.bangun + 16000; } if (lagu === 'ngaji') return; setTimeout(() => bicara(`Minum dulu yuk, gelas ke-${e.detail.ke}`, 5200), 500); });
/** Lari ke lonceng, bergelantungan, dan membunyikannya. */
function antarKabar(t) {
  keluar(15000);
  const d = kabar, b = $('#dNt'), R = b && kotak(b), teks = `Ada kabar: ${d.judul.length > 64 ? `${d.judul.slice(0, 62).trim()}…` : d.judul}`; kabarSudah = d.kunci; kabar = null;
  if (simpan.tidur || !R?.width || R.top < 0 || R.top > 140) { bicara(teks, 4200); return; }
  netral(); S.rantai = 0; const G = lantaiDekat(R.x + R.width / 2, 190); segar(G); bicara('Eh, ada kabar!', 1800);
  ke(G, jepit(R.x + R.width / 2, G), 185, () => { S.aksi = 'lonceng'; S.mulai = performance.now(); S.x0 = S.x; S.y0 = S.y; S.bunyi = 0; S.teks = teks; });
}
function diLonceng(t) {
  const b = $('#dNt'), R = b && kotak(b); if (!R?.width || t - S.mulai > 6200) { S.P = null; S.aksi = 'diam'; S.tunggu = t + 1800; return; }
  const u = Math.min(1, (t - S.mulai) / 520), e = 1 - (1 - u) * (1 - u), x = R.x + R.width / 2, y = R.y + R.height * .62 + el.offsetHeight * 1.060; S.x = S.x0 + (x - S.x0) * e; S.y = S.y0 + (y - S.y0) * e;
  if (u < 1) { pose('lari'); return; } pose('gantung'); if (t > S.bunyi) { if (!S.bunyi) bicara(S.teks, 5000); S.bunyi = t + 900; b.animate([{ rotate: '0deg' }, { rotate: '14deg' }, { rotate: '-12deg' }, { rotate: '7deg' }, { rotate: '0deg' }], 620); }
}

/* ---------- anak kucing ---------- */
// mode: ikut, sendiri (main sendiri), dikejar, buru (mengejar tikus), setor (membawa tikus pulang), tunggu, gendong
const An = { el: anak, mode: 'ikut', x: 0, y: 0, v: 0, P: null, udara: null, main: 0 };
const poseAnak = (p) => { if (anak.dataset.p !== p) anak.dataset.p = p; };
function celoteh(t, ms) { anak.querySelector('.blb').textContent = t; const w = An.lb = anak.querySelector('.blb').offsetWidth / 2 + 8; anak.style.setProperty('--bx', `${Math.round(Math.max(w, Math.min(innerWidth - w, An.x)) - An.x)}px`); anak.classList.add('bicara'); clearTimeout(celoteh.t); celoteh.t = setTimeout(() => anak.classList.remove('bicara'), ms); }
function gerakAnak(t, dt) {
  const ada = simpan.anak && !TENANG; if (anak.hidden === ada) { anak.hidden = !ada; if (ada) Object.assign(An, { mode: 'ikut', x: S.x + (S.x > innerWidth / 2 ? 70 : -70), y: S.y, P: S.P, udara: null, v: 0, rencana: null }); } if (!ada) return;
  const taruh = () => { anak.style.setProperty('--px', `${Math.sign(S.x - An.x) * 1.5 * (anak.classList.contains('kiri') ? -1 : 1)}px`); anak.style.transform = `translate3d(${An.x.toFixed(1)}px,${An.y.toFixed(1)}px,0)`; };
  anak.classList.toggle('digendong', An.mode === 'gendong');
  if (An.mode === 'gendong') { const k = el.offsetWidth / 96; An.udara = null; anak.classList.remove('udara'); An.x = S.x + (el.classList.contains('kiri') ? -50 : 50) * k; An.y = S.y; return taruh(); }
  const lari = (laju) => { poseAnak(An.selip ? 'gantung' : 'lari'); anak.classList.toggle('pelan', An.v < 150); anak.classList.toggle('santai', An.v < 88); return laju; }, rebah = (S.aksi === 'bobok' || An.tidurDulu) && An.mode === 'ikut';
  anak.classList.toggle('rumah', rebah && !!An.diam);
  if (An.mode === 'buru') { if (!Tk.ada) An.mode = 'ikut'; else if (t < An.kaget) { poseAnak('duduk'); arah(An, Tk.x - An.x); } else if (kejar(An, Tk, t, dt, t - Tk.lahir < 9500, 190, 252)) { An.v = 0; poseAnak('duduk'); arah(An, Tk.x - An.x); } else lari(); return taruh(); }
  if (An.mode === 'dikejar') { const d = Math.hypot(S.x - An.x, S.y - An.y); if (langkah(An, dt, An.G, An.gx, d < 170 ? 215 : 150)) { jauhi(An, S); } lari(); return taruh(); }
  if (An.mode === 'setor') { const R = tempat().P; if (S.aksi !== 'bobok') { anak.classList.remove('gigit'); An.mode = 'ikut'; } else if (segar(R) && langkah(An, dt, R, xKasur(), 120)) { anak.classList.remove('gigit'); An.mode = 'ikut'; An.diam = true; celoteh('Ma, aku dapat tikus!', 2200); setTimeout(() => S.aksi === 'bobok' && bicara('Hmm, pinter', 1900), 1300); } else lari(); return taruh(); }
  if (An.mode === 'lagu') { const P = panggung(); if (!P || !['lagu', 'pergi'].includes(S.aksi)) { An.mode = 'ikut'; An.diam = false; return taruh(); } if (!sama(An.P, P) || (!An.naik && (An.udara || An.selip))) { An.naik = false; langkah(An, dt, P, tempatLagu(An, P), 165); lari(); return taruh(); } An.naik = true; diPanggung(An, t, dt); gayaLagu(An, t); return taruh(); }
  if (An.mode === 'umpet') {
    if (S.aksi !== 'umpet' || t > An.habis && An.skT === 1) { An.skT = 0; An.mode = 'ikut'; An.diam = false; return taruh(); }
    if (!An.tiba) { if (langkah(An, dt, An.T.P, An.T.x, 150)) { if (!sama(An.P, An.T.P)) { An.mode = 'sendiri'; An.jeda = 0; jauhi(An, { x: An.x, y: An.y }); return taruh(); } An.tiba = true; An.v = 0; An.smp = An.T.smp; if (An.smp) arah(An, 5); An.intip = t + acak(4000, 9000); } lari(); return taruh(); }
    const P = segar(An.P); if (!P) { An.skT = 0; An.mode = 'ikut'; return taruh(); } An.y = P.y; poseAnak('duduk'); if (t > An.intip + 2600) An.intip = t + acak(8000, 17000); An.skT = t > An.intip ? INTIP(An) : 1; return taruh();
  }
  if (An.mode === 'petak') { if (!Pu.ada) An.mode = 'ikut'; return taruh(); }
  if (An.mode === 'ikan') {   // ikannya sendiri, lebih kecil
    if (!I2.ada) { An.mode = 'ikut'; return taruh(); } segar(DASAR); const sisi = An.x < I2.x ? -1 : 1, gx = Math.max(DASAR.x1 + 14, Math.min(DASAR.x2 - 14, I2.x + sisi * 32));
    if (An.lahap > t) { poseAnak('makan'); return taruh(); } if (An.lahap) { An.lahap = 0; I2.ada = false; dIkan2.hidden = true; An.mode = 'ikut'; hati(anak); celoteh('Nyam, habis!', 1900); return taruh(); }
    const s = langkah(An, dt, DASAR, gx, 135); if (s && !An.udara && An.P === DASAR && I2.y > innerHeight - 22 && Math.abs(I2.vy) < 40) { arah(An, I2.x - An.x); An.v = 0; An.lahap = t + 3300; } else if (s && !An.udara) { poseAnak('duduk'); arah(An, I2.x - An.x); } else lari(); return taruh();
  }
  if (An.mode === 'tunggu') { if (An.udara || An.selip) langkah(An, dt, An.P, An.x, 0); else { const P = segar(An.P); if (P) An.y = P.y; poseAnak(t < (An.lahap || 0) ? 'makan' : 'duduk'); if (!anak.classList.contains('senang')) arah(An, S.x - An.x); } return taruh(); }
  if (An.mode === 'sendiri') {
    if (t > An.habis || ['bobok', 'ikan', 'bola', 'buru'].includes(S.aksi)) { An.mode = 'ikut'; An.diam = false; }
    else if (t < An.jeda) { const P = segar(An.P); if (P) An.y = P.y; poseAnak(S.aksi === 'umpet' && An.jeda - t > 1500 ? 'duduk' : 'tepuk'); }
    else { if (langkah(An, dt, An.G, An.gx, 130)) { An.jeda = t + (S.aksi === 'umpet' ? acak(2500, 6000) : acak(1000, 2200)); if (S.aksi === 'umpet' && Math.random() < .3) celoteh(['Mama?', 'Meong', 'Miu'][Math.floor(Math.random() * 3)], 1500); An.v = 0; jauhi(An, { x: An.x, y: An.y }); } lari(); }
    return taruh();
  }
  let G, gx;
  if (rebah) { G = tempat().P; segar(G); gx = xKasur(); }
  else if (S.aksi === 'lonceng') { G = An.P && segar(An.P) ? An.P : DASAR; gx = An.x; }
  else {
    G = (S.udara ? S.udara.Q : S.P) || DASAR; if (!segar(G)) G = DASAR; const sisi = el.classList.contains('kiri') ? 1 : -1; gx = jepit(S.x + sisi * 62, G, 16); if (Math.abs(gx - S.x) < 42) gx = jepit(S.x - sisi * 62, G, 16);
    if (Math.abs(gx - S.x) < 42) { G = lantaiDekat(S.x, S.y + 50); segar(G); gx = jepit(S.x + sisi * 62, G, 16); }   // tempatnya sempit: tunggu di bawah
  }
  if (rebah && G.laci && sama(An.P, G)) { An.x = gx; An.y = G.y; }   // laci menunya bergeser: ikut terbawa
  if (An.diTempat) { An.diTempat = false; if (rebah) { An.P = G; An.x = gx; An.y = G.y ?? S.y; } }   // baru masuk: anaknya juga sudah di tempat tidur
  const jauh = Math.hypot(gx - An.x, (G.y ?? An.y) - An.y);
  if (jauh < 7 && !An.udara && !An.selip && sama(An.P, G)) An.diam = true; else if (jauh > (rebah ? 9 : 46) || !sama(An.P, G)) An.diam = false;
  if (!An.diam || An.udara || An.selip) { if (langkah(An, dt, G, gx, jauh > 260 ? 200 : jauh > 110 ? 135 : 85)) An.diam = true; lari(); if (jauh > 330 && t > An.main) { An.main = t + 14000; celoteh('Tungguin!', 1500); } }
  else {
    const P = segar(An.P); if (P) An.y = P.y; else { An.diam = false; return; }
    if (rebah) { An.x = gx; poseAnak('tidur'); anak.classList.remove('kiri'); An.y -= 10 * tempat().k; }
    else {
      if (t > An.main) { An.main = t + acak(4000, 9000); const a = Math.random(); if (a < .28) { loncat(An, An.P, An.x, 26); An.diam = false; } else if (a < .52) An.sampai = t + 1500; else if (a < .62) celoteh('Miu', 1200); else if (a < .84 && ['diam', 'pergi'].includes(S.aksi) && !S.lanjut) { An.mode = 'sendiri'; An.habis = t + acak(12000, 22000); An.jeda = 0; jauhi(An, S); } }
      if (!An.udara) { poseAnak(t < (An.sampai || 0) ? 'tepuk' : 'duduk'); arah(An, S.x - An.x); }
    }
  }
  taruh();
}

/* ---------- disuruh tidur ---------- */
/** Batalkan semua tingkah bersama (menggendong, mengelus, menggigit). */
function netral() { el.classList.remove('lembut', 'gigit', 'angkat', 'cium', 'kesal', 'rumah'); An.tidurDulu = false; selimut.hidden = true; anak.classList.remove('senang', 'gigit', 'rumah', 'kesal'); An.mode = 'ikut'; An.diam = false; S.lanjut = null; S.berhenti = 0; Pu.ada = false; S.skT = An.skT = 0; S.selip = An.selip = null; }
function masukRumah() { el.classList.remove('kesal', 'angkat', 'cium'); setTimeout(() => S.aksi === 'bobok' && pakaiSelimut(), 900); el.classList.add('rumah'); arah(S, 5); S.aksi = 'bobok'; pose('tidur'); }
/** Jemput anaknya, gigit tengkuknya, gendong pulang, cium, lalu tidur berpelukan di dalam rumah. */
function pulangTidur(sendiri) {
  if (simpan.anak && (An.udara || An.selip)) { S.aksi = 'jeda'; S.tunggu = performance.now() + 150; S.lanjut = () => { S.lanjut = null; pulangTidur(sendiri); }; return; }   // anaknya lagi melompat: tunggu mendarat
  S.sendiri = !!sendiri; taruhBantal(true); const rumah = () => { const R = tempat().P; return segar(R) ? R : DASAR; }, jeda = (ms, f) => { S.aksi = 'jeda'; S.v = 0; S.tunggu = performance.now() + ms; S.lanjut = () => { S.lanjut = null; f(); }; };
  const pulang = () => { const R = rumah(); ke(R, xBantal(), 80, masukRumah); };
  if (!simpan.anak || !segar(An.P)) return pulang();
  An.mode = 'tunggu'; const sisi = S.x < An.x ? -1 : 1, k = innerWidth < 641 ? .8 : 1;
  ke(An.P, jepit(An.x + sisi * 62 * k, An.P, 8), 110, () => {
    if (!sama(S.P, An.P) || Math.abs(An.x - S.x) > 110) { An.mode = 'ikut'; return pulang(); }   // tidak terjangkau: anaknya jalan sendiri
    arah(S, An.x - S.x); el.classList.remove('kesal'); pose('lari'); el.classList.add('cium'); anak.classList.add('senang'); bicara(sendiri || malam() ? 'Sudah malam, ayo bobok' : 'Ayo bobok dulu', 2200);
    jeda(1900, () => {
      el.classList.remove('cium'); anak.classList.remove('senang'); el.classList.add('angkat'); An.mode = 'gendong'; celoteh(Math.random() < .5 ? 'Masih mau main' : 'Hoaam', 2000);
      jeda(900, () => { const R = rumah(); ke(R, xBantal() + (tempat().dalam ? 1 : 0), 112, () => {   // sampai di pintu: turunkan, cium, selimuti
        el.classList.remove('angkat'); arah(S, -5); An.mode = 'ikut'; An.P = R; An.x = xKasur(); An.y = R.y; An.diam = true; An.tidurDulu = true; for (const x of [el, anak]) x.classList.add('rumah'); pose('lari'); el.classList.add('cium');
        jeda(1700, () => { el.classList.remove('cium'); hati(anak); masukRumah(); });
      }); });
    });
  });
}
/** Disuruh tidur: cemberut dan menggerutu dulu. */
function suruhTidur() {
  simpan.tidur = true; usir(); beresBarang(); S.makan = S.pukul = 0; if (S.mode !== 'rumah') return; const m = An.mode; netral(); if (m === 'sendiri') An.mode = m; taruhBantal(true); S.rantai = 0; el.classList.remove('senang'); el.classList.add('kesal'); diam(1300); S.aksi = 'jeda';
  bicara(['Huh, lagi seru juga', 'Yah, belum ngantuk', 'Iya, iya'][Math.floor(Math.random() * 3)], 1900); S.tunggu = performance.now() + 1700; S.lanjut = () => { S.lanjut = null; pulangTidur(false); };
}
function bangunkan() { simpan.tidur = false; S.bangunPada = 0; keluar(40000); S.sendiri = false; if (S.aksi === 'bobok' && segar(S.P)) S.y = S.P.y; netral(); taruhBantal(false); if (S.mode === 'rumah') { S.bangun = performance.now(); S.kejar = S.bangun + 4000; const r = tempat();
    if (r.laci && !TENANG) { S.P = An.P = DASAR; S.udara = An.udara = S.rencana = An.rencana = null; S.x = -40; An.x = -80; S.y = An.y = segar(DASAR).y; ke(DASAR, Math.min(150, innerWidth * .4), 110, () => { diam(2200); sekali('ulat', 1450); bicara('Hoaam', 1500); }); }   // keluar dari laci menu
    else { diam(2200); sekali('ulat', 1450); bicara('Hoaam', 1500); } } }

/* ---------- induk dan anak main bersama ---------- */
function elusAnak() {
  An.mode = 'tunggu'; const sisi = S.x < An.x ? -1 : 1, k = innerWidth < 641 ? .8 : 1;
  ke(An.P, jepit(An.x + sisi * 60 * k, An.P, 10), 85, () => {
    if (!sama(S.P, An.P) || Math.abs(Math.abs(An.x - S.x) - 60 * k) > 24) { An.mode = 'ikut'; return diam(900); }
    arah(S, An.x - S.x); S.v = 0; S.aksi = 'jeda'; pose('tepuk'); el.classList.add('lembut'); anak.classList.add('senang'); S.tunggu = performance.now() + 4200; bicara(['Anak pinter', 'Sayang', 'Sini Mama elus'][Math.floor(Math.random() * 3)], 2000); setTimeout(() => An.mode === 'tunggu' && hati(anak), 900);
    S.lanjut = () => { netral(); diam(1000); };
  });
}
function mainKejar() { const t = performance.now(); An.mode = 'dikejar'; An.diam = false; jauhi(An, S); celoteh('Kejar aku!', 1500); S.aksi = 'kejaranak'; S.v = 0; S.batas = t + 18000; S.mulai = t + 700; }
function kejarAnak(t, dt) {
  if (t < S.mulai) { const P = segar(S.P); if (P && !S.udara) S.y = P.y; arah(S, An.x - S.x); pose('duduk'); return; }
  const dapat = sama(S.P, An.P) && !An.udara && !S.udara && Math.abs(S.x - An.x) < 50;
  if ((dapat && t > S.batas - 7000) || t > S.batas) { An.mode = 'ikut'; diam(2200); if (dapat) { bicara('Kena!', 1400); hati(anak); celoteh('Hihi, lagi!', 1700); } else bicara('Cepat juga ya', 1500); return; }
  if (kejar(S, An, t, dt, t < S.batas - 7000, 150, 205)) { S.v = 0; pose('duduk'); arah(S, An.x - S.x); } else gayaLari();
}

/* ---------- mendengarkan musik dan murottal ---------- */
let lagu = '';   // '', 'musik', atau 'ngaji'
document.addEventListener('qcode-musik', (e) => { lagu = e.detail?.main ? (e.detail.ngaji ? 'ngaji' : 'musik') : ''; });
const PANGGUNG = { e: null, lagu: true };
/** Tempat duduk di gambar musik beranda; null kalau tidak kelihatan. */
function panggung() { const e = $('#lmPijak'); if (!lagu || !e || e.hidden || bingkai()) return null; PANGGUNG.e = e; return segar(PANGGUNG); }
const tempatLagu = (o, P) => P.x1 + (P.x2 - P.x1) * Number(P.e.dataset[o === S ? 'a' : 'b'] || .5);
function keLagu(P) {
  netral(); S.rantai = 0; if (simpan.anak) An.mode = 'lagu'; if (lagu === 'musik') bicara(['Wah, ada lagu!', 'Joget yuk!'][Math.floor(Math.random() * 2)], 1700);
  ke(P, tempatLagu(S, P), 170, () => { S.aksi = 'lagu'; S.v = 0; S.goyang = 0; if (!sama(S.P, PANGGUNG)) { S.laguNanti = performance.now() + 20000; netral(); diam(900); } });
}
/** Ikut panggungnya; kalau gambarnya berganti dan tempatnya pindah jauh, lompat ke tempat baru. */
function diPanggung(o, t, dt) {
  const P = panggung(); if (!P) return false; const x = tempatLagu(o, P);
  if (o.udara || o.selip) { langkah(o, dt, P, x, 0); return true; }
  if (Math.abs(P.y - o.y) > 26 || Math.abs(x - o.x) > 40) { loncat(o, P, x); return true; }
  o.P = P; o.x = x; o.y = P.y; o.v = 0; return true;
}
function gayaLagu(o, t) {
  const musik = lagu === 'musik', p = o === S ? pose : poseAnak; if (o.udara || o.selip) return p(o.selip ? 'gantung' : 'lari');
  const ke_ = Math.floor(t / 7000) + (o === S ? 0 : 1); o.el.classList.toggle('kiri', musik && ke_ % 4 === 2); o.el.dataset.g = musik ? String(ke_ % 3) : ''; p(musik && ke_ % 3 === 1 ? 'tepuk' : 'duduk'); if (!musik) o.el.classList.toggle('kiri', o.x > innerWidth * .8);
}
function denganLagu(t, dt) {
  if (!diPanggung(S, t, dt)) { netral(); return diam(1500); } gayaLagu(S, t);
  if (lagu === 'musik' && t > (S.goyang || 0)) { if (S.goyang && Math.random() < .5) bicara(['♪ la la la', '♫ Asik', '♪ Tarik, Nak'][Math.floor(Math.random() * 3)], 1800); S.goyang = t + acak(14000, 26000); }
}

/* ---------- ngintip dan petak umpet ---------- */
/** Seberapa dalam kucing bersembunyi: 0 terlihat penuh, .5 mengintip, 1 hilang di balik kotak atau menu. */
function sembunyi(o, dt) {
  if (o.el.classList.contains('bicara')) o.el.style.setProperty('--bx', `${Math.round(Math.max(o.lb || 0, Math.min(innerWidth - (o.lb || 0), o.x)) - o.x)}px`);   // balonnya tetap di dalam layar
  o.sk = o.sk || 0; o.skT = o.skT || 0; if (!o.sk && !o.skT) return; o.sk += (o.skT - o.sk) * Math.min(1, dt * 8); if (!o.skT && o.sk < .02) o.sk = 0;
  o.el.classList.toggle('umpet', o.sk > 0); o.el.classList.toggle('samping', o.sk > 0 && !!o.smp); o.el.style.setProperty('--sk', o.sk.toFixed(3));
}
const INTIP = (o) => o.smp ? .5 : .38;   // dari balik kotak matanya harus kelihatan
const muncul = (o) => { o.skT = 0; };
/** Tempat sembunyi: di balik tepi menu samping (atau pinggir layar di HP), atau di balik salah satu kotak. */
function tempatUmpet(o, dari, bebas) {
  if (Math.random() < .3) { segar(DASAR); return { P: DASAR, x: kiriLayar() + o.el.offsetWidth / 2 + 2, smp: true }; }
  const c = lantai().filter(P => P.e && !P.bawah && !P.titik && P.x2 - P.x1 > 110 && !P.e.closest('.d-side') && !sama(P, dari?.P) && Math.hypot(jepit(o.x, P) - o.x, P.y - o.y) < (bebas ? 5000 : 620)), P = c[Math.floor(Math.random() * c.length)];
  return P ? { P, x: jepit(acak(P.x1, P.x2), P, 46), smp: false } : { P: DASAR, x: kiriLayar() + o.el.offsetWidth / 2 + 2, smp: true };
}
/** Iseng sendirian: menyelinap ke balik kotak, mengintip beberapa kali, lalu muncul. */
function ngintip() {
  const T = tempatUmpet(S); ke(T.P, T.x, 130, () => {
    if (!sama(S.P, T.P)) return diam(900); const t = performance.now(); S.v = 0; S.smp = T.smp; S.skT = 1; if (T.smp) arah(S, 5); pose('duduk'); S.aksi = 'jeda'; S.tunggu = t + 6200;
    [[1100, INTIP(S)], [2500, 1], [3300, INTIP(S)], [4700, 1], [5500, 0]].forEach(([ms, v]) => setTimeout(() => { if (S.aksi === 'jeda' && S.skT + v > 0) S.skT = v; }, ms)); S.lanjut = () => { S.lanjut = null; muncul(S); diam(1800); bicara(Math.random() < .5 ? 'Ba!' : 'Hihi', 1300); };
  });
}
const Pu = { ada: false };
/** Dari tombol: bangunkan dulu kalau sedang tidur, turun dari lompatan, lalu mulai. */
function mainPetak() { keluar(50000); if (simpan.tidur || S.aksi === 'bobok') bangunkan(); usir(); beresBarang(); S.bangun = performance.now(); const coba = (n) => { if (S.udara || An.udara || S.selip || An.selip || S.x < 20 || An.x < 10) { if (n) setTimeout(() => coba(n - 1), 300); return; } petakUmpet(false); }; coba(20); }
/** Petak umpet. Biasanya induknya sembunyi dan anaknya mencari sambil memanggil; dibalik = anaknya yang sembunyi. */
function petakUmpet(dibalik) {
  if (!simpan.anak || An.udara || S.udara || An.selip || S.selip) return ngintip(); netral(); const U = dibalik ? An : S, C = dibalik ? S : An, t = performance.now();
  Object.assign(Pu, { ada: true, U, C, fase: 'ajak', t, mulai: t, hitung: 0, sampai: false, T: tempatUmpet(U, C), sisa: 2 + Math.floor(Math.random() * 2), panggil: 0 }); S.aksi = 'petak'; An.mode = 'petak'; S.v = An.v = 0; S.rantai = 0;
  (dibalik ? celoteh : bicara)(dibalik ? 'Ma, cari aku ya!' : 'Petak umpet yuk!', 1600);
}
function selesaiPetak() { Pu.ada = false; muncul(S); muncul(An); if (An.mode === 'petak') { An.mode = 'ikut'; An.diam = false; } if (S.aksi === 'petak') diam(1800); }
function gerakPetak(t, dt) {
  const { U, C } = Pu, ucap = (o, x, ms) => (o === S ? bicara : celoteh)(x, ms), gaya = (o, p) => (o === S ? pose(p) : poseAnak(p)), lama = t - Pu.t, fase = (f) => { Pu.fase = f; Pu.t = t; };
  const jalan = (o, G, x, laju) => { const s = langkah(o, dt, G, x, laju); gaya(o, o.selip ? 'gantung' : 'lari'); o.el.classList.toggle('pelan', o.v < 150); o.el.classList.toggle('santai', o.v < 90); return s && !o.udara && !o.selip; };
  const tetap = (o) => { if (o.udara || o.selip) { langkah(o, dt, o.P || DASAR, o.x, 0); return; } const P = segar(o.P); if (P) o.y = P.y; else langkah(o, dt, DASAR, o.x, 0); };
  if (t - Pu.mulai > 70000) { ucap(U, 'Aku di sini!', 1800); return selesaiPetak(); }
  if (Pu.fase === 'ajak') { tetap(U); tetap(C); gaya(U, 'duduk'); gaya(C, 'duduk'); arah(U, C.x - U.x); arah(C, U.x - C.x); if (lama > 1700) fase('hitung'); return; }
  if (Pu.fase === 'hitung') {
    tetap(C); gaya(C, 'tutup'); const n = Math.floor(lama / 1300); if (n > Pu.hitung - 1 && Pu.hitung < 5) { ucap(C, ['Satu', 'Dua', 'Tiga', 'Empat', 'Lima'][Pu.hitung++], 1000); }
    if (!Pu.sampai) { if (jalan(U, Pu.T.P, Pu.T.x, 225)) { if (!sama(U.P, Pu.T.P)) Pu.T = { P: U.P || DASAR, x: U.x, smp: false }; Pu.sampai = true; U.v = 0; U.smp = Pu.T.smp; U.skT = 1; gaya(U, 'duduk'); if (U.smp) arah(U, 5); } }
    else { tetap(U); if (lama > 5600) { fase('cari'); ucap(C, 'Siap nggak siap, aku cari!', 1800); C.v = 0; tujuan(); } }
    return;
  }
  if (!segar(Pu.T.P) || (!U.udara && !sama(U.P, Pu.T.P))) { ucap(U, 'Yah, ketahuan', 1600); return selesaiPetak(); }   // tempat sembunyinya digulir
  tetap(U);
  if (Pu.fase === 'cari') {
    if (t > Pu.panggil) { Pu.panggil = t + acak(2600, 4200); const k = C === An ? ['Meong? Mama?', 'Mama di mana?', 'Meooong', 'Mamaaa'] : ['Nak? Meong?', 'Di mana ya', 'Meooong', 'Sini, Nak']; ucap(C, k[Math.floor(Math.random() * k.length)], 1900); }
    U.skT = Pu.henti && t - Pu.henti > 500 && t - Pu.henti < 1900 ? INTIP(U) : 1;   // mengintip selagi pencarinya berhenti
    if (Pu.henti) { tetap(C); gaya(C, 'duduk'); const g = Math.floor((t - Pu.henti) / 450) % 2; C.el.classList.toggle('kiri', !!g); if (t - Pu.henti > 2200) { Pu.henti = 0; C.v = 0; if (Pu.sisa-- > 0) tujuan(); else { fase('dekat'); } } return; }
    if (jalan(C, Pu.G, Pu.gx, 165) || t - Pu.t > 26000) { Pu.henti = t; C.v = 0; } return;
  }
  if (Pu.fase === 'dekat') { U.skT = INTIP(U); const P = Pu.T.P, x = jepit(U.x + (C.x < U.x && !U.smp ? -58 : 58), P, 14); if (jalan(C, P, x, 140) || lama > 15000) { fase('ketemu'); muncul(U); C.v = 0; ucap(U, 'Ba!', 1300); hati(C.el); if (C === An) setTimeout(() => celoteh('Ketemu! Mama!', 1700), 500); else setTimeout(() => bicara('Ketemu kamu!', 1700), 500); } return; }
  tetap(C); gaya(C, 'duduk'); gaya(U, 'duduk'); arah(C, U.x - C.x); arah(U, C.x - U.x); if (lama > 2800) { selesaiPetak(); if (Math.random() < .5 && !dibalikTadi()) elusAnak(); }
}
const dibalikTadi = () => Pu.U === An;
/** Tujuan mencari berikutnya: kotak lain, bukan tempat sembunyinya. */
function tujuan() { const C = Pu.C, c = lantai().filter(P => !P.bawah && P.x2 - P.x1 > 76 && !sama(P, Pu.T.P) && !sama(P, C.P) && !P.e?.closest?.('.d-side') && Math.hypot(jepit(C.x, P) - C.x, P.y - C.y) < 330), P = c[Math.floor(Math.random() * c.length)] || DASAR; segar(P); Pu.G = P; Pu.gx = jepit(C.x + acak(90, 260) * (Math.random() < .5 ? -1 : 1), P, 40); }

/* ---------- tombol, pilihan warna, dan pilihan rumah ---------- */
const kepala = (w) => { lebat = w.f ?? 1; return `<svg viewBox="4 -20 112 92" aria-hidden="true">${MUKA(w)}${MATA(39, w.i, w.m).replace('class="nyl"', 'opacity="0"')}${MATA(81, w.i2 || w.i, w.m).replace('class="nyl"', 'opacity="0"')}<path d="M56.500 46.500q3.500-2 7 0-1 3.500-3.500 4-2.500-.5-3.500-4Z" fill="#ef6f86"${w.d === 'pesek' ? ' transform="translate(0 -4)"' : ''}/></svg>`; };
let panel;
function bukaPanel(b) {
  if (panel) return tutupPanel(); panel = document.createElement('div'); panel.id = 'orenPanel'; panel.setAttribute('role', 'dialog'); panel.setAttribute('aria-label', 'Pengaturan kucing');
  const isi = () => {
    panel.innerHTML = `<div class="op-a"><button type="button" data-a="ikan"><svg viewBox="0 0 44 28" aria-hidden="true">${IKAN}</svg>Kasih ikan</button><button type="button" data-a="bola"><svg viewBox="0 0 32 32" aria-hidden="true">${BOLA}</svg>Lempar bola</button><button type="button" data-a="petak"><svg viewBox="0 0 44 32" aria-hidden="true"><path d="M9 20V5l8 5a16 16 0 0 1 10 0l8-5v15z" fill="#e67a2b"/><circle cx="16" cy="16" r="2.200" fill="#2b1a2e"/><circle cx="28" cy="16" r="2.200" fill="#2b1a2e"/><rect x="2" y="20" width="40" height="11" rx="4" fill="#7c6ce8"/></svg>Petak umpet</button><button type="button" data-a="tidur"><svg viewBox="0 0 116 40" aria-hidden="true"><path d="M4 26C4 8 24 4 58 4s54 4 54 22-20 12-54 12S4 40 4 26Z" fill="#b98ac0"/><ellipse cx="58" cy="15" rx="42" ry="9" fill="#ecd6ef"/></svg>${simpan.tidur || S.aksi === 'bobok' ? 'Bangunkan' : 'Suruh tidur'}</button></div>${[['Jenis kucing', 1], ['Kucing bulu lebat', 0]].map(([n, r]) => `<b>${n}</b><div class="op-w">${BULU.map((w, i) => !!w.r === !!r ? `<button type="button" data-w="${i}" aria-pressed="${i === warna}">${kepala(w)}<span>${w.nama}</span></button>` : '').join('')}</div>`).join('')}<b>Rumah kucing</b><div class="op-w op-r">${RUMAH.map((x, i) => `<button type="button" data-h="${i}" aria-pressed="${i === gayaRumah}"><svg viewBox="38 -14 192 148" aria-hidden="true">${x.isi}</svg><span>${x.nama}</span></button>`).join('')}</div>
      <button type="button" class="op-s" data-s="hidup" role="switch" aria-checked="${simpan.hidup}"><span>Tampilkan kucing</span><i></i></button><button type="button" class="op-s" data-s="tikus" role="switch" aria-checked="${simpan.tikus}"><span>Tikus kecil muncul</span><i></i></button><button type="button" class="op-s" data-s="anak" role="switch" aria-checked="${simpan.anak}"><span>Anak kucing ikut</span><i></i></button>`;
  };
  panel.addEventListener('click', (e) => {
    const a = e.target.closest('[data-a]')?.dataset.a;
    if (a) { tutupPanel(); const lelap = S.aksi === 'bobok'; if (!simpan.hidup) { simpan.hidup = true; aturMode(); } $('#dsh').classList.remove('open'); a === 'petak' ? mainPetak() : a !== 'tidur' ? lempar(a) : simpan.tidur || lelap ? bangunkan() : suruhTidur(); return; }
    const w = e.target.closest('[data-w]'), s = e.target.closest('[data-s]'), hm = e.target.closest('[data-h]'); if (hm) { pakaiRumah(Number(hm.dataset.h)); isi(); panel.querySelector(`[data-h="${gayaRumah}"]`).focus(); return; } if (w) { warna = Number(w.dataset.w); pakaiBulu(true); } if (s) { simpan[s.dataset.s] = !simpan[s.dataset.s]; if (!simpan.tikus) { usir(); if (S.aksi === 'buru') diam(600); } aturMode(); if (!bantal.hidden) taruhBantal(true); }
    if (w || s) { const gl = panel.scrollTop, k = w ? `[data-w="${w.dataset.w}"]` : `[data-s="${s.dataset.s}"]`; isi(); panel.scrollTop = gl; panel.querySelector(k).focus({ preventScroll: true }); }
  });
  isi(); document.body.append(panel); const r = b.getBoundingClientRect(); panel.style.left = `${Math.max(8, Math.min(innerWidth - panel.offsetWidth - 8, r.left - 20))}px`; panel.style.bottom = `${Math.max(8, innerHeight - r.top + 8)}px`; panel.style.maxHeight = `${Math.min(innerHeight - 16, r.top - 16)}px`; b.setAttribute('aria-expanded', 'true');
  setTimeout(() => { addEventListener('pointerdown', luar, true); addEventListener('keydown', esc, true); });
}
function tutupPanel() { panel?.remove(); panel = null; $('#dOren')?.setAttribute('aria-expanded', 'false'); removeEventListener('pointerdown', luar, true); removeEventListener('keydown', esc, true); }
const luar = (e) => { if (!panel?.contains(e.target) && !e.target.closest?.('#dOren')) tutupPanel(); }, esc = (e) => { if (e.key === 'Escape') { tutupPanel(); $('#dOren')?.focus(); } };
/** Tombol "Kucing" di bawah menu samping. */
function tombol() {
  const k = $('#dLock'); if (!k || $('#dOren')) return;
  const t = Object.assign(document.createElement('button'), { type: 'button', id: 'dOren', className: 'd-ni', title: 'Jenis dan pengaturan kucing' });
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
  // Tidak ikut ke halaman ibadah, murottal, cetak Yasin, dan buku Yasin.
  else if (simpan.hidup && !g && p && !p.hidden && !document.querySelector('.pst') && $('#cover')?.hidden !== false && !/pg-(ibadah|murottal)/.test(d.className) && !/\/(percetakan|yasinan)\//.test(bingkai()?.src || '')) m = 'rumah';
  tombol(); pasangTelinga(); el.classList.toggle('malam', malam()); if (m === S.mode || (g && !m && S.mode === 'masuk')) return;
  const dulu = S.mode; S.mode = m; el.hidden = !m; el.classList.toggle('masuk', m === 'masuk'); el.classList.remove('gelap', 'intip', 'bicara', 'udara', 'pelan'); el.style.setProperty('--mr', '0deg'); anak.hidden = true; An.udara = null; netral(); S.sendiri = false; usir(); beresBarang(); taruhBantal(false); el.classList.remove('kesal'); S.makan = S.pukul = S.berhenti = 0; S.lanjut = null; S.jangkar = null; S.lompat = null; S.udara = null; S.rencana = null; S.v = 0;
  if (m === 'masuk') { S.x = -60; S.y = innerHeight - 20; S.lit = null; S.pernah = 0; S.aksi = 'diam'; }
  if (m === 'rumah') {
    S.bangun = performance.now(); kur.gerak = 0; S.tikusNanti = S.bangun + acak(70000, 120000); daftarSampai = 0;
    if (dulu === 'masuk') S.P = null; else { S.P = DASAR; S.x = innerWidth + 50; S.y = innerHeight - 5; }   // dari login: turun ke kartu terdekat
    // Baru masuk: masih di tempat tidur. Siang dia bangun sendiri sebentar kemudian; malam tetap tidur.
    S.sendiri = !simpan.tidur; S.bangunPada = simpan.tidur || malam() ? Infinity : S.bangun + acak(8000, 13000); taruhBantal(true); const R = tempat().P; S.P = segar(R) ? R : DASAR; S.x = xBantal(); S.y = S.P.y ?? innerHeight - 5; masukRumah(); pakaiSelimut(); An.diTempat = true;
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
    if (TENANG) { beresBarang(); if (simpan.tidur && S.aksi !== 'bobok') { taruhBantal(true); S.P = tempat().P; S.x = xBantal(); masukRumah(); } const P = segar(S.P) || DASAR; S.P = P; S.x = jepit(S.aksi === 'pergi' ? S.gx : S.x, segar(P)); S.y = P.y; if (S.aksi === 'pergi') { S.P = S.G; S.f(); } }
    else {
      // Tikus tidak muncul saat sedang mengetik
      if (simpan.tikus && !kabar && !lagu && (['diam', 'kejar', 'tidur', 'umpet'].includes(S.aksi) || (S.aksi === 'bobok' && simpan.anak && An.mode === 'ikut' && An.diam)) && !Br.jenis && !I2.ada && !Tk.ada && t > S.tikusNanti && S.aksi !== 'pergi' && !S.udara && !panel && !document.querySelector('dialog[open]')) { if (t - (S.ketik || 0) < 5000) S.tikusNanti = t + 8000; else munculTikus(t); }
      if (Tk.ada) gerakTikus(t, dt);
      // Kursor bergerak cukup jauh: bangun dan kejar. Setelah beberapa detik dia bosan dan main sendiri dulu.
      if (t < (S.keluar || 0) && kur.gerak > 260 && t > S.kejar && t - kur.t < 400 && !Tk.ada && !Br.jenis && !simpan.tidur && ['diam', 'pergi', 'tidur'].includes(S.aksi) && !S.lanjut && !S.sendiri && !el.classList.contains('gigit') && An.mode !== 'tunggu' && !S.udara && Math.hypot(kur.x - S.x, kur.y + 40 - S.y) > 120) { S.aksi = 'kejar'; S.rantai = 0; S.G = null; S.rencana = null; S.dapat = 0; S.batas = t + 19000; }
      if (Br.jenis) gerakBarang(t, dt); if (I2.ada) gerakIkan2(dt); if (Pu.ada) { if (S.aksi === 'petak') gerakPetak(t, dt); else selesaiPetak(); } gerakAnak(t, dt); sembunyi(S, dt); sembunyi(An, dt);
      if (S.sendiri && S.aksi === 'bobok' && !Tk.ada && !panel && (t > (S.bangunPada || Infinity) || (!malam() && !S.bangunPada))) { S.bangunPada = 0; bangunkan(); } else if (!bantal.hidden && S.aksi !== 'bobok' && t > (S.cekRumah || 0)) { S.cekRumah = t + 400; taruhBantal(true); }
      for (const o of [S, An]) { const asik = (o === S ? S.aksi : An.mode) === 'lagu' && !o.udara && !o.selip && sama(o.P, PANGGUNG); o.el.classList.toggle('joget', asik && lagu === 'musik'); o.el.classList.toggle('khusyuk', asik && lagu === 'ngaji'); }
      if (lagu && !simpan.tidur && t > (S.laguNanti || 0)  && !Tk.ada && !Br.jenis && !I2.ada && !Pu.ada && !S.udara && !S.selip && !S.lanjut && ['diam', 'umpet', 'tidur', 'bobok'].includes(S.aksi)) { const P = panggung(); if (P) { if (S.aksi === 'bobok') { if (S.sendiri) bangunkan(); } else keLagu(P); } }
      if (kabar && lagu !== 'ngaji' && t > kabar.mulai && !(S.aksi === 'bobok' && S.bangunPada > t && S.bangunPada !== Infinity) && !S.udara && !Tk.ada && !Br.jenis && !panel && (S.aksi === 'diam' || S.aksi === 'tidur' || S.aksi === 'umpet' || S.aksi === 'lagu' || S.aksi === 'bobok')) { if (S.sendiri) bangunkan(); antarKabar(t); }
      if (S.aksi === 'lonceng') diLonceng(t); else if (S.aksi !== 'petak') {
      if (S.aksi === 'bobok') { const R = tempat().P; if (segar(R)) { S.P = R; S.y = R.y - 5; S.x = xBantal(); } const w = `${Math.round(S.x)},${Math.round(S.y)}`; if (S.lebar !== w) { S.lebar = w; taruhBantal(true); } }
      else if (S.aksi === 'jeda') { const P = segar(S.P); if (S.udara || S.selip) langkah(S, dt, S.P || DASAR, S.x, 0); else if (P) S.y = P.y; else { S.lanjut = null; netral(); diam(300); } if (t > S.tunggu && !S.udara && !S.selip) S.lanjut ? S.lanjut() : diam(600); }
      else if (S.aksi === 'lagu') denganLagu(t, dt);
      else if (S.aksi === 'umpet') diUmpet(t);
      else if (S.aksi === 'kejaranak') kejarAnak(t, dt);
      else if (S.aksi === 'ikan' || S.aksi === 'bola') keBarang(t, dt);
      else if (S.aksi === 'buru') buruTikus(t, dt);
      else if (S.aksi === 'kejar') kejarKursor(t, dt);
      else if (S.aksi === 'pergi') { const tiba = langkah(S, dt, S.G, S.gx, S.laju); gayaLari(); if (tiba) { S.v = 0; S.f(); } }
      else { if (S.udara || S.selip || !segar(S.P)) { langkah(S, dt, DASAR, S.x, 0); pose('lari'); if (!S.udara) pose('duduk'); } else S.y = S.P.y; if (t > S.tunggu && !S.udara && !S.selip) bosan(t); }   // kartunya digulir: ikut, atau turun kalau hilang
      }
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
  if (kena && S.aksi === 'umpet') { if (S.sk > .8 || !bebas) return; keluar(40000); netral(); diam(2200); hati(); return bicara('Yah, ketahuan!', 1700); }
  if (kena && bebas && !el.classList.contains('gelap')) {
    hati(); bicara(['Prrr', 'Meong', 'Lagi dong'][Math.floor(Math.random() * 3)], 1300);
    if (S.mode === 'rumah' && !S.udara && !simpan.tidur && !Br.jenis && S.aksi !== 'buru') { S.bangun = t; diam(1600); } return;
  }
  if (S.mode === 'rumah' && t < (S.keluar || 0) && sentuh && bebas && !S.udara && !Tk.ada && !Br.jenis && !simpan.tidur && !TENANG) { S.bangun = t; S.rantai = 0; S.aksi = 'kejar'; S.G = null; S.rencana = null; S.dapat = 0; S.batas = t + 9000; }   // di HP: lari ke tempat yang disentuh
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

S.el = el; pakaiBulu(); pose('duduk'); requestAnimationFrame(putar); dispatchEvent(new Event('qcode:kucing'));
