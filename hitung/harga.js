// Rumus harga cetak. Angka awal hanya contoh; harga yang diisi tersimpan di kunci yang sama dengan kalkulator lama di Percetakan.
export const naik = (n, k) => Math.ceil(n / k) * k;
export const KERTAS = { a4: ['A4, 21 × 29,7 cm', 210, 297], f4: ['F4, 21,5 × 33 cm', 215, 330], a3: ['A3, 29,7 × 42 cm', 297, 420], a3p: ['A3+, 32,5 × 48,3 cm', 325, 483], plano: ['Plano, 61 × 86 cm', 610, 860] };
/** Berapa potong p x l (mm) yang muat di satu lembar: arah tegak, arah tidur, dipilih yang terbanyak. */
export function muatKertas(p, l, kertas, tepi = 5, sela = 2) {
  const [, W, H] = KERTAS[kertas], w = W - tepi * 2, t = H - tepi * 2, isi = (a, b) => [Math.floor((w + sela) / (a + sela)), Math.floor((t + sela) / (b + sela))], A = isi(p, l), B = isi(l, p); if (!(p > 0 && l > 0)) return { n: 0 };
  const putar = B[0] * B[1] > A[0] * A[1], [k, b] = putar ? B : A; return { n: k * b, kolom: k, baris: b, a: putar ? l : p, b: putar ? p : l, W, H, tepi, sela };
}
export const M = {
  lembar: { nama: 'Kartu, stiker, brosur', isian: [['kertas', 'Harga kertas per lembar', 1500], ['cetak', 'Biaya cetak per sisi', 1500], ['sisi', 'Jumlah sisi (1 atau 2)', 1], ['akhir', 'Potong atau laminasi per lembar', 1000]],
    rumus: (v) => { const l = Math.ceil(v.jumlah * (1 + v.rusak / 100) / Math.max(1, v.muat)); return { rinci: [['Kertas', l * v.kertas], ['Cetak', l * v.cetak * v.sisi], ['Potong atau laminasi', l * v.akhir]], ket: `${l} lembar kertas` }; } },
  buku: { nama: 'Buku, Yasin, buku tulis', isian: [['isi', 'Lembar kertas isi per buku', 8], ['kertas', 'Harga kertas isi per lembar', 200], ['cetak', 'Cetak isi per lembar bolak-balik', 600], ['sampul', 'Sampul per buku', 3500], ['akhir', 'Jilid dan potong per buku', 1000]],
    rumus: (v) => { const n = Math.ceil(v.jumlah * (1 + v.rusak / 100)); return { rinci: [['Kertas isi', n * v.isi * v.kertas], ['Cetak isi', n * v.isi * v.cetak], ['Sampul', n * v.sampul], ['Jilid dan potong', n * v.akhir]], ket: `${n} buku termasuk cadangan` }; } },
  meter: { nama: 'Spanduk dan banner', isian: [['panjang', 'Panjang (meter)', 3], ['lebar', 'Lebar (meter)', 1], ['kertas', 'Harga cetak per meter persegi', 22000], ['akhir', 'Mata ayam atau rangka per buah', 3000]],
    rumus: (v) => { const m = v.panjang * v.lebar * v.jumlah; return { rinci: [['Cetak', m * v.kertas], ['Mata ayam atau rangka', v.jumlah * v.akhir]], ket: `${m.toLocaleString('id-ID', { maximumFractionDigits: 2 })} meter persegi` }; } },
  kalender: { nama: 'Kalender', isian: [['isi', 'Lembar per kalender', 13], ['cetak', 'Cetak per lembar (kertas dan tinta)', 4500], ['akhir', 'Spiral atau klem per kalender', 5000]],
    rumus: (v) => { const n = Math.ceil(v.jumlah * (1 + v.rusak / 100)); return { rinci: [['Cetak', n * v.isi * v.cetak], ['Spiral atau klem', n * v.akhir]], ket: `${n * v.isi} lembar cetak` }; } },
};
export const UMUM = [['desain', 'Ongkos desain (sekali)', 25000], ['lain', 'Ongkos kirim dan lainnya', 0], ['rusak', 'Cadangan rusak (%)', 5], ['untung', 'Untung yang diinginkan (%)', 40]];
export const JUMLAH = { lembar: 100, buku: 50, meter: 1, kalender: 25 };
/** v berisi semua angka. Harga per buah dibulatkan ke atas supaya enak disebut. */
export function hitung(mode, v) {
  const j = Math.max(1, v.jumlah), { rinci, ket } = M[mode].rumus({ ...v, jumlah: j }), semua = [...rinci, ['Desain', v.desain], ['Ongkos kirim dan lainnya', v.lain]].filter((x) => x[1] > 0), modal = semua.reduce((a, x) => a + x[1], 0), per = modal / j, satuan = naik(per * (1 + v.untung / 100), per > 20000 ? 1000 : per > 2000 ? 500 : 50);
  return { j, rinci: semua, ket, modal, satuan, total: satuan * j, untung: satuan * j - modal };
}
