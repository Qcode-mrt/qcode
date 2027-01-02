// Satu kartu = latar + benda di atasnya. Semua benda punya letak tengah (x, y), lebar w, tinggi h, dan putaran r. Bidang 100 x 140.
import { tempel, NAMA } from '../belajar/gambar.js';
import { q, nomor, dadu, K, G, garis, aman, lebar } from '../kreasi/alat.js';
import { ADEGAN } from './adegan3.js';
import { hero, GENG } from './hero.js';
import { karakter, SIAP_KAR } from './karakter.js';
import { GAYA, RESEP, RESEP_P, panjang, KATA, susun, tebal } from './kata.js';
import { AYAT } from './ayat.js';
import { palet, warna } from './palet.js';
let foto = {}; export const pakaiFoto = (f) => { foto = f; };
const hex = (w) => [1, 3, 5].map((i) => parseInt(w.slice(i, i + 2), 16) / 255);
/** Saringan warna: foto jadi satu warna tema, dari gelap ke terang. */
const saring = (p) => { const id = nomor(), a = [p[4], p[3], p[2], p[1], p[0]].map(hex); return [`<filter id="${id}" color-interpolation-filters="sRGB" x="0" y="0" width="1" height="1"><feColorMatrix values=".3 .59 .11 0 0 .3 .59 .11 0 0 .3 .59 .11 0 0 0 0 0 1 0"/><feComponentTransfer>${['R', 'G', 'B'].map((c, i) => `<feFunc${c} type="table" tableValues="${a.map((x) => q(x[i])).join(' ')}"/>`).join('')}</feComponentTransfer></filter>`, `filter="url(#${id})"`]; };
/** Baris Arab: pecah sesuai lebar, tanpa mengubah satu huruf pun. */
function arab(teks, w, h) {
  const kata = teks.split(' '); let baik = { uk: 0 };
  for (let n = 1; n <= Math.min(7, kata.length); n++) { const pj = kata.map((k) => lebar(k, 100, 'Amiri', 400) + 24), t = pj.reduce((a, b) => a + b) / n, l = [[]]; let j = 0; kata.forEach((k, i) => { if (l[l.length - 1].length && l.length < n && j + pj[i] / 2 > t) { l.push([]); j = 0; } l[l.length - 1].push(k); j += pj[i]; }); const b = l.map((x) => x.join(' ')), uk = Math.min(h / (n * 1.85), ...b.map((x) => w / lebar(x, 100, 'Amiri', 400) * 100)); if (uk > baik.uk) baik = { uk, b }; }
  return baik;
}
const GAMBAR = {
  k: (o, p) => (GAYA[o.g] || GAYA.polos)[1](o.t || ' ', o.w, o.h, o.f, warna(o.c, p), warna(o.d, p)),
  g: (o) => tempel(o.id, -o.w / 2, -o.h / 2, o.w, 'warna', 4.6), c: (o) => G(`scale(${q(o.w / 200)}) translate(-100 -92)`, karakter(o.o)),
  h: (o) => G(`scale(${q(o.w / 200)}) translate(-100 -126)`, hero(o.o)),
  a: (o, p) => { const [, ar, id, sb] = AYAT[o.i], c = warna(o.c, p), hA = o.arti ? o.h * .56 : o.h * .86, S = arab(ar, o.w, hA), n = S.b.length; let y = -o.h / 2 + hA / 2; const s = S.b.map((x, i) => `<text x="0" y="${q(y + S.uk * .28 + (i - (n - 1) / 2) * S.uk * 1.85)}" font-family="Amiri" font-weight="400" font-size="${q(S.uk)}" text-anchor="middle" direction="rtl" xml:lang="ar" fill="${c}">${x}</text>`).join('');
    const bawah = -o.h / 2 + hA; if (!o.arti) return s + `<text y="${q(o.h / 2 - 1)}" font-family="${o.f}" font-weight="${tebal(o.f)}" font-size="4.2" text-anchor="middle" fill="${warna(o.d, p)}">${aman(sb)}</text>`;
    const T = susun(id, o.w * .96, o.h * .3, o.f, 1.24), uk = Math.min(T.uk, 6.8), m = T.baris.length * uk * 1.24; return s + garis(`M-9 ${q(bawah + 2)}H9`, warna(o.d, p), .7) + T.baris.map((x, i) => `<text y="${q(bawah + 6 + uk * .9 + i * uk * 1.24)}" font-family="${o.f}" font-weight="${tebal(o.f)}" font-size="${q(uk)}" text-anchor="middle" fill="${c}">${aman(x)}</text>`).join('') + `<text y="${q(bawah + 11.5 + m)}" font-family="${o.f}" font-weight="${tebal(o.f)}" font-size="4" text-anchor="middle" fill="${warna(o.d, p)}">${aman(sb)}</text>`; },
  f: (o, p) => { const f = foto[o.id]; if (!f) return K(-o.w / 2, -o.h / 2, o.w, o.h, p[1]); const id = nomor(), k = Math.max(o.w / f.w, o.h / f.h) * (o.z || 1), fw = f.w * k, fh = f.h * k, [d, s] = o.s === 'asli' ? ['', ''] : saring(p), t = o.b === 'polaroid' ? 1 : 0; return (t ? K(-o.w / 2 - 3, -o.h / 2 - 3, o.w + 6, o.h + 16, '#ffffff', .8, 'stroke="#0002" stroke-width=".4"') : '') + d + `<clipPath id="${id}">${o.b === 'bulat' ? `<ellipse rx="${q(o.w / 2)}" ry="${q(o.h / 2)}"/>` : K(-o.w / 2, -o.h / 2, o.w, o.h, '#fff', o.b === 'tumpul' ? 7 : 0)}</clipPath><g clip-path="url(#${id})"><image href="${f.src}" x="${q(-fw / 2 + (o.gx || 0) * (fw - o.w) / 2)}" y="${q(-fh / 2 + (o.gy || 0) * (fh - o.h) / 2)}" width="${q(fw)}" height="${q(fh)}" preserveAspectRatio="none" ${s}/></g>`; },
};
export const paletKartu = (k, tema) => { const p = palet(k.p || tema); return k.w ? p.map((c, i) => k.w[i] || c) : p; };
/** Isi kartu tanpa bungkus svg. */
export function isiKartu(k, tema) { const p = paletKartu(k, tema); return (ADEGAN[k.l] || ADEGAN.polos)[1](p, dadu(k.b || k.l)) + (k.lf ? G('translate(50 70)', GAMBAR.f({ ...k.lf, w: 100, h: 140 }, p)) : '') + k.o.map((o) => gambarBenda(o, p)).join(''); }
export const gambarBenda = (o, p) => G(`translate(${q(o.x)} ${q(o.y)}) rotate(${q(o.r || 0)})`, GAMBAR[o.j](o, p));
export const svgKartu = (k, tema) => `<svg viewBox="0 0 100 140" aria-hidden="true">${isiKartu(k, tema)}</svg>`;

/* ---------- pembuat kartu siap pakai ---------- */
let urut = 0; const kid = () => `b${Date.now().toString(36)}${++urut}`; export const benihBaru = kid;
export const kataBaru = (t, x = {}) => ({ j: 'k', t, g: 'polos', f: 'Fredoka', c: 4, d: 5, x: 50, y: 70, w: 80, h: 50, r: 0, ...x });
export const kartuKata = (t, n) => { const R = panjang(t) ? RESEP_P : RESEP, [l, g, f, c, d, w, h, r] = R[((n % R.length) + R.length) % R.length]; return { l, b: `k${n}`, o: [kataBaru(t, { g, f, c, d, w, h, r })] }; };
// latar, warna tulisan, warna hiasan, letak dan ukuran
const RA = [['gerbang', 4, 3, 76, 62, 84], ['bingkaigaris', 4, 3, 70, 72, 104], ['gradasigelap', 0, 5, 70, 82, 112], ['jendelaislam', 4, 3, 70, 64, 96], ['bingkaidaun', 4, 3, 72, 74, 92], ['terang', 3, 4, 70, 82, 112], ['gelap', 5, 1, 70, 82, 112], ['awanatas', 4, 4, 70, 78, 96], ['kuat', 0, 5, 70, 80, 110], ['gradasi', 4, 4, 70, 80, 110]];
export const kartuAyat = (i, n) => { const [l, c, d, y, w, h] = RA[((n % RA.length) + RA.length) % RA.length]; return { l, b: `a${n}`, o: [{ j: 'a', i, f: 'QSerif', c, d, x: 50, y, w, h, r: 0, arti: true }] }; };
export const kartuGambar = (l, b) => ({ l, b: b || l, o: [] });
const LK = ['polos', 'titik', 'kotak', 'gradasi', 'sinar', 'catur', 'hatikecil', 'bungakecil', 'awanatas', 'garis', 'terazo', 'gelombang', 'terang', 'bintangkecil'];
export const kartuKarakter = (o, n) => ({ l: LK[n % LK.length], b: `c${n}`, o: [{ j: 'c', o: { ...o }, x: 50, y: 74, w: 82, h: 82, r: 0 }] });
/* kartu jagoan: [latar, gaya judul, huruf, warna judul, warna pinggir] */
const RH = [['ledakan', 'komik', 'QBangers', 3, 4], ['raster', 'komik', 'QLilita', 0, 4], ['kotasiang', 'tepi', 'QBangers', 5, 4], ['garislaju', 'kotakhuruf', 'QAnton', 0, 4], ['duawarna', 'tepi', 'QShrik', 0, 4], ['kilatlatar', 'tepi', 'QBangers', 0, 4], ['sinar', 'komik', 'QBangers', 3, 4], ['bintangkecil', 'tepi', 'QLilita', 5, 3]];
export const kartuHero = (x, n, polos) => { const [l, g, f, c, d] = RH[n % RH.length]; return { l, b: `h${n}`, o: [{ j: 'h', o: { ...x.o }, x: 50, y: polos ? 72 : 78, w: polos ? 90 : 78, h: polos ? 117 : 101.4, r: 0 }, ...(polos ? [] : [kataBaru(x.nama, { g, f, c, d, y: 17, w: 90, h: 24 }), kataBaru(x.kata, { g: 'label', f: 'QBarlow', c: 0, d: 4, y: 132, w: 92, h: 9 })])] }; };
export const kartuLucu = (id, n) => ({ l: LK[n % LK.length], b: `g${n}`, o: [{ j: 'g', id, x: 50, y: 70, w: 78, h: 78, r: 0 }] });
export const kartuFoto = (id) => ({ l: 'polos', b: id, o: [], lf: { id, s: 'tema', z: 1, gx: 0, gy: 0 } });
export const TOKOH = Object.keys(NAMA).filter((i) => i !== 'quran' && !/^kueumur/.test(i));
const POLA = Object.keys(ADEGAN).filter((k) => ADEGAN[k][2]), GAMBARAN = Object.keys(ADEGAN).filter((k) => !ADEGAN[k][2]);
export { POLA, GAMBARAN, GENG, SIAP_KAR, KATA, AYAT, ADEGAN, NAMA };
