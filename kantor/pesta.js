// Pesta pergantian tahun di Kantor AI: kembang api di atas pemandangan 3D, di semua lokasi.
// Jalan sendiri 10 detik sebelum pukul 00.00 WIB sampai 25 detik sesudahnya.
import { h } from '../ai/teks.js';

const AKHIR = 25, KUNCI = 'qcode-kantor-pesta', GERAK = !matchMedia('(prefers-reduced-motion:reduce)').matches, WIB = 7 * 36e5;
/* Rumus kembang apinya sama dengan yang di beranda QCode (index.html). */
const KA_TAU = Math.PI * 2, kaAcak = (b) => { let s = Math.imul(b * 7919 + 13, 2654435769) >>> 0; return (a = 0, z = 1) => { s = (s * 1664525 + 1013904223) >>> 0; return a + s / 4294967296 * (z - a); }; };
const KA_WARNA = [['#ff4f7b', '#ffd1dc'], ['#ffc93c', '#fff3c4'], ['#4fe0c0', '#d8fff4'], ['#6aa8ff', '#dbe9ff'], ['#c77dff', '#f1ddff'], ['#ff8a3d', '#ffe0c2'], ['#8df06a', '#e9ffdc'], ['#ffffff', '#ffe9b0']];
/** o = {t, x, y, r, w, j, b}: waktu meledak, letak, jari-jari, nomor warna, jenis, biji acak. s = skala. */
function kembangApi(g, o, t, s, H) {
  const naik = .95, a = t - o.t, [c, c2] = KA_WARNA[o.w % 8], r = kaAcak(o.b);
  if (a < -naik || a > 3.4) return; g.save(); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
  if (a < 0) { const k = 1 + a / naik, e = 1 - (1 - k) ** 2.2, x0 = o.x + (o.b % 7 - 3) * 14 * s; for (let i = 0; i < 9; i++) { const q = Math.max(0, e - i * .022), y = H + (o.y - H) * q, x = x0 + (o.x - x0) * q + Math.sin(q * 26 + o.b) * 2.4 * s; g.globalAlpha = (1 - i / 9) * .9; g.fillStyle = i < 2 ? '#fff6d8' : '#ffb75e'; g.beginPath(); g.arc(x, y, (4.6 - i * .4) * s, 0, KA_TAU); g.fill(); } g.restore(); return; }
  const R = o.r, lambat = o.j === 'willow' ? 1.15 : 2.1, jatuh = o.j === 'willow' ? 105 : 62, umur = o.j === 'willow' ? 3.3 : 2.3;
  const maju = (v, q) => v * (1 - Math.exp(-lambat * q)), pos = (vx, vy, q) => [o.x + maju(vx, q), o.y + maju(vy, q) + jatuh * s * q * q * .55];
  if (a < .3) { const q = g.createRadialGradient(o.x, o.y, 0, o.x, o.y, R * 1.5); q.addColorStop(0, '#ffffff'); q.addColorStop(.12, c2); q.addColorStop(1, 'rgba(0,0,0,0)'); g.globalAlpha = (1 - a / .3) * .8; g.fillStyle = q; g.fillRect(o.x - R * 1.5, o.y - R * 1.5, R * 3, R * 3); }
  const n = o.j === 'cincin' ? 40 : o.j === 'hati' ? 46 : o.j === 'willow' ? 58 : 84, redup = Math.max(0, 1 - a / umur), kedip = a > umur * .45;
  for (let i = 0; i < n; i++) {
    let vx, vy; const u = i / n * KA_TAU;
    if (o.j === 'cincin') { vx = Math.cos(u) * R; vy = Math.sin(u) * R * .42; const m = .4; [vx, vy] = [vx * Math.cos(m) - vy * Math.sin(m), vx * Math.sin(m) + vy * Math.cos(m)]; } else if (o.j === 'hati') { vx = R * .062 * 16 * Math.sin(u) ** 3; vy = -R * .062 * (13 * Math.cos(u) - 5 * Math.cos(2 * u) - 2 * Math.cos(3 * u) - Math.cos(4 * u)); } else { const w = r(0, KA_TAU), z = r(-1, 1), q = Math.sqrt(1 - z * z), v = R * r(.86, 1.08) * (o.j === 'ganda' && i % 3 === 0 ? .52 : 1); vx = Math.cos(w) * q * v; vy = Math.sin(w) * q * v; }
    const [x, y] = pos(vx, vy, a), [x1, y1] = pos(vx, vy, Math.max(0, a - (o.j === 'willow' ? .3 : .13))); if (kedip && r() < .45 && Math.sin(a * 46 + i * 5) < .1) continue;
    g.globalAlpha = redup ** 1.25; g.strokeStyle = o.j === 'willow' ? '#ffc766' : o.j === 'ganda' && i % 3 === 0 ? KA_WARNA[(o.w + 3) % 8][0] : c; g.lineWidth = (o.j === 'willow' ? 2.3 : 3.1) * s; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x, y); g.stroke(); g.fillStyle = c2; g.beginPath(); g.arc(x, y, (kedip ? 2.1 : 2.9) * s, 0, KA_TAU); g.fill();
  }
  const q = g.createRadialGradient(o.x, o.y, 0, o.x, o.y, R * 1.7); q.addColorStop(0, c); q.addColorStop(1, 'rgba(0,0,0,0)'); g.globalAlpha = .2 * redup; g.fillStyle = q; g.fillRect(o.x - R * 1.7, o.y - R * 1.7, R * 3.4, R * 3.4); g.restore();
}

/** Tahun yang disambut dan jarak detik ke pukul 00.00 WIB (minus = belum). */
export function hitungTahun(kini = Date.now()) {
  const d = new Date(kini + WIB), des = d.getUTCMonth() === 11, y = d.getUTCFullYear() + (des ? 1 : 0);
  return { y, detik: (kini - (Date.UTC(y, 0, 1) - WIB)) / 1000 };
}
/* Dari sehari sebelum pergantian tahun sampai 1 Januari pukul 05.00, lalu hilang sendiri dan muncul lagi tahun berikutnya */
const SELESAI = 5 * 3600;
export const musimPesta = () => { const { detik } = hitungTahun(); return detik > -86400 && detik < SELESAI; };
const pernah = () => { try { return Number(localStorage.getItem(KUNCI)); } catch { return 0; } };
const catat = (y) => { try { localStorage.setItem(KUNCI, String(y)); } catch { /* penyimpanan terblokir */ } };

let tutupPesta = null;
/** mulai = detik terhadap pukul 00.00. sebelum = dipanggil saat suara pesta mulai, untuk menjeda lagu. */
export function pesta(mulai, y, sebelum = () => {}) {
  if (tutupPesta) return;
  const cv = h('canvas', { 'aria-hidden': 'true' }), g = cv.getContext('2d'), teks = h('div', { class: 'ps-t', role: 'status' }), suara = new Audio('../video/tahunbaru/pesta.m4a'), t0 = performance.now() - mulai * 1000, jam = () => (performance.now() - t0) / 1000;
  const bunyi = () => { sebelum(); suara.currentTime = Math.max(0, jam() + 10); suara.play().then(() => { bSuara.hidden = true; }).catch(() => { bSuara.hidden = false; }); };
  const bSuara = h('button', { type: 'button', class: 'utama', hidden: true, onclick: bunyi }, 'Nyalakan suara'), kotak = h('div', { id: 'pesta', role: 'dialog', 'aria-label': 'Pesta tahun baru' }, cv, teks, h('div', { class: 'ps-b' }, bSuara, h('button', { type: 'button', onclick: () => tutupPesta?.() }, 'Tutup')));
  let W = 0, H = 0, raf = 0, akhir = 0, kini = '';
  const ukur = () => { const d = Math.min(devicePixelRatio || 1, 1.5); W = innerWidth; H = innerHeight; cv.width = W * d; cv.height = H * d; g.setTransform(d, 0, 0, d, 0, 0); };
  const esc = (e) => { if (e.key === 'Escape') { e.stopPropagation(); tutupPesta?.(); } };
  // Urutan ledakan tetap, jadi yang telat membuka tetap melihat pesta yang sama
  const r = kaAcak(33), J = ['biasa', 'willow', 'ganda', 'cincin', 'hati'], L = [{ t: 0, x: .5, y: .3, r: 1.5, w: 1, j: 'ganda' }, { t: .3, x: .2, y: .25, r: 1, w: 0, j: 'biasa' }, { t: .45, x: .8, y: .26, r: 1, w: 2, j: 'biasa' }];
  for (let q = .9, i = 0; q < AKHIR - 2; q += r(.24, .55), i++) L.push({ t: q, x: r(.06, .94), y: r(.08, .5), r: r(.62, 1.1), w: Math.floor(r(0, 8)), j: J[i % 5] });
  L.forEach((o, i) => { o.b = i + 9; });
  const lukis = () => {
    const u = jam(), s = Math.min(W, H) / 900 + .25; g.clearRect(0, 0, W, H);
    for (const o of L) kembangApi(g, { ...o, x: o.x * W, y: o.y * H, r: o.r * Math.min(W * .3, H * .22) }, u, s, H * .82);
    if (u > 0) for (let i = 0; i < 80; i++) { const a = kaAcak(i * 31 + 400), x0 = a(), v = a(.1, .2), t = u - a(0, 9), yy = -.05 + t * v; if (t < 0 || yy > 1.05) continue; g.save(); g.translate(x0 * W + Math.sin(t * 2 + i) * 26, yy * H); g.rotate(t * 3 + i); g.scale(1, Math.cos(t * 5 + i)); g.fillStyle = ['#ffd23f', '#ff4f7b', '#4fe0c0', '#6aa8ff', '#fff'][i % 5]; g.fillRect(-6, -3, 12, 6); g.restore(); }
  };
  const tulis = (u) => { const k = u < 0 ? `a${Math.ceil(-u)}` : 'h'; if (k === kini) return; kini = k; teks.replaceChildren(u < 0 ? h('div', { class: 'ang' }, String(Math.ceil(-u))) : h('h2', {}, 'Selamat Tahun Baru', h('b', {}, String(y)))); };
  const denyut = (t) => { if (t - akhir > 30) { akhir = t; lukis(); } raf = requestAnimationFrame(denyut); }, cad = setInterval(() => { const u = jam(); tulis(u); if (u > AKHIR) tutupPesta?.(); }, 100);
  tutupPesta = () => { tutupPesta = null; cancelAnimationFrame(raf); clearInterval(cad); suara.pause(); kotak.remove(); removeEventListener('resize', ukur); removeEventListener('keydown', esc, true); if (hitungTahun().detik >= 0) catat(y); };   // percobaan sebelum tahun baru tidak dihitung
  document.body.append(kotak); ukur(); tulis(jam()); addEventListener('resize', ukur); addEventListener('keydown', esc, true); if (GERAK) raf = requestAnimationFrame(denyut); bunyi();
}
/** Dipanggil sekali; sesudah itu pestanya jalan sendiri. */
export function jagaTahunBaru(sebelum) {
  const cek = () => {
    if (tutupPesta || document.hidden) return; const { y, detik } = hitungTahun();
    if (detik >= -10 && detik < 0) pesta(detik, y, sebelum);
    else if (detik >= 0 && detik < SELESAI && pernah() !== y) pesta(detik < AKHIR - 8 ? detik : -3, y, sebelum);
  };
  setInterval(cek, 500); cek();
}
