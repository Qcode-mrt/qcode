// Alat gambar bersama untuk semua video. Bidang gambar selalu 1080 x 1920; ukuran jadi diatur dari luar.
export const W = 1080, H = 1920, S = Math.sin, C = Math.cos;
export const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), P = (t, a, d) => cl((t - a) / d), mix = (a, b, m) => a + (b - a) * m, io = (x) => (x = cl(x)) < .5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2, expo = (x) => x <= 0 ? 0 : x >= 1 ? 1 : 1 - 2 ** (-10 * x), pegas = (x, d = 1) => x <= 0 ? 0 : 1 - Math.exp(-7 * x / d) * C(13 * x / d);
export const acak = (i) => { const x = S(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
/** Jalankan isi() pada titik (x, y) dengan skala, putaran, dan ketebalan sendiri. */
export const di = (k, x, y, isi, { s = 1, sy = s, r = 0, al = 1 } = {}) => { if (al <= 0 || !s) return; k.save(); k.globalAlpha *= al; k.translate(x, y); if (r) k.rotate(r); if (s !== 1 || sy !== 1) k.scale(s, sy); isi(); k.restore(); };
export const kotak = (k, x, y, w, h, r, f) => { k.beginPath(); k.roundRect(x, y, w, h, r); k.fillStyle = f; k.fill(); };
export const bulat = (k, x, y, r, f) => { k.beginPath(); k.arc(x, y, Math.max(0, r), 0, 7); k.fillStyle = f; k.fill(); };
export const latar = (k, warna) => { const g = k.createLinearGradient(0, 0, 0, H); warna.forEach((w, i) => g.addColorStop(i / Math.max(1, warna.length - 1), w)); k.fillStyle = g; k.fillRect(-2, -2, W + 4, H + 4); };
export const cahaya = (k, x, y, r, w) => { const g = k.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, w); g.addColorStop(1, w.slice(0, 7) + '00'); k.fillStyle = g; k.fillRect(x - r, y - r, r * 2, r * 2); };
export const bayang = (k, w = '#0006', b = 30, y = 14) => { k.shadowColor = w; k.shadowBlur = b * k.canvas.width / W; k.shadowOffsetY = y * k.canvas.width / W; };
const huruf = (f, u) => { const [b, ...n] = f.split(' '); return `${b} ${u}px "${n.join(' ')}"`; };
export const lebar = (k, s, f, u) => { k.font = huruf(f, u); return k.measureText(s).width; };
/** Satu baris; mengecil sendiri bila melewati maks. f = "600 Fredoka". */
export function teks(k, s, x, y, u, f, w, { maks = 940, a = 'center', al = 1, g, tb = .18, jarak = 0 } = {}) {
  if (!s || al <= 0) return; k.save(); k.globalAlpha *= al; if (jarak && 'letterSpacing' in k) k.letterSpacing = `${jarak * u}px`; const l = lebar(k, s, f, u); if (l > maks) { u *= maks / l; k.font = huruf(f, u); if (jarak && 'letterSpacing' in k) k.letterSpacing = `${jarak * u}px`; }
  k.textAlign = a; k.textBaseline = 'middle'; k.lineJoin = 'round'; if (g) { k.strokeStyle = g; k.lineWidth = u * tb; k.strokeText(s, x, y); } k.fillStyle = w; k.fillText(s, x, y); k.restore();
}
/** Pecah jadi baris; huruf dikecilkan sampai muat di kotak. */
export function susun(k, s, u, f, maks, tinggi, rapat = 1.16) {
  const q = pecah(k, s, u, f, maks, tinggi, rapat); if (q.br.length < 2) return q;
  /* ratakan panjang baris supaya tidak ada satu kata yang tertinggal sendirian */
  let a = maks * .5, b = maks; for (let i = 0; i < 7; i++) { const c = (a + b) / 2, z = pecah(k, s, q.u, f, c, tinggi, rapat); z.u === q.u && z.br.length === q.br.length ? b = c : a = c; } return b < maks ? pecah(k, s, q.u, f, b, tinggi, rapat) : q;
}
function pecah(k, s, u, f, maks, tinggi, rapat) {
  for (;;) { k.font = huruf(f, u); const br = []; let muat = true; for (const pr of String(s).split('\n')) { let b = ''; for (const q of pr.split(/\s+/)) { const c = b ? `${b} ${q}` : q; if (k.measureText(c).width > maks && b) { br.push(b); b = q; } else b = c; if (k.measureText(b).width > maks) muat = false; } br.push(b); } if ((muat && br.length * u * rapat <= tinggi) || u < 24) return { br, u, t: br.length * u * rapat }; u *= .94; }
}
/** Paragraf di tengah, baris muncul bergantian. */
export function blok(k, s, x, y, u, f, w, t, a, { maks = 860, tinggi = 700, rapat = 1.16, tunda = .1, g, tb } = {}) { const q = susun(k, s, u, f, maks, tinggi, rapat); q.br.forEach((b, i) => { const m = expo(P(t, a + i * tunda, .7)); teks(k, b, x, y - q.t / 2 + (i + .5) * q.u * rapat + (1 - m) * 60, q.u, f, w, { al: m, maks: maks + 40, g, tb }); }); return q; }
/** Tiap huruf melompat masuk. */
export function lompat(k, s, x, y, u, f, w, t, a, { maks = 940, g, tb = .18, jeda = .03 } = {}) { const l = lebar(k, s, f, u); if (l > maks) u *= maks / l; let q = x - lebar(k, s, f, u) / 2; [...s].forEach((c, i) => { k.font = huruf(f, u); const b = k.measureText(c).width, m = pegas(P(t, a + i * jeda, .8), .8); if (t > a + i * jeda) di(k, q + b / 2, y + (1 - m) * 80, () => teks(k, c, 0, 0, u, f, w, { g, tb, maks: 1e4 }), { s: Math.max(.01, m), r: (1 - m) * (i % 2 ? .5 : -.5) }); q += b; }); }
/** Foto memenuhi kotak, dengan zoom pelan. */
export function foto(k, g, x, y, w, h, r = 0, z = 1, gx = 0) { k.save(); k.beginPath(); k.roundRect(x, y, w, h, r); k.clip(); const b = Math.max(w / g.width, h / g.height) * z, lw = g.width * b, lh = g.height * b; k.drawImage(g, x + (w - lw) / 2 + gx * (lw - w) / 2, y + (h - lh) / 2, lw, lh); k.restore(); }
export const bunga = (k, x, y, r, w, inti, a = 0, n = 5) => { for (let i = 0; i < n; i++) { const q = a + i * 6.2832 / n; bulat(k, x + C(q) * r * .56, y + S(q) * r * .56, r * (n > 5 ? .4 : .47), w); } bulat(k, x, y, r * .24, inti); };
export const daun = (k, x, y, p, a, w, urat) => di(k, x, y, () => { k.beginPath(); k.moveTo(0, 0); k.bezierCurveTo(p * .25, -p * .34, p * .75, -p * .26, p, 0); k.bezierCurveTo(p * .75, p * .26, p * .25, p * .34, 0, 0); k.fillStyle = w; k.fill(); if (urat) { k.beginPath(); k.moveTo(p * .06, 0); k.lineTo(p * .92, 0); k.strokeStyle = urat; k.lineWidth = Math.max(1.5, p * .018); k.stroke(); } }, { r: a });
export const hati = (k, x, y, r, w, a = 0) => di(k, x, y, () => { k.beginPath(); k.moveTo(0, 9); k.bezierCurveTo(-16, -3, -8, -14, 0, -5); k.bezierCurveTo(8, -14, 16, -3, 0, 9); k.fillStyle = w; k.fill(); }, { s: r / 10, r: a });
export const kilau = (k, x, y, r, w, a = 0) => di(k, x, y, () => { k.beginPath(); for (let i = 0; i < 8; i++) { const q = i * Math.PI / 4, l = i % 2 ? r * .3 : r; k.lineTo(C(q) * l, S(q) * l); } k.closePath(); k.fillStyle = w; k.fill(); }, { r: a });
export const bintang = (k, x, y, r, w, a = 0, n = 5, dl = .45) => di(k, x, y, () => { k.beginPath(); for (let i = 0; i < n * 2; i++) { const q = -Math.PI / 2 + i * Math.PI / n, l = i % 2 ? r * dl : r; k.lineTo(C(q) * l, S(q) * l); } k.closePath(); k.fillStyle = w; k.fill(); }, { r: a });
export function konfeti(k, t, a, w, n = 110) { const u = t - a; if (u < 0) return; for (let i = 0; i < n; i++) { const d = 1 - Math.exp(-u * 1.5), sd = i % 2 ? 1 : -1, x = (i % 2 ? -40 : W + 40) + sd * (260 + 760 * acak(i)) * d + 40 * S(u * 3 + i), y = 1500 - (900 + 900 * acak(i + 50)) * d + 210 * u * u * (.6 + .5 * acak(i + 9)); if (y > H + 30) continue; di(k, x, y, () => { k.fillStyle = w[i % w.length]; i % 4 ? k.fillRect(-13, -20, 26, 40) : bulat(k, 0, 0, 17, w[i % w.length]); }, { r: u * (4 + 6 * acak(i + 3)) + i, sy: S(u * (6 + 5 * acak(i + 2)) + i) }); } }
export const muatGambar = (u) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error('Gambar gagal dimuat')); i.src = u; });
