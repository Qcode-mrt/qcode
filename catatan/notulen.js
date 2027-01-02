// Notulen: membaca salinan rekaman baris demi baris, dan menggambar hasil rapat jadi satu halaman.
import { aman, dadu, q } from '../kreasi/alat.js';
import { ikon, lebar, tulis } from '../rambu/gaya.js';

/* ---------- salinan rekaman ---------- */
export const keDetik = (s) => { const m = /(\d{1,3}(?::\d{2}){1,2})/.exec(String(s || '')); return m ? m[1].split(':').reduce((a, x) => a * 60 + +x, 0) : null; };
export const keJam = (d) => { d = Math.max(0, Math.floor(d)); const j = Math.floor(d / 3600), p = (x) => String(x).padStart(2, '0'); return j ? `${j}:${p(Math.floor(d / 60) % 60)}:${p(d % 60)}` : `${Math.floor(d / 60)}:${p(d % 60)}`; };
const BARIS = /^(?:\[(\d{1,3}(?::\d{2}){1,2})\]\s*)?(?:([^:.,?![\]]{1,32}):\s+)?(.*)$/;
/** Baris salinan satu bagian rekaman: { jam (detik dalam bagian itu) atau null, siapa, teks }. */
export const baris = (r) => String(r.teks || '').split('\n').map((s) => s.trim()).filter(Boolean).map((s) => { const [, j, siapa, teks] = BARIS.exec(s); return { jam: j ? Math.min(keDetik(j), Math.max(0, r.detik - 1)) : null, siapa: siapa || '', teks: teks || siapa || '' }; });
export const mulaiBagian = (c, i) => c.rekam.slice(0, i).reduce((a, r) => a + r.detik, 0);
/** Detik sejak awal rapat jadi [bagian ke berapa, detik di bagian itu]. */
export const cariBagian = (c, d) => { let i = 0; while (i < c.rekam.length - 1 && d >= c.rekam[i].detik) d -= c.rekam[i++].detik; return [i, Math.min(d, Math.max(0, (c.rekam[i]?.detik || 1) - 1))]; };
/** Bahan rekap: waktu dihitung dari awal rapat, supaya tiap keputusan bisa menunjuk detik ucapannya. */
export const teksBerjam = (c) => [c.isi?.trim(), ...c.rekam.map((r, i) => r.teks && r.teks !== '[hening]' ? baris(r).map((b) => `${b.jam == null ? '' : `[${keJam(mulaiBagian(c, i) + b.jam)}] `}${b.siapa ? `${b.siapa}: ` : ''}${b.teks}`).join('\n') : '')].filter(Boolean).join('\n\n');
/** Ganti "Pembicara 1" jadi nama orangnya, di salinan dan di rekap. */
export function gantiNama(c, lama, nama) {
  const aw = lama.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), awal = new RegExp(`^(\\[[\\d:]+\\]\\s*)?${aw}:`, 'gm'), kata = new RegExp(`(?<![\\p{L}\\p{N}])${aw}(?![\\p{L}\\p{N}])`, 'gu'), dalam = (x) => typeof x === 'string' ? x.replace(kata, () => nama) : Array.isArray(x) ? x.map(dalam) : x && typeof x === 'object' ? Object.fromEntries(Object.entries(x).map(([k, v]) => [k, dalam(v)])) : x;
  for (const r of c.rekam) if (r.teks) r.teks = r.teks.replace(awal, (s, j = '') => `${j}${nama}:`); if (c.rekap) c.rekap = dalam(c.rekap);
}
export const butir = (x) => typeof x === 'string' ? { teks: x } : x;

/* ---------- gambar ---------- */
const TEMA = {
  spidol: { nama: 'Papan putih', b: '#ffffff', t: '#22304a', r: '#5b6780', a: '#d8412f', s: '#ffe45c', k: '#eef4ff', f: 'QCaveat', j: 'QCaveat' }, papan: { nama: 'Papan tulis', b: '#1f3b31', t: '#f6f4e6', r: '#bcd0c2', a: '#ffd766', s: '#3f6a55', k: '#2a4d40', f: 'QCaveat', j: 'QCaveat', tepi: '#8a5a33' },
  buku: { nama: 'Buku tulis', b: '#fffdf3', t: '#1d3557', r: '#66718a', a: '#c8102e', s: '#ffd3da', k: '#f4efd9', f: 'QCaveat', j: 'QKaushan', garis: '#cfe0ee' }, rapi: { nama: 'Rapi', b: '#f6efe2', t: '#2b211a', r: '#786a5b', a: '#b4472b', s: '#f3cf9d', k: '#fffaf0', f: 'QBarlow', j: 'QBrico' },
};
export const TEMA_NAMA = Object.entries(TEMA).map(([k, v]) => [k, v.nama]);
const KATA = [[/forklif/i, 'forklif'], [/truk|kirim|muat|ekspedisi|palet/i, 'palet'], [/stok|barang|gudang|sparepart|suku cadang|opname/i, 'tumpuk'], [/lapor|dokumen|surat|\bdata\b|rekap|formulir|notulen/i, 'kertas'], [/aplikasi|komputer|sistem|laptop|website|input/i, 'komputer'], [/telepon|hubungi|telpon|vendor|supplier/i, 'telepon'], [/foto|gambar|dokumentasi/i, 'foto'], [/bersih|sapu|rapikan|5r/i, 'sapu'], [/listrik|daya/i, 'listrik'], [/api|apar|kebakaran/i, 'apar'], [/helm|apd|sepatu|keselamatan|safety/i, 'helm'], [/mesin|perbaik|servis|service|rusak/i, 'terjepit'], [/rapat|tim|orang|karyawan|lembur|jadwal/i, 'antre'], [/kunci|akses|izin/i, 'gembok'], [/ide|usul|rencana|campaign|acara/i, 'lampu'], [/makan|kantin|konsumsi/i, 'makan']];
const gambarnya = (s) => KATA.find(([r]) => r.test(s))?.[1] || 'tulis';
/** Garis seperti digambar tangan. */
const goyang = (r, x1, y1, x2, y2, w, t) => { const n = 4, p = (i) => [x1 + (x2 - x1) * i / n + r(-3, 3), y1 + (y2 - y1) * i / n + r(-3, 3)]; let d = `M${q(x1)} ${q(y1)}`; for (let i = 1; i <= n; i++) { const [a, b] = p(i - .5), [c, e] = p(i); d += `Q${q(a)} ${q(b)} ${q(c)} ${q(e)}`; } return `<path d="${d}" fill="none" stroke="${w}" stroke-width="${t}" stroke-linecap="round"/>`; };
const kotak = (r, x, y, w, h, c, t) => goyang(r, x, y, x + w, y, c, t) + goyang(r, x + w, y, x + w, y + h, c, t) + goyang(r, x + w, y + h, x, y + h, c, t) + goyang(r, x, y + h, x, y, c, t);
const KULIT = ['#f3c9a2', '#e0a878', '#c98a5b'], RAMBUT = ['#2a201b', '#4a2f1e', '#1d2233', '#5d4037'];
function orang(nama, x, y, r, T) { const d = dadu(nama), k = KULIT[Math.floor(d(0, 3))], h = RAMBUT[Math.floor(d(0, 4))], m = Math.floor(d(0, 4)); return `<circle cx="${x}" cy="${y}" r="${r}" fill="${T.s}"/>` + (m === 1 ? `<path d="M${x - r * .62} ${y + r * .5}V${y - r * .05}a${r * .62} ${r * .62} 0 0 1 ${r * 1.24} 0V${y + r * .5}z" fill="${h}"/>` : '') + `<path d="M${x - r * .7} ${y + r * .72}Q${x} ${y + r * .2} ${x + r * .7} ${y + r * .72}A${r} ${r} 0 0 1 ${x - r * .7} ${y + r * .72}Z" fill="${T.a}"/><circle cx="${x}" cy="${y}" r="${r * .48}" fill="${k}"/><path d="M${x - r * .5} ${y - r * .02}C${x - r * .56} ${y - r * .72} ${x + r * .56} ${y - r * .72} ${x + r * .5} ${y - r * .02}Q${x + r * (m === 2 ? .1 : .3)} ${y - r * .36} ${x - r * .5} ${y - r * .02}Z" fill="${h}"/>${m === 3 ? `<circle cx="${x}" cy="${y - r * .66}" r="${r * .17}" fill="${h}"/>` : ''}<circle cx="${x - r * .17}" cy="${y + r * .03}" r="${r * .05}" fill="#222"/><circle cx="${x + r * .17}" cy="${y + r * .03}" r="${r * .05}" fill="#222"/><path d="M${x - r * .15} ${y + r * .2}q${r * .15} ${r * .13} ${r * .3} 0" fill="none" stroke="#222" stroke-width="${r * .05}" stroke-linecap="round"/>`; }
function tanggalan(teks, x, y, T, r) { const L = tulis(teks, { x: x - 72, y: y + 12, w: 144, h: 62, f: T.f, maks: 34, baris: 2, lh: .96, a: 'middle', c: T.t, v: .5 }); return `<path d="M${x - 78} ${y - 34}h156v112h-156z" fill="${T.k}"/><path d="M${x - 78} ${y - 34}h156v34h-156z" fill="${T.a}"/>` + kotak(r, x - 78, y - 34, 156, 112, T.t, 4) + goyang(r, x - 40, y - 48, x - 40, y - 22, T.t, 6) + goyang(r, x + 40, y - 48, x + 40, y - 22, T.t, 6) + L.s; }

/** Halaman notulen. Tingginya mengikuti isi. Mengembalikan { s, mm }. */
export function gambarNotulen({ judul, tanggal, keputusan, tugas, poin, ringkas }, tema = 'spidol') {
  const T = TEMA[tema] || TEMA.spidol, r = dadu(judul + tema), M = 64, W = 1000; let y = 70, s = '';
  const tl = (t, o) => { const L = tulis(t, { f: T.f, c: T.t, h: 9999, ...o, y }); s += L.s; y += L.t; return L; };
  const J = tulis(judul, { x: M, y, w: W - M * 2, h: 210, f: T.j, maks: 88, baris: 2, lh: 1.04, a: 'middle', c: T.t }); s += J.s; y += J.t + 16; s += goyang(r, W / 2 - 190, y, W / 2 + 190, y, T.a, 8); y += 20; tl(tanggal, { x: M, w: W - M * 2, maks: 36, baris: 1, a: 'middle', c: T.r }); y += 8; if (ringkas) { tl(ringkas, { x: M + 30, w: W - M * 2 - 60, maks: 36, baris: 6, lh: 1.2, a: 'middle' }); y += 6; }
  const kepala = (n) => { y += 26; const w = lebar(n, T.f) * 52; s += `<path d="M${M - 8} ${y + 26}L${M + w + 22} ${y + 20}V${y + 54}L${M - 4} ${y + 58}Z" fill="${T.s}"/>`; tl(n, { x: M, w: W - M * 2, maks: 52, baris: 1 }); y += 14; };
  const deret = (n, D) => { if (!D.length) return; kepala(n); D.forEach((x, i) => { const ada = !!(x.siapa || x.kapan), lb = ada ? (x.kapan ? x.siapa ? 350 : 500 : 560) : 690, L = tulis(x.teks, { x: M + 176, y: 0, w: lb, h: 9999, f: T.f, maks: 41, baris: 7, lh: 1.14, c: T.t }), h = Math.max(ada ? 158 : 96, L.t + 30), cy = y + h / 2; if (i) s += goyang(r, M, y, W - M, y, T.k === '#ffffff' ? T.r : T.garis || T.s, 3);
    s += kotak(r, M + 4, cy - 23, 46, 46, T.t, 5) + (x.ok || n === 'Keputusan' ? `<path d="M${M + 12} ${q(cy)}l14 16 34-46" fill="none" stroke="${T.a}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>` : '') + ikon(gambarnya(x.teks), M + 118, cy, 37, T.t, T.b) + `<g transform="translate(0 ${q(cy - L.t / 2)})">${L.s}</g>`;
    if (x.siapa) { const px = x.kapan ? 708 : 852; s += goyang(r, M + 176 + lb + 8, cy - 14, px - 66, cy - 14, T.r, 5) + `<path d="M${px - 78} ${q(cy - 25)}l14 11-14 11" fill="none" stroke="${T.r}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>` + orang(x.siapa, px, q(cy - 18), 46, T) + tulis(x.siapa, { x: px - 78, y: cy + 32, w: 156, h: 40, f: T.f, maks: 34, baris: 1, a: 'middle', c: T.t }).s; } if (x.kapan) s += tanggalan(x.kapan, 858, q(cy - 18), T, r); y += h; }); };
  deret('Keputusan', keputusan); deret('Tugas', tugas); if (poin.length && !keputusan.length) { kepala('Poin penting'); poin.forEach((p) => { s += `<circle cx="${M + 12}" cy="${q(y + 24)}" r="8" fill="${T.a}"/>`; tl(p, { x: M + 40, w: W - M * 2 - 40, maks: 39, baris: 6, lh: 1.16 }); y += 10; }); } y += 60; const H = Math.max(620, Math.round(y));
  let dasar = `<rect width="${W}" height="${H}" fill="${T.b}"/>`; if (T.garis) { let d = ''; for (let i = 130; i < H; i += 46) d += `M0 ${i}H${W}`; dasar += `<path d="${d}" stroke="${T.garis}" stroke-width="2.500" opacity=".7"/><path d="M40 0V${H}" stroke="#f0a3ad" stroke-width="3"/>`; } if (T.tepi) dasar += `<path d="M10 10H${W - 10}V${H - 10}H10Z" fill="none" stroke="${T.tepi}" stroke-width="20"/>`;
  return { s: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${aman(judul)}">${dasar}${s}</svg>`, mm: [210, q(210 * H / W)] };
}
