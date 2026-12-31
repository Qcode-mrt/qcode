// Membaca daftar barang dari Excel (.xlsx), CSV, atau hasil tempel. Semua di perangkat, tanpa pustaka tambahan.
const teks = new TextDecoder();
/** Isi berkas-berkas di dalam .xlsx (zip). Hanya yang lolos saringan yang dibuka. */
async function bukaZip(buf, saring) {
  const v = new DataView(buf), u = new Uint8Array(buf); let e = buf.byteLength - 22; while (e >= 0 && v.getUint32(e, true) !== 0x06054b50) e--; if (e < 0) throw Error('Bukan berkas Excel .xlsx');
  let p = v.getUint32(e + 16, true); const n = v.getUint16(e + 10, true), hasil = {};
  for (let i = 0; i < n; i++) {
    const cara = v.getUint16(p + 10, true), uk = v.getUint32(p + 20, true), pn = v.getUint16(p + 28, true), px = v.getUint16(p + 30, true), pk = v.getUint16(p + 32, true), lok = v.getUint32(p + 42, true), nama = teks.decode(u.subarray(p + 46, p + 46 + pn)); p += 46 + pn + px + pk; if (!saring(nama)) continue;
    const a = lok + 30 + v.getUint16(lok + 26, true) + v.getUint16(lok + 28, true), isi = u.subarray(a, a + uk); hasil[nama] = cara ? await new Response(new Blob([isi]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text() : teks.decode(isi);
  } return hasil;
}
const kolom = (r) => [...r.replace(/\d+/g, '')].reduce((a, c) => a * 26 + c.charCodeAt(0) - 64, 0) - 1, xml = (t) => new DOMParser().parseFromString(t, 'application/xml'), tag = (e, n) => [...e.getElementsByTagNameNS('*', n)];
async function xlsx(buf) {
  const z = await bukaZip(buf, (n) => /^xl\/(sharedStrings|worksheets\/sheet\d+)\.xml$/.test(n)), kata = z['xl/sharedStrings.xml'] ? tag(xml(z['xl/sharedStrings.xml']), 'si').map((s) => tag(s, 't').map((t) => t.textContent).join('')) : []; let pilih = [];
  for (const n of Object.keys(z).filter((x) => /sheet\d/.test(x)).sort()) {
    const b = tag(xml(z[n]), 'row').map((r) => { const o = []; for (const c of tag(r, 'c')) { const j = c.getAttribute('t'), w = tag(c, 'v')[0]?.textContent ?? ''; o[kolom(c.getAttribute('r') || 'A1')] = j === 's' ? kata[+w] ?? '' : j === 'inlineStr' ? tag(c, 't').map((t) => t.textContent).join('') : w; } return Array.from(o, (x) => String(x ?? '').trim()); });
    if (kenali(b).length > kenali(pilih).length) pilih = b;   // pakai lembar yang paling banyak isinya
  } return pilih;
}
const csv = (t) => { const p = t.includes('\t') ? '\t' : (t.match(/;/g) || []).length > (t.match(/,/g) || []).length ? ';' : t.includes('|') ? '|' : ',', o = [[]]; let s = '', k = false; for (let i = 0; i < t.length; i++) { const c = t[i]; if (k) { if (c === '"' && t[i + 1] === '"') { s += c; i++; } else if (c === '"') k = false; else s += c; } else if (c === '"' && !s) k = true; else if (c === p) { o.at(-1).push(s.trim()); s = ''; } else if (c === '\n') { o.at(-1).push(s.replace(/\r$/, '').trim()); s = ''; o.push([]); } else s += c; } o.at(-1).push(s.trim()); return o; };
const POLA = { rak: /\b(bin|rak|lokasi|storage|location)\b/i, min: /\bmin/i, maks: /\bma(x|ks)/i, sat: /^(sat|satuan|uom|unit|bun)\b/i, nama: /nama|desk|desc|uraian|item/i, kode: /kode|code|material|part ?no|sku/i };
/** Baris mentah jadi barang. Judul kolom dikenali dari namanya; tanpa judul, urutannya kode, nama, satuan, min, maks, rak. */
export function kenali(baris) {
  let peta = null, mulai = 0; for (let i = 0; i < Math.min(baris.length, 12) && !peta; i++) { const m = {}; baris[i].forEach((s, k) => { for (const [n, re] of Object.entries(POLA)) if (s.length < 32 && re.test(s) && !(n in m)) { m[n] = k; break; } }); if ('nama' in m && Object.keys(m).length > 2) { peta = m; mulai = i + 1; } }
  if (!peta) { const c = baris.find((b) => b.filter(Boolean).length > 3) || [], g = /^\d{1,4}$/.test(c[0] || '') && c.length > 5 ? 1 : 0; peta = { kode: g, nama: g + 1, sat: g + 2, min: g + 3, maks: g + 4, rak: g + 5 }; }
  const a = (b, k) => peta[k] == null ? '' : String(b[peta[k]] ?? '').trim(); return baris.slice(mulai).map((b) => Object.fromEntries(['kode', 'nama', 'sat', 'min', 'maks', 'rak'].map((k) => [k, a(b, k)]))).filter((x) => x.nama && !/^(nama barang|barang|bin|total)$/i.test(x.nama));
}
export const dariTeks = (t) => kenali(csv(t));
export async function dariBerkas(f) { if (/\.xls$/i.test(f.name)) throw Error('Berkas .xls lama belum bisa. Simpan dulu sebagai .xlsx.'); return /\.xlsx$/i.test(f.name) ? kenali(await xlsx(await f.arrayBuffer())) : dariTeks(await f.text()); }
