// Sudut kamera pilihan untuk foto dan video di Kebun Kopi dan Desa: [nama, letak kamera, titik yang dilihat].
export const SUDUT = [
  ['Kebun dan desa', [44, 46, 78], [-22, -10, -44]], ['Selamat datang', [22, 8, 46], [-20, 2, -24]], ['Rumah panggung', [12, 7, 32], [-10, 2.5, 2]], ['Gardu dan desa', [-2, 8, 40], [-28, 0, -16]],
  ['Desa di lembah', [-14, 21, -2], [-83.6, -12, -146.6]], ['Masjid desa', [-36, 4, -50], [-84, -20, -150]], ['Kebun dari desa', [-116, 8, -184], [-20, 1, -24]],
].map(([nama, p, q]) => ({ nama, sudut: [p, q] }));
