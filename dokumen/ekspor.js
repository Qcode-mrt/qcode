// Mengubah lembar jadi gambar, PDF, Word, atau cetakan. PDF dan Word disusun sendiri supaya tanpa pustaka besar.
import { JENIS } from './data.js';
import { h } from './lembar.js';
const enc = new TextEncoder();
const bita = (url) => Uint8Array.from(atob(url.split(',')[1]), (c) => c.charCodeAt(0));
async function potret(hal, skala) {
  const tempat = h('div', { style: 'position:fixed;left:0;top:0;z-index:-9;pointer-events:none' }, hal); document.body.append(tempat);
  try { await document.fonts.ready; await Promise.all([...hal.querySelectorAll('img')].map((i) => i.decode().catch(() => {}))); const o = { pixelRatio: skala, quality: .93, backgroundColor: '#ffffff', width: hal.offsetWidth, height: hal.offsetHeight };
    if (hal.querySelector('img')) await htmlToImage.toJpeg(hal, o);   // Safari kadang melewatkan logo di pemotretan pertama
    return await htmlToImage.toJpeg(hal, o); } finally { tempat.remove(); }
}
const skalaCetak = (S) => 2200 / JENIS[S.jenis].w;
export const gambar = async (S, hal) => { const r = []; for (const x of hal) r.push(new Blob([bita(await potret(x, 1600 / JENIS[S.jenis].w))], { type: 'image/jpeg' })); return r; };

export async function pdf(S, hal) {
  const [mw, mh] = JENIS[S.jenis].mm.map((x) => (x / 25.4 * 72).toFixed(2)), k = skalaCetak(S), bagian = [], letak = []; let n = 0;
  const tulis = (x) => { const b = typeof x === 'string' ? enc.encode(x) : x; bagian.push(b); n += b.length; }, obj = (i, x) => { letak[i] = n; tulis(`${i} 0 obj\n`); tulis(x); };
  tulis('%PDF-1.4\n'); obj(1, '<</Type/Catalog/Pages 2 0 R>>\nendobj\n'); obj(2, `<</Type/Pages/Count ${hal.length}/Kids[${hal.map((_, i) => `${3 + i * 3} 0 R`).join(' ')}]>>\nendobj\n`);
  for (const [i, x] of hal.entries()) { const a = 3 + i * 3, w = Math.round(JENIS[S.jenis].w * k), t = Math.round(JENIS[S.jenis].h * k), j = bita(await potret(x, k)), { w: gw, h: gh } = ukuranJpeg(j) || { w, h: t }, isi = `q ${mw} 0 0 ${mh} 0 0 cm /G Do Q`;
    obj(a, `<</Type/Page/Parent 2 0 R/MediaBox[0 0 ${mw} ${mh}]/Resources<</XObject<</G ${a + 1} 0 R>>>>/Contents ${a + 2} 0 R>>\nendobj\n`);
    obj(a + 1, `<</Type/XObject/Subtype/Image/Width ${gw}/Height ${gh}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${j.length}>>\nstream\n`); tulis(j); tulis('\nendstream\nendobj\n');
    obj(a + 2, `<</Length ${isi.length}>>\nstream\n${isi}\nendstream\nendobj\n`); }
  const x = n; tulis(`xref\n0 ${letak.length}\n0000000000 65535 f \n${letak.slice(1).map((v) => `${String(v).padStart(10, '0')} 00000 n \n`).join('')}trailer\n<</Size ${letak.length}/Root 1 0 R>>\nstartxref\n${x}\n%%EOF`);
  return new Blob(bagian, { type: 'application/pdf' });
}
function ukuranJpeg(b) { for (let i = 2; i < b.length - 9;) { if (b[i] !== 255) return null; const m = b[i + 1], L = b[i + 2] << 8 | b[i + 3]; if (m >= 0xc0 && m <= 0xc3) return { h: b[i + 5] << 8 | b[i + 6], w: b[i + 7] << 8 | b[i + 8] }; i += 2 + L; } return null; }

/* ---------- Word: kop jadi latar di header, surat diketik seperti biasa ---------- */
const TCRC = Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ n >>> 1 : n >>> 1; return n >>> 0; });
const crc = (b) => { let c = ~0; for (const x of b) c = TCRC[(c ^ x) & 255] ^ c >>> 8; return ~c >>> 0; };
function zip(berkas) {
  const isi = [], daftar = []; let n = 0; const le = (v, b) => Array.from({ length: b }, (_, i) => v >>> i * 8 & 255);
  for (const [nama, x] of berkas) { const d = typeof x === 'string' ? enc.encode(x) : x, nm = enc.encode(nama), kepala = [...le(20, 2), 0, 0, 0, 0, 0, 0, 0x21, 0x5a, ...le(crc(d), 4), ...le(d.length, 4), ...le(d.length, 4), ...le(nm.length, 2), 0, 0];
    isi.push(Uint8Array.from([0x50, 0x4b, 3, 4, ...kepala]), nm, d); daftar.push(Uint8Array.from([0x50, 0x4b, 1, 2, 20, 0, ...kepala, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, ...le(n, 4)]), nm); n += 30 + nm.length + d.length; }
  const p = daftar.reduce((a, x) => a + x.length, 0); return new Blob([...isi, ...daftar, Uint8Array.from([0x50, 0x4b, 5, 6, 0, 0, 0, 0, ...le(berkas.length, 2), ...le(berkas.length, 2), ...le(p, 4), ...le(n, 4), 0, 0])], { type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' });
}
const X = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])).replace(/[\x00-\x08\x0b\x0c\x0e-\x1f]/g, '');
export async function word(S, kosong, tepi, surat) {
  const j = bita(await potret(kosong, skalaCetak(S))), W = 7560000, H = 10692000, tw = (px) => Math.round(px * 15), NS = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"', kep = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n';
  const p = (t, o = '') => `<w:p><w:pPr>${o}</w:pPr>${String(t).split('\n').map((b, i) => `<w:r>${i ? '<w:br/>' : ''}${b.split('\t').map((c, k) => `${k ? '<w:tab/>' : ''}<w:t xml:space="preserve">${X(c)}</w:t>`).join('')}</w:r>`).join('')}</w:p>`;
  const kanan = tw(794 - tepi.kiri - tepi.kanan), badan = surat.map((x) => x.ttd ? p(x.t, `<w:keepLines/><w:spacing w:before="360"/><w:ind w:left="${Math.round(kanan * .6)}"/><w:jc w:val="center"/>`) : p(x.t, `<w:tabs><w:tab w:val="left" w:pos="1150"/><w:tab w:val="right" w:pos="${kanan}"/></w:tabs>${x.rapat ? '<w:spacing w:after="0"/>' : ''}`)).join('');
  const REL = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships', rels = (...r) => `${kep}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${r.map(([i, t, g]) => `<Relationship Id="${i}" Type="${REL}/${t}" Target="${g}"/>`).join('')}</Relationships>`;
  return zip([
    ['[Content_Types].xml', `${kep}<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="jpg" ContentType="image/jpeg"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/header1.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.header+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/></Types>`],
    ['_rels/.rels', rels(['r1', 'officeDocument', 'word/document.xml'])],
    ['word/document.xml', `${kep}<w:document ${NS}><w:body>${badan || p('')}<w:sectPr><w:headerReference w:type="default" r:id="r1"/><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="${tw(tepi.atas)}" w:right="${tw(tepi.kanan)}" w:bottom="${tw(tepi.bawah)}" w:left="${tw(tepi.kiri)}" w:header="0" w:footer="0" w:gutter="0"/></w:sectPr></w:body></w:document>`],
    ['word/_rels/document.xml.rels', rels(['r1', 'header', 'header1.xml'], ['r2', 'styles', 'styles.xml'])],
    ['word/styles.xml', `${kep}<w:styles ${NS}><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri" w:cs="Calibri"/><w:sz w:val="22"/><w:lang w:val="id-ID"/></w:rPr></w:rPrDefault><w:pPrDefault><w:pPr><w:spacing w:after="160" w:line="264" w:lineRule="auto"/></w:pPr></w:pPrDefault></w:docDefaults><w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/></w:style></w:styles>`],
    ['word/header1.xml', `${kep}<w:hdr ${NS} xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"><w:p><w:pPr><w:spacing w:after="0"/></w:pPr><w:r><w:drawing><wp:anchor distT="0" distB="0" distL="0" distR="0" simplePos="0" relativeHeight="1" behindDoc="1" locked="1" layoutInCell="1" allowOverlap="1"><wp:simplePos x="0" y="0"/><wp:positionH relativeFrom="page"><wp:posOffset>0</wp:posOffset></wp:positionH><wp:positionV relativeFrom="page"><wp:posOffset>0</wp:posOffset></wp:positionV><wp:extent cx="${W}" cy="${H}"/><wp:wrapNone/><wp:docPr id="1" name="Kop surat"/><a:graphic><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic><pic:nvPicPr><pic:cNvPr id="1" name="kop.jpg"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip r:embed="r1"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="${W}" cy="${H}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:anchor></w:drawing></w:r></w:p></w:hdr>`],
    ['word/_rels/header1.xml.rels', rels(['r1', 'image', 'media/kop.jpg'])], ['word/media/kop.jpg', j]]);
}
/* ---------- cetak langsung (huruf tetap tajam) ---------- */
export function cetak(S, hal, hemat) {
  const J = JENIS[S.jenis], [mw, mh] = J.mm; document.getElementById('cetak')?.remove(); document.getElementById('kertas')?.remove();
  const lembar = []; if (hemat) for (const x of hal) { const g = h('div', { class: `hemat hemat-${S.jenis}` }); for (let i = 0; i < J.isi; i++) g.append(h('div', { class: 'satu' }, x.cloneNode(true))); lembar.push(g); } else for (const x of hal) lembar.push(h('div', { class: 'satu' }, x));
  document.head.append(h('style', { id: 'kertas' }, `@page{margin:0;size:${hemat ? S.jenis === 'nota' ? '297mm 210mm' : '210mm 297mm' : `${mw}mm ${mh}mm`}}#cetak .satu{width:${mw}mm;height:${mh}mm;overflow:hidden}#cetak .hal{zoom:${mw / 25.4 * 96 / J.w}}`));
  document.body.append(h('div', { id: 'cetak' }, lembar)); const beres = () => { document.getElementById('cetak')?.remove(); removeEventListener('afterprint', beres); }; addEventListener('afterprint', beres);
  requestAnimationFrame(() => requestAnimationFrame(() => print()));
}
