// Dua belas tema warna. Urutan: paling terang, muda, sedang, kuat, gelap, aksen.
export const PALET = {
  mawar: ['Merah muda', '#fff1f2', '#ffc9d6', '#f48fb1', '#d6336c', '#6d1436', '#ffd9a0'],
  ceri: ['Merah ceri', '#fff5ee', '#f6c6c0', '#e0596b', '#a3142e', '#3f0a16', '#8fae7a'],
  sage: ['Hijau daun', '#f6f5ea', '#d5e0c8', '#9dba8c', '#56805a', '#22402e', '#e8a87c'],
  kopi: ['Cokelat kopi', '#fbf4e8', '#ecd7bb', '#c79a6b', '#8a5530', '#3a2114', '#d9794a'],
  lilac: ['Ungu lilac', '#f8f2ff', '#dfd0f7', '#b197e0', '#7650b8', '#2f1a5c', '#ffd56b'],
  senja: ['Oranye senja', '#fff3e0', '#ffd3a1', '#ff9a5c', '#dd4b39', '#5a1a35', '#ffe07a'],
  teduh: ['Hijau emas', '#f7f3e4', '#cfe0d3', '#6fa58c', '#14664f', '#0b3329', '#d8ac4c'],
  hitam: ['Hitam putih', '#fafafa', '#dcdcdc', '#a0a0a0', '#4a4a4a', '#141414', '#c0392b'],
  madu: ['Kuning madu', '#fffbe6', '#ffeb9c', '#ffcb3d', '#d97b00', '#4d3000', '#e4572e'],
  langit: ['Biru langit', '#eef8ff', '#c5e4f7', '#7fbde6', '#2f77b5', '#12304f', '#ffcf5c'],
  retro: ['Retro 70-an', '#fbf0d9', '#f3c98b', '#e98a3c', '#c2452d', '#3f2a2a', '#2f7f79'],
  permen: ['Warna permen', '#fff7fb', '#ffd0e6', '#8fe0d6', '#ff6fa5', '#47307a', '#ffd84d'],
};
/** Warna bisa nomor palet (ikut tema) atau kode warna sendiri. */
export const warna = (w, p) => typeof w === 'number' ? p[w] : w;
export const palet = (id) => (PALET[id] || PALET.mawar).slice(1);
