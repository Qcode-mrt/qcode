// Lembar label jadi PDF, gambar, atau cetakan. Huruf ditanam di SVG supaya hasilnya sama di semua HP.
import { h } from '../dokumen/lembar.js';
import { pdf as susunPdf, cetak as cetakHal } from '../cetak/ekspor.js';
import { label, lembar } from './label.js';
const D = '../dokumen/fonts/', BERKAS = [['Bangers', 400, 'fonts/bangers-latin-400-normal'], ['Barlow', 700, `${D}barlow-condensed-latin-700-normal`], ['Nunito', 800, `${D}nunito-latin-800-normal`], ['Zilla', 700, `${D}zilla-slab-latin-700-normal`]]; let huruf;
const url = (b) => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = no; r.readAsDataURL(b); });
export const gaya = () => huruf ??= Promise.all(BERKAS.map(async ([n, w, f]) => { const r = await fetch(`${f}.woff2`); if (!r.ok) throw Error('huruf'); return `@font-face{font-family:${n};font-weight:${w};src:url(${await url(await r.blob())}) format("woff2")}`; })).then((l) => `<style>${l.join('')}</style>`).catch((e) => { huruf = null; throw e; });
const jeda = (n) => new Promise((r) => setTimeout(r, n)); let pernah = 0;
export async function jpeg(svg, w, t) {
  const u = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' })), g = new Image(), kv = document.createElement('canvas'); kv.width = Math.round(w); kv.height = Math.round(t); const k = kv.getContext('2d');
  try {
    g.src = u; await g.decode(); const lukis = () => { k.fillStyle = '#fff'; k.fillRect(0, 0, kv.width, kv.height); k.drawImage(g, 0, 0, kv.width, kv.height); }; lukis();
    // Safari baru menampilkan huruf dan logo tanam pada gambar kedua
    if (!pernah || /AppleWebKit(?!.*Chrom)/.test(navigator.userAgent)) { await jeda(pernah ? 90 : 300); lukis(); pernah = 1; }
    const b = await new Promise((r) => kv.toBlob(r, 'image/jpeg', .9)); if (!b) throw Error('kanvas'); return b;
  } finally { URL.revokeObjectURL(u); kv.width = kv.height = 0; }
}
export async function pdf(semua, U, lapor) { const r = lembar(semua, U, await gaya()); return susunPdf(r.hal, r.mm, lapor, async (s) => new Uint8Array(await (await jpeg(s, r.mm[0] * 10, r.mm[1] * 10)).arrayBuffer())); }
export async function gambar(L, U) { return jpeg(label(L, U).replace('<clipPath', `${await gaya()}<clipPath`), 1050, 1050 * U.tinggi / U.lebar); }
export function cetak(semua, U) { const r = lembar(semua, U); cetakHal(r.hal.map((s) => h('div', { style: `width:${r.mm[0] * 4}px;height:${r.mm[1] * 4}px`, html: s })), r.mm); }
