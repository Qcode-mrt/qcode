// Kalender 2027: dinding 12 lembar, 4 lembar, 1 lembar, dan meja. Tanggal merah menurut SKB 3 Menteri 15 September 2026.
import { q, ulang, P, B, K, G, garis, tx, svg, daun, bunga, bintang, F, t1, pas, lebar, bentuk, potong, gbr, alam, POLA, gradasi, sinar, rangkai, gambar, bungkus, CM } from './umum.js';
export const TAHUN = 2027, BULAN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
const HARI = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'], PASARAN = ['Legi', 'Pahing', 'Pon', 'Wage', 'Kliwon'];
/* [bulan, tanggal, sampai, nama] */
export const LIBUR = [[1, 1, 1, 'Tahun Baru 2027 Masehi'], [1, 5, 5, 'Isra Mikraj Nabi Muhammad'], [2, 6, 6, 'Tahun Baru Imlek 2578 Kongzili'], [3, 8, 8, 'Hari Suci Nyepi, Saka 1949'], [3, 10, 11, 'Hari Raya Idulfitri 1448 H'], [3, 26, 26, 'Wafat Yesus Kristus'], [3, 28, 28, 'Kebangkitan Yesus (Paskah)'], [5, 1, 1, 'Hari Buruh Internasional'], [5, 6, 6, 'Kenaikan Yesus Kristus'], [5, 17, 17, 'Hari Raya Iduladha 1448 H'], [5, 20, 20, 'Hari Raya Waisak 2571 BE'], [6, 1, 1, 'Hari Lahir Pancasila'], [6, 6, 6, 'Tahun Baru Islam 1449 H'], [8, 15, 15, 'Maulid Nabi Muhammad SAW'], [8, 17, 17, 'Proklamasi Kemerdekaan RI'], [12, 25, 25, 'Kelahiran Yesus (Natal)'], [12, 26, 26, 'Isra Mikraj Nabi Muhammad']];
export const CUTI = [[2, 5, 'Imlek'], [3, 9, 'Idulfitri'], [3, 12, 'Idulfitri'], [3, 15, 'Idulfitri'], [3, 25, 'Wafat Yesus Kristus'], [5, 18, 'Iduladha'], [5, 19, 'Waisak'], [12, 24, 'Natal']];
const libur = (m, d) => LIBUR.some(([b, a, z]) => b === m + 1 && d >= a && d <= z), cuti = (m, d) => CUTI.some(([b, a]) => b === m + 1 && a === d);
const awal = (m) => new Date(Date.UTC(TAHUN, m, 1)).getUTCDay(), panjang = (m) => new Date(Date.UTC(TAHUN, m + 1, 0)).getUTCDate();
/** Pasaran Jawa: 17 Agustus 1945 = Jumat Legi. */
export const pasaran = (m, d) => PASARAN[(((Date.UTC(TAHUN, m, d) - Date.UTC(1945, 7, 17)) / 864e5) % 5 + 5) % 5];
const kapital = (s) => s.toUpperCase();

/* gaya: nama, tata letak, huruf judul & angka, lalu warna [latar, tinta, aksen, aksen2, panel] */
export const GAYA = {
  foto: { nama: 'Foto Penuh', tata: 'penuh', J: F.play, A: F.jos6, warna: [['#ffffff', '#222222', '#b5532f', '#e9d9c8', '#ffffff'], ['#ffffff', '#1f2a25', '#2f6b52', '#d5e4da', '#ffffff'], ['#ffffff', '#2b1d2c', '#8a3a68', '#ecd7e4', '#ffffff']] },
  bersih: { nama: 'Bersih', tata: 'angka', J: F.jos, A: F.jos, warna: [['#faf8f4', '#1c1c1c', '#d9482b', '#e6e0d4', '#faf8f4'], ['#f3f5ef', '#22302a', '#3f7d58', '#d9e2d3', '#f3f5ef'], ['#fbf4f2', '#33201f', '#b4475a', '#eddad5', '#fbf4f2']] },
  alam: { nama: 'Pemandangan', tata: 'lukis', J: F.fre, A: F.fre, warna: [['#f4efe2', '#33302a', '#c4542e', '#e7dcc0', '#fffdf6'], ['#e9f1e4', '#26352b', '#d0512f', '#cfe0c6', '#fdfffa'], ['#efe7f0', '#30263a', '#c23f63', '#dccbe2', '#fffcff']] },
  batik: { nama: 'Batik Kawung', tata: 'bingkai', J: F.play, A: F.lora6, warna: [['#4a2a17', '#3b2010', '#a8481f', '#c98a3f', '#fbf3e2'], ['#123c33', '#12302a', '#a3522a', '#c9a24b', '#f7f3e4'], ['#5b1722', '#45111a', '#b06a1f', '#d5a256', '#fdf4ea']] },
  anak: { nama: 'Hewan Lucu', tata: 'anak', J: F.fre, A: F.fre, warna: [['#fff1d6', '#3a2a4a', '#ff7a59', '#ffd23f', '#ffffff'], ['#dff5ec', '#24403a', '#f0637a', '#7fd6b4', '#ffffff'], ['#f3e6fb', '#3d2757', '#ef6c3f', '#c9a4ee', '#ffffff']] },
  islami: { nama: 'Islami', tata: 'kubah', J: F.play, A: F.lora6, warna: [['#0f4a3c', '#133a30', '#a3782a', '#d9b45f', '#fbf8ec'], ['#3c1f3f', '#36203a', '#a56c2b', '#e0b878', '#fdf6ee'], ['#5a3b1c', '#40290f', '#9c5a22', '#e3c083', '#fdf7e8']] },
  retro: { nama: 'Retro', tata: 'retro', J: F.nun, A: F.nun, warna: [['#f6e7c8', '#43281c', '#d8572a', '#f0a63c', '#fdf5e2'], ['#efe6cf', '#2c3a2e', '#c4502e', '#7f9f5b', '#fbf7ea'], ['#f7dfd3', '#472537', '#c23c5b', '#f2a14e', '#fff5ee']] },
  toko: { nama: 'Kalender Toko', tata: 'toko', J: F.bar, A: F.bar, warna: [['#ffffff', '#111111', '#d5161d', '#ffd400', '#ffffff'], ['#ffffff', '#12251a', '#d5161d', '#8ccf4d', '#ffffff'], ['#ffffff', '#2a1206', '#d5161d', '#ff9d2e', '#ffffff']] },
  bunga: { nama: 'Bunga', tata: 'bunga', J: F.vibes, A: F.lora, warna: [['#fff8f3', '#4a2f33', '#c04d63', '#7f9b77', '#fff8f3'], ['#f9f6ff', '#3a2e4d', '#8b57b3', '#86a184', '#f9f6ff'], ['#fffaf0', '#4a3820', '#cf7a2c', '#8b9d62', '#fffaf0']] },
  malam: { nama: 'Hitam Emas', tata: 'gelap', J: F.dm, A: F.jos, warna: [['#161412', '#f4ead6', '#ff7d63', '#d6ae62', '#161412'], ['#15211c', '#eef0e0', '#ff8a6b', '#cdb46a', '#15211c'], ['#241420', '#f6e6ee', '#ff8370', '#dcaa78', '#241420']] },
};
const BUNGA = { 0: ['#4f6b4c', '#8ba784', '#a9c09f', '#e58a98', '#ffd9d4'], 1: ['#4f6350', '#8aa588', '#b1c4ab', '#b48ad6', '#e9d8f6'], 2: ['#5f6b3a', '#98a868', '#bcc78e', '#f0a04c', '#ffe0b0'] };
const HEWAN = ['kelinci', 'kucing', 'bebek', 'kupu', 'lebah', 'ikan', 'gajah', 'singa', 'siput', 'katak', 'panda', 'pinguin'];

/** Kotak tanggal satu bulan. g: { A huruf, c tinta, m merah, sel, sub, garis, hari } */
export function kisi(m, x, y, w, h, g) {
  const a = awal(m), n = panjang(m), br = Math.ceil((a + n) / 7), hh = g.kepala ?? h * .12, cw = w / 7, ch = (h - hh) / br, uk = Math.min(ch * (g.sub ? .56 : .66), cw * (g.huruf1 ? .58 : .5)) * (g.besar || 1), nh = g.huruf1 ? HARI.map((z) => z[0]) : g.singkat ? HARI.map((z) => z.slice(0, 3)) : HARI, uh = Math.min(hh * (g.huruf1 ? .62 : .5), cw * (g.huruf1 ? .46 : .235));
  let s = g.hariBg ? K(x, y, w, hh * .84, g.hariBg, g.r ?? 0) : ''; s += nh.map((z, i) => t1(x + (i + .5) * cw, y + hh * .42 + uh * .34, g.kapital ? kapital(z) : z, uh, cw * .92, g.H || g.A, { c: i ? g.hariC || g.c : g.hariM || g.m })).join('');
  for (let d = 1; d <= n; d++) {
    const k = a + d - 1, i = k % 7, r = Math.floor(k / 7), X = x + i * cw, Y = y + hh + r * ch, merah = !i || libur(m, d), ct = cuti(m, d), c = merah ? g.m : g.c;
    if (g.sel === 'kotak') s += K(X + cw * .03, Y + ch * .04, cw * .94, ch * .92, merah ? g.isiM || g.isi || 'none' : g.isi || 'none', g.r2 ?? 8, g.garis ? `stroke="${g.garis}" stroke-width="${g.tg || 1.5}"` : '');
    if (g.sel === 'bulat') s += B(X + cw / 2, Y + ch / 2, Math.min(cw, ch) * .47, merah ? g.isiM : g.isi2?.[i % g.isi2.length] || g.isi);
    if (ct) s += `<rect x="${q(X + cw * .5 - uk * .72)}" y="${q(Y + ch * (g.sub ? .42 : .5) - uk * .6)}" width="${q(uk * 1.44)}" height="${q(uk * 1.2)}" rx="${q(uk * .3)}" fill="none" stroke="${g.m}" stroke-width="${q(uk * .055)}" stroke-dasharray="${q(uk * .16)} ${q(uk * .1)}"/>`;
    s += tx(X + cw / 2, Y + ch * (g.sub ? .42 : .5) + uk * .35, d, uk, { ...g.A, c: g.sel === 'bulat' && merah ? g.cM || c : c });
    if (g.sub) s += tx(X + cw / 2, Y + ch * .9, pasaran(m, d), Math.min(ch * .17, cw * .19), { ...(g.H || g.A), c: g.subC || g.c, x: 'opacity=".72"' });
  }
  if (g.garisBaris) s += garis(ulang(br - 1, (r) => `M${x} ${q(y + hh + (r + 1) * ch)}H${x + w}`), g.garisBaris, 1);
  return s;
}
/** Daftar hari libur bulan itu, turun ke baris berikutnya kalau panjang. */
function catatan(ms, x, y, w, uk, H, c, m, o = {}) {
  const l = [].concat(ms).flatMap((b) => [...LIBUR.filter((z) => z[0] === b + 1).map(([, a, z, n]) => [`${a}${z > a ? `–${z}` : ''}${ms.length > 1 ? ` ${BULAN[b].slice(0, 3)}` : ''}`, n, a, b]), ...Object.entries(CUTI.filter((z) => z[0] === b + 1).reduce((r, [, a, n]) => ((r[n] ||= []).push(a), r), {})).map(([n, a]) => [`${a.join(', ')}${ms.length > 1 ? ` ${BULAN[b].slice(0, 3)}` : ''}`, `Cuti bersama ${n}`, a[0], b])]).sort((a, b) => a[3] - b[3] || a[2] - b[2]);
  const kol = o.kol || 1, cw = w / kol, per = Math.ceil(l.length / kol); const uk2 = Math.min(uk, ...l.map(([, n], i) => pas(n, uk, cw - uk * 5.3, H.f, H.b))); return l.map(([t, n], i) => { const X = x + Math.floor(i / per) * cw, Y = y + i % per * uk * 1.45, wt = uk * (ms.length > 1 ? 4.6 : l.some(([z]) => z.length > 6) ? 4.7 : 3.1); return t1(X, Y, t, uk, wt * .94, { ...H, b: H.b === 400 ? 400 : H.b }, { a: 'start', c: m }) + t1(X + wt, Y, n, uk2, cw - wt - uk * .4, H, { a: 'start', c }); }).join('');
}
const latarGaya = (id, p, w, h, m, warna) => ({
  batik: () => POLA.kawung(0, 0, w, h, 74, p[0], p[3], '#fff2d2') + K(38, 38, w - 76, h - 76, p[4], 10, `stroke="${p[3]}" stroke-width="7"`) + K(52, 52, w - 104, h - 104, 'none', 6, `stroke="${p[3]}" stroke-width="2"`),
  islami: () => POLA.bintang8(0, 0, w, h, 90, p[0], p[3]),
  anak: () => POLA.titik(0, 0, w, h, 60, p[0], '#ffffff'),
  retro: () => K(0, 0, w, h, p[0]),
  bunga: () => K(0, 0, w, h, p[0]) + rangkai(-14, -14, w * .42, BUNGA[warna]) + rangkai(w + 14, h + 14, w * .36, BUNGA[warna], -1, -1),
  malam: () => K(0, 0, w, h, p[0]) + K(24, 24, w - 48, h - 48, 'none', 0, `stroke="${p[3]}" stroke-width="2"`) + [[24, 24, 1, 1], [w - 24, 24, -1, 1], [24, h - 24, 1, -1], [w - 24, h - 24, -1, -1]].map(([x, y, a, b]) => garis(`M${x + a * 60} ${y}V${y + b * 26}H${x + a * 26}V${y + b * 60}H${x}`, p[3], 2)).join(''),
}[id] || (() => K(0, 0, w, h, p[0])))();
const gKisi = (id, G0, p, o) => ({ A: G0.A, c: p[1], m: id === 'malam' ? p[2] : '#cf2a20', sub: o.jawa, ...({
  foto: { garisBaris: p[3], hariC: p[1] }, bersih: { H: F.jos6, kapital: 1, singkat: 1 }, alam: { sel: 'kotak', isi: '#ffffff', isiM: '#ffece2', garis: null }, batik: { hariBg: p[0], hariC: '#fff4da', hariM: '#ffb88f', sel: 'kotak', garis: `${p[3]}88`, r2: 2 },
  anak: { sel: 'bulat', isi2: ['#fff', '#fff3cf', '#e6f7ef', '#fde7ef', '#e9f1ff', '#f1e8fc', '#fff0e2'], isiM: '#ee5340', cM: '#ffffff', H: F.fre }, islami: { hariBg: p[0], hariC: '#fff8e2', hariM: '#ffc299', r: 6, garisBaris: `${p[3]}66` }, retro: { hariBg: p[2], hariC: '#fff6e0', hariM: '#ffe08a', r: 18, sel: 'kotak', isi: p[4], isiM: `${p[3]}66`, r2: 14 },
  toko: { hariBg: p[2], hariC: '#ffffff', hariM: p[3] === '#ffd400' ? '#ffe45c' : '#fff3a6', kapital: 1, sel: 'kotak', garis: '#111111', tg: 1.6, r2: 0, besar: 1.18 }, bunga: { H: F.lora6, garisBaris: `${p[3]}55` }, malam: { H: F.jos6, hariC: p[3], hariM: p[2], subC: p[3] },
}[id]) });
const merahNya = (id, p) => (id === 'malam' ? p[2] : '#cf2a20');
const cap = (o, x, y, w, uk, H, c, a = 'middle') => { const l = [o.pemilik, [o.alamat, o.telp].filter(Boolean).join('  ·  ')].filter(Boolean); return (o.logo ? gbr(o.logo, a === 'start' ? x : x - w / 2, y - uk * 1.2, uk * 3, uk * 2.8, 'meet') : '') + l.map((s, i) => t1(o.logo && a === 'start' ? x + uk * 3.5 : x, y + i * uk * 1.25, s, i ? uk * .74 : uk, w * (o.logo ? .75 : 1), i ? { ...H, b: H.b === 700 ? 500 : H.b } : H, { c, a })).join(''); };
const seni = (o, m, x, y, w, h, n = 'kotak', r = 0) => { const f = o.foto?.length ? o.foto[m % o.foto.length] : null; return potong(bentuk(n, x, y, w, h, r), f ? gbr(f, x, y, w, h) : G(`translate(${q(x)} ${q(y)})`, alam(m, w, h))); };
/** Judul bulan dengan angka tahun, dipakai semua tata letak. */
const judulBulan = (ms) => (ms.length > 1 ? `${BULAN[ms[0]]} – ${BULAN[ms.at(-1)]}` : BULAN[ms[0]]);

/* Satu halaman tegak: gambar di atas, 1 atau 3 bulan di bawah */
function tegak(o, ms, w, h) {
  const id = o.gaya, G0 = GAYA[id], p = G0.warna[o.warna] || G0.warna[0], m = ms[0], tiga = ms.length > 1, g = gKisi(id, G0, p, o), ada = !!(o.pemilik || o.alamat || o.telp || o.logo), J = judulBulan(ms), idx = tiga ? m / 3 * 3 : m; const mr = merahNya(id, p); let s = latarGaya(id, p, w, h, m, o.warna);
  // tanggal(x, y, w, h): satu bulan penuh, atau tiga bulan berdampingan pada kalender 4 lembar
  const tanggal = (x, y, W, H, z = {}) => { if (!tiga) return kisi(m, x, y, W, H, { ...g, ...z }); const sela = 26, cw = (W - sela * 2) / 3; return ms.map((b, i) => { const X = x + i * (cw + sela); return t1(X + cw / 2, y + 26, BULAN[b], 34, cw, G0.J, { c: p[2] }) + kisi(b, X, y + 42, cw, H - 42, { ...g, ...z, sub: false, huruf1: 1, kepala: 40 }); }).join(''); };
  const kaki = (y, c = p[1], H = F.jos6, uk = 25) => (ada ? cap(o, w / 2, y, w * .8, uk, H, c) : ''), kol = tiga ? 3 : 2;
  const T = {
    penuh: () => { const a = h * .535; s += seni(o, m, 0, 0, w, a) + gradasi(0, a - 260, w, 260, ['#00000000', '#000000aa']) + t1(56, a - 50, J, tiga ? 84 : 128, w * .68, G0.J, { a: 'start', c: '#fff' }) + tx(w - 56, a - 50, TAHUN, 54, { ...F.jos, a: 'end', c: '#fff' }) + tanggal(50, a + 20, w - 100, h * .33) + catatan(ms, 56, a + h * (tiga ? .365 : .379), w - 110, tiga ? 15 : 18, F.jos, p[1], mr, { kol }) + (ada ? K(0, h - 62, w, 62, p[2]) + cap(o, w / 2, h - 34, w * .86, 23, F.jos6, '#fff') : ''); },
    angka: () => { s += seni(o, m, 60, 60, w - 120, h * .4) + (tiga ? t1(60, h * .5, J, 80, w - 330, G0.J, { a: 'start', c: p[1] }) : tx(48, h * .565, String(m + 1).padStart(2, '0'), 190, { ...G0.J, a: 'start', c: p[2] }) + t1(300, h * .51, BULAN[m], 74, w - 520, G0.J, { a: 'start', c: p[1] }) + garis(`M303 ${h * .533}H${w - 60}`, p[1], 1.5)) + tx(w - 60, h * .51, TAHUN, 40, { ...G0.J, a: 'end', c: p[1] }) + tanggal(tiga ? 60 : 300, h * (tiga ? .53 : .545), tiga ? w - 120 : w - 360, h * .29) + (tiga ? catatan(ms, 60, h * .86, w - 120, 18, F.jos, p[1], mr, { kol }) : catatan(ms, 60, h * .87, w - 120, 18, F.jos, p[1], mr, { kol: 2 })) + kaki(h - 44, p[1]); },
    lukis: () => { const x = 56, y = h * .5; s = seni(o, m, 0, 0, w, h) + K(x, y, w - 112, h - y - 56, p[4], 34, 'opacity=".95"') + (tiga ? K(x, y - 104, 760, 90, p[2], 45) + t1(x + 380, y - 42, `${J} ${TAHUN}`, 46, 690, G0.J, { c: '#fff' }) : K(x + 34, y - 62, 470, 116, p[2], 58) + t1(x + 269, y + 15, BULAN[m], 66, 400, G0.J, { c: '#fff' }) + tx(w - 96, y + 60, TAHUN, 46, { ...G0.J, a: 'end', c: p[2] })) + tanggal(x + 26, y + (tiga ? 26 : 78), w - 164, h * (tiga ? .29 : .27)) + catatan(ms, x + 40, y + h * (tiga ? .355 : .358), w - 190, 18, F.fre5, p[1], mr, { kol }) + kaki(h - 92, p[1], F.fre, 23); },
    bingkai: () => { s += seni(o, m, 84, 84, w - 168, h * .37) + K(84, 84, w - 168, h * .37, 'none', 0, `stroke="${p[3]}" stroke-width="4"`) + t1(w / 2, h * .505, J, tiga ? 70 : 88, w * .62, G0.J, { c: p[2] }) + tx(w / 2, h * .53, TAHUN, 32, { ...F.lora6, c: p[1], x: 'letter-spacing="10"' }) + garis(`M100 ${h * .518}H${w / 2 - 90}M${w / 2 + 90} ${h * .518}H${w - 100}`, p[3], 2) + tanggal(84, h * .55, w - 168, h * .29) + catatan(ms, 96, h * .864, w - 190, 17, F.lora, p[1], mr, { kol }) + kaki(h - 86, p[1], F.lora6, 21); },
    anak: () => { const a = h * .4, hw = HEWAN[m % 12]; s += K(46, 46, w - 92, a, '#fff', 60) + (o.foto?.length ? seni(o, m, 66, 66, w - 132, a - 40, 'kotak', 46) : potong(bentuk('kotak', 66, 66, w - 132, a - 40, 46), G('translate(66 66)', alam(m, w - 132, a - 40))) + gambar(hw, w / 2 - 170, a - 300, 340, 'warna')) + K(w / 2 - 300, a - 8, 600, 112, p[2], 56) + t1(w / 2, a + 68, tiga ? J : `${BULAN[m]} ${TAHUN}`, 64, 540, G0.J, { c: '#fff' }) + tanggal(56, a + 118, w - 112, h * .375) + K(56, h - 208, w - 112, 112, '#ffffff', 34) + catatan(ms, 86, h - 166, w - 160, 18, F.fre5, p[1], mr, { kol }) + (ada ? cap(o, w / 2, h - 58, w - 160, 24, F.fre, p[1]) : ''); },
    kubah: () => { const x = 56, y = 52; s += P(bentuk('kubah', x, y, w - 112, h - 104), p[4], `stroke="${p[3]}" stroke-width="6"`) + seni(o, m, 210, 190, w - 420, h * .29, 'lengkung') + P(bentuk('lengkung', 210, 190, w - 420, h * .29), 'none', `stroke="${p[3]}" stroke-width="7"`) + bintang(w / 2, 140, 22, p[3]) + t1(w / 2, h * .485, J, tiga ? 66 : 84, w * .56, G0.J, { c: p[0] }) + tx(w / 2, h * .513, TAHUN, 30, { ...F.lora6, c: p[2], x: 'letter-spacing="8"' }) + tanggal(96, h * .53, w - 192, h * .3) + catatan(ms, 104, h * .853, w - 210, 17, F.lora, p[1], mr, { kol }) + kaki(h - 104, p[1], F.lora6, 21); },
    retro: () => { const a = h * .42; s += potong(bentuk('kotak', 0, 0, w, a), K(0, 0, w, a, p[3]) + ulang(5, (i) => B(w / 2, a, w * (.56 - i * .075), [p[2], p[0], p[3], p[4], p[2]][i])) + (o.foto?.length ? seni(o, m, w / 2 - 240, a - 480, 480, 700, 'lengkung') : seni(o, m, w / 2 - 240, a - 480, 480, 700, 'lengkung'))) + K(0, a, w, 14, p[1]) + t1(56, a + 112, J, tiga ? 72 : 100, w - 330, G0.J, { a: 'start', c: p[1] }) + tx(w - 56, a + 108, TAHUN, 66, { ...G0.J, a: 'end', c: p[2] }) + tanggal(50, a + 142, w - 100, h * .325) + catatan(ms, 60, h * .877, w - 120, 18, F.fre5, p[1], mr, { kol }) + kaki(h - 50, p[1], F.nun, 23); },
    toko: () => { s += K(0, 0, w, 168, p[2]) + K(0, 168, w, 12, p[3]) + (o.logo ? gbr(o.logo, 40, 26, 116, 116, 'meet') : '') + t1(o.logo ? 180 : w / 2, 88, kapital(o.pemilik || 'Toko Anda'), 86, o.logo ? w - 220 : w - 90, F.bar, { c: '#fff', a: o.logo ? 'start' : 'middle' }) + t1(o.logo ? 180 : w / 2, 140, [o.alamat, o.telp].filter(Boolean).join('  ·  ') || ' ', 38, o.logo ? w - 220 : w - 90, F.bar5, { c: '#fff', a: o.logo ? 'start' : 'middle' }) + seni(o, m, 0, 180, w, h * .3) + (() => { const y = 180 + h * .3; return K(0, y, w, 104, p[3]) + t1(40, y + 80, kapital(J), 88, w - 300, F.bar, { a: 'start', c: '#111' }) + tx(w - 40, y + 80, TAHUN, 88, { ...F.bar, a: 'end', c: '#111' }) + tanggal(30, y + 120, w - 60, h * .355) + catatan(ms, 40, y + 120 + h * .385, w - 80, 21, F.bar5, '#111', mr, { kol }); })(); },
    bunga: () => { s += seni(o, m, w * .5 - 290, 96, 580, h * .35, 'lengkung') + P(bentuk('lengkung', w * .5 - 306, 80, 612, h * .35 + 32), 'none', `stroke="${p[3]}" stroke-width="2"`) + t1(w / 2, h * .505, J, tiga ? 100 : 128, w * .72, G0.J, { c: p[2] }) + tx(w / 2, h * .535, TAHUN, 28, { ...F.lora6, c: p[1], x: 'letter-spacing="10"' }) + tanggal(90, h * .55, w - 180, h * .29) + catatan(ms, 90, h * .862, w - 360, 16.5, F.lora, p[1], mr, { kol: 2 }) + (ada ? cap(o, 90, h - 66, w * .55, 22, F.lora6, p[1], 'start') : ''); },
    gelap: () => { s += seni(o, m, 60, 60, w - 120, h * .39) + t1(w / 2, h * .515, J, tiga ? 78 : 108, w * .7, G0.J, { c: p[3] }) + tx(w / 2, h * .54, TAHUN, 28, { ...F.jos6, c: p[1], x: 'letter-spacing="14"' }) + tanggal(76, h * .555, w - 152, h * .29) + catatan(ms, 90, h * .867, w - 170, 17, F.jos, p[1], mr, { kol }) + kaki(h - 66, p[3], F.jos6, 22); },
  }; T[G0.tata](); return s;
}
/* Halaman meja (rebah): gambar kiri, tanggal kanan */
function rebah(o, m, w, h) {
  const id = o.gaya, G0 = GAYA[id], p = G0.warna[o.warna] || G0.warna[0], g = gKisi(id, G0, p, o), gelapK = id === 'malam', panel = { batik: 1, islami: 1, anak: 1 }[id], fw = w * .4, x = fw + 56, W = w - x - 44; const mr = merahNya(id, p); let s = latarGaya(id, p, w, h, m, o.warna);
  if (id === 'islami' || id === 'anak') s += K(fw + 22, 30, w - fw - 52, h - 60, p[4], id === 'anak' ? 40 : 12, `stroke="${p[3]}" stroke-width="4"`);
  if (id === 'bunga') s = K(0, 0, w, h, p[0]) + rangkai(w + 10, -10, 300, BUNGA[o.warna] || BUNGA[0], -1, 1);
  const b = id === 'islami' || id === 'bunga' ? 'lengkung' : 'kotak'; s += panel || id === 'bunga' || id === 'malam' || id === 'bersih' ? seni(o, m, 44, 44, fw - 54, h - 88, b, id === 'anak' ? 40 : 0) + P(bentuk(b, 44, 44, fw - 54, h - 88, id === 'anak' ? 40 : 0), 'none', `stroke="${id === 'bersih' ? 'none' : p[3]}" stroke-width="4"`) : seni(o, m, 0, 0, fw, h);
  if (id === 'anak' && !o.foto?.length) s += gambar(HEWAN[m], fw / 2 - 140, h - 370, 280, 'warna');
  if (id === 'toko') s += K(fw, 0, w - fw, 104, p[2]);
  const cj = id === 'toko' ? '#fff' : id === 'islami' ? p[0] : id === 'malam' ? p[3] : p[2], yb = 104; s += t1(x, id === 'toko' ? 78 : yb, BULAN[m], id === 'bunga' ? 96 : 76, W * .66, G0.J, { a: 'start', c: cj }) + tx(id === 'bunga' ? x + lebar(BULAN[m], 96, 'Great Vibes', 400) + 100 : x + W, id === 'toko' ? 78 : yb, TAHUN, 44, { ...(id === 'bunga' ? F.lora6 : G0.J), a: 'end', c: id === 'toko' ? '#fff' : p[1] });
  s += kisi(m, x, 130, W, h * .6, g) + catatan([m], x, 130 + h * .6 + 30, W, 16.5, id === 'toko' ? F.bar5 : F.jos, p[1], mr, { kol: 2 }); const n = [o.pemilik, o.telp].filter(Boolean).join('  ·  '); return s + (n ? t1(x + W, h - 42, n, 18, W * .9, F.jos6, { a: 'end', c: p[1] }) : '');
}
/* Satu tahun dalam satu lembar */
function setahun(o, w, h) {
  const id = o.gaya, G0 = GAYA[id], p = G0.warna[o.warna] || G0.warna[0], g = { ...gKisi(id, G0, p, o), sub: false, huruf1: 1, garisBaris: null, garis: null, sel: id === 'anak' ? 'bulat' : null, besar: 1 }, a = h * .3, isi = id === 'batik' || id === 'islami' ? p[4] : null; const mr = merahNya(id, p); let s = latarGaya(id, p, w, h, 0, o.warna); const f = o.foto?.[0], tepi = isi ? 60 : 44;
  if (isi && id === 'islami') s += K(40, 40, w - 80, h - 80, p[4], 20, `stroke="${p[3]}" stroke-width="5"`);
  s += seni(o, id === 'alam' ? 3 : 7, tepi, tepi, w - tepi * 2, a, 'kotak', id === 'anak' ? 44 : 0) + (f ? '' : '') + gradasi(tepi, tepi + a - 170, w - tepi * 2, 170, ['#00000000', '#000000a8']) + t1(tepi + 34, tepi + a - 34, o.pemilik || 'Selamat Tahun Baru', 50, w * .56, G0.J === F.vibes ? F.play : G0.J, { a: 'start', c: '#fff' }) + tx(w - tepi - 30, tepi + a - 30, TAHUN, 120, { ...(G0.J === F.vibes ? F.play : G0.J), a: 'end', c: '#fff' });
  const y0 = tepi + a + 28, H = h - y0 - (isi ? 236 : 208), cw = (w - tepi * 2 - 60) / 3, ch = H / 4; s += BULAN.map((b, i) => { const x = tepi + 10 + i % 3 * (cw + 20), y = y0 + Math.floor(i / 3) * ch; return t1(x + cw / 2, y + 26, b, G0.J === F.vibes ? 40 : 30, cw, G0.J, { c: p[2] === '#ff7d63' || id === 'malam' ? p[3] : p[2] }) + kisi(i, x, y + 36, cw, ch - 48, { ...g, kepala: 26, hariBg: g.hariBg }); }).join('');
  const H2 = id === 'toko' ? F.bar5 : F.jos; return s + catatan([...Array(12).keys()], tepi + 14, y0 + H + 16, w - tepi * 2 - 20, 12.5, H2, p[1], mr, { kol: 3 }) + (o.alamat || o.telp ? t1(w / 2, h - (isi ? 62 : 24), [o.alamat, o.telp].filter(Boolean).join('  ·  '), 18, w * .8, F.jos6, { c: p[1] }) : '');
}
function sampul(o, w, h) {
  const G0 = GAYA[o.gaya], p = G0.warna[o.warna] || G0.warna[0], J = G0.J === F.vibes ? F.play : G0.J; let s = latarGaya(o.gaya, p, w, h, 0, o.warna); const u = Math.min(w, h), rb = w > h, isi = !!{ batik: 1, islami: 1, anak: 1 }[o.gaya], fw = rb ? w * .46 : w - 200, fh = rb ? h - 160 : h * .5; if (o.gaya === 'islami' || o.gaya === 'anak') s += K(60, 60, w - 120, h - 120, p[4], 30, `stroke="${p[3]}" stroke-width="5"`);
  const cx = rb ? 100 + fw + (w - fw - 160) / 2 : w / 2, W = rb ? w - fw - 250 : w * .74, y = rb ? h * .4 : 130 + fh + u * .12; s += seni(o, 5, 100, rb ? 80 : 100, fw, fh, o.gaya === 'islami' || o.gaya === 'bunga' ? 'lengkung' : 'kotak', o.gaya === 'anak' ? 50 : 0);
  return s + t1(cx, y, 'Kalender', u * .06, W, J, { c: p[1] }) + t1(cx, y + u * .2, String(TAHUN), u * .23, W, J, { c: o.gaya === 'malam' ? p[3] : p[2] }) + cap(o, cx, y + u * .3, W, u * .035, F.jos6, p[1]);
}
const UK = { bulanan: { a3: ['A3, 29,7 × 42 cm (paling pas)', [297, 420]], a4: ['A4, 21 × 29,7 cm', [210, 297]], besar: ['32 × 48 cm, percetakan', [320, 480]] }, triwulan: { besar: ['32 × 48 cm, percetakan', [320, 480]], a3: ['A3, 29,7 × 42 cm', [297, 420]] }, tahunan: { a3: ['A3, 29,7 × 42 cm', [297, 420]], a4: ['A4, 21 × 29,7 cm', [210, 297]], a2: ['A2, 42 × 59,4 cm', [420, 594]] }, meja: { meja: ['21 × 14,8 cm (A5 rebah)', [210, 148]], kecil: ['16 × 12 cm', [160, 120]] } };
export default {
  nama: 'Kalender 2027', ket: 'Dinding dan meja, tanggal merah resmi', gaya: GAYA,
  isian: [
    { k: 'jenis', l: 'Jenis kalender', t: 'pilih', o: { bulanan: 'Dinding, 12 lembar', triwulan: 'Dinding, 4 lembar (3 bulan per lembar)', tahunan: 'Dinding, 1 lembar setahun', meja: 'Meja, 12 lembar' }, d: 'bulanan', pj: 1 },
    { k: 'ukuran', l: 'Ukuran', t: 'pilih', o: (o) => Object.fromEntries(Object.entries(UK[o.jenis]).map(([k, v]) => [k, v[0]])), d: 'a3', pj: 1 },
    { k: 'foto', l: 'Foto (sampai 12, dipakai urut per bulan)', t: 'fotos', n: 12, pj: 1 },
    { k: 'pemilik', l: 'Nama toko, keluarga, atau sekolah', p: 'Misal Keluarga Bahagia', d: '', pj: 1 }, { k: 'alamat', l: 'Alamat', p: 'Boleh kosong', d: '' }, { k: 'telp', l: 'Nomor WA', p: 'Boleh kosong', d: '' },
    { k: 'logo', l: 'Logo', t: 'foto' }, { k: 'jawa', l: 'Pasaran Jawa (Legi, Pahing, …)', t: 'cek', d: true, if: (o) => o.jenis === 'bulanan' || o.jenis === 'meja' }, { k: 'cover', l: 'Tambah lembar sampul', t: 'cek', d: true, if: (o) => o.jenis !== 'tahunan' },
  ],
  pamer: (o) => (o.jenis === 'meja' ? svg(1000, 705, UK.meja.meja[1], rebah({ ...o, foto: o.foto?.slice(0, 1) }, 7, 1000, 705)) : svg(1000, 1414, [297, 420], o.jenis === 'tahunan' ? setahun(o, 1000, 1414) : tegak(o, o.jenis === 'triwulan' ? [6, 7, 8] : [7], 1000, 1414))),
  buat(o) {
    const U = UK[o.jenis], mm = (U[o.ukuran] || Object.values(U)[0])[1], w = 1000, h = q(1000 * mm[1] / mm[0]), L = (s) => svg(w, h, mm, s), hal = o.jenis === 'tahunan' ? [L(setahun(o, w, h))] : o.jenis === 'triwulan' ? [0, 3, 6, 9].map((m) => L(tegak(o, [m, m + 1, m + 2], w, h))) : BULAN.map((_, m) => L(o.jenis === 'meja' ? rebah(o, m, w, h) : tegak(o, [m], w, h)));
    if (o.cover && o.jenis !== 'tahunan') hal.unshift(L(sampul(o, w, h)));
    return { hal, mm, catatan: o.jenis === 'meja' ? `Cetak di art carton 210–260 gram, potong ${CM(mm[0])} × ${CM(mm[1])} cm, lalu jilid spiral di sisi atas dengan dudukan karton segitiga.` : `Kertas art paper 120–150 gram, ukuran ${CM(mm[0])} × ${CM(mm[1])} cm. ${o.jenis === 'tahunan' ? 'Satu lembar, bisa dilaminasi.' : 'Tumpuk lalu jepit kaleng atau spiral di sisi atas.'} Kotak putus-putus pada tanggal berarti cuti bersama.`, sumber: 'Tanggal merah: SKB 3 Menteri tentang Libur Nasional dan Cuti Bersama 2027. Idulfitri, Iduladha, dan awal Ramadan tetap menunggu keputusan Menteri Agama.' };
  },
};
