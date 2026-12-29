// Hapus latar foto produk atau orang: putaran pertama mencari bendanya, putaran kedua merapikan tepinya dari dekat.
import { kanvas, jepit } from './mesin.js';
let W, nomor = 0; const tunggu = new Map(), N = 320;
const pekerja = () => { if (W) return W; W = new Worker(new URL('./pekerja.js', import.meta.url), { type: 'module' }); W.onmessage = ({ data }) => { const t = tunggu.get(data.id); tunggu.delete(data.id); data.galat ? t[1](Error(data.galat)) : t[0](data.a); }; W.onerror = (e) => { for (const t of tunggu.values()) t[1](Error(e.message || 'Mesin gagal dimuat')); tunggu.clear(); W = null; }; return W; };
async function peta(src, x, y, w, h) {
  const c = kanvas(N, N), g = c.getContext('2d', { willReadFrequently: true }); g.imageSmoothingQuality = 'high'; g.drawImage(src, x, y, w, h, 0, 0, N, N); const d = g.getImageData(0, 0, N, N), D = d.data, n = N * N, X = new Float32Array(n * 3); let mk = 1; for (let i = 0; i < n * 4; i++) if (i % 4 < 3 && D[i] > mk) mk = D[i];
  for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) X[k * n + i] = (D[i * 4 + k] / mk - [.485, .456, .406][k]) / [.229, .224, .225][k];
  const a = await new Promise((ya, tidak) => { tunggu.set(++nomor, [ya, tidak]); pekerja().postMessage({ id: nomor, x: X }, [X.buffer]); }); let lo = 1, hi = 0; for (const v of a) { if (v < lo) lo = v; if (v > hi) hi = v; }
  const r = new Float32Array(n); for (let i = 0; i < n; i++) r[i] = jepit(((a[i] - lo) / (hi - lo || 1) - .12) / .76, 0, 1); return r;
}
const kotakIsi = (a) => { let x0 = N, y0 = N, x1 = -1, y1 = -1; for (let i = 0; i < a.length; i++) if (a[i] > .35) { const x = i % N, y = (i - x) / N; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; } return x1 < 0 ? null : [x0 / N, y0 / N, (x1 + 1) / N, (y1 + 1) / N]; };
/** Kembalikan kanvas berlatar tembus pandang yang sudah dipangkas pas ke bendanya. */
export async function hapusLatar(src) {
  const w = src.naturalWidth || src.width, h = src.naturalHeight || src.height, k1 = kotakIsi(await peta(src, 0, 0, w, h)); if (!k1) throw Error('Bendanya tidak ketemu. Coba foto lain yang latarnya lebih polos.');
  const p = .07, x0 = Math.floor(jepit(k1[0] - p, 0, 1) * w), y0 = Math.floor(jepit(k1[1] - p, 0, 1) * h), x1 = Math.ceil(jepit(k1[2] + p, 0, 1) * w), y1 = Math.ceil(jepit(k1[3] + p, 0, 1) * h), sw = x1 - x0, sh = y1 - y0, a = await peta(src, x0, y0, sw, sh), k2 = kotakIsi(a) || [0, 0, 1, 1];
  const t = kanvas(N, N), tg = t.getContext('2d'), d = tg.createImageData(N, N); for (let i = 0; i < a.length; i++) d.data[i * 4 + 3] = a[i] * 255; tg.putImageData(d, 0, 0);
  const u = Math.min(1, 1500 / Math.max(sw, sh)), c = kanvas(sw * u, sh * u), g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(src, x0, y0, sw, sh, 0, 0, c.width, c.height); g.globalCompositeOperation = 'destination-in'; g.drawImage(t, 0, 0, c.width, c.height);
  const m = .012, X = jepit(k2[0] - m, 0, 1) * c.width, Y = jepit(k2[1] - m, 0, 1) * c.height, R = kanvas((jepit(k2[2] + m, 0, 1)) * c.width - X, jepit(k2[3] + m, 0, 1) * c.height - Y); R.getContext('2d').drawImage(c, -X, -Y); return R;
}
