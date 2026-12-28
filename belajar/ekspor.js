// Lembar SVG jadi JPEG, PDF, atau cetakan. Huruf ditanam supaya hasilnya sama di semua HP.
import { h } from '../dokumen/lembar.js';
import { pdf as susunPdf, cetak as cetakHal } from '../cetak/ekspor.js';
import { halaman, L, T } from './lembar.js';
const BERKAS = [['Fredoka', 600, 'fredoka-latin-600-normal'], ['Fredoka', 500, 'fredoka-latin-500-normal'], ['Naskh', 700, 'noto-naskh-arabic-arabic-700-normal']]; let huruf;
const url = (b) => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = no; r.readAsDataURL(b); });
const ambilHuruf = () => huruf ??= Promise.all(BERKAS.map(async ([n, w, f]) => { const r = await fetch(`fonts/${f}.woff2`); if (!r.ok) throw Error('huruf'); return [n, `@font-face{font-family:${n};font-weight:${w};src:url(${await url(await r.blob())}) format("woff2")}`]; })).catch((e) => { huruf = null; throw e; });
const jeda = (n) => new Promise((r) => setTimeout(r, n)); let kanvas, pernah = 0;
async function jpeg(id, opsi, skala) {
  const arab = /hijaiyah/.test(id), css = (await ambilHuruf()).filter(([n]) => n !== 'Naskh' || arab).map((x) => x[1]).join(''), u = URL.createObjectURL(new Blob([halaman(id, opsi, `<style>${css}</style>`)], { type: 'image/svg+xml' })), g = new Image();
  try {
    g.src = u; await g.decode(); kanvas ||= document.createElement('canvas'); kanvas.width = Math.round(L * skala); kanvas.height = Math.round(T * skala); const k = kanvas.getContext('2d');
    // Safari baru memakai huruf tanam pada gambar kedua, jadi digambar dua kali dengan jeda
    const lukis = () => { k.fillStyle = '#fff'; k.fillRect(0, 0, kanvas.width, kanvas.height); k.drawImage(g, 0, 0, kanvas.width, kanvas.height); }; lukis(); if (!pernah || /AppleWebKit(?!.*Chrom)/.test(navigator.userAgent)) { await jeda(pernah ? 60 : 250); lukis(); pernah = 1; }
    const b = await new Promise((r) => kanvas.toBlob(r, 'image/jpeg', .86)); if (!b) throw Error('kanvas'); return b;
  } finally { URL.revokeObjectURL(u); }
}
export const gambar = (id, opsi) => jpeg(id, opsi, 2);
export const pdf = (daftar, opsi, lapor) => susunPdf(daftar, [210, 297], lapor, async (id) => new Uint8Array(await (await jpeg(id, opsi, daftar.length > 40 ? 1.7 : 2.1)).arrayBuffer()));
export const cetak = (daftar, opsi) => cetakHal(daftar.map((id) => h('div', { style: `width:${L}px;height:${T}px`, html: halaman(id, opsi) })), [210, 297]);
