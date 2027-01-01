// Bikin video dari dunia 3D: kameranya digeser sendiri dengan jari, ada musik daerah, lalu langsung bisa dibagikan. Semua diproses di HP.
import { T } from './dunia.js';
import { LAGU, pemutarMusik } from './musik.js';
import { SARING, saring } from './potret.js';
const W = 720, H = 1280, LAMA = 60, GERAK = { jari: 'Geser sendiri', keliling: 'Keliling pelan', maju: 'Maju pelan', keliling2: 'Pindah tempat' };
const jenisVideo = () => ['video/mp4;codecs=avc1.42E01E,mp4a.40.2', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm'].find((x) => window.MediaRecorder?.isTypeSupported(x));
/** Jendela hasil: putar, bagikan, unduh. */
export function hasilVideo(h, isi, jenis, nama) {
  const mp4 = jenis.includes('mp4'), f = new File(isi, `${nama}.${mp4 ? 'mp4' : 'webm'}`, { type: jenis.split(';')[0] }), u = URL.createObjectURL(f), ket = h('p', { role: 'status' }, mp4 ? 'Videonya siap buat status dan story.' : 'Videonya siap, formatnya WebM. Kalau ditolak Instagram, rekam lewat Chrome terbaru.');
  const d = h('dialog', { class: 'nk-d', 'aria-label': 'Hasil video' }, h('video', { src: u, controls: true, playsinline: true, loop: true }), ket, h('div', { class: 'pt-t' }, h('button', { type: 'button', class: 'utama', onclick: async () => { if (!navigator.canShare?.({ files: [f] })) { ket.textContent = 'Browser ini belum bisa berbagi langsung. Unduh dulu videonya.'; return; } try { await navigator.share({ files: [f] }); } catch (e) { if (e.name !== 'AbortError') ket.textContent = 'Belum bisa dibagikan. Unduh dulu videonya.'; } } }, 'Bagikan'), h('a', { href: u, download: f.name }, 'Unduh'), h('button', { type: 'button', onclick: () => d.close() }, 'Tutup')));
  d.onclose = () => { d.remove(); setTimeout(() => URL.revokeObjectURL(u), 1000); }; document.body.append(d); d.showModal(); d.querySelector('video').play().catch(() => {}); return d;
}
/** Baris pilihan musik; dipakai juga oleh Naik motor. */
export function pilihMusik(h, musik, awal, kabar, ganti = () => {}) {
  let kini = awal; const berkas = h('input', { type: 'file', accept: 'audio/*', hidden: true }), tombol = (k, n) => h('button', { type: 'button', 'data-m': k, 'aria-pressed': String(k === kini), onclick: () => k === 'hp' ? berkas.click() : pakai(k) }, n), baris = h('div', { class: 'pt-p', role: 'group', 'aria-label': 'Musik' }, tombol('tanpa', 'Tanpa musik'), Object.entries(LAGU).map(([k, l]) => tombol(k, l.nama)), tombol('hp', 'Lagu dari HP'), berkas);
  async function pakai(k) { kini = k; baris.querySelectorAll('[data-m]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.m === k))); ganti(k); kabar(k === 'tanpa' ? 'Tanpa musik.' : k === 'hp' ? 'Memakai lagu dari HP.' : `${LAGU[k].nama}, ${LAGU[k].ket}.`); await musik.setel(k); }
  berkas.onchange = async () => { const f = berkas.files[0]; berkas.value = ''; if (!f) return; kabar('Membuka lagunya…'); try { await musik.berkas(f); await pakai('hp'); } catch { kabar('Berkas ini tidak bisa dibuka. Coba MP3 atau M4A.'); } }; return { baris, pakai, kini: () => kini };
}
/** @param {{h,dunia,ikon,logo,judul:string,ket:string,sudut:object[],yt:{jalan:()=>boolean,jeda:()=>void,lanjut:()=>void},selesai:()=>void}} o */
export function bukaRekam({ h, dunia, ikon, logo, judul, ket, sudut, yt, selesai }) {
  const o = dunia.o, awal = [dunia.c.position.clone(), o.target.clone()], S = { gerak: 'jari', saring: 'asli', judul, ket, tulis: true, ke: -1 }, ytJalan = yt.jalan(); yt.jeda(); let rek = null, bersih = null, jam0 = performance.now(), lalu = jam0, tab = 'Musik';
  const kv = h('canvas', { width: W, height: H, class: 'rk-k', 'aria-hidden': 'true' }), g = kv.getContext('2d'), info = h('p', { class: 'rk-i', role: 'status' }), kabar = (t) => { info.textContent = t; }; let musik = null; try { musik = pemutarMusik(); } catch { /* tanpa suara */ }
  const pil = (k, daftar, ganti) => h('div', { class: 'pt-p', role: 'group' }, Object.entries(daftar).map(([v, n]) => h('button', { type: 'button', 'aria-pressed': String(S[k] === v), onclick: (e) => { S[k] = v; [...e.currentTarget.parentNode.children].forEach((b) => b.setAttribute('aria-pressed', String(b === e.currentTarget))); ganti?.(v); } }, n)));
  const ke = (s, lama = 2.6) => { const b = new T.Vector3(...s.sudut[0]), d = new T.Vector3(...s.sudut[1]); dunia.terbang = { a: dunia.c.position.clone(), b, c: o.target.clone(), d, t: 0, lama }; }, aturGerak = (v) => { o.autoRotate = v === 'keliling'; dunia.terbang = null; kabar({ jari: 'Geser gambarnya pakai jari, cubit untuk mendekat.', keliling: 'Kameranya berputar sendiri. Masih bisa digeser.', maju: 'Kameranya mendekat pelan-pelan.', keliling2: 'Kameranya terbang dari satu tempat ke tempat lain.' }[v]); };
  const M = musik ? pilihMusik(h, musik, 'petang', kabar) : null, isian = (k, l, m) => h('input', { value: S[k], maxlength: m, 'aria-label': l, placeholder: l, oninput: (e) => { S[k] = e.target.value; jam0 = performance.now() - 900; } });
  const gerak = { ...GERAK }; if (sudut.length < 3) delete gerak.keliling2;
  const TAB = { Musik: () => M?.baris || h('p', {}, 'HP ini tidak bisa memutar musik.'), Kamera: () => pil('gerak', gerak, aturGerak), ...(sudut.length ? { Tempat: () => h('div', { class: 'pt-p', role: 'group' }, sudut.map((s) => h('button', { type: 'button', onclick: () => ke(s) }, s.nama))) } : {}), Warna: () => pil('saring', Object.fromEntries(Object.entries(SARING).filter(([k]) => !['lukisan', 'miniatur', 'mimpi'].includes(k)))), Tulisan: () => h('div', { class: 'rk-t' }, isian('judul', 'Judul', '30'), isian('ket', 'Keterangan', '44')) };
  const isi = h('div', { class: 'rk-b' }), nav = h('div', { class: 'rk-n', role: 'group', 'aria-label': 'Pengaturan' }, Object.keys(TAB).map((k) => h('button', { type: 'button', onclick: () => buka(k) }, k))), buka = (k) => { tab = k; [...nav.children].forEach((b) => b.setAttribute('aria-pressed', String(b.textContent === k))); isi.replaceChildren(TAB[k]()); };
  const bRek = h('button', { type: 'button', class: 'utama', onclick: () => rek ? beres() : mulai() }, 'Rekam'), bBersih = h('button', { type: 'button', onclick: layarBersih }, 'Layar bersih'), jam = h('span', { class: 'nk-r', hidden: true });
  const U = h('div', { id: 'naik', class: 'rk', role: 'region', 'aria-label': 'Bikin video' }, info, nav, isi, h('div', { class: 'pt-t' }, bRek, bBersih, h('button', { type: 'button', onclick: () => tutup() }, 'Tutup')), jam);
  document.body.classList.add('naik', 'vid'); document.body.append(U); $p().append(kv); function $p() { return document.querySelector('#panggung'); }
  const batas = () => { o.maxPolarAngle = 1.53; o.maxDistance = 260; o.autoRotateSpeed = .8; }; dunia.paksa = [W, H]; dunia.ukur(); batas(); document.fonts.load('600 40px Fredoka').catch(() => {});
  dunia.sesudah = () => {
    const k = performance.now(), dt = Math.min(.1, (k - lalu) / 1000); lalu = k; batas();
    if (S.gerak === 'maju' && !dunia.terbang) { const v = dunia.c.position.clone().sub(o.target), r = v.length(); if (r > 14) dunia.c.position.addScaledVector(v, -.035 * dt); } if (S.gerak === 'keliling2' && !dunia.terbang) ke(sudut[S.ke = (S.ke + 1) % sudut.length], S.ke ? 8 : 4);
    if (bersih) return; const t = (k - jam0) / 1000, pra = !rek && tab === 'Tulisan', a = pra ? 1 : Math.min(1, t / .8) * (t < 4.5 ? 1 : Math.max(0, 1 - (t - 4.5) / .8)); g.drawImage(dunia.k, 0, 0, W, H); saring(g, 0, 0, W, H, S.saring); const ada = S.judul.trim() || S.ket.trim();
    if (ada && a > 0) { g.globalAlpha = a; const q = g.createLinearGradient(0, 860, 0, H); q.addColorStop(0, '#0000'); q.addColorStop(1, '#0009'); g.fillStyle = q; g.fillRect(0, 860, W, 420); g.textAlign = 'left'; g.fillStyle = '#fff'; g.font = '600 64px Fredoka,sans-serif'; g.fillText(S.judul, 48, 1130 + (1 - a) * 24, 624); g.font = '600 32px Fredoka,sans-serif'; g.fillText(S.ket, 50, 1182 + (1 - a) * 24, 560); g.globalAlpha = 1; }
    g.globalAlpha = .9; g.drawImage(logo, 632, 40, 48, 48); g.globalAlpha = 1; if (rek) { const s = Math.floor(t); jam.textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; if (t > LAMA - 1.3 && !rek.redup) { rek.redup = true; musik?.redup(); } if (t >= LAMA) beres(); }
  };
  async function mulai() {
    const jenis = jenisVideo(); if (!jenis || !kv.captureStream) { kabar('Browser ini belum bisa merekam. Pakai Layar bersih lalu perekam layar HP.'); return; }
    await musik?.hidup(); musik?.pulih(); musik?.ulang(); const st = kv.captureStream(30); if (musik?.alir) st.addTrack(musik.alir.getAudioTracks()[0]); const r = new MediaRecorder(st, { mimeType: jenis, videoBitsPerSecond: 7e6 }), data = []; r.ondataavailable = (e) => e.data.size && data.push(e.data); jam0 = performance.now(); r.start(500); rek = { r, data, jenis }; U.classList.add('rek'); jam.hidden = false; jam.textContent = '0:00'; bRek.textContent = 'Selesai';
  }
  async function beres(buang) {
    if (!rek || rek.akhir) return; rek.akhir = true; const q = rek; if (!q.redup && !buang) { musik?.redup(.5); await new Promise((r) => setTimeout(r, 550)); } await new Promise((r) => { q.r.onstop = r; q.r.stop(); }); rek = null; if (buang) return; U.classList.remove('rek'); jam.hidden = true; bRek.textContent = 'Rekam lagi'; hasilVideo(h, q.data, q.jenis, S.judul.trim().replace(/[^\p{L}\p{N} ]+/gu, '') || 'Video QCode').addEventListener('close', () => { musik?.pulih(); musik?.ulang(); });
  }
  /* Layar bersih: semua tombol hilang, lagu YouTube boleh bunyi, lalu direkam dengan perekam layar bawaan HP */
  function layarBersih() {
    musik?.setel('tanpa'); kv.hidden = true; U.hidden = true; dunia.paksa = null; dunia.ukur(); document.body.classList.add('bersih'); if (ytJalan) yt.lanjut(); const pesan = h('p', { role: 'status' }, 'Turunkan panel atas HP, nyalakan Perekam Layar dengan suara media. ', ytJalan ? 'Lagunya ikut terekam.' : 'Mau pakai lagu daerah? Setel dulu lagunya, baru buka Layar bersih.'), x = h('button', { type: 'button', class: 'ik', 'aria-label': 'Keluar dari layar bersih', onclick: () => keluarBersih() }, ikon('tutup')); bersih = h('div', { class: 'rk-x' }, pesan, x); document.body.append(bersih); setTimeout(() => pesan.remove(), 6500); setTimeout(() => x.classList.add('samar'), 6500); document.documentElement.requestFullscreen?.({ navigationUI: 'hide' }).catch(() => {});
  }
  function keluarBersih() { bersih?.remove(); bersih = null; document.body.classList.remove('bersih'); if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); yt.jeda(); kv.hidden = false; U.hidden = false; dunia.paksa = [W, H]; dunia.ukur(); M?.pakai(M.kini()); }
  function tutup() {
    if (bersih) return keluarBersih(); beres(true); dunia.sesudah = null; dunia.paksa = null; dunia.terbang = null; o.autoRotate = false; dunia.ukur(); dunia.pasangLangit(); dunia.c.position.copy(awal[0]); o.target.copy(awal[1]); musik?.tutup(); kv.remove(); U.remove(); document.body.classList.remove('naik', 'vid'); if (ytJalan) yt.lanjut(); selesai();
  }
  buka('Musik'); M?.pakai('petang').catch(() => {}); jam0 = performance.now(); return tutup;
}
