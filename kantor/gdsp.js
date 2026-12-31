// Kegiatan harian Admin Non-Shift di Gudang GDSP, sesuai cerita pemilik: isi solar forklift, cek barang vendor dan bantu GR,
// cari barang yang dibon, dan menimbang mobil RM/PM saat ditelepon security.
// Kejadiannya tidak tentu, jadi urutannya diacak tiap hari (acakannya tetap untuk satu tanggal).
import { ALAT, POSE, Karyawan, T, bagian } from './dunia.js';
import { forklift } from './denah.js';

const PI = Math.PI, P2 = PI / 2, S = Math.sin, duduk = { y: -.1, kl: -1.5, kr: -1.5 };
Object.assign(POSE, {
  telepon: (t) => ({ ...duduk, ll: -.85 + Math.max(0, S(t * 1.3)) * .25, lr: -2.25, ky: S(t * .7) * .22, kx: Math.max(0, S(t * 1.9)) * .14 }),
  isiSolar: (t) => ({ ll: -.3, lr: -1.12 + S(t * 1.2) * .03, condong: .14, kx: .22, ky: S(t * .35) * .5 }),
  catat: (t) => ({ ll: -1.05, lr: -1.15 + S(t * 7) * .06, condong: .06, kx: .3 + S(t * .5) * -.18, ky: S(t * .5) * .25 }),
  cariRak: (t) => { const k = S(t * .55); return { ll: -1.3 - Math.max(0, k) * 1.1, lr: -1.2 - Math.max(0, -k) * 1.3, condong: k < 0 ? .22 : 0, kx: k * -.3, ky: S(t * .9) * .5 }; },
  serah: (t) => ({ ll: -1.15, lr: -1.15 - Math.max(0, S(t * .9)) * .25, condong: .1, kx: .1, ky: S(t * .6) * .15 }),
});
Object.assign(ALAT, {
  gagang: ['tangan', (p) => p.kotak(.05, -.3, .05, .05, .44, .05, '#26222a').kotak(.05, -.32, .02, .07, .1, .08, '#d6322c').kotak(.05, .06, .02, .07, .1, .08, '#d6322c')],
  nosel: ['tangan', (p) => p.kotak(0, -.12, .04, .09, .24, .12, '#d6322c', { r: .02 }).tabung(0, -.36, .04, .025, .26, '#cfd6da', { sisi: 7 }).tabung(0, -.02, -.12, .03, .3, '#231d28', { sisi: 7 })],
  berkas: ['tangan', (p) => p.kotak(0, -.03, .12, .28, .03, .36, '#8a5a34').kotak(0, .002, .12, .23, .012, .3, '#ffffff').kotak(0, .012, .26, .1, .03, .04, '#cfd6da'), 1.1],
  dus: ['tangan', (p) => p.kotak(-.26, -.12, .16, .5, .34, .4, '#c99a62').kotak(-.26, .22, .16, .09, .008, .4, '#e8d2a4'), 1.15],
});

/* ═══════ Tempat ═══════ */
const MEJA = [7.2, 11], TIMBANG = [-25, 5], dalam = { sembunyi: true };
const T_ = {
  luar: [[17.8, 18.1, 0, dalam]], kantin: [[29.3, 35.2, PI, dalam]], istirahat: [[33.8, 17.3, P2, dalam]],
  solar: [[35.5, 25.9, 0]], catatSolar: [[35.3, 25.6, P2]], vendor: [[18.7, 21.2, -P2], [18.4, 22.4, -2], [19.5, 20.4, .7]], loket: [[20.6, 11.9, .1]],
  rak: [[4.9, 1.75, PI], [7.9, 1.75, 0], [10.9, 1.75, PI], [13.9, 1.75, 0], [7.9, 4.3, PI]], timbang: [[-25, 1.85, 0]],
};
const DARI = { solar: [-11, 19, 10], catatSolar: [-11, 19, 10], vendor: [-7, 21, 7], bon: [-10, 17, 9], serah: [-10, 17, 9] };   // kamera lebih dari atas, supaya tidak tertutup atap kantin
/** kunci: [nama lengkap, nama pendek, tempat, gerakan, alat] */
const K = {
  libur: ['Libur di rumah', 'Libur', T_.luar], belum: ['Belum masuk kerja', 'Di rumah', T_.luar], pulang: ['Sudah pulang', 'Pulang', T_.luar], jumat: ['Sholat Jumat', 'Sholat Jumat', T_.luar],
  makan: ['Makan siang di kantin', 'Makan siang', T_.kantin], sholat: ['Sholat dan istirahat', 'Istirahat', T_.istirahat],
  telepon: ['Ditelepon security: ada mobil masuk', 'Angkat telepon', null, 'telepon', 'gagang'], timbang: ['Menimbang mobil RM/PM', 'Timbang', T_.timbang, 'catat', 'berkas'],
  solar: ['Mengisi solar forklift', 'Isi solar', T_.solar, 'isiSolar', 'nosel'], catatSolar: ['Mencatat pemakaian solar', 'Catat solar', T_.catatSolar, 'catat', 'berkas'],
  vendor: ['Cek barang datang dari vendor', 'Cek barang', T_.vendor, 'periksa', 'berkas'],
  bon: ['Menerima bon sparepart', 'Terima bon', T_.loket, 'catat', 'berkas'], cari: ['Mencari barang yang dibon', 'Cari barang', T_.rak, 'cariRak', ''], serah: ['Menyerahkan barang bon', 'Serah barang', T_.loket, 'serah', 'dus'],
};
/* Satu kejadian = beberapa tahap [jam sejak mulai, kunci, nama kalau di meja] */
const KEJADIAN = {
  solar: [[0, 'solar'], [.42, 'catatSolar']],
  vendor: [[0, 'vendor'], [.34, 'meja', 'Bantu GR barang vendor']],
  bon: [[0, 'bon'], [.08, 'cari'], [.4, 'serah']],
  timbang: [[0, 'telepon'], [.06, 'timbang'], [.46, 'meja', 'Mencatat hasil timbang']],
};
const wib = () => new Date(Date.now() + 7 * 36e5), biasa = [0, 'meja', 'Administrasi di meja'];
/** Urutan kejadian untuk satu tanggal: tiap jenis dua kali, yang sama tidak berurutan. */
function acakHari(benih) {
  let s = benih * 2654435761 >>> 0; const r = () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296, J = Object.keys(KEJADIAN);
  for (let c = 0; c < 60; c++) { const L = [...J, ...J].map((x) => [r(), x]).sort((a, b) => a[0] - b[0]).map((x) => x[1]); if (L.every((x, i) => x !== L[i - 1])) return L; } return [...J, ...J];
}
const MULAI = [7.6, 8.5, 9.4, 10.3, 11.1, 13.2, 14.1, 15];
/* Mode 'Lihat sehari' tetap memperagakan hari kerja walau hari ini libur */
let peraga = false; export const peragakanGdsp = (ya) => { peraga = ya; };
export function jadwalGdsp() {
  const d = wib(), jumat = d.getUTCDay() === 5; if (!peraga && (d.getUTCDay() === 0 || (d.getUTCMonth() === 0 && d.getUTCDate() === 1))) return [[0, 'libur']];
  const J = [[0, 'belum'], [7, ...biasa.slice(1)]]; acakHari(Math.floor(d / 864e5)).forEach((x, i) => { const awal = MULAI[i]; if (jumat && i === 4) return; KEJADIAN[x].forEach(([a, k, n]) => J.push([awal + a, k, n])); if (![4, 7].includes(i)) J.push([awal + .62, ...biasa.slice(1)]); });
  J.push(...(jumat ? [[11.3, 'jumat'], [12.6, 'makan']] : [[11.9, 'makan'], [12.5, 'sholat']]), [13, ...biasa.slice(1)], [15.7, 'meja', 'Merapikan catatan sebelum pulang'], [16, 'pulang']); return J.sort((a, b) => a[0] - b[0]);
}
export const daftarGdsp = () => jadwalGdsp().map(([jam, k, nama]) => ({ jam, k, nama: nama || K[k][0] }));
export function kegiatanGdsp(jam) {
  const J = jadwalGdsp(); let i = J.length - 1; while (i > 0 && J[i][0] > jam) i--; const [, k, nama] = J[i], id = `${i}-${k}`; if (k === 'meja') return { id, k, i, meja: true, nama, pendek: /GR/.test(nama) ? 'Bantu GR' : /timbang/.test(nama) ? 'Catat timbang' : 'Kerja di meja' };
  const [n, pendek, tempat, pose = 'dengar', alat = ''] = K[k]; return { id, k, i, nama: n, pendek, pose, alat, laju: 2, dari: DARI[k], tidakAda: ['libur', 'belum', 'pulang', 'jumat'].includes(k), tempat: tempat || [[MEJA[0], MEJA[1] + 1, 0, { atas: 'kursi' }]] };
}

/* ═══════ Kendaraan dan orang yang datang ═══════ */
const RODA = '#211b26', roda = (p, x, z, r) => p.bentuk(new T.CylinderGeometry(r, r, .24, 16), x, r, z, RODA, { rz: P2 }).bentuk(new T.CylinderGeometry(r * .45, r * .45, .26, 12), x, r, z, '#cfd6da', { rz: P2 });
/** Truk muatan RM/PM: kepala di +z. */
const trukBesar = () => bagian((p) => { p.kotak(0, .42, -.4, .9, .18, 6, '#33263a').kotak(0, .62, -.9, 2, .12, 4.6, '#5e6a70'); for (const s of [-.98, .98]) p.kotak(s, .7, -.9, .07, .95, 4.6, '#2f6fd0'); for (const z of [-3.18, 1.38]) p.kotak(0, .7, z, 2, .95, .07, '#2f6fd0'); for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) p.kotak(-.46 + j * .92, .74, -2.55 + i * 1.1, .86, .8 + (i + j) % 2 * .22, 1.02, j % 2 ? '#e9d8b0' : '#dfe7ea', { r: .12 }); p.kotak(0, .45, 2.25, 1.9, 1.6, 1.4, '#f2c14e', { r: .14 }).kotak(0, 1.2, 2.93, 1.6, .55, .08, '#2d3a44').kotak(0, .62, 2.96, 1.5, .12, .06, '#fbf6ee'); for (const s of [-.86, .86]) { p.kotak(s * 1.1, 1.25, 2.3, .03, .5, .7, '#2d3a44'); for (const z of [-2.5, -1.6, 2.2]) roda(p, s, z, .4); } });
/** Mobil box vendor, pintu belakang terbuka. */
const mobilVendor = () => bagian((p) => { p.kotak(0, .5, -.5, 1.75, .1, 3, '#5e6a70'); for (const s of [-.84, .84]) p.kotak(s, .6, -.5, .07, 1.5, 3, '#ffffff').kotak(s * 1.42, .6, -1.95, .7, 1.5, .06, '#eef2f1'); p.kotak(0, 2.05, -.5, 1.75, .07, 3, '#e7e2da').kotak(0, .6, .97, 1.75, 1.5, .07, '#fbf6ee'); for (const s of [-.89, .89]) p.kotak(s, 1.05, -.5, .02, .35, 2.4, '#2e8b57'); for (let i = 0; i < 6; i++) p.kotak(-.4 + (i % 2) * .8, .61 + Math.floor(i / 4) * .52, -.2 - Math.floor(i / 2) % 2 * .7, .6, .5, .6, i % 3 ? '#c99a62' : '#b8864f'); p.kotak(0, .38, 1.65, 1.7, 1.25, 1.15, '#2e8b57', { r: .14 }).kotak(0, 1.02, 2.2, 1.4, .42, .08, '#2d3a44'); for (const s of [-.76, .76]) for (const z of [-1.3, 1.6]) roda(p, s, z, .33); });
const badan = (p, x, z, baju, kepala, kulit = '#b97d55', duduknya = 0) => { const t = duduknya || .42; if (duduknya) p.kotak(x, t + .08, z + .22, .38, .15, .46, '#33475a', { r: .06 }); else p.kotak(x, 0, z, .36, .45, .24, '#33475a', { r: .06 }); p.kotak(x, t, z, .44, .55, .3, baju, { r: .1 }).bola(x, t + .76, z, .24, kulit).tabung(x, t + .86, z, .25, .13, kepala, { atas: .19 }); for (const s of [-.27, .27]) p.kotak(x + s, t + .22, z + .14, .12, .13, .42, baju, { r: .04 }); };
const forkliftJalan = () => bagian((p) => { forklift(p, 0, 0, 0, '#f3efe6', '#e8731c'); badan(p, 0, -.12, '#1f7fc4', '#f5c518', '#b97d55', .88); });

/** Kendaraan dengan naskah: ['ke', x, z, mundur], ['diam', detik], ['tahan'], ['muncul', x, z, arah], ['hilang'], ['lakukan', f]. */
class Kendaraan {
  constructor(mesh, laju) { this.m = mesh; this.laju = laju; mesh.visible = false; this.besar = 0; this.naskah = []; this.n = 0; this.sisa = 0; }
  main(naskah, ulang) { this.naskah = naskah; this.ulang = ulang; this.n = 0; this.sisa = null; }
  lepas() { this.bebas = true; }
  langkah(dt) {
    const m = this.m, p = m.position, a = this.naskah[this.n]; const mau = this.pergi ? 0 : 1; if (m.visible) { this.besar += (mau - this.besar) * Math.min(1, dt * 5); m.scale.setScalar(Math.max(.01, this.besar)); if (this.pergi && this.besar < .05) { m.visible = false; this.pergi = false; } }
    if (!a) { if (this.ulang && this.naskah.length) this.n = 0; return; } const lanjut = () => { this.n++; this.sisa = null; };
    if (a[0] === 'muncul') { p.set(a[1], 0, a[2]); m.rotation.y = a[3]; m.visible = true; this.pergi = false; this.besar = 0; return lanjut(); }
    if (a[0] === 'hilang') { this.pergi = true; return lanjut(); } if (a[0] === 'lakukan') { a[1](); return lanjut(); }
    if (a[0] === 'tahan') { if (this.bebas) { this.bebas = false; lanjut(); } return; } if (a[0] === 'diam') { this.sisa = (this.sisa ?? a[1]) - dt; if (this.sisa <= 0) lanjut(); return; }
    const dx = a[1] - p.x, dz = a[2] - p.z, d = Math.hypot(dx, dz), v = this.laju * dt * Math.min(1, .35 + d * .5); if (d < .06 || d <= v) { p.x = a[1]; p.z = a[2]; return lanjut(); }
    p.x += dx / d * v; p.z += dz / d * v; const w = Math.atan2(dx, dz) + (a[3] ? PI : 0), s = Math.atan2(S(w - m.rotation.y), Math.cos(w - m.rotation.y)); m.rotation.y += s * Math.min(1, dt * 3.2);
  }
}

/** Jembatan timbang, pos timbang, dan semua yang bergerak. b = bangunan GDSP. */
export function hidupkanGdsp(b) {
  const g = new T.Group(), [tx, tz] = TIMBANG, tetap = bagian((p) => {
    p.kotak(tx, 0, tz, 9, .1, 2.9, '#6f7a80').kotak(tx, .1, tz, 8.8, .02, 2.6, '#8b979c'); for (const s of [-1, 1]) { p.bentuk(new T.BoxGeometry(1.4, .04, 2.6), tx + s * 5.1, .05, tz, '#5e6a70', { rz: -s * .08 }); for (let i = 0; i < 18; i++) p.kotak(tx - 4.25 + i * .5, .1, tz + s * 1.42, .5, .13, .12, i % 2 ? '#f5c518' : '#26222a'); }
    // pos timbang: meja, layar, dan security
    p.kotak(tx, 0, (tz - 3.40), 4.2, .06, 2.7, '#cbbfa6').kotak(tx, 0, (tz - 4.75), 4.2, 1.9, .14, '#f0e6b4').kotak(tx, 1.9, (tz - 4.75), 4.3, .08, .24, '#2f68b3'); for (const s of [-2.05, 2.05]) p.kotak(tx + s, 0, (tz - 4.30), .14, 1.9, 1, '#f0e6b4').kotak(tx + s, 0, (tz - 2.15), .12, 2.5, .12, '#2f68b3'); p.kotak(tx, 2.45, (tz - 2.15), 4.3, .16, .16, '#2f68b3').kotak(tx, 0, (tz - 2.40), 2.1, .78, .55, '#a9713f', { r: .03 }).kotak(tx + .5, .78, (tz - 2.35), .5, .4, .06, '#33263a').kotak(tx - .5, .78, (tz - 2.45), .34, .03, .44, '#ffffff').kotak(tx - .05, .78, (tz - 2.50), .16, .1, .2, '#26222a');
    badan(p, tx + 2.75, (tz - 2.30), '#2b3a55', '#26222a');
  }); tetap.receiveShadow = true; g.add(tetap); b.tutup(tx, tz, 10.6, 3.1); b.tutup(tx, (tz - 2.40), 2.1, .6); b.tutup(tx, (tz - 4.75), 4.2, .2); for (const s of [-2.05, 2.05]) b.tutup(tx + s, (tz - 4.30), .2, 1); b.tutup(tx + 2.75, (tz - 2.30), .4, .4);
  b.tulisan('JEMBATAN TIMBANG', tx, 2.53, (tz - 2.05), 2.6, { rasio: 9, latar: '#1f6f63', warna: '#fff' }); b.lampu(tx, 0, tz - 2.9, 3.6, '#ffe6bd'); b.lampu(tx, 0, tz, 4, '#ffe6bd');
  // Papan angka timbangan
  const c = document.createElement('canvas'); c.width = 256; c.height = 72; const k = c.getContext('2d'), tek = new T.CanvasTexture(c), papan = new T.Mesh(new T.PlaneGeometry(1.7, .48), new T.MeshBasicMaterial({ map: tek })); tek.colorSpace = T.SRGBColorSpace; papan.position.set(tx, 1.72, tz - 2.04); g.add(papan); let angka = -1, tuju = 0, kini = 0;
  const tulis = (n) => { if (n === angka) return; angka = n; k.fillStyle = '#170d10'; k.fillRect(0, 0, 256, 72); k.fillStyle = '#ff5a3c'; k.font = '600 50px Fredoka, monospace'; k.textAlign = 'right'; k.textBaseline = 'middle'; k.fillText(`${n.toLocaleString('id-ID')} kg`, 242, 39); tek.needsUpdate = true; }; tulis(0);
  // Barang vendor yang sudah diturunkan
  const barang = bagian((p) => { for (const d of [-.42, 0, .42]) p.kotak(d, 0, 0, .14, .1, 1.1, '#a67c4d'); p.kotak(0, .1, 0, 1.1, .05, 1.1, '#b98d5b'); for (const [x, y, z, w] of [[-.27, .15, -.27, '#c99a62'], [.27, .15, -.27, '#b8864f'], [-.27, .15, .27, '#b8864f'], [.27, .15, .27, '#c99a62'], [-.2, .57, 0, '#c99a62'], [.32, .57, .1, '#8fb0c4']]) p.kotak(x, y, z, .5, .4, .5, w).kotak(x, y + .396, z, .09, .008, .5, '#e8d2a4'); }); barang.position.set(20.5, 0, 21.6); barang.visible = false;
  const sopir = bagian((p) => badan(p, 0, 0, '#2e8b57', '#2b2024', '#c98f65')); sopir.position.set(17.8, 0, 20.1); sopir.rotation.y = 1.1; sopir.visible = false; g.add(barang, sopir);
  const fork = new Kendaraan(forkliftJalan(), 3), vendor = new Kendaraan(mobilVendor(), 4.2), truk = new Kendaraan(trukBesar(), 3.6); g.add(fork.m, vendor.m, truk.m);
  // Orang yang bon sparepart
  const pemakai = new Karyawan({ id: 'tamu_bon', nama: 'Tamu', kursi: { x: 25.6, z: 13, arah: 0 }, rupa: { baju: '#2f68b3', gaya: 'helm', rambut: '#f5c518', kulit: '#a86f49' } }, b); pemakai.akar.visible = false; g.add(pemakai.akar); let adaTamu = false;
  const tamu = (v, dus, langsung) => { if (v) { const r = { tempat: [[19.35, 13.35, 2.05]], pose: 'ngobrol', alat: '', laju: 1.8 }; if (!adaTamu && !langsung) { pemakai.akar.position.set(25.6, 0, 15.4); pemakai.akar.visible = true; } if (!adaTamu || langsung) pemakai.aturRutin(r, langsung); } else if (adaTamu) pemakai.aturRutin({ tempat: [[25.6, 15.6, PI, dalam]], pose: 'dengar', alat: dus ? 'dus' : '', laju: 1.8 }, langsung); adaTamu = v; };
  const jalanSolar = [['muncul', 31.4, 43, PI], ['ke', 31.4, 27], ['ke', 34.9, 27], ['diam', 45], ['tahan'], ['ke', 31.4, 27, 1], ['ke', 31.4, 43], ['hilang'], ['diam', 5]];
  const jalanVendor = [['muncul', 31.5, 43, PI], ['ke', 31.5, 22.6], ['ke', 24, 22.6], ['ke', 15.2, 21.4], ['lakukan', () => { sopir.visible = true; }], ['tahan'], ['lakukan', () => { sopir.visible = false; }], ['ke', 24, 22.6, 1], ['ke', 31.5, 22.6, 1], ['ke', 31.5, 43], ['hilang'], ['tahan']];
  const jalanTruk = [['muncul', -46, tz, P2], ['ke', -32, tz], ['tahan'], ['ke', tx, tz], ['lakukan', () => { tuju = 9000 + Math.round(Math.random() * 480) * 20; }], ['diam', 26], ['lakukan', () => { tuju = 0; }], ['ke', -20.4, tz], ['ke', -20.4, 18.6], ['ke', -8.6, 20.6], ['diam', 7], ['hilang'], ['diam', 4]];
  let lalu = '';
  return {
    grup: g,
    /** Dipanggil tiap kegiatannya berganti. langsung = halaman baru dibuka, jadi kendaraannya sudah di tempat. */
    atur(r, langsung) {
      const dari = lalu; lalu = r.k; const siapkan = (v, n, x, z, a) => { v.n = n; v.m.position.set(x, 0, z); v.m.rotation.y = a; v.m.visible = true; v.besar = 1; v.pergi = false; };
      if (r.k === 'solar' && dari !== 'solar') { fork.bebas = true; fork.main(jalanSolar, true); if (langsung) siapkan(fork, 3, 34.9, 27, P2); } if (r.k !== 'solar') fork.ulang = false;
      const adaVendor = r.k === 'vendor'; if (adaVendor && dari !== 'vendor') { vendor.bebas = false; vendor.main(jalanVendor); if (langsung) siapkan(vendor, 4, 15.2, 21.4, -P2); } if (!adaVendor && dari === 'vendor') vendor.lepas();
      barang.visible = adaVendor || /GR/.test(r.nama);
      if (r.k === 'telepon' || (r.k === 'timbang' && dari !== 'telepon' && dari !== 'timbang')) { truk.bebas = false; truk.main(jalanTruk, true); if (langsung) siapkan(truk, 2, -32, tz, P2); } if (r.k === 'timbang') truk.bebas = true; if (!['telepon', 'timbang'].includes(r.k)) { truk.ulang = false; }
      tamu(['bon', 'cari', 'serah'].includes(r.k), dari === 'serah', langsung);
    },
    langkah(t, dt, dunia, kali) { const d = dt * kali; fork.bebas = true; if (truk.ulang && lalu === 'timbang') truk.bebas = true; for (const v of [fork, vendor, truk]) v.langkah(d); if (pemakai.akar.visible || pemakai.mode === 'jalan') pemakai.langkah(dt, t, dunia); kini += (tuju - kini) * Math.min(1, d * 1.6); tulis(Math.abs(tuju - kini) < 30 ? tuju : Math.round(kini / 20) * 20); },
  };
}
