// Salinan denah kantor untuk film kartun. Koordinat dalam meter; arah 0 = menghadap ke depan (+z).
import * as T from './tiga.js';
import { Bangunan } from './dunia.js';

const JATI = '#a9713f', JATI2 = '#7d4e2a', KRIM = '#f6ead8', PLUM = '#4a1d5e', KUNYIT = '#f2a11f', DAUN = '#4f8f4a', PUTIH = '#fbf6ee', GELAP = '#33263a', BATA = '#c4623f';
const S = Math.sin, C = Math.cos, lokal = (x, z, a) => (dx, dz) => [x + dx * C(a) + dz * S(a), z - dx * S(a) + dz * C(a)];

/* ═══════ PERABOT ═══════ */
function meja(b, x, z, arah, { warna = JATI, y = 0, layar = KUNYIT, lebar = 1.75, barang = [] } = {}) {
  const L = lokal(x, z, arah), o = { ry: arah }, taruh = (dx, dz, f) => { const [a, c] = L(dx, dz); f(a, c); };
  taruh(0, .82, (a, c) => { b.kotak(a, y + .68, c, lebar, .07, .78, warna, { ...o, r: .03, halang: true }).kotak(a, y + .2, c, lebar - .2, .46, .05, JATI2, o); });
  for (const s of [-1, 1]) taruh(s * (lebar / 2 - .09), .82, (a, c) => b.kotak(a, y, c, .08, .68, .66, GELAP, o));
  taruh(0, .74, (a, c) => b.kotak(a, y + .75, c, .56, .03, .36, '#d9d3dc', { ...o, r: .01 }));
  taruh(0, .97, (a, c) => b.kotak(a, y + .77, c, .56, .36, .03, '#4b4152', { ...o, r: .012 })); taruh(0, .952, (a, c) => b.kotak(a, y + .79, c, .5, .3, .004, layar, { ...o, jenis: 'nyala' })); taruh(0, .989, (a, c) => b.kotak(a, y + .91, c, .09, .09, .006, KUNYIT, { ...o, jenis: 'nyala' }));
  taruh(lebar / 2 - .25, .7, (a, c) => b.tabung(a, y + .75, c, .05, .11, BATA)); taruh(-lebar / 2 + .28, .9, (a, c) => b.kotak(a, y + .75, c, .3, .05, .4, PUTIH, { ry: arah + .15 }).kotak(a, y + .8, c, .28, .03, .38, '#e9c9b0', { ry: arah - .05 }));
  if (barang.includes('tanaman')) taruh(lebar / 2 - .2, 1, (a, c) => b.tabung(a, y + .75, c, .06, .12, PUTIH, { atas: .08 }).bola(a, y + .95, c, .13, DAUN, { kasar: true }));
  if (barang.includes('kertas')) taruh(-lebar / 2 + .3, .62, (a, c) => b.kotak(a, y + .75, c, .28, .16, .36, '#efe3cf', o));
  // kursi
  b.kotak(x, y + .4, z, .52, .08, .5, PLUM, { ...o, r: .03 }).tabung(x, y + .08, z, .04, .34, GELAP).tabung(x, y + .03, z, .27, .05, GELAP); taruh(0, -.29, (a, c) => b.kotak(a, y + .52, c, .48, .5, .07, PLUM, { ...o, r: .03 })); b.tutup(x, z, .7, .7);
  return { x, z, arah };
}
const tanaman = (b, x, z, s = 1, y = 0, pot = BATA) => { b.tabung(x, y, z, .2 * s, .36 * s, pot, { atas: .27 * s, halang: true }); for (const [dx, h, dz, r] of [[0, .75, 0, .32], [.18, .56, .1, .22], [-.17, .6, -.08, .24], [.02, 1.05, .04, .21]]) b.bola(x + dx * s, y + h * s, z + dz * s, r * s, h > .7 ? '#5da355' : DAUN, { kasar: true }); };
const sofa = (b, x, z, arah, warna, l = 1.9) => { const L = lokal(x, z, arah), o = { ry: arah }; b.kotak(x, .12, z, l, .3, .8, warna, { ...o, r: .1, halang: true }); let [a, c] = L(0, -.36); b.kotak(a, .2, c, l, .62, .22, warna, { ...o, r: .1 }); for (const s of [-1, 1]) { [a, c] = L(s * l / 2, 0); b.kotak(a, .12, c, .2, .48, .8, warna, { ...o, r: .08 }); } for (const s of [-.45, .45]) { [a, c] = L(s, -.18); b.kotak(a, .42, c, .4, .34, .14, KUNYIT, { ry: arah + s * .3, rx: -.15, r: .06 }); } };
const meja2 = (b, x, z, w, d, h = .4, warna = JATI) => { b.kotak(x, h - .06, z, w, .06, d, warna, { r: .03, halang: true }); for (const i of [-1, 1]) for (const j of [-1, 1]) b.kotak(x + i * (w / 2 - .1), 0, z + j * (d / 2 - .1), .07, h - .06, .07, JATI2); };
function rakBuku(b, x, z, w, h, arah = 0, y = 0) {
  const L = lokal(x, z, arah), o = { ry: arah }, W = ['#c2255c', KUNYIT, '#2f7d74', PLUM, BATA, '#e7d3b1', '#6b8e4e']; let [a, c] = L(0, -.13); b.kotak(a, y, c, w, h, .05, JATI2, { ...o, halang: true });
  for (const s of [-1, 1]) { [a, c] = L(s * (w / 2 - .03), 0); b.kotak(a, y, c, .06, h, .32, JATI, o); }
  for (let t = 0, n = 0; t <= h - .05; t += .42) { [a, c] = L(0, 0); b.kotak(a, y + t, c, w, .05, .32, JATI, o); if (t + .4 > h) break; for (let q = -w / 2 + .12; q < w / 2 - .12;) { const l = .05 + ((n * 7) % 5) * .012, tg = .22 + ((n * 5) % 4) * .035; if (n++ % 9 !== 8) { [a, c] = L(q + l / 2, .02); b.kotak(a, y + t + .05, c, l, tg, .2, W[n % W.length], o); } q += l + .008; } }
}
const pohon = (b, x, z, s = 1) => { b.tabung(x, 0, z, .16 * s, 1.5 * s, '#7a5236', { atas: .11 * s, halang: true }); for (const [dx, h, dz, r] of [[0, 2.2, 0, .95], [.55, 1.85, .25, .62], [-.5, 1.95, -.2, .68], [.1, 2.85, .1, .62]]) b.bola(x + dx * s, h * s, z + dz * s, r * s, h > 2.4 ? '#7fb65f' : '#669f4f', { kasar: true }); };
function palem(b, x, z, s = 1) { for (let i = 0; i < 7; i++) b.tabung(x + i * i * .012 * s, i * .52 * s, z, (.17 - i * .01) * s, .54 * s, i % 2 ? '#8a6444' : '#9a7150', { sisi: 8 }); b.tutup(x, z, .5, .5); const px = x + .45 * s, py = 3.7 * s; for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283; b.bentuk(new T.BoxGeometry(.34 * s, .05 * s, 1.5 * s), px + S(a) * .68 * s, py - .16 * s, z + C(a) * .68 * s, i % 2 ? '#5b9a4b' : '#74b05b', { ry: a, rx: .38 }); } for (const i of [0, 2, 4]) b.bola(px + S(i) * .16, py - .22, z + C(i) * .16, .13 * s, '#8c5a2b'); }
const motor = (b, x, z, arah, w) => { const L = lokal(x, z, arah), o = { ry: arah }; for (const d of [-.55, .55]) { const [a, c] = L(0, d); b.bentuk(new T.CylinderGeometry(.24, .24, .1, 14), a, .24, c, '#231d28', { rz: Math.PI / 2, ry: 0 + (Math.abs(S(arah)) > .7 ? Math.PI / 2 : 0) }); } b.kotak(x, .28, z, .24, .24, .9, w, { ...o, r: .08, halang: true }); let [a, c] = L(0, -.22); b.kotak(a, .52, c, .26, .1, .62, '#2a222e', { ...o, r: .04 }); [a, c] = L(0, .42); b.kotak(a, .4, c, .2, .5, .14, w, { ...o, r: .05 }).kotak(a, .9, c, .6, .05, .06, '#2a222e', o); [a, c] = L(0, .5); b.kotak(a, .72, c, .16, .12, .04, '#fff3c4', { ...o, jenis: 'nyala' }); };
const kardus = (b, x, z, y = 0, s = .5, w = '#c99a62', ry = 0) => b.kotak(x, y, z, s, s * .8, s, w, { ry }).kotak(x, y + s * .8 - .004, z, s * .16, .008, s, '#e8d2a4', { ry });
const palet = (b, x, z, isi = 4, w = '#c99a62') => { for (const d of [-.42, 0, .42]) b.kotak(x + d, 0, z, .14, .1, 1.1, '#a67c4d'); b.kotak(x, .1, z, 1.1, .05, 1.1, '#b98d5b', { halang: true }); for (let i = 0; i < isi; i++) kardus(b, x + (i % 2 ? .26 : -.26), z + (i % 4 > 1 ? .26 : -.26), .15 + Math.floor(i / 4) * .4, .5, i % 3 ? w : '#b8864f', (i % 3 - 1) * .05); };
const jam = (b, x, y, z, ry = 0) => b.bentuk(new T.CylinderGeometry(.28, .28, .06, 24), x, y, z, PUTIH, { rx: Math.PI / 2, ry }).kotak(x, y - .005, z + .035, .025, .19, .02, GELAP).kotak(x + .06, y - .012, z + .035, .13, .025, .02, BATA);
const jendela = (b, x, y, z, w, h, sumbu = 'x') => { const u = sumbu === 'x' ? [w, h, .05] : [.05, h, w]; b.kotak(x, y, z, ...u, JATI2); const v = sumbu === 'x' ? [w - .14, h - .14, .07] : [.07, h - .14, w - .14]; b.kotak(x, y + .07, z, ...v, '#cfe9ee', { jenis: 'nyala' }); const t = sumbu === 'x' ? [.05, h - .1, .09] : [.09, h - .1, .05]; b.kotak(x, y + .05, z, ...t, JATI2); };
const lampuGantung = (b, x, y, z, w = KUNYIT) => b.lampu(x, 0, z, 2.6).tabung(x, y, z, .24, .2, w, { atas: .07 }).bola(x, y - .01, z, .1, '#fff2c0', { jenis: 'nyala' });
const ubin = (b, x0, z0, x1, z1, a, c, u = 1, y = .02) => { for (let i = 0; i * u < x1 - x0 - .01; i++) for (let j = 0; j * u < z1 - z0 - .01; j++) { const w = Math.min(u, x1 - x0 - i * u), d = Math.min(u, z1 - z0 - j * u); b.kotak(x0 + i * u + w / 2, y - .02, z0 + j * u + d / 2, w - .015, .02, d - .015, (i + j) % 2 ? a : c); } };
const karpet = (b, x, z, w, d, c1, c2) => b.kotak(x, .021, z, w, .012, d, c1, { r: .01 }).kotak(x, .032, z, w - .25, .008, d - .25, c2).kotak(x, .038, z, w - .4, .008, d - .4, c1);

/* ═══════ 1. KANTOR QCODE ═══════ */
export function kantorQcode(logo) {
  const b = new Bangunan([-3, -2, 26, 22]);
  b.kotak(11.5, -.3, 9.5, 420, .28, 420, '#a9c98a').kotak(11.5, -.06, 9.5, 27, .06, 23, '#d9c7a8').kotak(11, -.02, 8, 22.3, .02, 16.3, '#8f6a4c');
  // lantai tiap ruang
  ubin(b, 0, 0, 6, 5, '#b98452', '#c08c59', .5); ubin(b, 6, 0, 12, 5, '#d8cbd9', '#cfc0d1', 1); ubin(b, 12, 0, 18, 5, '#5a3a66', '#533460', 1); ubin(b, 18, 0, 22, 5, '#f4e3c3', '#d98f5a', .5);
  ubin(b, 0, 5, 22, 11.3, '#f3e9da', '#eee1cd', 1); ubin(b, 0, 11.3, 9.6, 16, '#efe0c8', '#d9b98d', 1); ubin(b, 9.6, 11.3, 15.4, 16, '#e9dcc4', '#e4d5ba', 1); ubin(b, 15.4, 11.3, 22, 16, '#b98a5c', '#ae7f52', .5);
  // dinding belakang tinggi, sekat rendah supaya isinya terlihat
  b.dinding(0, 0, 6, 0, 2.7, '#7b4a2c').dinding(6, 0, 12, 0, 2.7, '#e9d3b8').dinding(12, 0, 18, 0, 2.7, '#8d3f63').dinding(18, 0, 22, 0, 2.7, '#f0b25a').dinding(0, 0, 0, 5, 2.7, '#8a5634').dinding(0, 5, 0, 11.3, 2.7, KRIM).dinding(0, 11.3, 0, 16, 2.7, '#e2b98a');
  b.dinding(0, 5, 22, 5, 1.05, KRIM, { pintu: [[4.6, 1.5], [9, 1.7], [13.3, 1.6], [20, 1.8]] }).dinding(6, 0, 6, 5, 1.05, KRIM).dinding(12, 0, 12, 5, 1.05, KRIM).dinding(18, 0, 18, 5, 1.05, KRIM);
  b.dinding(0, 11.3, 15.4, 11.3, .8, KRIM, { pintu: [[7, 3], [12.5, 1.6]] }).dinding(9.6, 11.3, 9.6, 16, .8, KRIM).dinding(15.4, 11.3, 15.4, 16, .8, KRIM).dinding(15.4, 11.3, 22, 11.3, .8, KRIM, { pintu: [[18.5, 2]] });
  b.dinding(22, 0, 22, 16, .45, KRIM).dinding(0, 16, 15.4, 16, .45, KRIM, { pintu: [[5, 2.4]] });
  // Ruang manajer
  jendela(b, .1, 1, 2.4, 2, 1.2, 'z'); rakBuku(b, 1.2, .3, 1.7, 2.1); jam(b, 4.9, 2.1, .1); b.tulisan('', 3.4, 1.75, .09, .95, { rasio: 1, gambar: logo, latar: '#fbf6ee' }); karpet(b, 3, 2.7, 3.6, 2.6, BATA, KUNYIT); tanaman(b, 5.4, .6, 1.1); sofa(b, .7, 4, Math.PI / 2, '#2f7d74', 1.3);
  // Rapat
  b.kotak(9, .68, 2.6, 3.4, .08, 1.3, JATI, { r: .05, halang: true }).kotak(9, 0, 2.6, 2.2, .68, .5, JATI2); for (const i of [-1.1, 0, 1.1]) for (const j of [-1, 1]) { b.kotak(9 + i, .4, 2.6 + j, .46, .07, .44, '#c2255c', { r: .03, halang: true }).kotak(9 + i, .5, 2.6 + j * 1.22, .44, .44, .06, '#c2255c', { r: .03 }).tabung(9 + i, .02, 2.6 + j, .05, .38, GELAP); }
  b.kotak(9, .95, .12, 2.7, 1.35, .06, PUTIH, { r: .02 }).kotak(9, .9, .16, 2.7, .06, .12, JATI2); for (const [i, h, w] of [[0, .3, '#2f7d74'], [1, .5, KUNYIT], [2, .42, '#c2255c'], [3, .74, PLUM]]) b.kotak(8.1 + i * .3, 1.15, .155, .2, h, .02, w); b.tulisan('Rencana minggu ini', 9.65, 2.05, .165, 1.2, { rasio: 7 }); b.kotak(9.9, 1.45, .155, .9, .04, .02, '#9a8aa2').kotak(9.8, 1.3, .155, .7, .04, .02, '#9a8aa2');
  // Studio konten
  b.kotak(16.4, .1, .35, 2.4, 2.3, .05, '#f7c9d8').kotak(16.4, .02, 1.25, 2.4, .02, 1.8, '#f7c9d8'); b.tulisan('LIVE', 13.2, 2.05, .1, 1.2, { nyala: true, warna: '#ff9cc0', rasio: 3 }); b.bentuk(new T.TorusGeometry(.38, .05, 8, 28), 15, 1.75, 2.6, '#fff4d8', { jenis: 'nyala', ry: 2.5 }).tabung(15, 0, 2.6, .03, 1.4, GELAP, { halang: true }); b.kotak(16.2, 1.15, 3.2, .3, .24, .4, GELAP, { r: .03, ry: .1 }).tabung(16.2, 1.2, 2.94, .09, .06, '#6d5f75').tabung(16.2, 0, 3.2, .035, 1.15, GELAP, { halang: true }); b.kotak(16.4, .02, 1.1, .55, .5, .55, KUNYIT, { r: .06, halang: true }); tanaman(b, 17.5, .7, .9); for (const i of [0, 1, 2]) b.kotak(12.12, 1.2 + (i % 2) * .5, 1 + i * .75, .04, .42, .55, ['#f2a11f', '#6fd0c5', '#f7c9d8'][i]);
  // Pantry
  b.kotak(20.2, 0, .45, 3.2, .85, .7, '#fff6e8', { halang: true }).kotak(20.2, .85, .45, 3.3, .06, .76, JATI).kotak(19, .91, .4, .4, .42, .36, GELAP, { r: .05 }).kotak(19, 1.04, .59, .1, .06, .02, '#ff7a5c', { jenis: 'nyala' }).tabung(19.8, .91, .45, .15, .24, '#cfd6da').kotak(21.4, 0, 1.4, .7, 1.7, .7, '#2f7d74', { r: .05, halang: true }).kotak(20.4, 1.65, .24, 1.7, .5, .3, JATI); for (const i of [0, 1, 2, 3]) b.tabung(20.6 + i * .16, .91, .5, .045, .1, ['#c2255c', KUNYIT, '#2f7d74', PUTIH][i]); meja2(b, 19.6, 3, 1, 1, .72); for (const [i, j] of [[-.85, 0], [.85, 0]]) b.tabung(19.6 + i, 0, 3 + j, .2, .44, KUNYIT, { halang: true }); b.tabung(19.6, .72, 3, .14, .07, BATA, { atas: .2 });
  // Ruang tengah
  jendela(b, .1, 1, 7, 1.9, 1.2, 'z'); jendela(b, .1, 1, 9.6, 1.4, 1.2, 'z'); rakBuku(b, .35, 8.3, 1, 1.7, Math.PI / 2);  karpet(b, 5.9, 7.5, 1.2, 1.8, '#2f7d74', '#dfeee4');
  // Sudut undangan
  b.kotak(20.9, 0, 6.2, 1.5, .8, .9, '#ece4ee', { r: .05, halang: true }).kotak(20.9, .8, 6.2, 1.3, .35, .75, '#d5c9da', { r: .06 }).kotak(20.5, 1.02, 6.6, .3, .04, .05, '#7be0a2', { jenis: 'nyala' }).kotak(20.9, .55, 6.75, .7, .04, .35, PUTIH);
  meja2(b, 20.6, 9.4, 1.9, 1.2, .78); [['#8f1d2c', 0], ['#4f8f4a', .5], ['#f3c5d3', 1]].forEach(([w, i]) => b.kotak(20 + i, .78, 9.4, .36, .5, .03, w, { rx: -.2 }).kotak(20 + i, .92, 9.42, .22, .24, .03, '#fff7e6', { rx: -.2 })); for (const i of [0, 1, 2, 3]) b.kotak(20.9 + (i % 2) * .3, .78, 9 + Math.floor(i / 2) * .3, .24, .06 + i * .03, .2, ['#f3c5d3', KUNYIT, '#d6e8cf', PUTIH][i]);
  // Lobi
  b.kotak(3.2, 0, 13.2, 2.8, .95, .6, JATI, { r: .04, halang: true }).kotak(3.2, .95, 13.2, 3, .06, .75, PUTIH).kotak(3.2, .2, 13.51, 2.6, .55, .02, PLUM);  b.tulisan('', .09, 1.7, 13.7, 1.5, { ry: Math.PI / 2, rasio: 1, gambar: logo }); sofa(b, 8.7, 14, -Math.PI / 2, BATA, 1.9); meja2(b, 7.4, 14, .7, 1.1, .38); karpet(b, 7.5, 14, 2.7, 2.8, '#c2255c', '#f7dfc4'); tanaman(b, .6, 15.3, 1.2); tanaman(b, 9, 12, 1);
  // Mushola
  for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) b.kotak(10.5 + i * 1.25, .021, 13.1 + j * 1.7, .8, .02, 1.4, ['#1f7a5a', '#8c2f45', '#2c5f8a', '#6b4a8c'][(i + j) % 4], { r: .008 }).kotak(10.5 + i * 1.25, .036, 13.1 + j * 1.7, .56, .008, 1.1, '#f0dcae').kotak(10.5 + i * 1.25, .04, 13.15 + j * 1.7, .46, .008, .95, ['#2b9470', '#a83c55', '#3a77a8', '#8360a6'][(i + j) % 4]); b.kotak(14.9, 0, 11.9, .6, .8, .4, JATI, { halang: true });
  // Teras
  meja2(b, 18.6, 13.8, 1, 1, .7, '#efe0c8'); for (const [i, j] of [[-.9, 0], [.9, 0], [0, .9]]) b.tabung(18.6 + i, 0, 13.8 + j, .22, .44, '#2f7d74', { halang: true }); b.tabung(18.6, .7, 13.8, .04, 1.6, PUTIH).tabung(18.6, 2.2, 13.8, 1.5, .45, '#e8590c', { atas: .06, sisi: 8 }); for (const x of [16.1, 17.4, 20, 21.3]) b.kotak(x, 0, 15.7, 1.1, .3, .45, BATA, { r: .04, halang: true }).bola(x - .25, .42, 15.7, .27, DAUN, { kasar: true }).bola(x + .24, .45, 15.7, .3, '#6fae5c', { kasar: true }); tanaman(b, 21.3, 12, 1.2);
  // Halaman
  b.kotak(11.5, -.02, 19.4, 27, .03, 3, '#8b8390').tutup(11.5, 19.4, 29, 3); for (let i = 0; i < 9; i++) b.kotak(0 + i * 3, .012, 19.4, 1.3, .008, .12, '#f7efda'); motor(b, 11, 17, 0, '#c2255c'); motor(b, 12, 17, 0, KUNYIT); motor(b, 13, 17, 0, '#2f7d74');
  b.kotak(18.6, .45, 17.2, 1.7, .6, .8, '#2f7d74', { r: .04, halang: true }).kotak(18.6, 1.9, 17.2, 2, .1, 1.1, '#f7dfc4').tabung(17.85, 0, 17.2, .03, 1.9, JATI2).tabung(19.35, 0, 17.2, .03, 1.9, JATI2).kotak(18.6, 1.05, 17.2, 1.7, .05, .8, JATI); b.tulisan('KOPI', 18.6, .76, 17.62, 1.2, { warna: '#fff3d6', rasio: 3 }); for (const i of [0, 1, 2]) b.tabung(18.1 + i * .3, 1.1, 17.2, .07, .22, [BATA, KUNYIT, PUTIH][i]);
  palem(b, -1.7, 16.8, 1); palem(b, 24.3, 15.6, 1.05); pohon(b, -1.8, 1.5, 1.1); pohon(b, -1.9, 9, .95); pohon(b, 24.2, 2, 1.15); pohon(b, 24, 8.6, .9); pohon(b, 9, -1.6, .8);
  // nama ruang di lantai
  const nm = (t, x, z, l = 2.2, w = '#5b3a24') => b.tulisan(t, x, .045, z, l, { rebah: true, warna: w, rasio: 6, alfa: .85 });
  const papan = (t, x, l = 1.9) => b.tulisan(t, x, 2.5, .1, l, { rasio: 7.5, latar: '#fbf6ee' }); papan('Ruang Manajer', 3.4); papan('Ruang Rapat', 9, 1.7); papan('Studio Konten', 14, 1.9); papan('Pantry', 20.2, 1.3); nm('Lobi', 4.9, 14.75, 1.8); nm('Mushola', 12.5, 12.05, 1.7); nm('Teras', 20.7, 13.3, 1.5, '#fff1da'); nm('Sudut Undangan', 17.6, 10.1, 2.4);
  const k = (x, z, a, o) => meja(b, x, z, a, o);
  const tim = [
    { id: 'manajer', nama: 'Arga', jabatan: 'Manajer', warna: '#4a1d5e', kursi: k(3, 1.9, 0, { barang: ['tanaman'], lebar: 2 }), rupa: { baju: '#4a1d5e', dasi: KUNYIT, kacamata: true, rambut: '#2b2024' }, },
    { id: 'sekretaris', nama: 'Sari', jabatan: 'Sekretaris', warna: '#c2255c', kursi: k(3.2, 7.1, 0, { barang: ['kertas'] }), rupa: { baju: '#c2255c', gaya: 'hijab', rambut: '#f3c5d3', kulit: '#d9a47c' }, },
    { id: 'riset', nama: 'Nadia', jabatan: 'Periset', warna: '#2f7d74', kursi: k(8, 7.1, 0, { barang: ['tanaman'] }), rupa: { baju: '#2f7d74', gaya: 'panjang', rambut: '#4a2c22', kacamata: true, kulit: '#d9a47c' }, },
    { id: 'keuangan', nama: 'Tari', jabatan: 'Keuangan', warna: '#b45f06', kursi: k(12.8, 7.1, 0, { barang: ['kertas'] }), rupa: { baju: '#c4623f', gaya: 'hijab', rambut: '#ffd9a0', kulit: '#d09a70' }, },
    { id: 'konten', nama: 'Rio', jabatan: 'Kreator Konten', warna: '#8d3f9e', kursi: k(13.4, 2, 0, { layar: '#ff9cc0' }), rupa: { baju: '#f2c14e', gaya: 'topi', rambut: '#c2255c', kulit: '#b97d55' }, },
    { id: 'undangan', nama: 'Melati', jabatan: 'Admin Undangan', warna: '#1f7a43', kursi: k(17.2, 7.3, 0, { layar: '#ffd3df', barang: ['kertas', 'tanaman'] }), rupa: { baju: '#6fae5c', gaya: 'panjang', rambut: '#241a1e', kulit: '#e0ae86', kartu: true }, },
  ];
  // Lampu malam
  for (const [x, z] of [[3, 2.6], [9, 2.6], [15, 2.6], [20, 2.6], [3.2, 7.8], [8, 7.8], [12.8, 7.8], [17.2, 7.8], [3, 13.6], [7.4, 13.6], [12.5, 13.6], [18.7, 13.6], [5, 18.6], [16, 18.6]]) b.lampu(x, 0, z, 2.7, '#ffcf90');
  b.sorot(5, 4.6, 7.5, 13, 34).sorot(16.5, 4.6, 7.5, 13, 34);
  return { b, tim, tengah: [11, 8], lebar: 30, santai: [[19.6, 4.1, Math.PI], [20.2, 1.5, Math.PI], [18.6, 12.7, 0], [12.4, 12.4, Math.PI], [7.4, 12.7, 0], [10.8, 4.1, Math.PI], [19.4, 8.6, 1.2], [5, 14.6, Math.PI]] };
}

