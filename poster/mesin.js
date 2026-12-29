// Mesin gambar e-flyer: semua digambar langsung ke canvas, jadi pratinjau sama persis dengan hasil unduhan.
export const kanvas = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
export const TAU = Math.PI * 2, jepit = (v, a, b) => Math.min(b, Math.max(a, v));
export const muat = (src) => new Promise((a, b) => { const i = new Image(); i.onload = () => a(i); i.onerror = () => b(Error('gambar')); i.src = src; });
export const acak = (biji) => { let s = biji >>> 0 || 7; return (a = 0, b = 1) => { s = (s * 1664525 + 1013904223) >>> 0; return a + s / 4294967296 * (b - a); }; };
/* ----- warna ----- */
const rgb = (h) => { const x = h.length === 4 ? h.replace(/[^#]/g, '$&$&') : h; return [1, 3, 5].map((i) => parseInt(x.slice(i, i + 2), 16)); };
export const alfa = (h, a) => `rgba(${rgb(h).join(',')},${a})`;
export const campur = (a, b, t) => { const x = rgb(a), y = rgb(b); return `#${x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join('')}`; };
export const terang = (h) => { const [r, g, b] = rgb(h).map((v) => (v /= 255) <= .04 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * r + .7152 * g + .0722 * b; };
export const tinta = (h, gelap = '#16121d') => terang(h) > .36 ? gelap : '#ffffff';
/* ----- huruf ----- */
export const HURUF = { anton: '400 Q "QAnton"', hitam: '400 Q "QArchivo"', komik: '400 Q "QBangers"', brico: '800 Q "QBrico"', kuas: '400 Q "QCaveat"', kaushan: '400 Q "QKaushan"', gemuk: '400 Q "QLilita"', retro: '400 Q "QShrik"', lebar: '800 Q "QUnbound"', yeseva: '400 Q "QYeseva"', serif: '400 Q "QSerif"', cinzel: '500 Q "QCinzel"', vibes: '400 Q "QVibes"', barlow: '700 Q "QBarlow"', isi: '500 Q "QJakarta"', tebal: '700 Q "QJakarta"', kuat: '800 Q "QJakarta"' };
export const siapHuruf = () => Promise.all(Object.values(HURUF).map((f) => document.fonts.load(f.replace('Q', '40px'), 'Aa').catch(() => null)));
const font = (f, uk) => HURUF[f].replace('Q', `${uk}px`);
const uji = kanvas(1, 1).getContext('2d'), ADA_LS = 'letterSpacing' in uji;
export const ukur = (t, f, uk, ls = 0) => { uji.font = font(f, uk); return uji.measureText(t).width + ls * uk * [...t].length; };
/** Bagi teks menjadi baris; Enter dari pengguna dihormati. */
function pecah(t, f, uk, w, ls) { const r = []; for (const alinea of t.split('\n')) { let b = ''; for (const k of alinea.trim().split(/\s+/)) { const c = b ? `${b} ${k}` : k; if (b && ukur(c, f, uk, ls) > w) { r.push(b); b = k; } else b = c; } r.push(b); } return r; }
/** Cari ukuran huruf terbesar yang muat, lalu ratakan panjang barisnya. */
export function muatkan(t, { f, uk, min = 18, w, h = 1e9, baris = 3, lh = 1.05, ls = 0 }) {
  const cocok = (u) => { const b = pecah(t, f, u, w, ls); return b.length <= baris && b.length * u * lh <= h + u * (lh - .8) && b.every((x) => ukur(x, f, u, ls) <= w + 1) ? b : null; };
  let a = min, z = uk, b = cocok(z); if (!b) { for (let i = 0; i < 12; i++) { const m = (a + z) / 2; cocok(m) ? a = m : z = m; } z = a; b = cocok(z) || pecah(t, f, z, w, ls); }
  if (b.length > 1) { let lo = w * .4, hi = w; const n = b.length; for (let i = 0; i < 9; i++) { const m = (lo + hi) / 2, c = pecah(t, f, z, m, ls); c.length <= n && c.every((x) => ukur(x, f, z, ls) <= m + 1) ? hi = m : lo = m; } b = pecah(t, f, z, hi, ls); }
  return { uk: z, b };
}
/* ----- tekstur ----- */
let bintik; const butir = () => { if (bintik) return bintik; bintik = kanvas(256, 256); const g = bintik.getContext('2d'), d = g.createImageData(256, 256), r = acak(9); for (let i = 0; i < d.data.length; i += 4) { const v = r() > .5 ? 255 : 0; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = r(0, 26); } g.putImageData(d, 0, 0); return bintik; };
const simpan = new WeakMap();
const ingat = (img, k, buat) => { let m = simpan.get(img); if (!m) simpan.set(img, m = {}); return m[k] ||= buat(); };
const LB = (i) => i.naturalWidth || i.width, TG = (i) => i.naturalHeight || i.height;
/** Buram murah tanpa ctx.filter (iPhone lama belum punya). */
export const buram = (img, r) => ingat(img, `b${r}`, () => { const k = Math.max(8, 220 / r), s = k / Math.max(LB(img), TG(img)); let c = kanvas(LB(img) * .5, TG(img) * .5); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); while (c.width * .5 > LB(img) * s) { const d = kanvas(c.width / 2, c.height / 2); d.getContext('2d').drawImage(c, 0, 0, d.width, d.height); c = d; } while (c.width < LB(img) * .6) { const d = kanvas(c.width * 1.7, c.height * 1.7), g = d.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(c, 0, 0, d.width, d.height); c = d; } return c; });
export const siluet = (img, warna) => ingat(img, `s${warna}`, () => { const k = Math.min(1, 700 / Math.max(LB(img), TG(img))), c = kanvas(LB(img) * k, TG(img) * k), g = c.getContext('2d'); g.drawImage(img, 0, 0, c.width, c.height); g.globalCompositeOperation = 'source-in'; g.fillStyle = warna; g.fillRect(0, 0, c.width, c.height); return c; });

/** Bayangan lembut; bidangnya dilebihkan 15% supaya tepinya tidak terpotong. */
const bayangan = (img, warna) => ingat(img, `y${warna}`, () => { const s = siluet(img, warna), p = Math.max(s.width, s.height) * .15, c = kanvas(s.width + p * 2, s.height + p * 2); c.getContext('2d').drawImage(s, p, p); return { c: buram(c, 8), k: p / s.width, l: p / s.height }; });
/** Kanvas desain: lebar selalu 1080 satuan, tinggi mengikuti ukuran yang dipilih. */
export class Desain {
  constructor(c, H, o, img) { this.c = c; this.g = c.getContext('2d'); this.W = 1080; this.H = H; this.o = o; this.img = img; this.kena = []; const k = c.width / 1080; this.g.setTransform(k, 0, 0, k, 0, 0); this.g.imageSmoothingQuality = 'high'; this.kotakS = H < 1150; this.tinggiS = H > 1700; }
  get story() { return this.tinggiS; }
  /** Pilih angka menurut ukuran: [kotak 1:1, feed 4:5, story 9:16]. A4 memakai angka feed. */
  pilih(a, b, c) { return this.kotakS ? a : this.tinggiS ? c : b; }
  /** Bungkus satu unsur supaya bisa digeser, dibesarkan, atau disembunyikan pengguna. */
  el(kunci, x, y, w, h, f) {
    if (!kunci) return f();
    const s = this.o.geser?.[kunci] || {}; if (s.sembunyi) return; const g = this.g, z = s.z || 1, cx = x + w / 2, cy = y + h / 2; g.save(); g.translate(cx + (s.x || 0) * 1080, cy + (s.y || 0) * this.H); g.rotate((s.r || 0) * Math.PI / 180); g.scale(z, z); g.translate(-cx, -cy); f(); g.restore();
    this.kena.push({ kunci, x: cx + (s.x || 0) * 1080 - w * z / 2, y: cy + (s.y || 0) * this.H - h * z / 2, w: w * z, h: h * z });
  }
  isi(c) { this.g.fillStyle = c; return this; }
  kotak(x, y, w, h, c, r = 0, garis) { const g = this.g; g.beginPath(); r ? g.roundRect(x, y, w, h, Array.isArray(r) ? r : Math.min(r, w / 2, h / 2)) : g.rect(x, y, w, h); if (c) { g.fillStyle = c; g.fill(); } if (garis) { g.strokeStyle = garis[0]; g.lineWidth = garis[1]; g.stroke(); } }
  bulat(x, y, r, c, garis) { const g = this.g; g.beginPath(); g.arc(x, y, r, 0, TAU); if (c) { g.fillStyle = c; g.fill(); } if (garis) { g.strokeStyle = garis[0]; g.lineWidth = garis[1]; g.stroke(); } }
  jalur(d, c, garis) { const g = this.g, p = typeof d === 'string' ? new Path2D(d) : d; if (c) { g.fillStyle = c; g.fill(p); } if (garis) { g.strokeStyle = garis[0]; g.lineWidth = garis[1]; g.lineJoin = g.lineCap = 'round'; g.stroke(p); } }
  garis(x, y, x2, y2, c, l = 3, putus) { const g = this.g; g.save(); g.beginPath(); g.moveTo(x, y); g.lineTo(x2, y2); g.strokeStyle = c; g.lineWidth = l; if (putus) { g.setLineDash(putus); g.lineCap = 'round'; } g.stroke(); g.restore(); }
  lurus(x, y, x2, y2, ...w) { const q = this.g.createLinearGradient(x, y, x2, y2); w.forEach((c, i) => Array.isArray(c) ? q.addColorStop(c[0], c[1]) : q.addColorStop(i / (w.length - 1), c)); return q; }
  pusat(x, y, r, ...w) { const q = this.g.createRadialGradient(x, y, 0, x, y, r); w.forEach((c, i) => Array.isArray(c) ? q.addColorStop(c[0], c[1]) : q.addColorStop(i / (w.length - 1), c)); return q; }
  latar(c) { this.kotak(0, 0, 1080, this.H, c); }
  cahaya(x, y, r, c, a = 1) { this.kotak(x - r, y - r, r * 2, r * 2, this.pusat(x, y, r, alfa(c, a), [.35, alfa(c, a * .55)], [.7, alfa(c, a * .14)], alfa(c, 0))); }
  sinar(x, y, n, c, putar = 0) { const g = this.g, R = 2600; g.fillStyle = c; g.beginPath(); for (let i = 0; i < n; i++) { const a = TAU * i / n + putar, b = a + Math.PI / n; g.moveTo(x, y); g.lineTo(x + R * Math.cos(a), y + R * Math.sin(a)); g.lineTo(x + R * Math.cos(b), y + R * Math.sin(b)); } g.fill(); }
  /** Titik raster ala cetakan: makin jauh dari titik pusat makin kecil. */
  raster(x, y, R, c, jarak = 26) { const g = this.g; g.fillStyle = c; g.beginPath(); for (let j = 0, b = y - R; b < y + R; j++, b = y - R + j * jarak * .866) for (let a = x - R + (j % 2) * jarak / 2; a < x + R; a += jarak) { const r = (1 - Math.hypot(a - x, b - y) / R) * jarak * .62; if (r > .8) { g.moveTo(a + r, b); g.arc(a, b, r, 0, TAU); } } g.fill(); }
  butir(kuat = .5) { const g = this.g; g.save(); g.globalAlpha = kuat; g.globalCompositeOperation = 'overlay'; g.fillStyle = g.createPattern(butir(), 'repeat'); g.fillRect(0, 0, 1080, this.H); g.restore(); }
  /** Gambar utuh di dalam kotak, dengan bayangan jatuh dan garis tepi stiker. */
  taruh(img, cx, cy, w, h, { putar = 0, bayang, stiker, warnaStiker = '#ffffff', a = 1 } = {}) {
    if (!img) return null; const g = this.g, k = Math.min(w / LB(img), h / TG(img)), iw = LB(img) * k, ih = TG(img) * k; g.save(); g.translate(cx, cy); g.rotate(putar * Math.PI / 180); g.globalAlpha = a;
    if (bayang) { const s = bayangan(img, bayang[2] || '#000000'); g.save(); g.globalAlpha = a * (bayang[3] ?? .34); g.drawImage(s.c, -iw * (.5 + s.k) + bayang[0], -ih * (.5 + s.l) + bayang[1], iw * (1 + s.k * 2), ih * (1 + s.l * 2)); g.restore(); }
    if (stiker) { const s = siluet(img, warnaStiker); for (let i = 0; i < 28; i++) g.drawImage(s, -iw / 2 + stiker * Math.cos(TAU * i / 28), -ih / 2 + stiker * Math.sin(TAU * i / 28), iw, ih); }
    g.drawImage(img, -iw / 2, -ih / 2, iw, ih); g.restore(); return { w: iw, h: ih };
  }
  penuhi(img, x, y, w, h, r = 0, fokus = .5) { const g = this.g, k = Math.max(w / LB(img), h / TG(img)), iw = LB(img) * k, ih = TG(img) * k; g.save(); g.beginPath(); g.roundRect(x, y, w, h, r); g.clip(); g.drawImage(img, x + (w - iw) / 2, y + (h - ih) * fokus, iw, ih); g.restore(); }
  /** Benda utama: foto pengguna (sudah dipotong atau belum) atau gambar 3D bawaan. */
  utama(cx, cy, w, h, x = {}) {
    const { foto, benda } = this.img, img = foto || benda; if (!img) return; this.el('gambar', cx - w / 2, cy - h / 2, w, h, () => {
      if (foto && !this.o.potong) { const s = Math.min(w, h * .92), r = LB(foto) / TG(foto), fw = Math.min(w, r > 1.15 ? w * .96 : s * .86), fh = Math.min(h * .94, fw / jepit(r, .75, 1.5)); const g = this.g; g.save(); g.translate(cx, cy); g.rotate((x.putar || 0) * Math.PI / 180); g.shadowColor = 'rgba(0,0,0,.32)'; g.shadowBlur = 50 * this.c.width / 1080; g.shadowOffsetY = 22 * this.c.width / 1080; this.kotak(-fw / 2, -fh / 2, fw, fh, '#fff', x.sudut ?? 36); g.shadowColor = 'transparent'; this.penuhi(foto, -fw / 2 + 10, -fh / 2 + 10, fw - 20, fh - 20, Math.max(0, (x.sudut ?? 36) - 10), .3); g.restore(); return; }
      this.taruh(img, cx, cy, w, h, { bayang: [0, 26, '#000000', .3], ...x }); });
  }
  /** Benda kecil melayang di pinggir; yang buram memberi kesan jarak. */
  melayang(id, x, y, u, putar = 0, r = 0) { const i = this.img[id]; if (!i) return; this.taruh(r ? buram(i, r) : i, x, y, u, u, { putar, bayang: r ? null : [0, 18, '#000000', .22] }); }
  tulisBaris(t, x, y, f, uk, a, ls) {   // satu baris; jarak huruf manual bila perambannya belum bisa
    const g = this.g; g.font = font(f, uk); g.textBaseline = 'alphabetic'; const w = ukur(t, f, uk, ls), x0 = a === 'c' ? x - (w - ls * uk) / 2 : a === 'r' ? x - w + ls * uk : x; g.textAlign = 'left';
    if (!ls || ADA_LS) { if (ADA_LS) g.letterSpacing = `${ls * uk}px`; return (cara) => cara(t, x0, y); }
    const huruf = [...t]; return (cara) => { let p = x0; for (const k of huruf) { cara(k, p, y); p += g.measureText(k).width + ls * uk; } };
  }
  /**
   * Tulis teks yang ukurannya menyesuaikan kotak.
   * timbul = [n, dx, dy, warna] untuk huruf 3D, garis = [warna, tebal], bayang = [dx, dy, blur, warna].
   */
  tulis(kunci, t, s) {
    t = String(t ?? '').trim(); if (!t) return { y: s.y, h: 0, uk: 0 }; if (s.kap) t = t.toUpperCase();
    const { f = 'isi', a = 'l', lh = 1.05, ls = 0, va = 't' } = s, { uk, b } = muatkan(t, { ...s, f }), g = this.g, bl = uk * lh, th = b.length * bl - uk * (lh - 1), y0 = va === 'm' ? s.y + ((s.h ?? th) - th) / 2 : va === 'b' ? s.y + (s.h ?? th) - th : s.y, x = a === 'c' ? s.x + s.w / 2 : a === 'r' ? s.x + s.w : s.x, lb = Math.max(...b.map((k) => ukur(k, f, uk, ls))), kx = a === 'c' ? x - lb / 2 : a === 'r' ? x - lb : x;
    const gambar = () => { g.save(); if (s.putar) { g.translate(kx + lb / 2, y0 + th / 2); g.rotate(s.putar * Math.PI / 180); g.translate(-kx - lb / 2, -y0 - th / 2); } g.lineJoin = 'round'; const baris = b.map((k, i) => [k, y0 + uk * (s.naik ?? .82) + i * bl]), k = this.c.width / 1080;
      const lukis = (dx, dy, cara, c, l) => baris.forEach(([v, y], i) => { const w = typeof c === 'function' ? c(i, b.length, y - uk * .8, y, kx, lb) : c; if (cara === 'f') g.fillStyle = w; else { g.strokeStyle = w; g.lineWidth = l; } this.tulisBaris(v, x + dx, y + dy, f, uk, a, ls)((q, px, py) => cara === 'f' ? g.fillText(q, px, py) : g.strokeText(q, px, py)); });
      const u = uk / 100;
      if (s.bayang) { g.save(); [g.shadowOffsetX, g.shadowOffsetY, g.shadowBlur, g.shadowColor] = [s.bayang[0] * k, s.bayang[1] * k, s.bayang[2] * k, s.bayang[3]]; lukis(0, 0, s.garis ? 's' : 'f', s.garis ? s.garis[0] : typeof s.c === 'function' ? '#000' : s.c, s.garis ? s.garis[1] * u : 0); g.restore(); }
      if (s.timbul) { const [n, dx, dy, w] = s.timbul, l = Math.max(1, Math.round(n * u)); for (let i = l; i > 0; i -= 1.5) { if (s.garis) lukis(dx * i, dy * i, 's', w, s.garis[1] * u); lukis(dx * i, dy * i, 'f', w); } }
      if (s.garis) lukis(0, 0, 's', s.garis[0], s.garis[1] * u);
      if (s.c) lukis(0, 0, 'f', s.c); if (s.kontur) lukis(0, 0, 's', s.kontur[0], s.kontur[1]); g.restore(); };
    kunci ? this.el(kunci, kx, y0, lb, th, gambar) : gambar(); return { x: kx, y: y0, w: lb, h: th, uk, bawah: y0 + th, n: b.length };
  }
  /** Tiap baris judul dibuat selebar kotak, gaya poster tipografi. */
  tumpuk(kunci, t, { x, y, w, h, f, c, lh = .9, baris = 4, kap = 1, naik, ...s }) {
    t = kap ? t.toUpperCase() : t; const kata = t.replace(/\n/g, ' \n ').split(/ +/).filter(Boolean); let b = [[]]; const jml = Math.min(baris, kata.filter((k) => k !== '\n').length), rata = t.length / jml; for (const k of kata) { if (k === '\n') { b.push([]); continue; } const l = b.at(-1); if (l.length && (l.join(' ').length + k.length / 2 > rata) && b.length < jml) b.push([k]); else l.push(k); } b = b.filter((l) => l.length).map((l) => l.join(' '));
    let uk = b.map((l) => Math.min(100 * w / ukur(l, f, 100), h * .62)), T = uk.reduce((p, q) => p + q * lh, 0); if (T > h) { uk = uk.map((u) => u * h / T); T = h; } let q = y; const kotak = [];
    b.forEach((l, i) => { kotak.push([l, q, uk[i]]); q += uk[i] * lh; }); this.el(kunci, x, y, w, T, () => kotak.forEach(([l, yy, u], i) => this.tulis(null, l, { x, y: yy, w: w + 9, f, uk: u, min: u, baris: 1, c: typeof c === 'function' ? c(i, b.length) : c, naik, ...s }))); return { h: T, bawah: y + T, n: b.length };
  }
  /** Teks melengkung. */
  lengkung(kunci, t, cx, cy, R, f, uk, c, s = {}) { t = String(t || '').trim(); if (!t) return; if (s.kap) t = t.toUpperCase(); const maks = R * (s.busur || 2.5); while (uk > 16 && ukur(t, f, uk, s.ls || 0) > maks) uk *= .96; const g = this.g, L = ukur(t, f, uk, s.ls || 0), hw = R * Math.sin(Math.min(1.57, L / R / 2)); this.el(kunci, cx - hw - uk * .5, cy - R - uk, hw * 2 + uk, uk * 1.2 + R * (1 - Math.cos(Math.min(1.57, L / R / 2))), () => { let a = -L / R / 2; for (const k of t) { const l = ukur(k, f, uk, s.ls || 0) / R; g.save(); g.translate(cx, cy); g.rotate(a + l / 2); this.tulis(null, k, { x: -uk, y: -R - uk * .82, w: uk * 2, f, uk, min: uk, baris: 1, a: 'c', c, ...s, kap: 0, ls: 0 }); g.restore(); a += l; } }); }
  /** Lencana bergerigi untuk harga atau diskon. */
  lencana(cx, cy, r, c, ct, { putar = -10, f = 'gemuk', n = 18, atas, garis } = {}) {
    const t = this.o.harga?.trim(); if (!t) return; this.el('harga', cx - r, cy - r, r * 2, r * 2, () => { const g = this.g; g.save(); g.translate(cx, cy); g.rotate(putar * Math.PI / 180); const p = new Path2D(); for (let i = 0; i < n * 2; i++) { const a = TAU * i / n / 2, q = i % 2 ? r * .87 : r; p.lineTo(q * Math.cos(a), q * Math.sin(a)); } p.closePath(); g.save(); g.shadowColor = 'rgba(0,0,0,.3)'; g.shadowBlur = 30; g.shadowOffsetY = 12; this.jalur(p, c, garis); g.restore(); this.bulat(0, 0, r * .77, null, [alfa(ct, .55), 3]); this.hargaTeks(0, 0, r * 1.36, r * 1.05, f, ct, atas); g.restore(); });
  }
  hargaTeks(cx, cy, w, h, f, c, atas) {
    const t = this.o.harga.trim(), m = !/\bH-\d/i.test(t) && t.match(/^(.*?)((?:rp ?)?\d[\d.,]*(?: ?(?:%|rb|ribu|jt|juta|k))?)(.*)$/i); if (!m || (!m[1].trim() && !m[3].trim() && !atas)) return this.tulis(null, t, { x: cx - w / 2, y: cy - h / 2, w, h, f, uk: h * .8, baris: 3, a: 'c', va: 'm', c, lh: .95 });
    const [, a, n, b] = m.map((v) => v?.trim()), x = cx - w / 2, atasT = a || atas || ''; if (atasT) this.tulis(null, atasT, { x: x + w * .1, y: cy - h * .49, w: w * .8, h: h * .22, f: 'kuat', uk: h * .19, baris: 1, a: 'c', va: 'm', c, kap: 1 }); this.tulis(null, n, { x, y: cy - h * (atasT ? .15 : .36), w, h: h * (b ? .42 : .64), f, uk: h * (atasT ? .56 : .68), baris: 1, a: 'c', va: 'm', c }); if (b) this.tulis(null, b, { x: x + w * .1, y: cy + h * .27, w: w * .8, h: h * .22, f: 'kuat', uk: h * .19, baris: 1, a: 'c', va: 'm', c });
  }
  pil(kunci, t, x, y, { f = 'tebal', uk = 30, c = '#000', ct = '#fff', a = 'l', w = 900, garis, r = 99, px = .85, py = .55, kap, ls = 0, min } = {}) { t = String(t || '').trim(); if (!t) return { w: 0, h: 0, bawah: y }; if (kap) t = t.toUpperCase(); while (uk > 14 && ukur(t, f, uk, ls) + uk * px * 2 > w) uk *= .97; const L = Math.max(min || 0, ukur(t, f, uk, ls) + uk * px * 2), T = uk * (1 + py * 2), x0 = a === 'c' ? x - L / 2 : a === 'r' ? x - L : x; const gambar = () => { this.kotak(x0, y, L, T, c, r, garis); this.tulis(null, t, { x: x0, y, w: L, h: T, f, uk, min: uk, baris: 1, a: 'c', va: 'm', c: ct, ls, naik: .86 }); }; kunci ? this.el(kunci, x0, y, L, T, gambar) : gambar(); return { x: x0, w: L, h: T, bawah: y + T }; }
  /** Nama usaha, dengan logo bila ada. */
  merek(x, y, c, { a = 'l', uk = 34, f = 'kuat', w = 620, kap } = {}) { const n = this.o.nama?.trim(), l = this.img.logo; if (!n && !l) return 0; const lt = l ? uk * 2.1 : 0, lw = l ? Math.min(lt * 2.6, lt * LB(l) / TG(l)) : 0, t = kap ? n.toUpperCase() : n || ''; while (uk > 16 && ukur(t, f, uk) > w - lw) uk *= .97; const L = ukur(t, f, uk) + (l && n ? lw + uk * .5 : lw), T = Math.max(uk, lt), x0 = a === 'c' ? x - L / 2 : a === 'r' ? x - L : x; this.el('nama', x0, y, L, T, () => { if (l) this.g.drawImage(l, x0, y, lw, lt); this.tulis(null, t, { x: x0 + (l ? lw + uk * .5 : 0), y, w: L + 4, h: T, f, uk, min: uk, baris: 1, va: 'm', c }); }); return T; }
  butirDaftar() { return (this.o.daftar || '').split('\n').map((l) => l.trim()).filter(Boolean).map((l) => { const [a, ...b] = l.split('|'); return { t: a.trim(), harga: b.join('|').trim() }; }); }
  /** Daftar: centang, nomor, atau menu dengan harga. */
  daftar(x, y, w, h, { c, ca, uk = 36, f = 'tebal', fh = 'kuat', gaya = 'centang', maks = 8, titik, a = 'l', tinggi = 1.75, kolom = 1 } = {}) {
    const L = this.butirDaftar().slice(0, maks); if (!L.length) return { bawah: y }; const br = Math.ceil(L.length / kolom), kw = (w - (kolom - 1) * 28) / kolom; uk = Math.min(uk, h / br / tinggi); const lbr = Math.max(...L.map((b) => ukur(b.t, f, 100) + (b.harga ? ukur(b.harga, fh, 100) + 110 : gaya === 'polos' ? 0 : 165))); uk = Math.max(16, Math.min(uk, 100 * kw / lbr)); const T = uk * tinggi, H = T * br;
    this.el('daftar', x, y, w, H, () => L.forEach((b, i) => { const kx = x + (i % kolom) * (kw + 28), by = y + Math.floor(i / kolom) * T, my = by + T / 2; let tx = kx;
      if (b.harga) { const hw = ukur(b.harga, fh, uk); this.tulis(null, b.harga, { x: kx + kw - hw - 4, y: by, w: hw + 20, h: T, f: fh, uk, min: uk, baris: 1, va: 'm', c: ca }); const tw = ukur(b.t, f, uk); this.garis(kx + tw + uk * .5, my + uk * .28, kx + kw - hw - uk * .55, my + uk * .28, titik || alfa(c, .4), Math.max(2, uk * .07), [.1, uk * .32]); }
      else if (gaya === 'centang') { const r = uk * .6; this.bulat(kx + r, my, r, ca); this.jalur(`M${kx + r * .55} ${my + r * .05}l${r * .32} ${r * .34}l${r * .6} ${-r * .68}`, null, [tinta(ca), uk * .13]); tx = kx + uk * 1.65; } else if (gaya === 'nomor') { this.tulis(null, String(i + 1).padStart(2, '0'), { x: kx, y: by, w: uk * 2, h: T, f: fh, uk, min: uk, baris: 1, va: 'm', c: ca }); tx = kx + uk * 1.8; } else if (gaya === 'bintang') { this.bintang(kx + uk * .5, my, uk * .55, ca); tx = kx + uk * 1.5; }
      const tw = ukur(b.t, f, uk); this.tulis(null, b.t, { x: a === 'c' && !b.harga && gaya === 'polos' ? kx + (kw - tw) / 2 : tx, y: by, w: tw + 20, h: T, f, uk, min: uk, baris: 1, va: 'm', c }); })); return { bawah: y + H, uk };
  }
  bintang(x, y, r, c, n = 5, dlm = .45, putar = 0) { const p = new Path2D(); for (let i = 0; i < n * 2; i++) { const a = Math.PI * i / n - Math.PI / 2 + putar, q = i % 2 ? r * dlm : r; p.lineTo(x + q * Math.cos(a), y + q * Math.sin(a)); } p.closePath(); this.jalur(p, c); }
  kilau(x, y, r, c) { this.jalur(`M${x} ${y - r}Q${x + r * .12} ${y - r * .12} ${x + r} ${y}Q${x + r * .12} ${y + r * .12} ${x} ${y + r}Q${x - r * .12} ${y + r * .12} ${x - r} ${y}Q${x - r * .12} ${y - r * .12} ${x} ${y - r}Z`, c); }
  ikon(n, x, y, u, c) { const g = this.g, P = { wa: 'M3.200 20.800l1.300-4.700a9 9 0 1 1 3.500 3.400zM8.700 8.200c-.4 3.800 3.300 7.500 7.100 7.100l.6-1.900-2.300-1.200-1 1c-1.200-.5-2.100-1.400-2.600-2.600l1-1-1.200-2.300z', ig: 'M7.500 3h9A4.500 4.500 0 0 1 21 7.500v9a4.500 4.500 0 0 1-4.500 4.500h-9A4.500 4.500 0 0 1 3 16.500v-9A4.500 4.500 0 0 1 7.500 3zM12 8a4 4 0 1 0 .01 0M17.200 6.800v.01', tempat: 'M12 21.500s7-6.300 7-11.800a7 7 0 0 0-14 0c0 5.500 7 11.800 7 11.800zM12 7.200a2.600 2.600 0 1 0 .01 0' }[n]; g.save(); g.translate(x, y); g.scale(u / 24, u / 24); g.strokeStyle = c; g.lineWidth = 2; g.lineJoin = g.lineCap = 'round'; g.stroke(new Path2D(P)); g.restore(); }
  /** Baris kontak di bawah: WA, Instagram, alamat. */
  kontak(x, y, w, c, { a = 'l', uk = 30, f = 'tebal', susun = 'baris', ci = c, isi: wadah, ct } = {}) {
    const L = [['wa', this.o.telp], ['ig', this.o.ig], ['tempat', this.o.alamat]].filter(([, t]) => t?.trim()).map(([i, t]) => [i, t.trim()]); if (!L.length) return { h: 0, bawah: y }; const l = (t) => ukur(t, f, uk) + uk * 1.5, sela = uk * 1.1;
    let br = []; if (susun === 'kolom') br = L.map((v) => [v]); else { while (uk > 21 && Math.max(...L.map(([, t]) => l(t))) > w) uk *= .97; for (const v of L) { const k = br.at(-1); if (k && k.reduce((p, [, t]) => p + l(t) + sela, 0) + l(v[1]) <= w) k.push(v); else br.push([v]); } } while (uk > 17 && br.some((k) => k.reduce((p, [, t]) => p + l(t), (k.length - 1) * sela) > w)) uk *= .97;
    if (br.length > 1 && susun === 'baris') { uk *= .9; y -= uk * 1.6 * (br.length - 1) * .5; } if (susun === 'kolom') y += 2; const T = uk * (br.length > 1 ? 1.6 : 1.75); this.el('kontak', x, y, w, T * br.length, () => br.forEach((k, j) => { const lb = k.reduce((p, [, t]) => p + l(t), (k.length - 1) * sela); let p = a === 'c' ? x + (w - lb) / 2 : a === 'r' ? x + w - lb : x; for (const [i, t] of k) { if (wadah) { this.bulat(p + uk * .55, y + j * T + T / 2, uk * .78, wadah); } this.ikon(i, p + (wadah ? uk * .1 : 0), y + j * T + (T - uk * (wadah ? .9 : 1.15)) / 2, uk * (wadah ? .9 : 1.15), wadah ? ct : ci); this.tulis(null, t, { x: p + uk * 1.5, y: y + j * T, w: l(t), h: T, f, uk, min: uk, baris: 1, va: 'm', c }); p += l(t) + sela; } })); return { h: T * br.length, bawah: y + T * br.length };
  }
  konfeti(biji, n, warna, hindar) { const r = acak(biji), g = this.g; for (let i = 0; i < n; i++) { const x = r(0, 1080), y = r(0, this.H), s = r(8, 24), c = warna[Math.floor(r(0, warna.length))], a = r(0, TAU), j = r(); if (hindar?.(x, y)) continue; g.save(); g.translate(x, y); g.rotate(a); if (j < .4) this.kotak(-s, -s * .3, s * 2, s * .6, c, 4); else if (j < .65) this.bulat(0, 0, s * .5, c); else if (j < .85) this.jalur(`M${-s * 1.3} 0q${s * .6} ${-s} ${s * 1.3} 0t${s * 1.3} 0`, null, [c, 6]); else this.bintang(0, 0, s, c); g.restore(); } }
}
