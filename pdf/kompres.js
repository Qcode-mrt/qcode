// Memperkecil PDF: foto di dalamnya disusun ulang, tulisannya tetap tulisan. Kalau masih kebesaran, halaman dijadikan gambar.
import { pdflib, buka, ubah, kanvas, jpg, buang, gambarHalaman, jeda } from './inti.js';
export const TINGKAT = { ringan: { n: 'Ringan', k: 'Paling jernih', dpi: 200, mutu: .8 }, sedang: { n: 'Sedang', k: 'Pas untuk dikirim', dpi: 140, mutu: .64 }, kuat: { n: 'Kuat', k: 'Paling kecil', dpi: 96, mutu: .46 } };
/** Data gambar mentah (tanpa JPEG) menjadi piksel RGBA; hanya 8 bit abu atau RGB. */
function mentah(L, s, w, t, n) {
  const d = s.dict, P = d.lookup(L.PDFName.of('DecodeParms')), prediksi = P instanceof L.PDFDict ? P.lookup(L.PDFName.of('Predictor'))?.asNumber?.() ?? 1 : 1; let b = L.decodePDFRawStream(s).decode(); const baris = w * n; if (prediksi === 2) return null;
  if (prediksi >= 10) { const o = new Uint8Array(baris * t); for (let y = 0, p = 0; y < t; y++) { const f = b[p++]; for (let x = 0; x < baris; x++, p++) { const i = y * baris + x, A = x >= n ? o[i - n] : 0, B = y ? o[i - baris] : 0, C = x >= n && y ? o[i - baris - n] : 0; let q = 0; if (f === 1) q = A; else if (f === 2) q = B; else if (f === 3) q = (A + B) >> 1; else if (f === 4) { const e = A + B - C, a = Math.abs(e - A), c = Math.abs(e - B), k = Math.abs(e - C); q = a <= c && a <= k ? A : c <= k ? B : C; } o[i] = b[p] + q; } } b = o; }
  if (b.length < baris * t) return null; const o = new Uint8ClampedArray(w * t * 4); for (let i = 0, j = 0; i < w * t; i++, j += n) { o[i * 4] = b[j]; o[i * 4 + 1] = b[n === 3 ? j + 1 : j]; o[i * 4 + 2] = b[n === 3 ? j + 2 : j]; o[i * 4 + 3] = 255; } return new ImageData(o, w, t);
}
/** Menyusun ulang tiap foto di dalam PDF. */
async function rapikanFoto(b, { dpi, mutu }, lapor) {
  const L = await pdflib(), N = (x) => L.PDFName.of(x), dok = await ubah(b), panjang = Math.max(...dok.getPages().map((p) => Math.max(p.getWidth(), p.getHeight()))), maks = Math.max(200, panjang / 72 * dpi), semua = dok.context.enumerateIndirectObjects().filter(([, o]) => o instanceof L.PDFRawStream && o.dict.lookup(N('Subtype')) === N('Image')); let i = 0;
  for (const [ref, s] of semua) {
    lapor?.(++i / semua.length); await jeda(); const d = s.dict, w = d.lookup(N('Width'))?.asNumber?.(), t = d.lookup(N('Height'))?.asNumber?.(); if (!w || !t || w * t < 4000 || d.has(N('Decode')) || String(d.lookup(N('ImageMask'))) === 'true') continue;
    let cs = d.lookup(N('ColorSpace')), n = cs === N('DeviceRGB') ? 3 : cs === N('DeviceGray') ? 1 : 0; if (cs instanceof L.PDFArray && cs.lookup(0) === N('ICCBased')) n = cs.lookup(1).dict.lookup(N('N'))?.asNumber?.() || 0; else if (cs instanceof L.PDFArray && /Cal(RGB|Gray)/.test(String(cs.lookup(0)))) n = /RGB/.test(String(cs.lookup(0))) ? 3 : 1; if (n !== 1 && n !== 3) continue;
    let f = d.lookup(N('Filter')); if (f instanceof L.PDFArray) { if (f.size() !== 1) continue; f = f.lookup(0); } let im;
    try { if (f === N('DCTDecode')) im = await createImageBitmap(new Blob([s.contents], { type: 'image/jpeg' }), { imageOrientation: 'none' }).catch(() => createImageBitmap(new Blob([s.contents], { type: 'image/jpeg' }))); else if (f === N('FlateDecode') && d.lookup(N('BitsPerComponent'))?.asNumber?.() === 8) { const x = mentah(L, s, w, t, n); im = x && await createImageBitmap(x); } if (!im) continue;
      const k = Math.min(1, maks / Math.max(w, t)), c = kanvas(w * k, t * k), g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(im, 0, 0, c.width, c.height); im.close?.(); const j = await jpg(c, mutu); if (j.length < s.contents.length * .95) { const e = d.clone(dok.context); for (const [a, v] of [['Width', c.width], ['Height', c.height], ['ColorSpace', 'DeviceRGB'], ['BitsPerComponent', 8], ['Filter', 'DCTDecode']]) e.set(N(a), typeof v === 'number' ? L.PDFNumber.of(v) : N(v)); e.delete(N('DecodeParms')); e.set(N('Length'), L.PDFNumber.of(j.length)); dok.context.assign(ref, L.PDFRawStream.of(e, j)); } buang(c);
    } catch (e) { console.warn('foto dilewati', e); }
  } return dok.save({ useObjectStreams: true });
}
/** Setiap halaman jadi satu gambar. Untuk hasil pindaian atau saat harus sangat kecil. */
async function jadiGambar(b, dpi, mutu, lapor) {
  const L = await pdflib(), asal = await buka(b), dok = await L.PDFDocument.create(); for (let i = 1; i <= asal.numPages; i++) { lapor?.(i / asal.numPages); const h = await asal.getPage(i), v = h.getViewport({ scale: 1 }), c = await gambarHalaman(h, dpi), im = await dok.embedJpg(await jpg(c, mutu)); dok.addPage([v.width, v.height]).drawImage(im, { x: 0, y: 0, width: v.width, height: v.height }); buang(c); h.cleanup(); } asal.destroy(); return dok.save();
}
/** @returns {{isi:Uint8Array, gambar:boolean, cukup:boolean}} */
export async function kompres(b, { tingkat = 'sedang', maks = 0 }, lapor = () => {}) {
  if (!maks) { const h = await rapikanFoto(b, TINGKAT[tingkat], (x) => lapor(x, 'Merapikan foto')); return { isi: h.length < b.length ? h : b, gambar: false, cukup: true }; }
  if (b.length <= maks) return { isi: b, gambar: false, cukup: true }; let kecil = b, k = 0;
  for (const t of Object.values(TINGKAT)) { k++; const h = await rapikanFoto(b, t, (x) => lapor(x, `Merapikan foto, percobaan ${k}`)); if (h.length < kecil.length) kecil = h; if (h.length <= maks) return { isi: h, gambar: false, cukup: true }; }
  let gb = false; for (const [dpi, m] of [[150, .6], [120, .5], [100, .42], [84, .36], [70, .3]]) { const h = await jadiGambar(b, dpi, m, (x) => lapor(x, `Memadatkan halaman, ${dpi} titik`)); if (h.length < kecil.length) { kecil = h; gb = true; } if (h.length <= maks) return { isi: h, gambar: true, cukup: true }; } return { isi: kecil, gambar: gb, cukup: false };
}
