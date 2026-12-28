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

export async function proses(src) {
  const f = await cariWajah(src), sw = src.width, sh = src.height; let x0 = 0, y0 = 0, x1 = sw, y1 = sh;
  if (f) { const cx = f.x + f.w / 2; x0 = jepit(cx - f.w * 2.7, 0, sw); x1 = jepit(cx + f.w * 2.7, 0, sw); y0 = jepit(f.y - f.h * 1.25, 0, sh); y1 = jepit(f.y + f.h * 3.9, 0, sh); }
  const k0 = Math.min(1, 1700 / Math.max(x1 - x0, y1 - y0)), w = Math.round((x1 - x0) * k0), h = Math.round((y1 - y0) * k0), asli = kanvas(w, h), g = asli.getContext('2d', { willReadFrequently: true }); g.imageSmoothingQuality = 'high'; g.drawImage(src, x0, y0, x1 - x0, y1 - y0, 0, 0, w, h);
  const kk = Math.min(512 / Math.min(w, h), 896 / Math.max(w, h)), mw = Math.max(1, Math.round(w * kk / 32)) * 32, mh = Math.max(1, Math.round(h * kk / 32)) * 32, kecil = kanvas(mw, mh), kg = kecil.getContext('2d', { willReadFrequently: true }); kg.imageSmoothingQuality = 'high'; kg.drawImage(asli, 0, 0, mw, mh);
  const x = masukan(kecil, mw, mh, (v) => v / 127.5 - 1), r = await suruh('potong', { x, w: mw, h: mh }, [x.buffer]), a = Object.values(r)[0], n = mw * mh;
  // buang bercak yang tidak menyambung dengan orangnya
  const ikut = new Uint8Array(n), antre = [], tanam = (px, py) => { const i = jepit(Math.round(py), 0, mh - 1) * mw + jepit(Math.round(px), 0, mw - 1); if (!ikut[i] && a[i] > .5) { ikut[i] = 1; antre.push(i); } };
  if (f) for (const [u, v] of [[.5, .5], [.3, .4], [.7, .4], [.5, .8]]) tanam((f.x + f.w * u - x0) * k0 * mw / w, (f.y + f.h * v - y0) * k0 * mh / h); if (!antre.length) for (let i = 0; i < n; i++) if (a[i] > .9) { ikut[i] = 1; antre.push(i); }
  while (antre.length) { const i = antre.pop(), cx = i % mw; for (const j of [cx ? i - 1 : -1, cx < mw - 1 ? i + 1 : -1, i - mw, i + mw]) if (j >= 0 && j < n && !ikut[j] && a[j] > .12) { ikut[j] = 1; antre.push(j); } }
  const md = kg.createImageData(mw, mh); for (let i = 0; i < n; i++) { md.data[i * 4 + 3] = ikut[i] ? Math.round(jepit((a[i] - .1) / .84, 0, 1) * 255) : 0; } kg.putImageData(md, 0, 0);
  const bc = kanvas(w, h), bg = bc.getContext('2d', { willReadFrequently: true }); bg.imageSmoothingQuality = 'high'; bg.drawImage(kecil, 0, 0, w, h);
  const A = bg.getImageData(0, 0, w, h).data, P = g.getImageData(0, 0, w, h), D = P.data, N = w * h, alfa = new Uint8ClampedArray(N), al = new Float32Array(N); for (let i = 0; i < N; i++) { alfa[i] = A[i * 4 + 3]; al[i] = alfa[i] / 255; }
  // warna latar lama di tepi rambut diganti warna orangnya: F = I + a·(…) dari taksiran depan & belakang di sekitarnya
  const R = Math.max(4, Math.round(Math.max(w, h) / 90)), pw = al.map((v) => v ** 5), ba = kabur(pw.slice(), w, h, R), bb = kabur(al.map((v) => (1 - v) ** 3), w, h, R), bersih = new Uint8ClampedArray(D);
  for (let c = 0; c < 3; c++) { const F = new Float32Array(N), Z = new Float32Array(N); for (let i = 0; i < N; i++) { const v = D[i * 4 + c]; F[i] = v * pw[i]; Z[i] = v * (1 - al[i]) ** 3; } kabur(F, w, h, R); kabur(Z, w, h, R); for (let i = 0; i < N; i++) { const t = al[i]; if (t <= 0 || t >= .995) continue; const I = D[i * 4 + c], d = ba[i] > .002 ? F[i] / ba[i] : I, b = bb[i] > .002 ? Z[i] / bb[i] : I; bersih[i * 4 + c] = d + t * t * (I - t * d - (1 - t) * b); } }
  // ukuran kepala: puncak rambut dari potongan, dagu dari kotak wajah
  let kepala = null; if (f) { const u = (v) => (v - x0) * k0, t = (v) => (v - y0) * k0, kiri = Math.round(jepit(u(f.x + f.w * .2), 0, w - 1)), kanan = Math.round(jepit(u(f.x + f.w * .8), 1, w)); let atas = t(f.y); cari: for (let y = 0; y < atas; y++) { let z = 0; for (let q = kiri; q < kanan; q++) z += alfa[y * w + q] > 140; if (z > (kanan - kiri) * .22) { atas = y; break cari; } } const m = f.m.map(([p, q]) => [u(p), t(q)]).sort((p, q) => p[0] - q[0]), sudut = Math.atan2(m[1][1] - m[0][1], m[1][0] - m[0][0]); kepala = { x: (m[0][0] + m[1][0]) / 2, atas, dagu: t(f.y + f.h), sudut: Math.abs(sudut) < .3 ? sudut : 0 }; }
  return { w, h, asli: D.slice ? new Uint8ClampedArray(D) : D, bersih, alfa, kepala };
}
