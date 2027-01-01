// SVG jadi JPEG, PDF, atau cetakan. Huruf yang dipakai ditanam supaya hasilnya sama di semua HP.
import { h } from '../dokumen/lembar.js';
import { pdf as susunPdf, cetak as cetakHal } from '../cetak/ekspor.js';
const HURUF = [['Fredoka', '400 500', '../belajar/fonts/fredoka-latin-500-normal'], ['Fredoka', '600 800', '../belajar/fonts/fredoka-latin-600-normal'], ['Naskh', '700', '../belajar/fonts/noto-naskh-arabic-arabic-700-normal'], ['Playfair Display', '500', '../undangan/fonts/playfair-display-latin-500-normal'], ['Great Vibes', '400', '../undangan/fonts/great-vibes-latin-400-normal'],
  ['Amiri', '400', '../undangan/fonts/amiri-arabic-400-normal'], ['Jost', '400', '../undangan/fonts/jost-latin-400-normal'], ['Jost', '500 600', '../undangan/fonts/jost-latin-600-normal'], ['Cinzel', '500', '../undangan/fonts/cinzel-latin-500-normal'],
  ['DM Serif Display', '400', '../dokumen/fonts/dm-serif-display-latin-400-normal'], ['Barlow Condensed', '500', '../dokumen/fonts/barlow-condensed-latin-500-normal'], ['Barlow Condensed', '700', '../dokumen/fonts/barlow-condensed-latin-700-normal'],
  ['Lora', '400', '../dokumen/fonts/lora-latin-400-normal'], ['Lora', '600', '../dokumen/fonts/lora-latin-600-normal'], ['Nunito', '800', '../dokumen/fonts/nunito-latin-800-normal'], ['Albert Sans', '600', '../dokumen/fonts/albert-sans-latin-600-normal'], ['Albert Sans', '800', '../dokumen/fonts/albert-sans-latin-800-normal'],
  ...[['QAnton', '400', 'anton-400'], ['QBangers', '400', 'bangers-400'], ['QBrico', '800', 'bricolage-grotesque-800'], ['QCaveat', '400', 'caveat-brush-400'], ['QKaushan', '400', 'kaushan-script-400'], ['QLilita', '400', 'lilita-one-400'], ['QShrik', '400', 'shrikhand-400'], ['QUnbound', '800', 'unbounded-800'], ['QYeseva', '400', 'yeseva-one-400'], ['QSerif', '400', 'dm-serif-400'], ['QCinzel', '500', 'cinzel-500'], ['QVibes', '400', 'vibes-400'], ['QBarlow', '700', 'barlow-700']].map(([n, w, f]) => [n, w, `../poster/huruf/${f}`])], simpanan = {};
const url = (b) => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = no; r.readAsDataURL(b); });
const tanam = async (s) => `<style>${(await Promise.all(HURUF.filter(([n]) => s.includes(`font-family="${n}"`)).map(([n, w, f]) => simpanan[f] ??= fetch(`${f}.woff2`).then((r) => { if (!r.ok) throw Error('huruf'); return r.blob(); }).then(url).then((u) => `@font-face{font-family:"${n}";font-weight:${w};src:url(${u}) format("woff2")}`).catch((e) => { delete simpanan[f]; throw e; })))).join('')}</style>`;
const jeda = (n) => new Promise((r) => setTimeout(r, n)); let kanvas, pernah = 0;
async function jpeg(s, mm, dpi, mutu = .88) {
  // batas 16 juta titik: lebih dari itu kanvas di iPhone jadi kosong
  const k = Math.min(dpi / 25.4, Math.sqrt(16e6 / (mm[0] * mm[1]))), w = Math.round(mm[0] * k), t = Math.round(mm[1] * k), u = URL.createObjectURL(new Blob([s.replace('<rect', `${await tanam(s)}<rect`)], { type: 'image/svg+xml' })), g = new Image();
  try {
    g.src = u; await g.decode(); kanvas ||= document.createElement('canvas'); kanvas.width = w; kanvas.height = t; const c = kanvas.getContext('2d'), lukis = () => { c.fillStyle = '#fff'; c.fillRect(0, 0, w, t); c.drawImage(g, 0, 0, w, t); };
    lukis(); if (!pernah || /AppleWebKit(?!.*Chrom)/.test(navigator.userAgent)) { await jeda(pernah ? 60 : 250); lukis(); pernah = 1; }
    const b = await new Promise((r) => kanvas.toBlob(r, 'image/jpeg', mutu)); if (!b) throw Error('kanvas'); return b;
  } finally { URL.revokeObjectURL(u); }
}
export const gambar = (s, mm) => jpeg(s, mm, 220);
/** Halaman yang sama (isi buku) cukup digambar sekali. */
export const pdf = ({ hal, mm }, lapor, cetakan) => { const sudah = new Map(); return susunPdf(hal, mm, lapor, async (s) => { if (!sudah.has(s)) sudah.set(s, new Uint8Array(await (await jpeg(s, mm, cetakan ? hal.length > 24 ? 240 : 300 : hal.length > 30 ? 180 : 210, cetakan ? .93 : .88)).arrayBuffer())); return sudah.get(s); }); };
// Nama pola dibuat beda dari pratinjau: pola di dialog yang tersembunyi saat mencetak tidak ikut tergambar
const namaBaru = (s, i) => s.replace(/(id="|url\(#)(k\d+)/g, `$1c${i}$2`);
export const cetak = ({ hal, mm }) => cetakHal(hal.map((s, i) => h('div', { style: `width:${mm[0] / 25.4 * 96}px;height:${mm[1] / 25.4 * 96}px`, html: namaBaru(s, i) })), mm);
