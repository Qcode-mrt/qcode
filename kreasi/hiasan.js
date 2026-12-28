// Hiasan halaman dalam buku: letak stiker, tema, warna pinggir, dan kepala halaman. Semua ukuran dalam mm.
import { NAMA } from '../belajar/gambar.js';
import { q, ulang, nomor, dadu, P, garis, B, K, G, tx, gambar, tepi, bintang, hati, daun, bunga } from './alat.js';

export const LETAK = { samping: 'Di samping kertas', pojok: 'Di pojok bawah', bawah: 'Berjajar di bawah', bingkai: 'Bingkai keliling', samar: 'Besar samar di tengah', tanpa: 'Tanpa stiker' };
export const KEPALA = { tanggal: 'Hari dan tanggal', lengkap: 'Hari, tanggal, nilai, paraf', tanpa: 'Kosong' };
export const GAYA_STIKER = { warna: 'Berwarna', garis: 'Garis saja, bisa diwarnai' };
export const PINGGIR = [['Kuning', '#fff0b8', '#ffd45c', '#8a6400'], ['Merah muda', '#ffe0ea', '#ff9dbc', '#a8325c'], ['Hijau', '#dcf3d3', '#8fd07f', '#2d7a3b'], ['Ungu', '#e9defc', '#b99af0', '#5f3aa8'], ['Jingga', '#ffe3cc', '#ffab70', '#a84a0c'], ['Toska', '#d2f1ec', '#6fcdbd', '#0f6b60'], ['Krem', '#f4ead8', '#d9b98a', '#7a5528'], ['Langit', '#dcecff', '#94c3f5', '#1f5c99']];
// tema: [nama, warna pinggir, motif kecil, isi stiker]
export const TEMA_STIKER = {
  geng: ['Geng Lucu', 0, 'bintang', ['cabaisuper', 'stroberibalet', 'tahuninja', 'monsterbulu', 'ondeastronot', 'donatdj', 'robotkulkas', 'nanasgitar', 'bobaskate', 'semangkabola', 'telurdino', 'pisangdetektif', 'jagungkoboi', 'ketupatkoki']],
  antariksa: ['Luar Angkasa', 3, 'bintang', ['roket', 'ondeastronot', 'bulan', 'bintang', 'matahari', 'awanpelukis', 'monsterbulu', 'robotkulkas']],
  laut: ['Bawah Laut', 5, 'gelembung', ['gurita', 'ikan', 'kura', 'perahu', 'pinguin', 'bebek', 'katak', 'siput']],
  kebun: ['Kebun Bunga', 1, 'bunga', ['kelinci', 'kupu', 'bunga', 'lebah', 'siput', 'jamur', 'ulat', 'pelangi', 'pohon', 'matahari']],
  dino: ['Dunia Dino', 2, 'daun', ['dino', 'telurdino', 'pohon', 'kuedino', 'daun', 'telur', 'matahari', 'jamur']],
  kue: ['Kue & Manis', 1, 'hati', ['kuetingkat', 'donat', 'eskrim', 'kuestroberi', 'kuecupcake', 'kueistana', 'stroberi', 'kuepotong', 'bobaskate', 'kueberuang']],
  hewan: ['Hewan Lucu', 4, 'hati', ['kucing', 'panda', 'kelinci', 'koala', 'singa', 'gajah', 'beruang', 'pinguin', 'monyet', 'harimau', 'jerapah', 'hantu']],
  jalan: ['Kendaraan', 7, 'titik', ['mobil', 'bus', 'kereta', 'roket', 'truk', 'pesawat', 'damkar', 'helikopter', 'sepeda', 'ambulans', 'perahu', 'motor']],
  buah: ['Buah Segar', 2, 'daun', ['apel', 'stroberi', 'pisang', 'semangka', 'nanas', 'jeruk', 'anggur', 'mangga', 'alpukat', 'buahnaga', 'ceri', 'lemon']],
  sekolah: ['Sekolah', 4, 'bintang', ['buku', 'pensil', 'lampu', 'bola', 'apel', 'topi', 'xilofon', 'bintang', 'foto', 'balon']],
  langit: ['Langit Ceria', 7, 'bintang', ['pelangi', 'awan', 'matahari', 'bulan', 'awanpelukis', 'balon', 'siputbalon', 'pesawat', 'kupu', 'bintang']],
  islami: ['Islami', 5, 'bintang', ['masjid', 'bulan', 'bintang', 'ketupat', 'lampu', 'domba', 'awan', 'hati']],
};
for (const k in TEMA_STIKER) TEMA_STIKER[k][3] = TEMA_STIKER[k][3].filter((i) => NAMA[i]);
const COCOK = { geng: 'geng', antariksa: 'antariksa', laut: 'laut', kebun: 'kebun', dino: 'dino', kue: 'kue', kucing: 'hewan', pelangi: 'langit', papantulis: 'sekolah', kawung: 'kebun', retro: 'jalan', gunung: 'langit', bentuk: 'geng', jalan: 'jalan', marmer: 'sekolah', tropis: 'buah' };
export const temaSampul = (s) => COCOK[s] || 'geng';
/** Pilihan jadi daftar stiker, warna, dan motif yang siap dipakai. */
export function bahan(o) {
  const t = TEMA_STIKER[o.tema] ? o.tema : temaSampul(o.sampul), T = TEMA_STIKER[t], pilihan = (o.pilih || []).filter((i) => NAMA[i] || o.foto?.[i]);
  return { isi: o.tema === 'sendiri' && pilihan.length ? pilihan : T[3], motif: T[2], w: PINGGIR[o.pinggir ?? T[1]] || PINGGIR[0], garis: o.gayaStiker === 'garis', foto: o.foto || {} };
}
/* Satu stiker: gambar bawaan bertepi putih, atau foto sendiri dalam bingkai putih */
function stiker(b, id, x, y, s, r = 0, luar = '') {
  const f = b.foto[id]; if (f) { const k = Math.min(1, 1 / Math.max(f.w / f.h, f.h / f.w)), w = f.w >= f.h ? s : s * k, h = f.w >= f.h ? s * k : s, dx = x + (s - w) / 2, dy = y + (s - h) / 2; return G(`rotate(${r} ${q(x + s / 2)} ${q(y + s / 2)})`, (f.png ? '' : (luar ? K(dx - s * .05, dy - s * .05, w + s * .1, h + s * .1, luar, s * .07) : '') + K(dx - s * .035, dy - s * .035, w + s * .07, h + s * .07, '#fff', s * .06)) + `<image href="${f.src}" x="${q(dx)}" y="${q(dy)}" width="${q(w)}" height="${q(h)}"/>`); }
  return G(`rotate(${r} ${q(x + s / 2)} ${q(y + s / 2)})`, (luar ? tepi(id, x, y, s, 26, luar) : '') + tepi(id, x, y, s, luar ? 22 : 17, '#ffffff') + gambar(id, x, y, s, b.garis ? 'garis' : 'warna', 4.4));
}
const motif = (m, x, y, r, w) => m === 'hati' ? hati(q(x), q(y), r * .8, w) : m === 'bunga' ? bunga(x, y, r, w, '#fff') : m === 'daun' ? daun(x - r, y, r * 2.2, -30, w) : m === 'gelembung' ? B(x, y, r * .8, 'none', `stroke="${w}" stroke-width="${q(r * .3)}"`) : m === 'titik' ? B(x, y, r * .55, w) : bintang(x, y, r, w);
const tabur = (b, x, y, w, h, n, benih) => { const R = dadu(benih); return ulang(n, () => motif(b.motif, x + R(2.500, w - 2.500), y + R(3, h - 3), R(.7, 1.5), b.garis ? '#d5d5da' : b.w[2])); };
const latarGaris = (b) => b.garis ? ['#ffffff', 'stroke="#8f8f99" stroke-width=".45"'] : [b.w[1], ''];

/** Satu halaman isi. Stiker berjalan berurutan antarhalaman, jadi semua pilihan kebagian tampil. sisi 0 = kiri, 1 = kanan. v = variasi, supaya stikernya tidak itu-itu saja. */
export function halamanIsi(o, isi, w, h, sisi, v) {
  const b = bahan(o), L = o.letak || 'samping', n = b.isi.length, ambil = (i) => b.isi[((i % n) + n) % n], mulai = (v * 2 + sisi), urut = (c, i) => ambil(mulai * (c % n ? c : c + 1) + i), kepala = o.kepala === 'tanpa' ? 0 : 1, [dasar, tepian] = latarGaris(b), tinta = b.garis ? '#5b5b66' : b.w[3];
  const pita = L === 'samping' ? w * .155 : 0, tanah = L === 'bawah' ? h * .125 : 0, bk = L === 'bingkai' ? w * .05 : 0;
  const x0 = (sisi ? 0 : Math.max(0, pita - 4)) + bk, cw = w - Math.max(0, pita - 4) - bk * 2, y0 = bk, ch = h - Math.max(0, tanah - 5) - bk * 2; let s = '', atas = '';
  if (L === 'bingkai') { s += K(2, 2, w - 4, h - 4, dasar, 5, tepian) + ulang(4, (i) => tabur(b, ...[[3, 1, w - 6, bk + 3], [3, h - bk - 5, w - 6, bk + 3], [1, 4, bk + 3, h - 8], [w - bk - 4, 4, bk + 3, h - 8]][i], 22, `b${v}${sisi}${i}`)) + K(bk + 1.500, bk + 1.500, w - bk * 2 - 3, h - bk * 2 - 3, '#ffffff', 4, b.garis ? tepian : `stroke="${b.w[2]}" stroke-width=".7"`); const u = w * .125; atas = [[1.500, 1.500, -8], [w - u - 1.500, 1.500, 8], [1.500, h - u - 1.500, 7], [w - u - 1.500, h - u - 1.500, -7]].map(([x, y, r], i) => i < 2 && kepala && i !== sisi ? '' : stiker(b, urut(4, i), x, y, u, r)).join(''); }
  if (L === 'samping') { const x = sisi ? w - pita + 1 : 3, pw = pita - 4, u = pw * .94, m = Math.max(4, Math.round((h - 12) / (u * 1.32))), jarak = (h - 12) / m; s += K(x, 5, pw, h - 10, dasar, pw * .24, tepian) + tabur(b, x, 6, pw, h - 12, 34, `s${v}${sisi}`); atas = ulang(m, (i) => stiker(b, urut(m, i), x + pw / 2 - u / 2 + (i % 2 ? .5 : -.5), 6 + i * jarak + (jarak - u) / 2, u, i % 2 ? 7 : -7)); }
  if (L === 'bawah') { const y = h - tanah, k = Math.max(4, Math.round(w / (tanah * 1.22))), u = tanah * .98; s += P(`M3 ${q(y + tanah * .42)}Q${q(w * .25)} ${q(y + tanah * .12)} ${q(w / 2)} ${q(y + tanah * .36)}T${q(w - 3)} ${q(y + tanah * .3)}V${q(h - 7)}Q${q(w - 3)} ${q(h - 3)} ${q(w - 7)} ${q(h - 3)}H7Q3 ${q(h - 3)} 3 ${q(h - 7)}Z`, dasar, tepian) + tabur(b, 4, y + tanah * .45, w - 8, tanah * .45, 26, `t${v}${sisi}`); atas = ulang(k, (i) => stiker(b, urut(k, i), 6 + (w - 12 - u) * i / (k - 1), y - tanah * .1 + (i % 2 ? 1.200 : 0), u, i % 2 ? 5 : -5)); }
  if (L === 'pojok') { const X = (x, u) => sisi ? w - x - u : x, r = w * .33; s += P(sisi ? `M${w - 2} ${h - 2 - r}V${h - 7}Q${w - 2} ${h - 2} ${w - 7} ${h - 2}H${w - 2 - r}C${w - 2 - r} ${h - 2 - r * .55} ${w - 2 - r * .55} ${h - 2 - r} ${w - 2} ${h - 2 - r}Z` : `M2 ${h - 2 - r}V${h - 7}Q2 ${h - 2} 7 ${h - 2}H${2 + r}C${2 + r} ${h - 2 - r * .55} ${2 + r * .55} ${h - 2 - r} 2 ${h - 2 - r}Z`, dasar, tepian); const u = w * .21, k = w * .125; atas = stiker(b, urut(4, 1), X(4, k), h - u - k * 1.12, k, sisi ? 9 : -9) + stiker(b, urut(4, 2), X(u + 3, k), h - k - 4, k, sisi ? -7 : 7) + stiker(b, urut(4, 0), X(3, u), h - u - 3, u, sisi ? 4 : -4) + (kepala ? '' : stiker(b, urut(4, 3), X(w - k - 4, k), 3, k, 8)); }
  if (L === 'samar') { const u = w * .72, id = ambil(mulai); s += `<g opacity="${b.garis ? .3 : .17}">${b.foto[id] ? stiker(b, id, (w - u) / 2, (h - u) / 2, u) : gambar(id, (w - u) / 2, (h - u) / 2, u, b.garis ? 'garis' : 'warna', 4)}</g>`; }
  // kepala halaman: kapsul warna, isiannya cukup lebar untuk tulisan anak
  const gs = L === 'bingkai' ? w * .075 : 0, hx = x0 + 8 + (sisi ? 0 : gs), hw = cw - 16 - gs, hy = y0 + 6, kol = o.kepala === 'lengkap' ? [['Hari', .24], ['Tanggal', .36], ['Nilai', .18], ['Paraf', .22]] : [['Hari', .38], ['Tanggal', .62]]; let kx = hx;
  const kp = kepala ? K(hx, hy, hw, 8, b.garis ? '#ffffff' : b.w[1], 4, `stroke="${b.garis ? '#8f8f99' : b.w[2]}" stroke-width=".45"`) + kol.map(([t, p], i) => { const lx = kx, lw = hw * p; kx += lw; return (i ? `<path d="M${q(lx)} ${hy + 1.6}V${hy + 6.4}" stroke="${b.garis ? '#8f8f99' : b.w[2]}" stroke-width=".4"/>` : '') + tx(lx + 3, hy + 5.250, t, 3.3, { a: 'start', c: tinta }); }).join('') : '';
  return s + G(`translate(${q(x0)} ${q(y0 + (kepala ? 7 : 0))})`, isi(cw, ch - (kepala ? 7 : 0), kepala)) + kp + atas;
}
/** Lembar stiker lepas: digunting lalu ditempel sendiri di buku. */
export function lembarStiker(o, mm) {
  const b = bahan(o), kol = 7, br = 4, u = Math.min((mm[0] - 16) / kol, (mm[1] - 22) / br), s = u * .8, x0 = (mm[0] - u * kol) / 2, R = dadu('ls'); let i = 0;
  return tx(mm[0] / 2, 9.500, 'Gunting mengikuti garis abu-abu, lalu tempel sesukamu', 4.4, { b: 500, c: '#555' }) + ulang(kol * br, (n) => stiker(b, b.isi[i++ % b.isi.length], x0 + n % kol * u + (u - s) / 2, 14 + Math.floor(n / kol) * u + (u - s) / 2, s * (n % 3 === 1 ? .86 : 1), Math.round(R(-6, 6)), '#b9b9c4'));
}
/* Halaman dalam sampul memakai bidang 1123 x 794 */
export const hiasDalam = (o, W, H) => { const b = bahan(o), F = W / 2, s = o.letak === 'tanpa'; return [K(0, 0, W, H, b.garis ? '#ffffff' : b.w[1]) + G('scale(5)', tabur(b, 0, 0, W / 5, H / 5, 110, 'dl')), s ? '' : [[40, 18, 84, -8], [F - 124, 18, 84, 8], [F + 62, 18, 84, -8], [W - 146, 18, 84, 8], [W - 134, H - 122, 108, 6], [F + 28, H - 112, 92, -7]].map(([x, y, u, r], i) => stiker(b, b.isi[i % b.isi.length], x, y, u, r)).join('')]; };
