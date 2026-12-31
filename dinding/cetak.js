// Menata kartu di kertas A4 siap cetak, plus lembar panduan menempel.
import { q, svg, garis, tx, K, G, ulang } from '../kreasi/alat.js';
import { isiKartu } from './kartu.js';
export const UKURAN = { k9: ['6 × 8,5 cm', '9 per lembar'], k4: ['9,5 × 13,3 cm', '4 per lembar'], k1: ['19 × 26,6 cm', '1 per lembar'], k0: ['36 × 50 cm', '4 lembar disambung'] };
const UK = { k9: [3, 3, 61, 85.4], k4: [2, 2, 95, 133], k1: [1, 1, 190, 266] }, A4 = [210, 297], kecil = (s) => tx(105, 294.4, s, 3, { b: 500, c: '#777' });
const sel = (k, tema, x, y, w, h) => `<svg x="${q(x)}" y="${q(y)}" width="${q(w)}" height="${q(h)}" viewBox="0 0 100 140">${isiKartu(k, tema)}</svg>`;
/** Susunan dinding: huruf 1 = ada kartu. */
export const SUSUN = {
  hati: { n: 'Hati besar', r: ['0110110', '1111111', '1111111', '0111110', '0011100', '0001000'] }, hatikecil: { n: 'Hati kecil', r: ['11011', '11111', '11111', '01110', '00100'] },
  kotak: { n: 'Kotak', r: ['1111', '1111', '1111', '1111'] }, sembilan: { n: 'Sembilan', r: ['111', '111', '111'] }, panjang: { n: 'Memanjang', r: ['111111', '111111', '111111'] },
  wajik: { n: 'Wajik', r: ['00100', '01110', '11111', '01110', '00100'] }, tangga: { n: 'Tangga', r: ['00011', '00111', '01111', '11111'] }, miring: { n: 'Acak miring', r: ['1111', '1111', '1111'], m: 1 }, dua: { n: 'Selang-seling', r: ['111111', '111111'], s: 1 },
};
/** Letak tiap kartu dalam persen dinding. */
export function letakan(id) {
  const S = SUSUN[id] || SUSUN.hati, kol = S.r[0].length, sela = S.m ? .3 : S.s ? .14 : .05, cw = 1, ch = 1.4, L = kol * (cw + sela) - sela, T = S.r.length * (ch + sela) - sela + (S.s ? .5 : 0), pad = .55, W = L + pad * 2, H = T + pad * 2, o = [];
  S.r.forEach((r, j) => [...r].forEach((c, i) => { if (c === '1') { const n = o.length, a = S.m ? Math.sin(n * 12.9) : 0; o.push({ x: (pad + i * (cw + sela) + a * .08) / W * 100, y: (pad + j * (ch + sela) + (S.s && i % 2 ? .5 : 0) + (S.m ? Math.cos(n * 7.7) * .1 : 0)) / H * 100, w: cw / W * 100, r: a * 7 }); } }));
  return { o, rasio: W / H, W, H };
}
export function gambarDinding(kartu, tema, susun, latar, nomor) {
  const { o, W, H } = letakan(susun), s = 100, w = W * s, h = H * s; const isi = o.map((k, i) => { const x = k.x / 100 * w, y = k.y / 100 * h; return G(`rotate(${q(k.r)} ${q(x + 50)} ${q(y + 70)})`, K(x + 1.5, y + 2.5, 100, 140, '#000', 1, 'opacity=".16"') + sel(kartu[i], tema, x, y, 100, 140) + (nomor ? `<circle cx="${q(x + 50)}" cy="${q(y + 70)}" r="17" fill="#fff" opacity=".9"/>` + tx(x + 50, y + 78, String(i + 1), 24) : '')); }).join('');
  return { w, h, isi: K(0, 0, w, h, latar) + isi };
}
const potongan = (x, y, w, h) => garis(`M${x - 4} ${y}H${x - 1}M${x} ${y - 4}V${y - 1}M${x + w + 1} ${y}H${x + w + 4}M${x + w} ${y - 4}V${y - 1}M${x - 4} ${y + h}H${x - 1}M${x} ${y + h + 1}V${y + h + 4}M${x + w + 1} ${y + h}H${x + w + 4}M${x + w} ${y + h + 1}V${y + h + 4}`, '#999', .25);
/** kartu = daftar kartu; panduan = { susun, latar } menambah satu lembar cara menempel. */
export function lembar(kartu, tema, uk, panduan) {
  if (uk === 'k0') { const L = 360, T = 504, hal = kartu.flatMap((k) => [0, 1, 2, 3].map((n) => { const x = n % 2, y = n >> 1, vw = 190, vh = 262; return svg(210, 297, A4, `<svg x="10" y="14" width="${vw}" height="${vh}" viewBox="${x * 170} ${y * 242} ${vw} ${vh}">${sel(k, tema, 0, 0, L, T)}</svg>${potongan(10, 14, vw, vh)}${kecil(`Bagian ${n + 1} dari 4: ${y ? 'bawah' : 'atas'} ${x ? 'kanan' : 'kiri'}. Tumpuk 2 cm di sambungan.`)}`); })); return { mm: A4, hal }; }
  const [kol, brs, w, h] = UK[uk] || UK.k4, n = kol * brs, sl = 1.5, x0 = (210 - kol * w - (kol - 1) * sl) / 2, y0 = (290 - brs * h - (brs - 1) * sl) / 2, isi = kartu.length === 1 ? Array(n).fill(kartu[0]) : kartu, hal = [];
  for (let i = 0; i < isi.length; i += n) hal.push(svg(210, 297, A4, isi.slice(i, i + n).map((k, j) => { const x = x0 + (j % kol) * (w + sl), y = y0 + Math.floor(j / kol) * (h + sl); return sel(k, tema, x, y, w, h) + potongan(x, y, w, h); }).join('') + (kartu.length > 1 ? kecil(`Kartu ${i + 1} sampai ${Math.min(i + n, isi.length)}, urut kiri ke kanan`) : '')));
  if (panduan) { const D = gambarDinding(kartu, tema, panduan.susun, panduan.latar, 1), s = Math.min(186 / D.w, 226 / D.h), pw = D.w * s, W1 = letakan(panduan.susun), cm = (x) => Math.round(x * w / 10); hal.push(svg(210, 297, A4, tx(105, 22, 'Cara menempel', 9) + tx(105, 31, `Ikuti nomornya. Butuh dinding kira-kira ${cm(W1.W)} × ${cm(W1.H)} cm.`, 5, { b: 500, c: '#555' }) + `<svg x="${q((210 - pw) / 2)}" y="40" width="${q(pw)}" height="${q(D.h * s)}" viewBox="0 0 ${q(D.w)} ${q(D.h)}">${D.isi}</svg>`)); }
  return { mm: A4, hal };
}
