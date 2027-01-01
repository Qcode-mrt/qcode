// Si Oren: kucing yang hidup di QCode. Menunggu di halaman masuk, ikut ke dashboard, mengejar kursor, lalu main di tombol.
// Kucingnya tidak pernah menghalangi klik (pointer-events:none). Elusan dibaca dari titik klik yang kosong.
const KUNCI = 'qcode.oren', $ = (s) => document.querySelector(s), acak = (a, b) => a + Math.random() * (b - a);
const TENANG = matchMedia('(prefers-reduced-motion:reduce)').matches;
const simpan = { get hidup() { try { return localStorage.getItem(KUNCI) !== '0'; } catch { return true; } }, set hidup(v) { try { localStorage.setItem(KUNCI, v ? '1' : '0'); } catch { /* diblokir */ } } };

const CSS = `
#oren{position:fixed;left:0;top:0;width:96px;height:96px;margin:-92px 0 0 -48px;z-index:58;pointer-events:none;will-change:transform;contain:layout style}
#oren[hidden]{display:none}#oren.masuk{z-index:91}@media(max-width:640px){#oren{width:76px;height:76px;margin:-73px 0 0 -38px}}
#oren svg{display:block;width:100%;height:100%;overflow:visible;filter:drop-shadow(0 3px 4px #0004)}
#oren .arah{transform-origin:60px 60px;transition:transform .16s}#oren.kiri .arah{transform:scaleX(-1)}
#oren .pz{display:none}#oren[data-p=lari] .p-lari,#oren[data-p=duduk] .p-duduk,#oren[data-p=tepuk] .p-duduk,#oren[data-p=tutup] .p-duduk,#oren[data-p=tidur] .p-tidur{display:inline}
#oren .kp{transition:transform .25s;transform-box:view-box}#oren[data-p=lari] .kp{transform:translate(28px,13px)}#oren[data-p=tidur] .kp{transform:translate(17px,35px) rotate(6deg)}
#oren .mnk{transform:translate(var(--px,0),var(--py,0));transition:transform .12s}
#oren .buka{transform-box:fill-box;transform-origin:center;animation:orKedip 4.300s infinite}#oren .rem{opacity:0}#oren.senang .rem,#oren[data-p=tidur] .rem{opacity:1}#oren.senang .buka,#oren[data-p=tidur] .buka{opacity:0}
#oren .tgn,#oren .mata-tutup{display:none}#oren[data-p=tepuk] .tgn,#oren[data-p=tutup] .mata-tutup{display:inline}#oren .tgn{transform-origin:72px 76px;animation:orTepuk .34s ease-in-out infinite alternate}#oren[data-p=tutup]:not(.intip) .mnk{opacity:0}#oren.intip .tk{transform:translateY(9px)}#oren .tk{transition:transform .2s}
#oren .bdn{transform-origin:60px 96px;animation:orNapas 2.600s ease-in-out infinite}#oren .ek{transform-origin:82px 88px;animation:orEkor 1.900s ease-in-out infinite}#oren .ek2{transform-origin:24px 68px;animation:orEkor .5s ease-in-out infinite}
#oren .k1,#oren .k2{transform-box:fill-box;transform-origin:50% 0;animation:orKaki .26s ease-in-out infinite alternate}#oren .k2{animation-direction:alternate-reverse}#oren[data-p=lari] .loncat{animation:orLoncat .26s ease-in-out infinite alternate}
#oren.geleng .kp{animation:orGeleng .5s 2}#oren.gelap .terang{opacity:0}#oren.gelap svg{filter:none}#oren .terang{transition:opacity .4s}
#oren .z{opacity:0;font:900 15px system-ui;fill:#7c6cf0;animation:orZ 3s infinite}#oren .z+.z{animation-delay:1s;font-size:20px}#oren[data-p=tidur] .zz{display:inline}#oren .zz{display:none}
#oren .blb{position:absolute;left:50%;bottom:100%;transform:translate(-50%,6px) scale(.8);opacity:0;transition:.2s;white-space:nowrap;padding:6px 11px;border-radius:13px;background:#fff;color:#2b1a2e;font:700 13px/1.3 system-ui,sans-serif;box-shadow:0 4px 14px #0004}#oren .blb::after{content:"";position:absolute;left:50%;top:100%;margin-left:-6px;border:6px solid transparent;border-top-color:#fff;border-bottom:0}#oren.bicara .blb{opacity:1;transform:translate(-50%,-2px)}
#oren .ht{position:absolute;left:50%;top:18px;width:20px;height:20px;margin-left:-10px;fill:#ff5d7d;filter:none!important;animation:orHati 1.300s ease-out both}
.oren-goyang{animation:orGoyang .36s ease-in-out!important}
@keyframes orKedip{0%,94%,100%{transform:none}97%{transform:scaleY(.06)}}@keyframes orNapas{50%{transform:scaleY(1.035)}}@keyframes orEkor{0%,100%{transform:rotate(-9deg)}50%{transform:rotate(13deg)}}
@keyframes orKaki{from{transform:rotate(36deg)}to{transform:rotate(-36deg)}}@keyframes orLoncat{to{transform:translateY(-5px) rotate(-3deg)}}@keyframes orTepuk{from{transform:rotate(-30deg)}to{transform:rotate(24deg)}}
@keyframes orGeleng{25%{transform:translateX(-5px) rotate(-7deg)}75%{transform:translateX(5px) rotate(7deg)}}@keyframes orZ{0%{opacity:0;transform:translate(0,8px)}35%,60%{opacity:1}100%{opacity:0;transform:translate(8px,-12px)}}
@keyframes orHati{0%{opacity:0;transform:translate(0,0) scale(.3)}25%{opacity:1}100%{opacity:0;transform:translate(var(--hx),-58px) scale(1.200)}}@keyframes orGoyang{25%{rotate:-2.500deg}60%{rotate:2.500deg}}
@media(prefers-reduced-motion:reduce){#oren *{animation:none!important}}`;

const O = '#f6973f', G = '#d96d20', K = '#fff3e0', T = '#2b1a2e';
const GAMBAR = `<svg viewBox="0 0 120 100" aria-hidden="true"><g class="arah">
<g class="terang"><g class="pz p-lari"><g class="loncat"><g class="ek2"><path d="M26 66C4 62 4 42 12 34" fill="none" stroke="${G}" stroke-width="9" stroke-linecap="round"/><path d="M10 40l2-6" stroke="${K}" stroke-width="9" stroke-linecap="round"/></g>
 <g stroke="${G}" stroke-width="10" stroke-linecap="round"><path class="k2" d="M36 74v17"/><path class="k1" d="M76 74v17"/></g><rect x="18" y="50" width="72" height="34" rx="17" fill="${O}"/><path d="M34 51v10M46 50v12M58 50v10" stroke="${G}" stroke-width="5" stroke-linecap="round"/><path d="M34 82h40" stroke="${K}" stroke-width="6" stroke-linecap="round"/><g stroke="${O}" stroke-width="10" stroke-linecap="round"><path class="k1" d="M30 74v17"/><path class="k2" d="M82 74v17"/></g></g></g>
<g class="pz p-duduk"><g class="ek"><path d="M82 88c22 2 28-14 20-26" fill="none" stroke="${G}" stroke-width="9" stroke-linecap="round"/><path d="M104 68l-2-6" stroke="${K}" stroke-width="9" stroke-linecap="round"/></g><g class="bdn"><path d="M30 96C26 66 40 46 60 46s34 20 30 50Z" fill="${O}"/><path d="M31 78l9 2M30 87l9 1M89 78l-9 2M90 87l-9 1" stroke="${G}" stroke-width="4" stroke-linecap="round"/><ellipse cx="60" cy="80" rx="15" ry="17" fill="${K}"/></g><ellipse cx="49" cy="94" rx="10" ry="5.500" fill="${K}"/><ellipse cx="71" cy="94" rx="10" ry="5.500" fill="${K}"/></g>
<g class="pz p-tidur"><path d="M18 96C10 70 34 58 58 58s46 14 40 38Z" fill="${O}"/><path d="M36 64l3 9M50 60l2 9M64 60l-1 9" stroke="${G}" stroke-width="5" stroke-linecap="round"/><path d="M20 92c14 8 34 6 46 0" fill="none" stroke="${G}" stroke-width="9" stroke-linecap="round"/></g></g>
<g class="kp"><g class="terang"><path d="M25 24L27-4Q28-7 31-5L50 9ZM95 24L93-4Q92-7 89-5L70 9Z" fill="${O}"/><path d="M31 15l1-12 9 7zM89 15l-1-12-9 7z" fill="#ffb3a6"/><path d="M21 32C21 13 37 3 60 3s39 10 39 29-16 27-39 27S21 51 21 32Z" fill="#f9a552"/><path d="M60 4v11M51 5l2 9M69 5l-2 9" stroke="${G}" stroke-width="4" stroke-linecap="round"/><path d="M22 31l8 1M23 39l8-1M98 31l-8 1M97 39l-8-1" stroke="${G}" stroke-width="3" stroke-linecap="round"/><ellipse cx="60" cy="46" rx="17" ry="11" fill="${K}"/><ellipse cx="36" cy="44" rx="6" ry="3.500" fill="#ff8f7d" opacity=".55"/><ellipse cx="84" cy="44" rx="6" ry="3.500" fill="#ff8f7d" opacity=".55"/></g>
 <g class="buka"><ellipse cx="44" cy="30" rx="9" ry="9.500" fill="#fffbe6"/><ellipse cx="76" cy="30" rx="9" ry="9.500" fill="#fffbe6"/><g class="mnk"><ellipse cx="44" cy="31" rx="6" ry="7" fill="${T}"/><ellipse cx="76" cy="31" rx="6" ry="7" fill="${T}"/><circle cx="46.500" cy="28" r="2.300" fill="#fff"/><circle cx="78.500" cy="28" r="2.300" fill="#fff"/></g></g><path class="rem" d="M36 32q8-8 16 0M68 32q8-8 16 0" fill="none" stroke="${T}" stroke-width="3" stroke-linecap="round"/>
 <g class="terang"><path d="M56 40h8l-4 4z" fill="#e2607a"/><path d="M60 44v3M60 47q-4 4-8 1M60 47q4 4 8 1" fill="none" stroke="${T}" stroke-width="2" stroke-linecap="round"/><path d="M38 42l-22-3M38 46l-21 3M82 42l22-3M82 46l21 3" stroke="#fff" stroke-width="1.400" stroke-linecap="round"/>
 <g class="mata-tutup"><g class="tk" stroke-linecap="round"><path d="M38 66L44 36M82 66L76 36" stroke="${O}" stroke-width="14"/><path d="M44 33v.1M76 33v.1" stroke="${K}" stroke-width="19"/></g></g></g></g>
<g class="terang"><g class="tgn"><path d="M76 74L104 58" stroke="${O}" stroke-width="11" stroke-linecap="round"/><circle cx="105" cy="57" r="6.500" fill="${K}"/></g></g></g><g class="zz"><text class="z" x="92" y="40">z</text><text class="z" x="102" y="26">Z</text></g></svg><span class="blb"></span>`;

const el = document.createElement('div');
el.id = 'oren'; el.hidden = true; el.setAttribute('aria-hidden', 'true'); el.innerHTML = GAMBAR;
document.head.append(Object.assign(document.createElement('style'), { textContent: CSS }));
document.body.append(el);

const S = { mode: '', x: -80, y: 200, tx: 0, ty: 0, laju: 0, jangkar: null, sampai: null, aksi: 'diam', tunggu: 0, kejar: 0, lompat: null };
const kur = { x: innerWidth / 2, y: innerHeight / 2, t: 0, gerak: 0, sentuh: false };
const pose = (p) => { if (el.dataset.p !== p) el.dataset.p = p; };
const sekali = (k, ms) => { el.classList.remove(k); void el.offsetWidth; el.classList.add(k); clearTimeout(sekali[k]); sekali[k] = setTimeout(() => el.classList.remove(k), ms); };
const bicara = (t, ms = 2200) => { el.querySelector('.blb').textContent = t; sekali('bicara', ms); };
const hati = () => { sekali('senang', 1500); for (let i = 0; i < 4; i++) { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('viewBox', '-16 -14 32 26'); s.setAttribute('class', 'ht'); s.innerHTML = '<path d="M0 10C-18-4-11-16 0-8 11-16 18-4 0 10Z"/>'; s.style.setProperty('--hx', `${(i - 1.5) * 20}px`); s.style.animationDelay = `${i * 90}ms`; el.append(s); setTimeout(() => s.remove(), 1800); } };
const terlihat = (e) => { if (!e?.isConnected) return null; const r = e.getBoundingClientRect(); return r.width > 24 && r.height > 14 && r.top > 84 && r.top < innerHeight - 20 && r.left > -4 && r.right < innerWidth + 4 ? r : null; };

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
    S.jangkar = { e: b, f }; diam(2200, 'tepuk'); let n = 0; const tepuk = () => { if (S.jangkar?.e !== b || n++ > 3) return; b.classList.remove('oren-goyang'); void b.offsetWidth; b.classList.add('oren-goyang'); setTimeout(() => b.classList.remove('oren-goyang'), 380); setTimeout(tepuk, 620); }; tepuk();
    if (Math.random() < .3) bicara(['Meong', 'Ini tombol apa?', 'Pencet jangan?'][Math.floor(Math.random() * 3)], 1700);
  }, true); };
  Math.hypot(r.left + r.width * f - S.x, r.top - S.y) > 300 ? pergi(r.left + r.width * f + (S.x < r.left ? -50 : 50), dasar, 250, naik) : naik();
}
function pilihan() {
  const c = [...document.querySelectorAll('#dsh .d-btn,#dsh .d-ico,#dsh .d-srch,#dHome button,#dHome a,#dHome article,#dThemes button,#dNav .d-ni')].filter(e => e !== S.akhir && terlihat(e));
  return S.akhir = c[Math.floor(Math.random() * c.length)];
}
/** Kursor diam: main tombol, jalan-jalan, atau tidur. */
function bosan(kini) {
  const lama = kini - Math.max(kur.t, S.bangun || 0);
  if (lama > 45000) { if (S.aksi !== 'tidur') { S.aksi = 'tidur'; pose('tidur'); } S.tunggu = kini + 4000; return; }
  const a = Math.random();
  if (a < .62) { const b = pilihan(); if (b) return mainTombol(b); }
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
  const w = simpan.hidup ? 'Oren: main' : 'Oren: tidur', l = t.lastElementChild; if (l.textContent !== w) { l.textContent = w; t.setAttribute('aria-pressed', String(simpan.hidup)); }
}
const LOGIN = () => { const g = $('#login'); return g && !g.hidden ? g : null; };
function aturMode() {
  const g = LOGIN(), d = $('#dsh'), p = $('#portal');
  let m = '';
  if (simpan.hidup) {
    if (g && !(g.classList.contains('closing'))) m = 'masuk';
    // Tidak ikut ke halaman ibadah dan murottal, atau saat ada aplikasi yang sedang dipakai.
    else if (p && !p.hidden && !document.querySelector('.pst') && $('#cover')?.hidden !== false && !/pg-(alat|ibadah|murottal)/.test(d.className)) m = 'rumah';
  }
  tombol(); if (m === S.mode) return;
  const dulu = S.mode; S.mode = m; el.hidden = !m; el.classList.toggle('masuk', m === 'masuk'); el.classList.remove('gelap', 'intip', 'bicara'); S.jangkar = null; S.lompat = null;
  if (m === 'masuk') { S.x = -60; S.y = innerHeight - 20; S.lit = null; }
  if (m === 'rumah') {
    S.bangun = performance.now(); kur.gerak = 0;
    if (dulu !== 'masuk') { S.x = -50; S.y = innerHeight * .7; }
    const s = $('#dGreet'), r = s && terlihat(s), j = new Date().getHours();
    pergi(r ? Math.min(r.left + 420, innerWidth - 110) : innerWidth * .5, r ? r.bottom + (innerWidth < 641 ? 165 : 105) : innerHeight * .6, 460, () => { diam(2600); if (dulu === 'masuk') { bicara(`Selamat ${j < 11 ? 'pagi' : j < 15 ? 'siang' : j < 18 ? 'sore' : 'malam'}! Aku ikut masuk.`, 3000); hati(); } });
  }
}

/** Halaman masuk: duduk di tepi atas kartu, menutup mata saat sandi diketik. */
function diLogin(kini) {
  const g = LOGIN(); if (!g) return; const lit = g.classList.contains('lit'), kartu = $('#lgForm'), f = document.activeElement;
  if (lit !== S.lit) {
    S.lit = lit; S.jangkar = null; el.classList.toggle('gelap', !lit);
    if (lit) { S.aksi = 'diam'; S.tunggu = kini + 750; S.naik = true; S.seruan = true; }
    else { const r = $('#lamp').getBoundingClientRect(); S.x = r.left + r.width * (innerWidth < 641 ? .12 : .2); S.y = Math.min(innerHeight - 10, r.bottom - r.height * .02); S.aksi = 'diam'; pose('duduk'); }
  }
  if (!lit || S.aksi === 'jalan') return;
  if (S.naik && kini > S.tunggu) {
    S.naik = false; const r = kartu.getBoundingClientRect();
    return pergi(r.left + r.width * .8, r.top + 2, 0, () => { S.jangkar = { e: kartu, f: .8 }; diam(0); if (S.seruan) { S.seruan = false; bicara('Aku nungguin dari tadi', 2600); } }, true);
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
    const jauh = Math.hypot(kur.x - S.x, kur.y + 40 - S.y);
    // Kursor bergerak cukup jauh: bangun dan kejar. Setelah beberapa detik dia bosan dan main sendiri dulu.
    if (kur.gerak > 260 && jauh > 120 && t > S.kejar && !S.lompat && t - kur.t < 400 && S.aksi !== 'kejar') { if (S.aksi === 'tidur') sekali('geleng', 600); S.aksi = 'kejar'; S.jangkar = null; S.batas = t + 7000; }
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
    const { e, f } = S.jangkar, r = e.isConnected && e.getBoundingClientRect();
    if (r && r.width && (S.mode === 'masuk' || (r.top > 70 && r.top < innerHeight))) { S.x = r.left + r.width * f; S.y = r.top + 2; }
    else { S.jangkar = null; if (S.mode === 'rumah') pergi(S.x, Math.min(innerHeight - 20, Math.max(160, S.y)) + 20, 300, () => diam(1200)); }
  }
  // Mata mengikuti kursor, atau kolom yang sedang diisi
  const f = S.mode === 'masuk' && document.activeElement?.id === 'lgUser' ? document.activeElement.getBoundingClientRect() : null, mx = f ? f.left + Math.min(f.width - 20, 50 + document.activeElement.value.length * 9) : kur.x, my = f ? f.top + 20 : kur.y;
  const ex = mx - S.x, ey = my - (S.y - 60), ej = Math.hypot(ex, ey) || 1, m = Math.min(1, ej / 90) * 3, ar = el.classList.contains('kiri') ? -1 : 1;
  el.style.setProperty('--px', `${(ex / ej * m * ar).toFixed(1)}px`); el.style.setProperty('--py', `${(ey / ej * m).toFixed(1)}px`);
  el.style.transform = `translate3d(${S.x.toFixed(1)}px,${S.y.toFixed(1)}px,0)`;
}

addEventListener('pointermove', (e) => { if (e.pointerType === 'touch') return; kur.gerak += Math.hypot(e.clientX - kur.x, e.clientY - kur.y); kur.x = e.clientX; kur.y = e.clientY; kur.t = performance.now(); }, { passive: true });
addEventListener('click', (e) => {
  if (!S.mode || !e.isTrusted || !e.detail) return; const t = performance.now(), bebas = !e.target.closest?.('a,button,input,select,textarea,label,summary,[role=button],iframe,dialog');
  const r = el.getBoundingClientRect(), kena = e.clientX > r.left + 8 && e.clientX < r.right - 8 && e.clientY > r.top && e.clientY < r.bottom;
  const sentuh = e.pointerType === 'touch'; if (sentuh) { kur.x = e.clientX; kur.y = e.clientY; kur.t = t; }
  if (kena && bebas && !el.classList.contains('gelap')) { hati(); bicara(['Prrr', 'Meong', 'Lagi dong'][Math.floor(Math.random() * 3)], 1300); if (S.aksi === 'tidur' || S.aksi === 'kejar') diam(1600); return; }
  if (S.mode === 'rumah' && sentuh && bebas && !S.lompat && !TENANG) { S.bangun = t; pergi(e.clientX + (S.x < e.clientX ? -34 : 34), e.clientY + 34, 480, () => diam(1500, 'tepuk')); }   // di HP: lari ke tempat yang disentuh
}, { passive: true });

// Salah sandi: geleng kepala
const salah = $('#lgErr'); if (salah) new MutationObserver(() => { if (salah.textContent && S.mode === 'masuk') { sekali('geleng', 1000); bicara('Yah, coba lagi', 2000); } }).observe(salah, { childList: true });

pose('duduk'); requestAnimationFrame(putar);
