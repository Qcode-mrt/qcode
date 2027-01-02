// Warna bulu kucing, dipakai portal dan halaman 503. b badan, h kepala, g belang, k perut dan kaki, m putih mata, t bercak tambahan, i iris
// Ras (r): f lebat bulu (1 = panjang, 0 = tanpa bulu), i2 warna mata satunya, c corak, q telinga, e ekor, d dahi dan muka, p kaki pendek
export const BULU = [
  { nama: 'Oren', i: '#8fd14f', b: '#f6973f', h: '#f9a552', g: '#d96d20', k: '#fff3e0', m: '#fffbe6' },
  { nama: 'Abu', i: '#ffd24a', b: '#8c98aa', h: '#9ca8b9', g: '#647085', k: '#f4f7fb', m: '#f3ffe0' },
  { nama: 'Belang', i: '#62b5f0', b: '#fff4e6', h: '#fffaf2', g: '#e88a3a', k: '#ffffff', m: '#f4ffe2', t: '#4a4250' },
  { nama: 'Hitam', i: '#ffd23f', b: '#45455c', h: '#52526b', g: '#30303f', k: '#f1eefb', m: '#ffe98a' },
  { nama: 'Siam', i: '#59b8ff', b: '#ead6bb', h: '#f3e4cf', g: '#6d4a3a', k: '#fff6e6', m: '#bfe6ff', r: 1, f: .22, c: 'topeng', q: 'besar', e: 'tipis' },
  { nama: 'Susu', i: '#6fc7ff', b: '#f3ebe0', h: '#fffaf3', g: '#d8c9b6', k: '#ffffff', m: '#d9f3ff' },
  { nama: 'Mocca', i: '#b6d95a', b: '#a06f4c', h: '#b07e5a', g: '#754a2e', k: '#fbead6', m: '#f6ffd9' },
  { nama: 'Permen', i: '#c58bff', b: '#f59fc0', h: '#fbb4cf', g: '#dd6f9b', k: '#fff2f7', m: '#ffffff' },
  { nama: 'Anggora', i: '#4fb3f5', i2: '#f2b13a', b: '#fbf8f4', h: '#ffffff', g: '#cfc6c4', k: '#ffffff', m: '#dff3ff', r: 1, f: 1.3, c: 'polos', q: 'besar', e: 'kemoceng' },
  { nama: 'Persia', i: '#f0913a', b: '#efd3a4', h: '#f7e0b8', g: '#c99a5d', k: '#fff8ea', m: '#ffe7b5', r: 1, f: 1.35, c: 'polos', q: 'kecil', e: 'kemoceng', d: 'pesek' },
  { nama: 'Himalaya', i: '#4aa8f0', b: '#f3e7d6', h: '#fbf2e4', g: '#75594c', k: '#fffaf2', m: '#c8e8ff', r: 1, f: 1.3, c: 'topeng', q: 'kecil', e: 'kemoceng', d: 'pesek' },
  { nama: 'Ragdoll', i: '#3f9bf0', b: '#eee9e6', h: '#f8f4f0', g: '#8b8493', k: '#ffffff', m: '#cfe8ff', r: 1, f: 1.1, c: 'topeng', d: 'segitiga' },
  { nama: 'British', i: '#f0a02c', b: '#8796a6', h: '#96a5b4', g: '#66758a', k: '#b4c0cb', m: '#ffe3a6', r: 1, f: .28, c: 'polos', q: 'kecil', d: 'tembam' },
  { nama: 'Fold', i: '#f2c13c', b: '#c3c7cf', h: '#d1d5dc', g: '#868c9a', k: '#f7f8fb', m: '#fff0b8', r: 1, f: .35, q: 'lipat', d: 'tembam' },
  { nama: 'Maine Coon', i: '#c7d545', b: '#9a6b42', h: '#ab7a4e', g: '#5a3a22', k: '#f1dcc0', m: '#f4f7b8', r: 1, f: 1.45, q: 'kuncung', e: 'kemoceng' },
  { nama: 'Bengal', i: '#7fce5a', b: '#e2a552', h: '#ecb567', g: '#6a3b1c', k: '#fff1d8', m: '#e6fbc8', r: 1, f: .16, c: 'totol', e: 'tipis' },
  { nama: 'Sphynx', i: '#63c3e8', b: '#eab9a9', h: '#f2c8b9', g: '#c48877', k: '#f9dcd1', m: '#d6f3ff', r: 1, f: 0, c: 'kerut', q: 'besar', e: 'tipis' },
  { nama: 'Munchkin', i: '#6bbf6a', b: '#f2c183', h: '#f8cf97', g: '#cf8f49', k: '#fffaf0', m: '#e5fbdc', r: 1, f: .6, p: 1 },
  { nama: 'Kampung', i: '#a9c84a', b: '#a79a86', h: '#b5a894', g: '#5f5546', k: '#fbf6ec', m: '#f1f8c4', r: 1, f: .2, e: 'pendek', d: 'segitiga' },
  { nama: 'Tuksedo', i: '#8ed05a', b: '#33343f', h: '#3d3e4a', g: '#22232b', k: '#ffffff', m: '#eaffc9', r: 1, f: .3, c: 'polos', e: 'tipis', d: 'segitiga' },
];
