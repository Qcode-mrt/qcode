// Buku Mewarnai: gambar besar untuk diwarnai, contoh warna kecil, kata putus-putus, dan satu kalimat untuk belajar membaca.
import { T, L, A, aman, q, ulang, dadu, P, garis, B, K, G, tx, pas, gambar, bintang, svg, tepi, lebar } from './alat.js';
import { GAMBAR, NAMA } from '../belajar/gambar.js';
import { titik, lebarKata, adaHuruf } from '../belajar/huruf.js';
import { jilid } from '../percetakan/yasin.js';
const PEL = ['#e5473c', '#f08c1f', '#e0a800', '#2f9e55', '#2a86c8', '#8a55c4'];
const KALIMAT = { pemadam: 'Pemadam kebakaran memadamkan api dengan air.', dokter: 'Dokter memeriksa dan mengobati orang sakit.', guru: 'Guru mengajar membaca dan berhitung.', petani: 'Petani menanam padi di sawah.', koki: 'Koki memasak makanan yang lezat.', polisi: 'Polisi menjaga jalan supaya tertib.', nelayan: 'Nelayan menangkap ikan di laut.', pilot: 'Pilot menerbangkan pesawat.', pesepakbola: 'Pemain bola menendang bola ke gawang.', astronaut: 'Astronaut terbang ke luar angkasa.', tukang: 'Tukang bangunan membuat rumah.', pelukis: 'Pelukis menggambar dengan kuas dan cat.', montir: 'Montir memperbaiki kendaraan.', bidan: 'Bidan membantu ibu dan bayi.', tentara: 'Tentara menjaga negara Indonesia.', petanikopi: 'Petani kopi memetik buah kopi yang merah.' };
const semua = (k) => Object.keys(GAMBAR).filter((i) => GAMBAR[i][1] === k && i !== 'quran');
/* tiap buku: nama, warna [dasar, tua, aksen], isi */
export const MEWARNAI = {
  profesi: ['Seri Profesi', ['#ffc93c', '#c23b22', '#1f8a8a'], Object.keys(KALIMAT), (i) => KALIMAT[i]],
  hewan: ['Seri Hewan', ['#9ad97a', '#2b6b3a', '#f0663c'], semua('hewan').slice(0, 16), (i) => `Ini gambar ${NAMA[i].toLowerCase()}.`],
  kendaraan: ['Seri Kendaraan', ['#8fd0f2', '#1f4f8a', '#f29a1f'], semua('kendaraan').slice(0, 12), (i) => `Aku melihat ${NAMA[i].toLowerCase()}.`],
  makanan: ['Seri Buah & Makanan', ['#ffb3a0', '#a8323e', '#3b8f4f'], semua('makanan').slice(0, 16), (i) => `Ayo warnai ${NAMA[i].toLowerCase()}.`],
  tokoh: ['Seri Geng Lucu', ['#c9b0f2', '#5a2f95', '#f0517a'], semua('tokoh').slice(0, 16), (i) => `Namaku ${NAMA[i]}.`],
  kue: ['Seri Kue', ['#ffb9d2', '#a92c63', '#2a9d9a'], semua('kue').slice(0, 16), (i) => `Ayo hias ${NAMA[i].toLowerCase()}.`],
};
export const UKURAN = {
  a5: { nama: 'A5, jadi buku dari kertas A4', w: 148.5, h: 210, C: [297, 210] },
  a4: { nama: 'A4, jadi buku dari kertas A3', w: 210, h: 297, C: [420, 297] },
  lepas: { nama: 'A4 lembar lepas, dijilid di pinggir', w: 210, h: 297 },
};
/* huruf judul warna-warni, miring bergantian */
const judul = (s, cx, y, uk, maks, garisnya = 0) => { const u = pas(s, uk, maks, 'Fredoka', 700), n = [...s], lb = n.map((c) => u * (c === ' ' ? .3 : LB(c))), tot = lb.reduce((a, b) => a + b, 0); let x = cx - tot / 2, w = 0; const H = n.map((c, i) => { const X = x + lb[i] / 2; x += lb[i]; if (c === ' ') return ''; const r = (i % 3 - 1) * 4, o = `font-family="Fredoka" font-weight="700" font-size="${q(u)}" text-anchor="middle" transform="translate(${q(X)} ${q(y + (i % 2 ? u * .035 : -u * .03))}) rotate(${r})"`; return [o, PEL[w++ % PEL.length], aman(c)]; }).filter(Boolean); return (garisnya ? H.map(([o, , c]) => `<text ${o} fill="#fff" stroke="#fff" stroke-width="${garisnya}" stroke-linejoin="round">${c}</text>`).join('') : '') + H.map(([o, f, c]) => `<text ${o} fill="${f}">${c}</text>`).join(''); };
const simpanLb = {}, LB = (c) => simpanLb[c] ??= lebar(c, 1, 'Fredoka', 700);
/* alat gambar kecil untuk pinggir halaman */
const KRAYON = (x, y, s, r, f) => G(`translate(${q(x)} ${q(y)}) rotate(${q(r)}) scale(${s})`, K(-9, -34, 18, 62, f, 3) + P('M-7 -34L-3 -50H3L7 -34Z', f) + K(-9, -24, 18, 5, '#ffffff66') + K(-9, 14, 18, 5, '#ffffff66') + K(-5, -14, 10, 22, '#ffffffaa', 5));
const KUAS = (x, y, s, r, f) => G(`translate(${q(x)} ${q(y)}) rotate(${q(r)}) scale(${s})`, K(-3.5, -12, 7, 58, '#c98a4b', 3) + K(-5, -22, 10, 12, '#b5bac4', 1) + P('M-5 -22C-8 -34 -1 -38 0 -48C2 -38 8 -34 5 -22Z', f));
const pinggir = (no) => { const d = dadu(`m${no}`); return ulang(13, (i) => { const x = 30 + i * 61 + d(-8, 8), f = PEL[(i + no) % 6], r = d(-34, 34); return i % 4 === 1 ? KUAS(x, 1086, .92, r, f) : i % 4 === 3 ? B(x, 1090, 13, f) + B(x - 4, 1086, 4, '#ffffff88') : KRAYON(x, 1094, .86, r, f); }); };
function halaman(tema, id, no) {
  const [seri, W, , kalimat] = MEWARNAI[tema], n = NAMA[id], kata = n.toLowerCase(), bisa = adaHuruf(kata), lk = lebarKata(kata), s = Math.min(96, 640 * 100 / lk), x = (L - lk * s / 100) / 2, y = 924 - s / 2;
  const grs = (t, z) => garis(`M${q(Math.max(44, x - 26))} ${q(t)}H${q(Math.min(L - 44, x + lk * s / 100 + 26))}`, '#b9d3e6', 1.6, z ? 'stroke-dasharray="7 7"' : '');
  return K(0, 0, L, A, '#ffffff') + judul('Mewarnai', 62 + 118, 92, 54, 236) + tx(64, 134, seri, 25, { a: 'start', b: 600, c: W[1] })
    + G('translate(604 42) rotate(3)', K(0, 0, 142, 164, '#ffffff', 8, `stroke="${W[1]}" stroke-width="3"`) + K(7, 7, 128, 124, `${W[0]}55`, 5) + gambar(id, 13, 11, 116, 'warna', 5) + tx(71, 153, 'Contoh', 18, { c: W[1] }))
    + gambar(id, 127, 226, 540, 'garis', 3.5)
    + tx(L / 2, 842, 'Warnai gambarnya, lalu tebalkan huruf putus-putusnya', 20, { b: 500, c: '#5a5a62' })
    + (bisa ? grs(y) + grs(y + s / 2, 1) + grs(y + s) + titik(kata, x, y, s, { warna: '#6f6f78', tebal: 4.4, jarak: 10 }) : tx(L / 2, 940, n, 70, { c: '#c9c9cf' }))
    + tx(L / 2, 1026, kalimat(id), pas(kalimat(id), 27, 640, 'Fredoka', 600), { c: T }) + pinggir(no) + bintang(L - 60, 1040, 44, W[0], `stroke="${W[1]}" stroke-width="3" stroke-linejoin="round"`) + tx(L - 60, 1051, no, 28, { c: W[1] });
}
const sinar = (cx, cy, f) => P(ulang(18, (i) => { const a = i / 18 * Math.PI * 2, b = a + Math.PI / 18; return `M${cx} ${cy}L${q(cx + Math.cos(a) * 1300)} ${q(cy + Math.sin(a) * 1300)}L${q(cx + Math.cos(b) * 1300)} ${q(cy + Math.sin(b) * 1300)}Z`; }), f);
const potongan = (id, x, y, s) => tepi(id, x, y, s, 22, '#ffffff') + gambar(id, x, y, s, 'warna', 4.4);
function sampul(tema, o) {
  const [seri, W, isi] = MEWARNAI[tema], n = isi.length, pilih = tema === 'profesi' ? ['guru', 'astronaut', 'dokter', 'pemadam', 'petanikopi', 'koki'] : [0, 1, 2, 3, 4, 5].map((i) => isi[Math.floor(i * n / 6)]);
  return K(-30, -30, L + 60, A + 60, W[0]) + sinar(L / 2, 610, '#ffffff3d') + P(`M-30 820C160 740 300 800 430 770C580 736 700 790 ${L + 30} 740V${A + 30}H-30Z`, W[2]) + P(`M-30 930C200 860 420 940 ${L + 30} 880V${A + 30}H-30Z`, '#00000018')
    + ulang(10, (i) => { const d = dadu(`${tema}${i}`); return i % 2 ? bintang(d(30, 760), d(30, 420), d(8, 17), '#ffffffcc') : B(d(30, 760), d(30, 420), d(5, 11), '#ffffffaa'); })
    + judul('Mewarnai', L / 2, 190, 158, 690, 30) + G('rotate(-2 397 284)', K(137, 236, 520, 92, W[1], 46) + tx(L / 2, 302, seri, pas(seri, 58, 460, 'Fredoka', 600), { c: '#fff' }))
    + potongan(pilih[0], 62, 392, 220) + potongan(pilih[1], 290, 366, 226) + potongan(pilih[2], 522, 392, 220) + potongan(pilih[3], 30, 640, 244) + potongan(pilih[4], 522, 640, 244) + potongan(pilih[5], 264, 622, 268)
    + G('translate(0 6)', K(70, 956, 654, 84, '#ffffff', 42) + tx(L / 2, 1010, `${n} gambar, ada contoh warna dan belajar menulis`, 27, { c: W[1] })) + KRAYON(40, 330, 1.25, -24, PEL[0]) + KRAYON(752, 340, 1.25, 26, PEL[4]) + (o.toko ? tx(L / 2, 1086, o.toko, pas(o.toko, 24, 600, 'Fredoka', 600), { c: '#ffffff' }) : '');
}
const punya = (tema, o) => { const [seri, W] = MEWARNAI[tema], baris = (y, l, v) => tx(120, y, l, 32, { a: 'start', c: W[1] }) + garis(`M290 ${y + 8}H674`, '#9a9aa4', 2.4, v ? '' : 'stroke-dasharray="2 9"') + (v ? tx(300, y, v, pas(v, 34, 370, 'Fredoka', 600), { a: 'start', c: T }) : ''); return K(0, 0, L, A, '#fff') + K(50, 50, L - 100, A - 100, `${W[0]}33`, 30, `stroke="${W[0]}" stroke-width="8"`) + judul('Buku ini milik', L / 2, 250, 84, 560) + baris(420, 'Nama', o.nama?.trim()) + baris(500, 'Umur', '') + baris(580, 'Sekolah', o.sekolah?.trim()) + tx(L / 2, 720, 'Cap tangan atau gambar wajahmu', 24, { b: 500, c: '#5a5a62' }) + K(247, 745, 300, 260, '#ffffff', 22, `stroke="${W[1]}" stroke-width="3" stroke-dasharray="12 10"`) + tx(L / 2, 130, seri, 30, { c: W[1] }); };
const hebat = (tema, o) => { const W = MEWARNAI[tema][1]; return K(0, 0, L, A, '#fff') + K(46, 46, L - 92, A - 92, 'none', 26, `stroke="${W[1]}" stroke-width="6"`) + K(62, 62, L - 124, A - 124, 'none', 18, `stroke="${W[0]}" stroke-width="5"`) + bintang(L / 2, 270, 130, W[0], `stroke="${W[1]}" stroke-width="7" stroke-linejoin="round"`) + judul('Hebat!', L / 2, 520, 130, 560) + tx(L / 2, 600, 'Semua gambar sudah selesai diwarnai oleh', 29, { b: 500, c: T }) + (o.nama?.trim() ? tx(L / 2, 690, o.nama.trim(), pas(o.nama.trim(), 64, 560, 'Fredoka', 600), { c: W[1] }) : garis('M190 690H604', '#9a9aa4', 3, 'stroke-dasharray="2 10"')) + tx(210, 880, 'Tanggal', 24, { b: 500, c: '#5a5a62' }) + tx(584, 880, 'Ayah atau Bunda', 24, { b: 500, c: '#5a5a62' }) + garis('M110 960H310M484 960H684', '#9a9aa4', 2.4); };
const belakang = (tema, o) => { const [seri, W, isi] = MEWARNAI[tema], n = isi.length, s = n > 12 ? 150 : 176, kl = 4, x0 = (L - kl * (s + 14)) / 2; return K(-30, -30, L + 60, A + 60, W[0]) + K(40, 150, L - 80, Math.ceil(n / kl) * (s + 24) + 50, '#ffffff', 30) + tx(L / 2, 104, `Isi buku ${seri}`, 40, { c: W[1] }) + isi.map((id, i) => gambar(id, x0 + i % kl * (s + 14) + 7, 182 + Math.floor(i / kl) * (s + 24), s - 6, 'warna', 4.6)).join('') + (o.toko ? tx(L / 2, 1060, o.toko, pas(o.toko, 30, 640, 'Fredoka', 600), { c: W[1] }) : ''); };
/* gambar 794 x 1123 dipaskan ke ukuran halaman dalam mm */
const mm = (s, w) => G(`scale(${w / L})`, s);
export const pamer = (tema) => `<svg viewBox="0 0 ${L} ${A}">${sampul(tema, {})}</svg>`;
export const contoh = (tema, i) => `<svg viewBox="0 0 ${L} ${A}">${halaman(tema, MEWARNAI[tema][2][i], i + 1)}</svg>`;
/** Buku lengkap: lembar siap cetak bolak-balik, atau halaman lepas. */
export function susunMewarnai(tema, o) {
  const U = UKURAN[o.ukuran] || UKURAN.a5, isi = MEWARNAI[tema][2], H = [sampul(tema, o), punya(tema, o), ...isi.map((id, i) => halaman(tema, id, i + 1)), hebat(tema, o)];
  if (!U.C) return { hal: [...H, belakang(tema, o)].map((s) => svg(U.w, U.h, [U.w, U.h], mm(s, U.w))), mm: [U.w, U.h], halaman: H.length + 1, buku: [U.w, U.h] };
  while ((H.length + 1) % 4) H.push(K(0, 0, L, A, '#fff') + judul('Gambar bebas', L / 2, 120, 60, 500) + K(60, 170, L - 120, A - 250, 'none', 24, 'stroke="#c9c9d2" stroke-width="3" stroke-dasharray="12 10"')); H.push(belakang(tema, o));
  return { hal: jilid(H.map((s) => mm(s, U.w)), U.w, U.h, U.C, 1, false), mm: U.C, halaman: H.length, buku: [U.w, U.h] };
}
