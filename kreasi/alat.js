// Alat gambar bersama untuk stiker dinding dan buku.
import { isi, tempel } from '../belajar/gambar.js';
export const T = '#1a1a1a', L = 794, A = 1123;
export const aman = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
export const q = (x) => Math.round(x * 100) / 100, ulang = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
let no = 0; export const nomor = () => `k${++no}`;
/** Acak yang hasilnya selalu sama untuk benih yang sama. */
export const dadu = (b) => { let s = [...String(b)].reduce((a, c) => Math.imul(a ^ c.charCodeAt(0), 16777619) >>> 0, 2166136261); return (a = 0, z = 1) => { s = Math.imul(s ^ s >>> 15, 2246822507) + 0x6d2b79f5 >>> 0; return a + (z - a) * ((s ^ s >>> 13) >>> 0) / 4294967296; }; };
export const P = (d, f, x = '') => `<path d="${d}" fill="${f}" ${x}/>`;
export const garis = (d, w, t = 3, x = '') => `<path d="${d}" fill="none" stroke="${w}" stroke-width="${t}" stroke-linecap="round" stroke-linejoin="round" ${x}/>`;
export const B = (x, y, r, f, z = '') => `<circle cx="${q(x)}" cy="${q(y)}" r="${q(r)}" fill="${f}" ${z}/>`;
export const K = (x, y, w, h, f, r = 0, z = '') => `<rect x="${q(x)}" y="${q(y)}" width="${q(w)}" height="${q(h)}" rx="${r}" fill="${f}" ${z}/>`;
export const G = (t, s) => `<g transform="${t}">${s}</g>`;
const kanvas = document.createElement('canvas').getContext('2d');
export const lebar = (s, uk, f = 'Fredoka', b = 600) => { kanvas.font = `${b} 100px "${f}"`; return kanvas.measureText(s).width * uk / 100; };
export const pas = (s, uk, maks, f, b) => Math.min(uk, uk * maks / Math.max(1, lebar(s, uk, f, b)));
export const tx = (x, y, s, uk, o = {}) => `<text x="${q(x)}" y="${q(y)}" font-family="${o.f || 'Fredoka'}" font-weight="${o.b || 600}" font-size="${q(uk)}" text-anchor="${o.a || 'middle'}" fill="${o.c || T}" ${o.x || ''}>${aman(s)}</text>`;
/** Pecah tulisan jadi beberapa baris yang paling pas mengisi kotak. */
export function susunTeks(s, w, h, f, b, maks = 260, rapat = 1.12) {
  const kata = s.trim().split(/\s+/); let baik = { uk: 0, baris: [s] };
  for (let n = 1; n <= Math.min(6, kata.length); n++) { // coba 1–6 baris, pilih yang hurufnya paling besar
    const target = kata.join(' ').length / n, baris = ['']; for (const k of kata) { const z = baris[baris.length - 1]; if (z && baris.length < n && z.length + k.length / 2 > target) baris.push(k); else baris[baris.length - 1] = z ? `${z} ${k}` : k; }
    const uk = Math.min(maks, h / (baris.length * rapat), ...baris.map((x) => pas(x, 400, w, f, b))); if (uk > baik.uk) baik = { uk, baris };
  }
  return baik;
}
export const blok = (s, cx, cy, w, h, o = {}) => { const { uk, baris } = susunTeks(s, w, h, o.f, o.b, o.maks, o.rapat), j = uk * (o.rapat || 1.12); return baris.map((x, i) => tx(cx, cy + uk * .34 + (i - (baris.length - 1) / 2) * j, x, uk, o)).join(''); };

/* Bayangan gambar yang ditebalkan: jadi tepi putih dan garis gunting yang mengikuti bentuk */
const tebalkan = (id, t, w) => isi(id, 'siluet').replace(/stroke-width="([^"]*)"/g, (_, v) => { const m = /^~(l?)([\d.]+)~$/.exec(v); return `stroke-width="${m ? m[1] ? +m[2] + t : q((4.6 + t) / m[2]) : (parseFloat(v) || 0) + t}"`; }).replace(/#3a3a3a|#fff\b/g, w).replace(/fill="none"(?=[^>]*stroke-dasharray)/g, 'fill="none" opacity="0"');
export const tepi = (id, x, y, s, t, w) => `<g transform="translate(${q(x)} ${q(y)}) scale(${q(s / 200 * 100) / 100})" stroke="${w}" stroke-width="${4.6 + t}" stroke-linecap="round" stroke-linejoin="round">${tebalkan(id, t, w)}</g>`;
/** Satu stiker: garis gunting abu-abu, tepi putih, lalu gambarnya. mm tepi dihitung dari ukuran s. */
export const stikerGambar = (id, x, y, s, tebal = 4) => { const t = 4400 / s + 3; return tepi(id, x, y, s, t + 620 / s, '#b9b9c4') + tepi(id, x, y, s, t, '#ffffff') + tempel(id, x, y, s, 'warna', tebal); };
export const gambar = (id, x, y, s, gaya = 'warna', t = 4.6) => tempel(id, x, y, s, gaya, t);
export const bintang = (x, y, r, f, z = '') => P(`M${ulang(10, (i) => { const a = -Math.PI / 2 + i * Math.PI / 5, u = i % 2 ? r * .46 : r; return `${i ? 'L' : ''}${q(x + Math.cos(a) * u)} ${q(y + Math.sin(a) * u)}`; })}Z`, f, z);
export const hati = (x, y, s, f, z = '') => P(`M${x} ${q(y + s)}C${q(x - 1.7 * s)} ${q(y - .1 * s)} ${q(x - s)} ${q(y - 1.2 * s)} ${x} ${q(y - .35 * s)}C${q(x + s)} ${q(y - 1.2 * s)} ${q(x + 1.7 * s)} ${q(y - .1 * s)} ${x} ${q(y + s)}Z`, f, z);
export const daun = (x, y, p, r, f, g) => G(`translate(${q(x)} ${q(y)}) rotate(${q(r)})`, P(`M0 0C${q(p * .2)} ${q(-p * .42)} ${q(p * .72)} ${q(-p * .4)} ${p} 0C${q(p * .72)} ${q(p * .4)} ${q(p * .2)} ${q(p * .42)} 0 0Z`, f) + (g ? garis(`M0 0H${q(p * .82)}`, g, Math.max(1, p * .03)) : ''));
export const bunga = (x, y, r, f, t, n = 6) => ulang(n, (i) => { const a = i / n * Math.PI * 2; return B(x + Math.cos(a) * r * .62, y + Math.sin(a) * r * .62, r * .44, f); }) + B(x, y, r * .34, t);
/** Daun monstera: bentuk hati dengan belahan di tepinya. */
export const monstera = (x, y, s, r, f, g) => { const d = []; for (let i = 0; i <= 180; i++) { const a = -Math.PI + i / 180 * Math.PI * 2, dasar = 1 - .34 * Math.cos(a) * Math.cos(a) + .3 * Math.cos(a) - (Math.abs(a) > 2.75 ? (Math.abs(a) - 2.75) * 1.5 : 0), sela = [.55, 1, 1.45, 1.9].reduce((m, z) => Math.min(m, 1 - .52 * Math.exp(-(((Math.abs(a) - z) / .055) ** 2))), 1), R = s * dasar * sela; d.push(`${i ? 'L' : 'M'}${q(Math.cos(a) * R + s * .3)} ${q(Math.sin(a) * R)}`); } return G(`translate(${q(x)} ${q(y)}) rotate(${r})`, garis(`M${-s * .9} 0H0`, f, s * .05) + P(`${d.join('')}Z`, f, `stroke="${f}" stroke-width="${s * .03}" stroke-linejoin="round"`) + garis(`M${-s * .1} 0H${s * 1.1}M${s * .2} 0L${s * .5} ${-s * .5}M${s * .2} 0L${s * .5} ${s * .5}M${s * .55} 0L${s * .85} ${-s * .36}M${s * .55} 0L${s * .85} ${s * .36}`, g, s * .02)); };
export const svg = (w, h, mm, isinya, huruf = '') => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${mm[0]}mm" height="${mm[1]}mm">${huruf}<rect width="${w}" height="${h}" fill="#fff"/>${isinya}</svg>`;
