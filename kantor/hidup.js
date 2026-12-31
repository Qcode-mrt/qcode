// Kehidupan sehari-hari tim kebun kopi: jadwal dari Subuh sampai tidur, gerakan kerja, dan alat yang dipegang.
// Urutannya: jadwal menentukan kegiatan, kegiatan menentukan tempat dan gerakan, lalu Karyawan (dunia.js) berjalan ke sana.
import { ALAT, POSE, T, bagian } from './dunia.js';
import { GERBANG, JALAN, belok, sumbu, sungaiS, tinggi, titik } from './kebun.js';

const P2 = Math.PI / 2, PI = Math.PI, S = Math.sin, KE_KIRI = Math.atan2(-.866, .5), RINGAN = new T.MeshBasicMaterial({ color: '#ffffff' });

/* ═══════ Gerakan: sudut lengan (ll, lr), kaki (kl, kr), badan (condong), kepala (kx, ky), naik turun (y) ═══════ */
const duduk = { y: -.1, kl: -1.5, kr: -1.5 }, melantai = { y: -.44, kl: -1.42, kr: -1.42 };
Object.assign(POSE, {
  petik: (t) => ({ ll: -1.75 + S(t * 3.1) * .38, lr: -1.45 + S(t * 3.1 + 2.4) * .42, condong: .1, kx: -.05 + S(t * 1.1) * .12, ky: S(t * .8) * .3 }),
  tabur: (t) => ({ ll: -.7, lr: -.75 + S(t * 3.4) * .65, condong: .2, kx: .3, ky: S(t * 1.7) * .2 }),
  cangkul: (t) => { const k = Math.max(0, S(t * 2.6)); return { ll: -.75 - k * 1.5, lr: -.75 - k * 1.5, condong: .42 - k * .42, kx: .25, kl: .12, kr: -.2 }; },
  sapu: (t) => ({ ll: -.75 + S(t * 3) * .28, lr: -.95 + S(t * 3) * .34, condong: .2, kx: .3, ky: S(t * 3) * .1 }),
  garuk: (t) => ({ ll: -1.05 + S(t * 2.3) * .34, lr: -1.15 + S(t * 2.3) * .4, condong: .22 + S(t * 2.3) * .08, kx: .25 }),
  siram: (t) => ({ ll: S(t) * .05, lr: -1 + S(t * 1.6) * .1, condong: .16, kx: .3, ky: S(t * 1.6) * .25 }),
  periksa: (t) => ({ ll: -1.35 + S(t * 1.3) * .15, lr: -1.2 + S(t * 1.9) * .2, condong: .34, kx: .15, ky: S(t * .7) * .3 }),
  putar: (t) => ({ ll: -.9, lr: -1.15 + S(t * 4.2) * .45, condong: .14, kx: .22 }),
  aduk: (t) => ({ ll: -.55, lr: -1.05 + S(t * 3.6) * .22, condong: .12, kx: .28, ky: S(t * .6) * .15 }),
  lap: (t) => ({ ll: -.5, lr: -1.1 + S(t * 5) * .4, condong: .36, kx: .1 }),
  ngobrol: (t) => ({ ll: -.25 + S(t * 1.1) * .15, lr: -.55 + S(t * 2.3) * .45, ky: S(t * .55) * .5, kx: S(t * 1.8) * .07 }),
  arahan: (t) => ({ ll: -1, lr: -1.35 + S(t * 1.7) * .4, ky: S(t * .8) * .7 }),
  dengar: (t) => ({ ll: 0, lr: 0, ky: S(t * .5) * .16, kx: Math.max(0, S(t * 1.3)) * .16 }),
  ngopi: (t) => { const k = Math.max(0, S(t * .75)) ** 3; return { ...duduk, ll: -.7, lr: -.95 - k * 1.05, kx: -k * .16, ky: S(t * .4) * .45 }; },
  lesehan: (t) => { const k = Math.max(0, S(t * 1.4)) ** 2; return { ...melantai, ll: -.7, lr: -.85 - k * 1.1, kx: .1 - k * .1, ky: S(t * .5) * .45 }; },
  pancing: (t) => ({ ll: -.95, lr: -1.05 + S(t * .8) * .06, kx: .12, ky: S(t * .3) * .25 }),
  tawar: (t) => ({ ll: -.6, lr: -1.2 + S(t * 2.6) * .35, kx: .16, ky: S(t * .7) * .4 }),
  jagung: (t) => { const k = Math.max(0, S(t * .6)); return { ll: -.9 + S(t * 4) * .12 * k, lr: -1.05 - (1 - k) * .75, kx: k * .2, ky: S(t * .45) * .4 }; },
  sorak: (t) => ({ ll: -2.8 + S(t * 9) * .3, lr: -2.8 - S(t * 9) * .3, y: Math.abs(S(t * 6)) * .24, kx: -.3 }),
});

/* ═══════ Alat: [menempel di mana, gambar]. Tangan: sumbu -y mengikuti arah lengan ═══════ */
const gagang = (p, l, w = '#a9743f') => p.tabung(0, -l, 0, .022, l * 1.45, w, { sisi: 6 });
Object.assign(ALAT, {
  bakul: ['punggung', (p) => p.tabung(0, .42, -.34, .19, .48, '#b98a4e', { atas: .27 }).tabung(0, .87, -.34, .24, .06, '#c2332b').bola(.09, .95, -.3, .06, '#e04a3c').bola(-.08, .95, -.38, .06, '#d6322c')],
  cangkul: ['tangan', (p) => { gagang(p, .75); p.kotak(0, -.78, .13, .24, .04, .28, '#59616a', { rx: .25 }); }, .85],
  sapu: ['tangan', (p) => { gagang(p, .72, '#c9a05a'); p.bentuk(new T.CylinderGeometry(.05, .2, .42, 8), 0, -.86, 0, '#8a6a3a'); }, .8],
  garuk: ['tangan', (p) => { gagang(p, .85); p.kotak(0, -.88, .02, .62, .07, .05, '#8f6236'); for (let i = -2; i <= 2; i++) p.kotak(i * .13, -.97, .02, .03, .1, .03, '#8f6236'); }, .7],
  gembor: ['tangan', (p) => p.tabung(0, -.32, .06, .13, .26, '#2f9b6a', { sisi: 12 }).bentuk(new T.CylinderGeometry(.03, .04, .42, 7), 0, -.12, .32, '#2f9b6a', { rx: 1 }).bentuk(new T.CylinderGeometry(.08, .04, .06, 10), 0, 0, .5, '#dfe5ea', { rx: 1 })],
  ember: ['tangan', (p) => p.tabung(0, -.3, .02, .12, .24, '#3f78b5', { atas: .16, sisi: 12 }).tabung(0, -.08, .02, .14, .02, '#e8dcc0', { sisi: 12 })],
  piring: ['tangan', (p) => p.tabung(0, -.05, .06, .13, .02, '#ffffff', { atas: .16, sisi: 14 }).bola(0, 0, .06, .075, '#fff6e6').bola(.06, .01, .1, .035, '#c2332b').bola(-.06, .01, .08, .035, '#4f8f4a'), 1.2],
  cangkir: ['tangan', (p) => p.tabung(0, -.06, .05, .05, .11, '#ffffff', { atas: .065, sisi: 10 }).tabung(0, .045, .05, .055, .01, '#3a1f12', { sisi: 10 })],
  buku: ['tangan', (p) => p.kotak(0, -.03, .1, .26, .035, .34, '#e9dcc0').kotak(0, .006, .1, .2, .01, .26, '#ffffff')],
  tas: ['tangan', (p) => p.kotak(0, -.36, 0, .14, .3, .28, '#d6a33a', { r: .03 }).kotak(0, -.07, 0, .02, .16, .14, '#8a5a34')],
  lapkain: ['tangan', (p) => p.kotak(0, -.05, .04, .18, .06, .16, '#f2c14e', { r: .02 })],
  gunting: ['tangan', (p) => p.kotak(.02, -.1, .02, .03, .26, .03, '#c2332b', { rz: .18 }).kotak(-.02, -.1, .02, .03, .26, .03, '#c2332b', { rz: -.18 }).kotak(0, -.3, .02, .06, .18, .02, '#cfd6da')],
  joran: ['tangan', (p) => p.bentuk(new T.CylinderGeometry(.008, .025, 2.6, 6), 0, -1.05, .5, '#a3763e', { rx: -.42 }).kotak(0, -2.9, .98, .008, 1.5, .008, '#ffffff'), -.15],
  jagung: ['tangan', (p) => p.tabung(0, -.12, .02, .02, .2, '#d9c08a', { sisi: 6 }).tabung(0, .04, .02, .05, .24, '#f2b934', { atas: .03, sisi: 8 }), .5],
  karung: ['punggung', (p) => p.kotak(0, 1, -.3, .62, .34, .42, '#d2b07a', { r: .14 }).kotak(0, 1.33, -.3, .3, .02, .2, '#7a4a28')],
  payung: ['punggung', (p) => { p.tabung(.32, .55, .2, .015, 1.45, '#3a3f45', { sisi: 5 }); for (let i = 0; i < 8; i++) p.bentuk(new T.CylinderGeometry(.01, .72, .3, 3, 1, true, i * PI / 4, PI / 4), .32, 2.02, .2, i % 2 ? '#fff4dc' : '#d6322c'); }],
});

/* ═══════ Tempat: [x, z, arah hadap, tambahan]. desa(t, s) = jauh menyusuri jalan desa ═══════ */
const desa = (t, s, hadap, o) => [...titik(t, s), hadap, o], dalam = { sembunyi: true };
const rumahDesa = (t, m) => [desa(t, belok(t) + m * 1.9, KE_KIRI, dalam)], MASJID = [desa(33.5, belok(33.5) + .7, KE_KIRI, dalam)], PASAR = [82.4, 84.6, 86.8, 89, 91.2, 93.4].map((t) => desa(t, -.95, KE_KIRI + PI));
const TANGGA = [-3.5, 7.7, PI], panggung = [[...TANGGA, dalam]], teras = [[-2.7, 1.62, 4.2, -.5], [-3.7, 1.62, 5.1, .5], [-2.5, 1.62, 5.2, -.2]].map(([x, y, z, a]) => [...TANGGA.slice(0, 2), a, { atas: [x, y, z] }]);
const SY = tinggi(31.2, 4) + .62, saung = [[30.5, 4.5, .2], [31.9, 4.5, -.2], [30.5, 3.6, 1.2], [31.9, 3.6, -1.2], [31.2, 4.7, 0], [31.2, 3.4, PI], [30.4, 4, P2]].map(([x, z, a]) => [31.2, 6, a, { atas: [x, SY, z] }]);
const lingkar = (x, z, r, n, a0 = 0) => [...Array(n)].map((_, i) => { const a = a0 + i / n * PI * 2; return [x + S(a) * r, z + Math.cos(a) * r, a + PI]; });
const bangku = [[4.9, 11.2, 0, { atas: [4.95, .04, 11.35] }], [5.9, 11.2, 0, { atas: [5.85, .04, 11.35] }], [14.4, 11.9, 0, { atas: [14.4, .02, 11.38] }], [16.6, 11.9, 0, { atas: [16.6, .02, 11.38] }]];
const UNGGUN = [11, 18.2], teduh = [[24.6, 18.6, P2], [26.1, 18.8, -P2], [25.4, 20, PI], [27.4, 19.6, -P2], [24.2, 20.2, 1], [26.6, 17.6, 0], [23.4, 19.2, P2]];
const barisKopi = { a: [[24.5, 1.2, P2], [24.5, 4.6, -P2], [24.5, 8.2, P2], [24.5, 10.6, -P2]], b: [[28.9, .2, -P2], [28.9, 5.2, -P2], [28.9, 8.6, P2], [28.9, 11, P2]], c: [[22.3, 2.8, -P2], [22.3, 6.4, P2], [22.3, 9.8, P2], [22.3, 11.4, -P2]], d: [[33.3, 1, P2], [33.3, 5.8, P2], [33.3, 9.4, -P2], [33.3, 11.2, P2]] };

/* ═══════ Kegiatan: nama yang tampil, tempat, gerakan, alat. luar = kehujanan, jadi berteduh saat hujan ═══════ */
const K = {
  tidur: ['Tidur di rumah', 'rumah'], subuh: ['Sholat Subuh di masjid', MASJID], sarapan: ['Mandi dan sarapan', 'rumah'], siap: ['Mandi sore', 'rumah'], sholat: ['Sholat Dzuhur', panggung], ashar: ['Sholat Ashar', panggung], jumat: ['Sholat Jumat di masjid', MASJID], maghrib: ['Maghrib dan Isya di masjid', MASJID], keluarga: ['Kumpul keluarga di rumah', 'rumah'],
  meja: null,
  ngopi: ['Ngopi pagi', bangku, 'ngopi', 'cangkir'], ngopiSore: ['Ngopi sore', bangku, 'ngopi', 'cangkir'], teras: ['Ngobrol di teras rumah', teras, 'lesehan', 'cangkir'], makan: ['Makan siang bareng di teras', lingkar(11, 11.2, 1, 7, .2).map(([x, z, a]) => [11 + (x - 11) * 1.75, 11.2 + (z - 11.2) * .72, a]), 'lesehan', 'piring'], istirahat: ['Istirahat di saung', saung, 'lesehan', 'cangkir'],
  kumpul: ['Kumpul bagi tugas', lingkar(11.1, 16, 1.45, 7), 'dengar'], arahan: ['Bagi tugas ke tim', [lingkar(11.1, 16, 1.45, 7)[0]], 'arahan', 'buku'],
  ayam: ['Memberi makan ayam', [[2.2, 21.5, 0], [3.4, 21.6, 0]], 'tabur', 'ember', 1], keliling: ['Keliling cek kebun', [barisKopi.c[0], barisKopi.a[1], barisKopi.b[2], [35.3, 21.8, PI], [27.2, 18.4, PI]], 'periksa', 'buku', 1], motor: ['Mengelap motor tua', [[-1.2, 10.4, -2.4], [-3.6, 10.6, 2.5]], 'lap', 'lapkain', 1],
  bibit: ['Menyiram bibit', [[33.55, 15.4, P2], [33.55, 18.6, -P2], [35.3, 19.8, P2], [35.3, 16.4, -P2]], 'siram', 'gembor', 1], pangkas: ['Memangkas ranting kopi', [...barisKopi.b, barisKopi.d[1]], 'petik', 'gunting', 1],
  hama: ['Memeriksa daun kopi', [barisKopi.d[0], barisKopi.d[2], barisKopi.b[1], barisKopi.a[3]], 'periksa', '', 1], jemur: ['Membalik jemuran kopi', [[16.7, 15.6, -P2], [16.7, 18.9, P2], [16.7, 19.6, -P2], [16.7, 16.4, P2]], 'garuk', 'garuk', 1], para: ['Memilah biji di para-para', [[4, 16.15, PI], [6.6, 16.15, 0], [5, 18.45, PI], [7.6, 18.45, 0]], 'aduk', '', 1],
  giling: ['Mengupas kopi di Rumah Giling', [[24.9, 15.9, -P2], [25.9, 17.2, PI], [27.1, 16.4, P2]], 'putar'], karung: ['Mengangkut karung kopi', [[-5, 21.7, PI], [23.6, 20, PI]], 'dengar', 'karung', 1], sangrai: ['Menyangrai kopi', [[9.4, 2.4, PI - .3], [10.4, 2.4, -2.8]], 'aduk'], cicip: ['Mencicip kopi', [[9.3, 4.55, PI], [10.2, 4.55, PI]], 'ngobrol', 'cangkir'],
  kemas: ['Mengemas kopi bubuk', [[17.2, 3.4, P2], [17.2, 4, P2]], 'aduk'], sapu: ['Menyapu halaman', [[10.6, 14.2, 0], [11.5, 17, 1], [10.6, 20, 0], [11.4, 22.6, -1]], 'sapu', 'sapu', 1], bunga: ['Menyiram bunga', [[10.4, 14, -P2], [11.6, 17.4, P2], [10.4, 21, -P2]], 'siram', 'gembor', 1], foto: ['Bikin konten kebun', [[13, 14.4, .4], [21.4, 13, P2], [-10.4, 18, -P2]], 'arahan', 'buku', 1],
  pasar: ['Belanja di pasar desa', PASAR, 'tawar', 'tas', 1], pancing: ['Memancing di sungai', [desa(68, sungaiS(68) - 4.4, KE_KIRI)], 'pancing', 'joran', 1], warung: ['Ngobrol di warung desa', PASAR, 'ngobrol', 'cangkir'], santai: ['Main ke rumah kebun', teras, 'lesehan', 'cangkir'],
  petik: ['Memetik kopi merah', barisKopi.a, 'petik', 'bakul', 1], pupuk: ['Memupuk pohon kopi', barisKopi.a, 'tabur', 'ember', 1], siangi: ['Menyiangi rumput', barisKopi.a, 'cangkul', 'cangkul', 1],
  teduh: ['Berteduh di Rumah Giling', teduh, 'ngobrol'], tahunbaru: ['Bakar jagung malam tahun baru', lingkar(...UNGGUN, 1.6, 7, .3), 'jagung', 'jagung'], sorak: ['Selamat tahun baru!', lingkar(...UNGGUN, 1.6, 7, .3), 'sorak'],
};

/* ═══════ Jadwal: [jam, kegiatan, nama lain]. 'musim' = petik, pupuk, atau siangi sesuai bulan ═══════ */
const PAGI = [[0, 'tidur'], [4.5, 'subuh'], [5.1, 'sarapan']], MALAM = [[17, 'siap'], [18, 'maghrib'], [19.5, 'keluarga'], [21, 'tidur']];
const ORANG = {
  kebun_manajer: { rumah: panggung, putra: 1, kerja: [...PAGI, [5.5, 'ngopi'], [6.1, 'ayam'], [7, 'arahan'], [7.4, 'keliling'], [9.5, 'meja', 'Merangkum rencana kerja'], [12, 'makan'], [12.5, 'sholat'], [13, 'meja', 'Merangkum rencana kerja'], [15.3, 'ashar'], [15.7, 'jemur'], [16.6, 'motor'], [17.4, 'siap'], [18, 'maghrib'], [19.5, 'teras'], [21.5, 'tidur']] },
  kebun_catat: { rumah: panggung, kerja: [[0, 'tidur'], [4.5, 'subuh'], [5.1, 'sarapan', 'Masak sarapan'], [6.2, 'sapu'], [7, 'kumpul'], [7.4, 'meja', 'Mencatat biaya kebun'], [9.6, 'bunga'], [10.2, 'meja', 'Mencatat biaya kebun'], [12, 'makan'], [12.5, 'sholat'], [13, 'para'], [14.4, 'meja', 'Mencatat hasil panen'], [15.3, 'ashar'], [15.8, 'ngopiSore'], [16.6, 'ayam'], [17.2, 'siap'], [18, 'maghrib'], [19.5, 'teras'], [21.3, 'tidur']] },
  kebun_tanam: { rumah: rumahDesa(22, -1), putra: 1, kerja: [...PAGI, [6, 'bibit'], [7, 'kumpul'], [7.4, 'musim'], [10, 'istirahat'], [10.4, 'pangkas'], [12, 'makan'], [12.5, 'sholat'], [13, 'meja', 'Mencatat keadaan tanaman'], [14, 'musim'], [15.3, 'ashar'], [15.7, 'bibit'], ...MALAM.slice(0, 2), [19.5, 'warung'], [21.3, 'tidur']] },
  kebun_hama: { rumah: rumahDesa(22, -1), kerja: [[0, 'tidur'], [4.5, 'subuh'], [5.1, 'sarapan', 'Masak sarapan'], [7, 'kumpul'], [7.4, 'hama'], [9.6, 'meja', 'Mencocokkan foto hama'], [12, 'makan'], [12.5, 'sholat'], [13, 'musim'], [15.3, 'ashar'], [15.7, 'para'], [16.4, 'ngopiSore'], ...MALAM] },
  kebun_panen: { rumah: rumahDesa(50, 1), putra: 1, kerja: [...PAGI, [6.1, 'jemur'], [7, 'kumpul'], [7.4, 'musim'], [10, 'istirahat'], [10.4, 'giling'], [12, 'makan'], [12.5, 'sholat'], [13, 'jemur'], [14, 'sangrai'], [15.3, 'ashar'], [15.7, 'karung'], ...MALAM.slice(0, 2), [19.5, 'warung'], [21.3, 'tidur']] },
  kebun_jual: { rumah: rumahDesa(50, 1), kerja: [[0, 'tidur'], [4.5, 'subuh'], [5.1, 'sarapan', 'Masak sarapan'], [5.8, 'pasar'], [8.4, 'meja', 'Menghitung harga jual'], [10.6, 'para'], [12, 'makan'], [12.5, 'sholat'], [13, 'meja', 'Menghubungi pembeli'], [14.6, 'cicip'], [15.3, 'ashar'], [15.7, 'jemur'], [16.4, 'ngopiSore'], ...MALAM] },
  kebun_merek: { rumah: rumahDesa(74, -1), putra: 1, kerja: [...PAGI, [6.3, 'ngopi'], [7, 'kumpul'], [7.4, 'foto'], [9, 'meja', 'Mendesain kemasan'], [12, 'makan'], [12.5, 'sholat'], [13, 'kemas'], [15.3, 'ashar'], [15.7, 'pancing'], [17.3, 'siap'], [18, 'maghrib'], [19.5, 'warung'], [22, 'tidur']] },
};
const LIBUR = { putra: [[0, 'tidur'], [4.5, 'subuh'], [5.1, 'sarapan'], [6.5, 'bibit'], [8, 'pancing'], [11, 'keluarga'], [12.5, 'maghrib', 'Sholat Dzuhur di masjid'], [13, 'santai'], [15.4, 'ashar'], [15.8, 'santai'], ...MALAM], putri: [[0, 'tidur'], [4.5, 'subuh'], [5.1, 'sarapan', 'Masak sarapan'], [7, 'pasar'], [10, 'keluarga'], [13, 'santai'], [15.4, 'ashar'], [15.8, 'bunga'], ...MALAM] };

/** Nama pendek untuk barisan bawah yang sempit. */
const PENDEK = { tidur: 'Tidur', subuh: 'Di masjid', sarapan: 'Di rumah', siap: 'Mandi sore', sholat: 'Sholat', ashar: 'Sholat', jumat: 'Sholat Jumat', maghrib: 'Di masjid', keluarga: 'Di rumah', meja: 'Kerja di meja', ngopi: 'Ngopi', ngopiSore: 'Ngopi', teras: 'Di teras', makan: 'Makan siang', istirahat: 'Istirahat', kumpul: 'Kumpul', arahan: 'Bagi tugas', ayam: 'Beri ayam', keliling: 'Cek kebun', motor: 'Lap motor', bibit: 'Siram bibit', pangkas: 'Pangkas kopi', hama: 'Cek daun', jemur: 'Jemur kopi', para: 'Pilah biji', giling: 'Kupas kopi', karung: 'Angkut karung', sangrai: 'Sangrai', cicip: 'Cicip kopi', kemas: 'Kemas kopi', sapu: 'Menyapu', bunga: 'Siram bunga', foto: 'Bikin konten', pasar: 'Di pasar', pancing: 'Mancing', warung: 'Di warung', santai: 'Santai', petik: 'Petik kopi', pupuk: 'Pupuk kopi', siangi: 'Siangi rumput', teduh: 'Berteduh', tahunbaru: 'Bakar jagung', sorak: 'Pesta' };
const wib = (kini = Date.now()) => new Date(kini + 7 * 36e5);
export const jamHalus = () => { const d = wib(); return d.getUTCHours() + d.getUTCMinutes() / 60 + d.getUTCSeconds() / 3600; };
const MUSIM_KERJA = { panen: 'petik', merah: 'petik', hijau: 'pupuk', bunga: 'siangi' };
/** Daftar kegiatan satu orang hari ini, sudah menyesuaikan Jumat, Minggu, dan malam tahun baru. */
export function jadwalHari(id, musim) {
  const o = ORANG[id], d = wib(), hari = d.getUTCDay(), tgl = d.getUTCDate(), bln = d.getUTCMonth() + 1; if (!o) return [];
  let J = (hari === 0 ? LIBUR[o.putra ? 'putra' : 'putri'] : o.kerja).map((x) => [...x]);
  if (hari === 5 && o.putra) J = [...J.filter(([j]) => j < 11.4 || j >= 13), [11.4, 'jumat']].sort((a, b) => a[0] - b[0]);
  if (bln === 12 && tgl === 31) J = [...J.filter(([j]) => j < 19.5), [19.5, 'tahunbaru']];
  if (bln === 1 && tgl === 1) J = [[0, 'sorak'], [.1, 'tahunbaru'], [.75, 'tidur'], ...J.filter(([j]) => j > .75)];
  return J.map(([j, k, nama]) => { if (k === 'musim') k = MUSIM_KERJA[musim] || 'pupuk'; return { jam: j, k, nama: nama || K[k]?.[0] || 'Kerja di meja' }; });
}
/* Hujan deras: pekerjaan luar diganti yang bisa dikerjakan di bawah atap */
const SAAT_HUJAN = { kebun_manajer: 'meja', kebun_catat: 'meja', kebun_hama: 'meja', kebun_tanam: 'teduh', kebun_panen: 'giling', kebun_jual: 'cicip', kebun_merek: 'kemas' };
/** Yang sedang dikerjakan sekarang, siap diberikan ke Karyawan.aturRutin. */
export function kegiatanKini(id, jam, musim, hujan) {
  const J = jadwalHari(id, musim); if (!J.length) return null; let i = J.length - 1; while (i > 0 && J[i].jam > jam) i--; let { k, nama } = J[i];
  const basah = hujan && K[k]?.[4]; if (basah) { k = SAAT_HUJAN[id] || 'teduh'; nama = K[k]?.[0] || 'Kerja di dalam, menunggu hujan reda'; }
  if (k === 'meja') return { id: `${i}-meja`, i, meja: true, nama, pendek: PENDEK.meja };
  const [, tempat, pose = 'dengar', alat = ''] = K[k], no = Math.max(0, Object.keys(ORANG).indexOf(id)), L = tempat === 'rumah' ? ORANG[id].rumah : tempat;
  // Tempat duduk dan lingkaran: satu orang satu tempat. Pekerjaan kebun: berpindah-pindah.
  const tetap = ['kumpul', 'makan', 'istirahat', 'teduh', 'tahunbaru', 'sorak', 'ngopi', 'ngopiSore', 'teras', 'santai', 'warung'].includes(k);
  return { id: `${i}-${k}`, i, nama, pendek: PENDEK[k], pose, alat, tempat: tetap ? [L[no % L.length]] : L, mulai: tetap ? 0 : no };
}

/* ═══════ Jalan pulang pergi: halaman, jalan tanah menuruni bukit, lalu jalan desa ═══════ */
export function pasangRute(b) {
  const didalam = (x, z) => x > b.x0 && x < b.x0 + b.nx * .5 && z > b.z0 && z < b.z0 + b.nz * .5 && !(x < -10 && z < 12), dekat = (x, z) => { let m = 1e9, k = 0; JALAN.forEach(([a, c], i) => { const q = Math.hypot(a - x, c - z); if (q < m) { m = q; k = i; } }); return [k, m]; };
  const letak = (x, z) => didalam(x, z) ? ['kebun', 0] : sumbu(x, z)[0] > 1.5 ? ['desa', JALAN.length - 1] : ['jalan', dekat(x, z)[0]];
  const susur = (t0, t1) => { const p = [], n = Math.max(1, Math.ceil(Math.abs(t1 - t0) / 2.5)); for (let i = 0; i <= n; i++) { const t = t0 + (t1 - t0) * i / n; p.push(titik(t, belok(t) + .5)); } return p; };
  b.rute = (ax, az, bx, bz) => {
    const [A, ia] = letak(ax, az), [B, ib] = letak(bx, bz); if (A === 'kebun' && B === 'kebun') return b.jalur(ax, az, bx, bz);
    const p = []; if (A === 'kebun') p.push(...(b.jalur(ax, az, ...GERBANG) || []));
    if (A === 'desa' && B === 'desa') return [...susur(sumbu(ax, az)[0], sumbu(bx, bz)[0]), [bx, bz]];
    if (A === 'desa') p.push(...susur(sumbu(ax, az)[0], 1)); const s = B === 'kebun' ? 0 : ib; for (let i = ia; i !== s; i += Math.sign(s - ia)) p.push(JALAN[i]); p.push(JALAN[s]);
    if (B === 'desa') p.push(...susur(1, sumbu(bx, bz)[0]), [bx, bz]); if (B === 'kebun') p.push(...(b.jalur(...GERBANG, bx, bz) || [[bx, bz]])); return p;
  };
  b.diluar = (x, z) => !didalam(x, z); b.gerbang = GERBANG;
}
/** Api unggun dan jagung bakar, hanya tampak di malam tahun baru. */
export function buatUnggun() {
  const g = new T.Group(), kayu = bagian((p) => { for (let i = 0; i < 5; i++) p.bentuk(new T.CylinderGeometry(.07, .08, 1, 7), S(i * 1.257) * .16, .16, Math.cos(i * 1.257) * .16, '#6b4630', { rz: 1.1, ry: i * 1.257 }); for (let i = 0; i < 11; i++) p.bola(S(i * .571) * .72, .06, Math.cos(i * .571) * .72, .13, '#8d8c88', { kasar: true }); for (const s of [-.62, .62]) p.kotak(s, 0, 0, .05, .72, .05, '#4a4f55'); p.kotak(0, .7, 0, 1.34, .03, .5, '#4a4f55'); for (let i = 0; i < 5; i++) p.bentuk(new T.CylinderGeometry(.05, .035, .34, 8), -.42 + i * .21, .76, 0, i % 2 ? '#f2b934' : '#e09a2b', { rx: P2 }); });
  const api = [['#ff6b2c', .3, .75], ['#ffd166', .17, .5]].map(([w, r, t]) => { const m = new T.Mesh(new T.CylinderGeometry(.001, r, t, 7), Object.assign(RINGAN.clone(), { color: new T.Color(w) })); m.position.y = t / 2 + .08; g.add(m); return m; });
  const sinar = new T.Mesh(new T.CircleGeometry(3.4, 28), new T.MeshBasicMaterial({ color: '#ff9a3c', transparent: true, opacity: .2, depthWrite: false })); sinar.rotation.x = -P2; sinar.position.y = .06; g.add(kayu, sinar); g.position.set(UNGGUN[0], 0, UNGGUN[1]); g.visible = false;
  g.langkah = (t) => { if (!g.visible) return; api.forEach((m, i) => { m.scale.set(1 + S(t * 9 + i) * .12, 1 + S(t * 13 + i * 2) * .2, 1); m.rotation.y = t * 2; }); sinar.material.opacity = .2 + S(t * 11) * .04; }; return g;
}
