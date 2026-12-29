// Mencari wajah, memotong latar, dan membersihkan warna latar lama di tepi rambut.
const W = new Worker(new URL('./pekerja.js', import.meta.url), { type: 'module' }), tunggu = new Map(); let nomor = 0, lapor = () => {};
W.onmessage = ({ data }) => { if ('maju' in data) return lapor(data.maju); const t = tunggu.get(data.id); tunggu.delete(data.id); data.galat ? t[1](Error(data.galat)) : t[0](data.hasil); };
W.onerror = (e) => { for (const t of tunggu.values()) t[1](Error(e.message || 'Mesin gagal dimuat')); tunggu.clear(); };
const suruh = (kerja, isi = {}, pindah = []) => new Promise((a, b) => { tunggu.set(++nomor, [a, b]); W.postMessage({ id: nomor, kerja, ...isi }, pindah); });
export const siapkan = (f) => { lapor = f || lapor; return suruh('mulai'); };
export const kanvas = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
const jepit = (v, a, b) => Math.min(b, Math.max(a, v));
const masukan = (c, w, h, f, bgr) => { const p = c.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, w, h).data, n = w * h, x = new Float32Array(n * 3); for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) x[k * n + i] = f(p[i * 4 + (bgr ? 2 - k : k)]); return x; };

async function cariWajah(src) {
  const N = 640, k = N / Math.max(src.width, src.height), c = kanvas(N, N), g = c.getContext('2d', { willReadFrequently: true }); g.fillRect(0, 0, N, N); g.imageSmoothingQuality = 'high'; g.drawImage(src, 0, 0, src.width * k, src.height * k);
  const x = masukan(c, N, N, (v) => v, true), r = await suruh('wajah', { x, w: N, h: N }, [x.buffer]); let baik = null;
  for (const s of [8, 16, 32]) { const n = N / s, C = r[`cls_${s}`], O = r[`obj_${s}`], B = r[`bbox_${s}`], P = r[`kps_${s}`]; for (let i = 0; i < n * n; i++) { const skor = Math.sqrt(jepit(C[i], 0, 1) * jepit(O[i], 0, 1)); if (skor < .6) continue; const kx = i % n, ky = Math.floor(i / n), w = Math.exp(B[i * 4 + 2]) * s, h = Math.exp(B[i * 4 + 3]) * s, nilai = skor * Math.sqrt(w * h); if (!baik || nilai > baik.nilai) baik = { nilai, x: ((kx + B[i * 4]) * s - w / 2) / k, y: ((ky + B[i * 4 + 1]) * s - h / 2) / k, w: w / k, h: h / k, m: [0, 1].map((j) => [(P[i * 10 + j * 2] + kx) * s / k, (P[i * 10 + j * 2 + 1] + ky) * s / k]) }; } }
  return baik;
}
/* rata-rata kotak, dijalankan mendatar lalu tegak */
function kabur(a, w, h, r) { const t = new Float32Array(a.length), jalan = (s, d, n, m, p, q) => { for (let j = 0; j < m; j++) { let o = j * q, z = 0; for (let i = -r; i <= r; i++) z += s[o + jepit(i, 0, n - 1) * p]; for (let i = 0; i < n; i++) { d[o + i * p] = z / (2 * r + 1); z += s[o + Math.min(n - 1, i + r + 1) * p] - s[o + Math.max(0, i - r) * p]; } } }; jalan(a, t, w, h, 1, w); jalan(t, a, h, w, w, 1); return a; }

/** Satu putaran model potong untuk sebuah kanvas; pendek = sisi pendek masukan model. */
async function hitungAlfa(c, pendek, panjang) {
  const w = c.width, h = c.height, kk = Math.min(pendek / Math.min(w, h), panjang / Math.max(w, h)), mw = Math.max(1, Math.round(w * kk / 32)) * 32, mh = Math.max(1, Math.round(h * kk / 32)) * 32, kecil = kanvas(mw, mh), kg = kecil.getContext('2d', { willReadFrequently: true }); kg.imageSmoothingQuality = 'high'; kg.drawImage(c, 0, 0, mw, mh);
  const x = masukan(kecil, mw, mh, (v) => v / 127.5 - 1), r = await suruh('potong', { x, w: mw, h: mh }, [x.buffer]); return { a: Object.values(r)[0], mw, mh, kecil, kg };
}
/** Besarkan peta alfa kecil ke ukuran w × h. */
function besarkan({ mw, mh, kecil, kg }, a, w, h) { const md = kg.createImageData(mw, mh); for (let i = 0; i < mw * mh; i++) md.data[i * 4 + 3] = Math.round(jepit(a[i], 0, 1) * 255); kg.putImageData(md, 0, 0); const c = kanvas(w, h), g = c.getContext('2d', { willReadFrequently: true }); g.imageSmoothingQuality = 'high'; g.drawImage(kecil, 0, 0, w, h); const d = g.getImageData(0, 0, w, h).data, o = new Float32Array(w * h); for (let i = 0; i < o.length; i++) o[i] = d[i * 4 + 3] / 255; return o; }
/** Penyaring terpandu: tepi alfa mengikuti garis rambut dan baju di foto asli, bukan tepi buram dari model. */
function ikutiTepi(al, D, w, h, r, eps) {
  const N = w * h, I = new Float32Array(N), II = new Float32Array(N), IP = new Float32Array(N), mp = al.slice(); for (let i = 0; i < N; i++) { const v = (D[i * 4] * .3 + D[i * 4 + 1] * .59 + D[i * 4 + 2] * .11) / 255; I[i] = v; II[i] = v * v; IP[i] = v * al[i]; }
  const mi = kabur(I.slice(), w, h, r); kabur(II, w, h, r); kabur(IP, w, h, r); kabur(mp, w, h, r); const A = II, B = IP; for (let i = 0; i < N; i++) { const a = (IP[i] - mi[i] * mp[i]) / (II[i] - mi[i] * mi[i] + eps), b = mp[i] - a * mi[i]; A[i] = a; B[i] = b; } kabur(A, w, h, r); kabur(B, w, h, r);
  for (let i = 0; i < N; i++) { const t = al[i]; if (t <= .004 || t >= .996) continue; mp[i] = jepit(A[i] * I[i] + B[i], 0, 1); const u = Math.min(1, Math.min(t, 1 - t) * 5); al[i] = t + (mp[i] - t) * u * .8; } return al;
}
/** Baca cahaya di wajah: seberapa perlu diterangkan, dan titik gelap-terangnya. */
function bacaCahaya(D, al, w, h, kotak) {
  const semua = new Uint32Array(256), muka = new Uint32Array(256), orang = new Uint32Array(256), lum = (i) => (D[i * 4] * 77 + D[i * 4 + 1] * 150 + D[i * 4 + 2] * 29) >> 8, pada = (H, p) => { let n = 0; for (const v of H) n += v; let z = n * p; for (let i = 0; i < 256; i++) if ((z -= H[i]) <= 0) return i; return 255; };
  for (let y = 0; y < h; y += 2) for (let x = 0; x < w; x += 2) { const i = y * w + x, l = lum(i); semua[l]++; if (al[i] > .95) { orang[l]++; if (kotak && x > kotak[0] && x < kotak[2] && y > kotak[1] && y < kotak[3]) muka[l]++; } }
  const m = Math.max(8, pada(kotak ? muka : orang, .5)), redup = pada(semua, .95) < 170, belakang = pada(semua, .75) > m * 1.7, kuat = redup || belakang ? .8 : .2, gm = m < 125 ? 1 + (Math.log(125 / 255) / Math.log(m / 255) - 1) * kuat : 1;
  return { gm: jepit(gm, .5, 1), lo: Math.min(28, pada(orang, .005)), hi: jepit(pada(orang, .998), 205, 255), gelap: gm < .86 };
}

export async function proses(src) {
  const f = await cariWajah(src), sw = src.width, sh = src.height; let x0 = 0, y0 = 0, x1 = sw, y1 = sh;
  if (f) { const cx = f.x + f.w / 2; x0 = jepit(cx - f.w * 2.7, 0, sw); x1 = jepit(cx + f.w * 2.7, 0, sw); y0 = jepit(f.y - f.h * 1.25, 0, sh); y1 = jepit(f.y + f.h * 3.9, 0, sh); }
  const k0 = Math.min(1, 1700 / Math.max(x1 - x0, y1 - y0)), w = Math.round((x1 - x0) * k0), h = Math.round((y1 - y0) * k0), asli = kanvas(w, h), g = asli.getContext('2d', { willReadFrequently: true }); g.imageSmoothingQuality = 'high'; g.drawImage(src, x0, y0, x1 - x0, y1 - y0, 0, 0, w, h);
  const dasar = await hitungAlfa(asli, 512, 896), { a, mw, mh } = dasar, n = mw * mh;
  // buang bercak yang tidak menyambung dengan orangnya
  const ikut = new Uint8Array(n), antre = [], tanam = (px, py) => { const i = jepit(Math.round(py), 0, mh - 1) * mw + jepit(Math.round(px), 0, mw - 1); if (!ikut[i] && a[i] > .5) { ikut[i] = 1; antre.push(i); } };
  if (f) for (const [u, v] of [[.5, .5], [.3, .4], [.7, .4], [.5, .8]]) tanam((f.x + f.w * u - x0) * k0 * mw / w, (f.y + f.h * v - y0) * k0 * mh / h); if (!antre.length) for (let i = 0; i < n; i++) if (a[i] > .9) { ikut[i] = 1; antre.push(i); }
  while (antre.length) { const i = antre.pop(), cx = i % mw; for (const j of [cx ? i - 1 : -1, cx < mw - 1 ? i + 1 : -1, i - mw, i + mw]) if (j >= 0 && j < n && !ikut[j] && a[j] > .12) { ikut[j] = 1; antre.push(j); } }
  for (let i = 0; i < n; i++) if (!ikut[i]) a[i] = 0;
  const al = besarkan(dasar, a, w, h), P = g.getImageData(0, 0, w, h), D = P.data, N = w * h, alfa = new Uint8ClampedArray(N);
  // putaran kedua khusus kepala dan bahu, supaya helai rambut terbaca lebih rinci
  if (f) {
    const q = (v, m) => Math.round(jepit(v, 0, m)), hx = q((f.x - f.w * .95 - x0) * k0, w), hy = q((f.y - f.h * .8 - y0) * k0, h), hw = q((f.x + f.w * 1.95 - x0) * k0, w) - hx, hh = q((f.y + f.h * 1.75 - y0) * k0, h) - hy;
    if (Math.min(hw, hh) > 200 && Math.min(hw, hh) * mw / w < 430) {
      const c = kanvas(hw, hh); c.getContext('2d').drawImage(asli, hx, hy, hw, hh, 0, 0, hw, hh); const dekat = await hitungAlfa(c, 576, 768), b = besarkan(dekat, dekat.a, hw, hh), lebur = Math.max(12, Math.min(hw, hh) * .12); let beda = 0, isi = 0; for (let y = 0; y < hh; y += 4) for (let x = 0; x < hw; x += 4) { beda += Math.abs(b[y * hw + x] - al[(y + hy) * w + x + hx]); isi++; }
      if (beda / isi < .12) for (let y = 0; y < hh; y++) for (let x = 0; x < hw; x++) { const i = (y + hy) * w + x + hx, u = jepit(Math.min(hx ? x : 1e9, hy ? y : 1e9, hx + hw < w ? hw - x : 1e9, hy + hh < h ? hh - y : 1e9) / lebur, 0, 1); al[i] += (Math.min(b[y * hw + x], al[i] < .004 && u < 1 ? 0 : 1) - al[i]) * u; }
    }
  }
  for (let i = 0; i < N; i++) al[i] = jepit((al[i] - .06) / .9, 0, 1);
  ikutiTepi(al, D, w, h, Math.max(2, Math.round(Math.max(w, h) / 260)), 4e-4); for (let i = 0; i < N; i++) { al[i] = jepit((al[i] - .05) / .91, 0, 1); alfa[i] = al[i] * 255; }
  // warna latar lama di tepi rambut diganti warna orangnya: F = I + a·(…) dari taksiran depan & belakang di sekitarnya
  const R = Math.max(4, Math.round(Math.max(w, h) / 90)), pw = al.map((v) => v ** 5), ba = kabur(pw.slice(), w, h, R), bb = kabur(al.map((v) => (1 - v) ** 3), w, h, R), bersih = new Uint8ClampedArray(D);
  for (let c = 0; c < 3; c++) { const F = new Float32Array(N), Z = new Float32Array(N); for (let i = 0; i < N; i++) { const v = D[i * 4 + c]; F[i] = v * pw[i]; Z[i] = v * (1 - al[i]) ** 3; } kabur(F, w, h, R); kabur(Z, w, h, R); for (let i = 0; i < N; i++) { const t = al[i]; if (t <= 0 || t >= .995) continue; const I = D[i * 4 + c], d = ba[i] > .002 ? F[i] / ba[i] : I, b = bb[i] > .002 ? Z[i] / bb[i] : I; bersih[i * 4 + c] = d + t * t * (I - t * d - (1 - t) * b); } }
  const muka = f && [f.x + f.w * .18, f.y + f.h * .2, f.x + f.w * .82, f.y + f.h * .9].map((v, i) => (v - (i % 2 ? y0 : x0)) * k0), cahaya = bacaCahaya(D, al, w, h, muka);
  // ukuran kepala: puncak rambut dari potongan, dagu dari kotak wajah
  let kepala = null; if (f) { const u = (v) => (v - x0) * k0, t = (v) => (v - y0) * k0, kiri = Math.round(jepit(u(f.x + f.w * .2), 0, w - 1)), kanan = Math.round(jepit(u(f.x + f.w * .8), 1, w)); let atas = t(f.y); cari: for (let y = 0; y < atas; y++) { let z = 0; for (let q = kiri; q < kanan; q++) z += alfa[y * w + q] > 140; if (z > (kanan - kiri) * .22) { atas = y; break cari; } } const m = f.m.map(([p, q]) => [u(p), t(q)]).sort((p, q) => p[0] - q[0]), sudut = Math.atan2(m[1][1] - m[0][1], m[1][0] - m[0][0]); kepala = { x: (m[0][0] + m[1][0]) / 2, atas, dagu: t(f.y + f.h), sudut: Math.abs(sudut) < .3 ? sudut : 0 }; }
  return { w, h, asli: D.slice ? new Uint8ClampedArray(D) : D, bersih, alfa, kepala, cahaya, skor: f ? { miring: Math.abs(kepala.sudut) * 57.3, tinggi: (f.h) * 1, terpotong: f.y - f.h * .35 < 0 } : null };
}
/** Pertajam gambar orang (kanvas tembus pandang) tanpa menyentuh tepinya. */
export function tajamkan(c, kuat = .5) {
  const w = c.width, h = c.height, g = c.getContext('2d'), I = g.getImageData(0, 0, w, h), d = I.data, s = new Uint8ClampedArray(d);
  for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { const o = (y * w + x) * 4; if (s[o + 3] < 250 || s[o - 1] < 250 || s[o + 7] < 250 || s[o - w * 4 + 3] < 250 || s[o + w * 4 + 3] < 250) continue; const L = (i) => s[i] * .3 + s[i + 1] * .59 + s[i + 2] * .11, b = L(o) * 4 - L(o - 4) - L(o + 4) - L(o - w * 4) - L(o + w * 4), v = jepit(Math.abs(b) < 5 ? 0 : b * kuat * .5, -26, 26); for (let k = 0; k < 3; k++) d[o + k] = s[o + k] + v; }
  g.putImageData(I, 0, 0); return c;
}
