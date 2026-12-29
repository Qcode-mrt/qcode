// Ukuran pas foto, penyusunan di kertas, dan pembuatan berkas JPG / PDF 300 dpi.
import { kanvas } from './potong.js';
export const UKURAN = { '2x3': { n: '2 × 3', mm: [20, 30], kepala: .58, atas: .09 }, '3x4': { n: '3 × 4', mm: [30, 40], kepala: .58, atas: .09 }, '4x6': { n: '4 × 6', mm: [40, 60], kepala: .54, atas: .1 }, '35x45': { n: '3,5 × 4,5', mm: [35, 45], kepala: .72, atas: .08, ket: 'visa' }, '5x5': { n: '5 × 5', mm: [51, 51], kepala: .6, atas: .1, ket: 'visa AS' } };
export const KERTAS = { '4r': { n: 'Kertas foto 4R', mm: [102, 152] }, a4: { n: 'A4', mm: [210, 297] }, a5: { n: 'A5', mm: [148, 210] }, a6: { n: 'A6', mm: [105, 148] } };
export const px = (mm, dpi = 300) => Math.round(mm / 25.4 * dpi);
const TEPI = 3, SELA = 2;
/** Susun per baris, dari yang paling tinggi. Hasil: daftar halaman berisi {id, x, y} dalam mm. */
export function susun(jumlah, kertas) {
  const [W, H] = KERTAS[kertas].mm, isi = Object.entries(jumlah).flatMap(([id, n]) => Array(n).fill(id)).sort((a, b) => UKURAN[b].mm[1] - UKURAN[a].mm[1] || UKURAN[b].mm[0] - UKURAN[a].mm[0]), hal = [];
  for (const id of isi) { const [w, h] = UKURAN[id].mm; let taruh = false; for (const p of hal) { for (const b of p.baris) if (h <= b.h && b.x + w <= W - TEPI + .01) { p.isi.push({ id, x: b.x, y: b.y }); b.x += w + SELA; taruh = true; break; } if (!taruh && p.y + h <= H - TEPI + .01) { p.baris.push({ y: p.y, h, x: TEPI + w + SELA }); p.isi.push({ id, x: TEPI, y: p.y }); p.y += h + SELA; taruh = true; } if (taruh) break; } if (!taruh) hal.push({ y: TEPI + h + SELA, baris: [{ y: TEPI, h, x: TEPI + w + SELA }], isi: [{ id, x: TEPI, y: TEPI }] }); }
  for (const p of hal) { const mx = Math.max(...p.baris.map((b) => b.x - SELA)), my = p.y - SELA, dx = (W - TEPI - mx) / 2, dy = (H - TEPI - my) / 2; p.isi.forEach((q) => { q.x += dx; q.y += dy; }); }   // tengahkan
  return hal.map((p) => p.isi);
}
export const muat = (id, kertas) => { const [W, H] = KERTAS[kertas].mm, [w, h] = UKURAN[id].mm, n = (P, u) => Math.floor((P - 2 * TEPI + SELA + .01) / (u + SELA)); return n(W, w) * n(H, h); };
export function gambarLembar(isi, kertas, foto, dpi = 300, garis = true) { const [W, H] = KERTAS[kertas].mm, c = kanvas(px(W, dpi), px(H, dpi)), g = c.getContext('2d'), k = dpi / 25.4; g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.strokeStyle = '#b9b9b9'; g.lineWidth = Math.max(1, .15 * k); for (const q of isi) { const [w, h] = UKURAN[q.id].mm; g.drawImage(foto(q.id), q.x * k, q.y * k, w * k, h * k); if (garis) g.strokeRect(q.x * k, q.y * k, w * k, h * k); } return c; }

const blob = (c, q) => new Promise((r, j) => c.toBlob((b) => b ? r(b) : j(Error('gagal')), 'image/jpeg', q));
async function dpi300(b, d = 300) { const u = new Uint8Array(await b.arrayBuffer()); if (u[2] === 0xff && u[3] === 0xe0) { u[13] = 1; u[14] = d >> 8; u[15] = d & 255; u[16] = d >> 8; u[17] = d & 255; } return new Blob([u], { type: 'image/jpeg' }); }   // supaya ukuran cetaknya benar
export async function jpg(c, maksKB, d = 300) {
  if (!maksKB) return dpi300(await blob(c, .95), d); let k = c;
  for (let i = 0; i < 6; i++) { let lo = .3, hi = .96, baik = null; for (let j = 0; j < 7; j++) { const q = (lo + hi) / 2, b = await blob(k, q); if (b.size <= maksKB * 1024) { baik = b; lo = q; } else hi = q; } if (baik) return dpi300(baik, Math.round(d * k.width / c.width)); const n = kanvas(k.width * .8, k.height * .8); n.getContext('2d').drawImage(k, 0, 0, n.width, n.height); k = n; }
  return dpi300(await blob(k, .3), Math.round(d * k.width / c.width));
}
export async function pdf(daftar, kertas) {
  const [mw, mh] = KERTAS[kertas].mm.map((x) => (x / 25.4 * 72).toFixed(2)), E = new TextEncoder(), bagian = [], letak = []; let n = 0; const t = (x) => { const b = typeof x === 'string' ? E.encode(x) : x; bagian.push(b); n += b.length; }, o = (i, x) => { letak[i] = n; t(`${i} 0 obj\n${x}`); };
  t('%PDF-1.4\n'); o(1, '<</Type/Catalog/Pages 2 0 R/ViewerPreferences<</PrintScaling/None>>>>\nendobj\n'); o(2, `<</Type/Pages/Count ${daftar.length}/Kids[${daftar.map((_, i) => `${3 + i * 3} 0 R`).join(' ')}]>>\nendobj\n`);
  for (const [i, c] of daftar.entries()) { const a = 3 + i * 3, j = new Uint8Array(await (await blob(c, .95)).arrayBuffer()), s = `q ${mw} 0 0 ${mh} 0 0 cm /G Do Q`; o(a, `<</Type/Page/Parent 2 0 R/MediaBox[0 0 ${mw} ${mh}]/Resources<</XObject<</G ${a + 1} 0 R>>>>/Contents ${a + 2} 0 R>>\nendobj\n`); o(a + 1, `<</Type/XObject/Subtype/Image/Width ${c.width}/Height ${c.height}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${j.length}>>\nstream\n`); t(j); t('\nendstream\nendobj\n'); o(a + 2, `<</Length ${s.length}>>\nstream\n${s}\nendstream\nendobj\n`); }
  const x = n; t(`xref\n0 ${letak.length}\n0000000000 65535 f \n${letak.slice(1).map((v) => `${String(v).padStart(10, '0')} 00000 n \n`).join('')}trailer\n<</Size ${letak.length}/Root 1 0 R>>\nstartxref\n${x}\n%%EOF`); return new Blob(bagian, { type: 'application/pdf' });
}
