// Label kirim (alamat vendor, STO, koli) dan label barang/rak. Lebar kerja 1000 satuan, tinggi mengikuti ukuran label.
import qrcode from '../cetak/lib/qrcode.mjs';
import { TOKOH, tokoh } from './tokoh.js';
import { BUAT, desain, adaTokoh, logoLabel, latar, lebar, baris, tinta, f1, aman, nomorBaru } from './label.js';
const W = 1000, T = '#1b1420', B = ['Barlow', 700], N = ['Nunito', 800];
const kt = (x, y, w, h, f, r = 0, g = '', t = 4) => `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" rx="${r}" fill="${f}"${g ? ` stroke="${g}" stroke-width="${t}"` : ''}/>`;
const tx = (t, x, y, uk, [f, w], warna, a = 'start') => `<text x="${f1(x)}" y="${f1(y)}" font-family="${f}" font-weight="${w}" font-size="${f1(uk)}" text-anchor="${a}" fill="${warna}">${aman(t)}</text>`;
const muat = (t, uk, w, h) => Math.min(uk, uk * w / Math.max(1, lebar(t, uk, ...h)));
/* Potong teks per kata; kata yang lebih lebar dari kolom dipotong per huruf */
export function lipat(teks, uk, w, h) {
  const o = []; for (const b of baris(teks)) { let s = ''; for (let q of b.split(/\s+/)) { while (lebar(q, uk, ...h) > w && q.length > 1) { let n = q.length - 1; while (n > 1 && lebar(q.slice(0, n), uk, ...h) > w) n--; if (s) o.push(s); s = ''; o.push(q.slice(0, n)); q = q.slice(n); } const c = s ? `${s} ${q}` : q; if (lebar(c, uk, ...h) > w && s) { o.push(s); s = q; } else s = c; } if (s) o.push(s); } return o;
}
const simpanQr = {}; const qr = (isi, x, y, s) => { const d = simpanQr[isi] ??= (() => { try { const q = qrcode(0, 'M'); q.addData(isi.normalize('NFD').replace(/[^\x20-\x7e\n]/g, '')); q.make(); const n = q.getModuleCount(); let p = ''; for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (q.isDark(r, c)) p += `M${c} ${r}h1v1h-1z`; return { n, p }; } catch { return null; } })(); return d ? `${kt(x, y, s, s, '#fff', 10)}<path transform="translate(${f1(x + s * .07)} ${f1(y + s * .07)}) scale(${(s * .86 / d.n).toFixed(4)})" d="${d.p}" fill="${T}" shape-rendering="crispEdges"/>` : ''; };
const bingkai = (L, U, H, D, o, isi) => { const id = nomorBaru(); return `<svg xmlns="http://www.w3.org/2000/svg" ${o.mmLuar ? `x="${o.x}" y="${o.y}" width="${U.lebar}" height="${U.tinggi}"` : `width="${W}" height="${H}"`} viewBox="0 0 ${W} ${H}"><clipPath id="${id}"><rect width="${W}" height="${H}"/></clipPath><g clip-path="url(#${id})"><g transform="scale(${W / 700})">${latar(L, U, H * .7, D)}</g>${isi}<rect width="${W}" height="${H}" fill="none" stroke="${T}" stroke-width="4"/></g></svg>`; };
const s = (v) => String(v ?? '').trim();

export const TANDA = { banting: 'JANGAN DIBANTING', pecah: 'BARANG PECAH BELAH', air: 'JANGAN KENA AIR', atas: 'POSISI TEGAK', segera: 'SEGERA' };
const IKON = { banting: 'M4 9l8-5 8 5-8 5zM4 9v7l8 5 8-5V9M12 14v7', pecah: 'M7 3h10l-1 7a4 4 0 0 1-8 0zM12 14v6M8 21h8M12 3l-1.500 3 3 2-1.500 3', air: 'M3 12a9 9 0 0 1 18 0zM12 12v7a2 2 0 0 1-4 0M12 1v2', atas: 'M7 20V6M3.500 9.500L7 6l3.500 3.500M17 20V6M13.500 9.500L17 6l3.500 3.500', segera: 'M13 2L5 14h6l-1 8 9-12h-6z' };

BUAT.kirim = (L, U, o) => {
  const D = desain(L.desain), H = Math.round(W * U.tinggi / U.lebar), rebah = H < 950, orang = adaTokoh(L, U) && TOKOH[D.id], logo = logoLabel(L, U), tepi = rebah ? 26 : 34, tanda = Object.keys(TANDA).filter((k) => L.tanda?.[k]), g = o.samar ? ' opacity=".42"' : '';
  const koli = Math.max(1, parseInt(L.koli, 10) || 1), ke = L.ke || 1, dok = s(L.no), judulDok = s(L.dok) || 'STO', kolom = rebah ? 262 : 0, bawah = rebah ? tepi : Math.max(H * .21, tanda.length > 2 ? 270 : 0), pw = W - tepi * 2 - kolom, ph = H - tepi - bawah, dalam = rebah ? 26 : 38, x0 = tepi + dalam, w = pw - dalam * 2, isiQr = [dok && `${judulDok} ${dok}`, s(L.kepada), `Koli ${ke}/${koli}`].filter(Boolean).join('\n');
  const dari = s(U.dari), abu = '#5f5766', tag = (t, y, z) => { const l = lebar(t, z, ...B) + z * .9; return kt(x0, y, l, z * 1.45, D.a, 6) + tx(t, x0 + z * .45, y + z * 1.08, z, B, tinta(D.a)); };
  // Semua ukuran dikecilkan bersama sampai isi label pas di kertasnya
  const susun = (k) => {
    let y = tepi + dalam * .8, a = ''; const hk = (rebah ? 92 : 128) * Math.max(k, .7);
    if (logo) a += `<image href="${logo}" x="${x0}" y="${f1(y)}" width="${f1(w * .46)}" height="${f1(hk)}" preserveAspectRatio="xMinYMid meet"/>`; else if (dari) a += tx(dari, x0, y + hk * .64, muat(dari, 46 * k, w * .5, B), B, D.a);
    if (dok) { const t = `${judulDok} ${dok}`; a += tx(t, x0 + w, y + hk * (s(L.tanggal) ? .5 : .66), muat(t, hk * .56, w * (logo || dari ? .5 : 1), B), B, T, 'end'); } if (s(L.tanggal)) a += tx(s(L.tanggal), x0 + w, y + hk * .92, muat(s(L.tanggal), hk * .3, w * .48, N), N, abu, 'end');
    if (logo || dari || dok || s(L.tanggal)) { y += hk + 16 * k; a += `<path d="M${x0} ${f1(y)}h${w}" stroke="${D.b}" stroke-width="6"/>`; y += 22 * k; }
    const zt = 30 * k; a += tag('KEPADA', y, zt); y += zt * 1.45 + 6 * k;
    const tulis = (t, uk, h, warna, jarak, lw = w) => { for (const b of lipat(t, uk, lw, h)) { y += uk * jarak; a += tx(b, x0, y - uk * .16, uk, h, warna); } };
    tulis(L.kepada, (rebah ? 74 : 92) * k, B, T, 1.04); const up = [s(L.up) && `UP: ${s(L.up)}`, s(L.telp)].filter(Boolean).join('   '); if (up) { y += 4 * k; tulis(up, 44 * k, N, D.a, 1.16); } y += 4 * k; tulis(L.alamat, 46 * k, N, '#2c2633', 1.2);
    const kanan = rebah ? 0 : 214 * Math.max(k, .72), y1 = y + 22 * k, wi = w - (kanan ? kanan + 24 : 0); a += `<path d="M${x0} ${f1(y1)}h${w}" stroke="${D.b}" stroke-width="4"/>`; y = y1 + 14 * k;
    const isiB = [s(L.isi), rebah && s(L.berat) && `Berat ${s(L.berat)}`].filter(Boolean).join('. '); if (isiB) { a += tx('ISI', x0, y + 30 * k, 30 * k, B, abu); y += 32 * k; tulis(isiB, 40 * k, N, T, 1.18, wi); y += 8 * k; }
    if (!rebah) { const z = 56 * k, ks = [[`KOLI`, `${ke} / ${koli}`], s(L.berat) && ['BERAT', s(L.berat)]].filter(Boolean), bw = Math.min(290, (wi - 14) / ks.length); ks.forEach(([p, v], i) => { const x = x0 + i * (bw + 14); a += kt(x, y, bw, z * 1.9, '#fff', 8, D.a, 5) + tx(p, x + 16, y + z * .62, z * .46, B, abu) + tx(v, x + 16, y + z * 1.6, muat(v, z, bw - 32, B), B, T); }); y += z * 1.9; a += qr(isiQr, x0 + w - kanan, y1 + 14 * k, kanan); y = Math.max(y, y1 + 14 * k + kanan); }
    if (dari || s(U.dariAlamat)) { y += 14 * k; const p = [`Pengirim: ${dari}`, s(U.dariAlamat), s(U.dariTelp)].filter(Boolean).join(', '); tulis(p, 30 * k, N, abu, 1.2); }
    return { a, y };
  };
  // Label rebah: tanda berjajar di kaki kertas, turun baris kalau tidak muat
  const zc = 25, tata = []; let barisT = 0; if (rebah && tanda.length) { let x = tepi + 14; for (const n of tanda) { const l = lebar(TANDA[n], zc, ...B) + zc * 2.500; if (x + l > tepi + pw - 14) { barisT++; x = tepi + 14; } tata.push([n, x, barisT]); x += l + 10; } barisT++; }
  let k = 1.5, r = susun(k); while (r.y > tepi + ph - dalam * .6 - barisT * zc * 1.95 && k > .3) r = susun(k -= .035);
  let kakiS = ''; const chip = (n, x, y, z) => { const t = TANDA[n], l = lebar(t, z, ...B) + z * 2.500; return kt(x, y, l, z * 1.7, n === 'segera' ? '#d92a1c' : '#fffdf8', 8, T, 4) + `<g transform="translate(${f1(x + z * .4)} ${f1(y + z * .27)}) scale(${(z * 1.15 / 24).toFixed(3)})" fill="none" stroke="${n === 'segera' ? '#fff' : T}" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round"><path d="${IKON[n]}"/></g>` + tx(t, x + z * 1.9, y + z * 1.2, z, B, n === 'segera' ? '#fff' : T); };
  if (rebah) { const x = W - tepi - kolom + 22, q = kolom - 22, st = Math.min(q + 46, H * .44); kakiS = qr(isiQr, x, tepi, q) + kt(x, tepi + q + 14, q, 92, '#fffdf8', 10, D.a, 5) + tx('KOLI', x + 16, tepi + q + 46, 24, B, abu) + tx(`${ke} / ${koli}`, x + q - 16, tepi + q + 80, 58, B, T, 'end') + (orang ? tokoh(D.id, x + q / 2 - st / 2, H - st + 2, st) : '') + tata.map(([n, x, r]) => chip(n, x, H - tepi - 12 - (barisT - r) * zc * 1.95, zc)).join(''); }
  else { const st = bawah * 1.12, z = Math.min(40, (bawah - 40) / Math.max(1, tanda.length) / 1.95); kakiS = (orang ? tokoh(D.id, W - st - 24, H - st + 2, st) : '') + tanda.map((n, i) => chip(n, tepi, H - bawah + (bawah - tanda.length * z * 1.95 + z * .25) / 2 + i * z * 1.95, z)).join(''); }
  return bingkai(L, U, H, D, o, kt(tepi, tepi, pw, ph, '#fffdf8', 16, D.a, 7).replace('/>', ` fill-opacity="${L.panel ?? .97}"/>`) + `<g${g}>${r.a}</g>` + kakiS);
};

BUAT.barang = (L, U, o) => {
  const D = desain(L.desain), H = Math.round(W * U.tinggi / U.lebar), orang = adaTokoh(L, U) && TOKOH[D.id], tepi = 26, kol = Math.min(H * .5, 250), pw = W - tepi * 2 - kol, ph = H - tepi * 2, g = o.samar ? ' opacity=".42"' : '', kode = s(L.kode), q = kode ? Math.min(ph - 44, pw * .34) : 0, x0 = tepi + 24 + (q ? q + 22 : 0), w = tepi + pw - 24 - x0, abu = '#5f5766';
  const susun = (k) => { let y = tepi + 14, a = ''; const tulis = (t, uk, h, c, j) => { for (const b of lipat(t, uk, w, h)) { y += uk * j; a += tx(b, x0, y - uk * .17, uk, h, c); } }; if (kode) { const z = muat(kode, 118 * k, w, B); y += z * 1.02; a += tx(kode, x0, y - z * .14, z, B, D.a); } tulis(L.nama, 66 * k, N, T, 1.08); const ket = [s(L.min) && `Min ${s(L.min)}`, s(L.maks) && `Maks ${s(L.maks)}`, s(L.satuan)].filter(Boolean).join('  ·  '); if (ket) { y += 6 * k; tulis(ket, 48 * k, N, abu, 1.14); } if (s(L.rak)) { const t = `RAK ${s(L.rak)}`.replace(/^RAK rak /i, 'RAK '), z = muat(t, 78 * k, w - 40, B); y += 12 * k; a += kt(x0, y, lebar(t, z, ...B) + 40, z * 1.3, D.a, 8) + tx(t, x0 + 20, y + z * 1, z, B, tinta(D.a)); y += z * 1.3; } return { a, y }; };
  let k = 1.3, r = susun(k); while (r.y > tepi + ph - 14 && k > .22) r = susun(k -= .035); const geser = Math.max(0, (tepi + ph - 14 - r.y) / 2), logo = logoLabel(L, U), st = Math.min(kol + 40, H * .66), x = W - tepi - kol;
  return bingkai(L, U, H, D, o, kt(tepi, tepi, pw, ph, '#fffdf8', 16, D.a, 7).replace('/>', ` fill-opacity="${L.panel ?? .97}"/>`) + `<g${g}>${q ? qr(kode, tepi + 20, tepi + (ph - q) / 2, q) : ''}<g transform="translate(0 ${f1(geser)})">${r.a}</g></g>` + (logo ? kt(x + 16, tepi, kol - 16, H * .26, '#fffdf8', 10, D.a, 4) + `<image href="${logo}" x="${f1(x + 26)}" y="${tepi + 8}" width="${f1(kol - 36)}" height="${f1(H * .26 - 16)}" preserveAspectRatio="xMidYMid meet"/>` : '') + (orang ? tokoh(D.id, x + 8 + kol / 2 - st / 2, H - st + 2, st) : ''));
};

/* ---- baca alamat yang ditempel dari WA atau email ---- */
export function uraiAlamat(teks) {
  const o = { kepada: '', up: '', telp: '', alamat: '', no: '', dok: '', koli: '', berat: '', isi: '' }, sisa = [];
  for (let b of baris(teks)) {
    b = b.replace(/^[*•\-–\s]+|\*+/g, '').trim(); const l = b.match(/^(kepada(?: yth\.?)?|yth\.?|nama(?: (?:pt|vendor|perusahaan|toko))?|vendor|penerima|tujuan|alamat(?: (?:kirim|lengkap|pengiriman))?|up|u\.p\.?|attn|pic|telp?(?:on)?|telepon|no\.? ?(?:hp|telp|wa)|hp|wa|isi(?: barang)?|barang|jumlah|koli|colly|berat)\s*[:.=]\s*(.*)$/i);
    if (l) { const n = l[1].toLowerCase(), v = l[2].trim(); if (!v) continue; const kunci = /alamat|tujuan/.test(n) ? 'alamat' : /^(up|u\.p|attn|pic|penerima)/.test(n) ? 'up' : /telp|telepon|hp|wa$/.test(n) ? 'telp' : /isi|barang/.test(n) ? 'isi' : /koli|colly|jumlah/.test(n) ? 'koli' : /berat/.test(n) ? 'berat' : 'kepada'; if (kunci === 'alamat') { sisa.push(v); } else if (!o[kunci]) { o[kunci] = kunci === 'koli' ? (v.match(/\d+/) || [''])[0] : v; continue; } if (kunci !== 'alamat') sisa.push(v); continue; }
    const ambil = (re, f) => { const m = b.match(re); if (m && f(m)) b = b.replace(m[0], ' ').replace(/\s{2,}/g, ' ').replace(/^[\s,;:()/-]+|[\s,;:(/-]+$/g, ''); };
    ambil(/\b(STO|PO|DO|SJ|SPB|RESI)\b[\s.:#-]*(?:no(?:mor)?[\s.:#-]*)?([A-Z0-9][A-Z0-9/.-]*\d[A-Z0-9/.-]*)/i, (m) => !o.no && (o.dok = m[1].toUpperCase(), o.no = m[2]));
    ambil(/(?:\b(?:telp?|telepon|hp|wa|no\.? ?hp)\b[\s.:]*)?(?:\+?62|0)[\d][\d\s.()-]{6,14}\d/i, (m) => !o.telp && (o.telp = m[0].replace(/^[^\d+]+/, '').trim()));
    ambil(/\b(\d{1,3})\s*(?:koli|colly|dus|box|karton|palet|pallet)\b/i, (m) => !o.koli && (o.koli = m[1])); ambil(/\b\d+(?:[.,]\d+)?\s*(?:kg|ton|gram)\b/i, (m) => !o.berat && (o.berat = m[0]));
    ambil(/^(?:up|u\.p\.?|attn|pic)\b[\s.:]+(.+)$/i, (m) => !o.up && (o.up = m[1])); if (b && !/^(?:tolong|mohon|minta|harap)?\s*(?:di)?kirim(?:kan)?\s*(?:ke|kan ke)?\s*(?:alamat)?\s*:?$/i.test(b) && !/^(?:berikut|ini)?\s*alamat(?:nya)?\s*:?$/i.test(b)) sisa.push(b);
  }
  if (!o.kepada) { let i = sisa.findIndex((x) => /^(PT|CV|UD|TB|Toko|Bengkel|Koperasi)\b/i.test(x)); if (i < 0 && !/^(jl|jalan|kp|kawasan|komplek|perum|gg|ruko)\b/i.test(sisa[0] || '')) i = 0; if (i >= 0 && sisa.length) [o.kepada] = sisa.splice(i, 1); }
  o.alamat = sisa.join(', ').replace(/,\s*,/g, ',').replace(/\s+,/g, ','); return o;
}
