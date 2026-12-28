// Buku Yasin & tahlil. Ayat dari quranenc.com (teks Utsmani dan terjemah Kemenag), dicocokkan dengan sumber kedua.
import { q, ulang, nomor, P, B, K, G, garis, tx, svg, F, t1, tb, baris, bungkus, lebar, bentuk, potong, pasang, gbr, orang, alam, POLA, gradasi, rangkai, bintang, sinar, CM } from './umum.js';
let D; const AR = { f: 'Amiri', b: 400 }, angkaArab = (n) => String(n).replace(/\d/g, (c) => '٠١٢٣٤٥٦٧٨٩'[c]);
/* gaya sampul: [latar, tinta judul, aksen, aksen muda, panel, tinta isi] */
const GAYA = {
  kubah: { nama: 'Kubah Emas', warna: [['#0e4537', '#fff6df', '#d8b25c', '#f1dfae', '#fdf9ec', '#12352b'], ['#4a1524', '#fff3e2', '#dcb06a', '#f4deb8', '#fdf7ee', '#3c121e'], ['#2f3a24', '#fbf6e2', '#cfae5b', '#ece0b4', '#fcf9ee', '#28311f']] },
  batik: { nama: 'Batik', warna: [['#3e2212', '#fff2d9', '#cb8f43', '#f0d6a4', '#fcf4e4', '#3a2010'], ['#13392f', '#f8f2de', '#c7a14d', '#ecdcae', '#f9f5e8', '#12302a']] },
  mega: { nama: 'Mega Mendung', warna: [['#7a1f2b', '#fff3e4', '#f0b86a', '#f8dcae', '#fff8ee', '#5a1720'], ['#1d5a53', '#f3fbf4', '#f0c674', '#cfe9dc', '#f7fcf6', '#164640'], ['#5a3a78', '#fbf4ff', '#efc07a', '#e2cff2', '#fcf8ff', '#432a5b']] },
  bunga: { nama: 'Bunga', warna: [['#fffaf4', '#7c2f43', '#b8495f', '#efc7c4', '#fffaf4', '#4b2a30'], ['#fbf9ff', '#583579', '#8a57b0', '#dccbee', '#fbf9ff', '#37284a'], ['#fffcf3', '#7a4a14', '#c0762c', '#f1d9a8', '#fffcf3', '#46331b']] },
  malam: { nama: 'Malam Masjid', warna: [['#251c48', '#fff3d6', '#ffcf7a', '#c9b4e8', '#fbf8ff', '#2a2050']] },
  hitam: { nama: 'Hitam Emas', warna: [['#141210', '#f5e7c6', '#d2a955', '#8a6d33', '#fdfaf2', '#2a241a'], ['#231318', '#fbe9e2', '#d9a78c', '#8f6353', '#fef9f6', '#3a2026']] },
  huruf: { nama: 'Huruf Besar', warna: [['#f3ead6', '#1f3d33', '#b3562c', '#dccda9', '#fffaf0', '#1f3d33'], ['#e7efe4', '#3b2a1c', '#2f7d5c', '#c8dbc6', '#fbfdf9', '#33261b'], ['#f6e4df', '#4b1f2b', '#a83c4d', '#e7c4bd', '#fffaf8', '#43202a']] },
  foto: { nama: 'Foto Penuh', warna: [['#1f2a26', '#ffffff', '#e2c27a', '#cfd8d2', '#fbfbf7', '#23302b'], ['#2c1d1a', '#ffffff', '#eab98a', '#e2d2ca', '#fdfaf7', '#33221e']] },
  polos: { nama: 'Bersih', warna: [['#ffffff', '#222222', '#2f6b52', '#d5e3da', '#ffffff', '#222222'], ['#ffffff', '#222222', '#a0522d', '#ecdccf', '#ffffff', '#2a221d']] },
};
const UK = {
  sedang: { nama: '12 × 17 cm, ukuran Yasin umum (kertas A4)', w: 120, h: 170, C: [297, 210] }, kecil: { nama: '10,5 × 14,8 cm, satu A4 jadi 2 buku', w: 105, h: 148.5, C: [210, 297], naik: 2 }, besar: { nama: '14,8 × 21 cm, huruf lebih lega (kertas A4)', w: 148.5, h: 210, C: [297, 210] },
};
/* Mega mendung: gulungan awan bertumpuk */
const mega = (w, h, a, b, c) => { const s = w * .3, i = nomor(), aw = (r, f) => P(`M${q(-s * .9 * r)} ${q(s * .2 * r)}C${q(-s * r)} ${q(-s * .12 * r)} ${q(-s * .55 * r)} ${q(-s * .3 * r)} ${q(-s * .36 * r)} ${q(-s * .12 * r)}C${q(-s * .3 * r)} ${q(-s * .5 * r)} ${q(s * .3 * r)} ${q(-s * .5 * r)} ${q(s * .34 * r)} ${q(-s * .12 * r)}C${q(s * .55 * r)} ${q(-s * .3 * r)} ${q(s * r)} ${q(-s * .12 * r)} ${q(s * .9 * r)} ${q(s * .2 * r)}Z`, f); const satu = [1, .84, .68, .52, .36].map((r, n) => aw(r, n % 2 ? c : n === 4 ? b : a)).join(''); return K(-5, -5, w + 10, h + 10, a) + `<g id="${i}">${ulang(14, (r) => ulang(5, (k) => G(`translate(${q(k * s * 1.7 - (r % 2 ? s * .85 : 0))} ${q(r * h / 12)})`, satu)))}</g>`; };

/* ---------- sampul ---------- */
const nama = (o) => o.nama?.trim() || '';
/** Tulisan bersama di sampul: judul Arab, judul Latin, foto, lalu nama almarhum. */
function sampul(o, w, h) {
  const id = o.gaya, p = GAYA[id].warna[o.warna] || GAYA[id].warna[0], cx = w / 2, u = w / 100, n = nama(o), ada = !!n, J = F.play, ket = o.acara?.trim();
  const yasin = (y, uk, c) => tx(cx, y, 'سورة يس', uk, { ...AR, c }), sub = (y, c, uk = 5) => tx(cx, y + 4.5 * u, 'Yasin, Tahlil & Doa', uk * u, { ...F.lora6, c }), foto = (b, x, y, W, H, c, t = .9) => (o.foto ? pasang(o.foto, b, x, y, W, H) + P(bentuk(b, x, y, W, H), 'none', `stroke="${c}" stroke-width="${t * u}"`) : '');
  const data = (y, c, c2, W = 74) => (ada ? (ket ? t1(cx, y, ket, 3.9 * u, W * u, F.lora, { c: c2 }) : '') + t1(cx, y + 8.5 * u, n, 7.6 * u, W * u, J, { c }) + t1(cx, y + 14.5 * u, [o.lahir && `Lahir ${o.lahir}`, o.wafat && `Wafat ${o.wafat}`].filter(Boolean).join('   ·   '), 3.5 * u, W * u, F.lora, { c: c2 }) : '');
  const T = {
    kubah: () => POLA.bintang8(-5, -5, w + 10, h + 10, 14 * u, p[0], `${p[2]}66`) + P(bentuk('kubah', 11 * u, 10 * u, 78 * u, h - 20 * u), p[0], `stroke="${p[2]}" stroke-width="${1.1 * u}"`) + P(bentuk('kubah', 13.5 * u, 14 * u, 73 * u, h - 26.5 * u), 'none', `stroke="${p[2]}" stroke-width="${.35 * u}"`) + yasin(h * .32, 17 * u, p[2]) + sub(h * .375, p[1]) + (o.foto ? foto('lengkung', cx - 15 * u, h * .42, 30 * u, h * .25, p[2]) : bintang(cx, h * .52, 7 * u, 'none', `stroke="${p[2]}" stroke-width="${.7 * u}"`)) + data(h * .73, p[1], p[3], 62),
    batik: () => POLA.parang(-5, -5, w + 10, h + 10, 13 * u, p[0], p[2], p[3]) + K(12 * u, 12 * u, w - 24 * u, h - 24 * u, p[4], 2 * u, `stroke="${p[2]}" stroke-width="${1.6 * u}"`) + K(14.500 * u, 14.500 * u, w - 29 * u, h - 29 * u, 'none', 1 * u, `stroke="${p[2]}" stroke-width="${.4 * u}"`) + yasin(h * .24, 17 * u, p[0]) + sub(h * .3, p[5]) + (o.foto ? foto('bulat', cx - 17 * u, h * .35, 34 * u, 34 * u * 1.15, p[2], 1.2) : garis(`M${cx - 18 * u} ${h * .46}H${cx + 18 * u}`, p[2], .5 * u)) + data(h * .69, p[0], p[5], 62),
    mega: () => mega(w, h, p[0], p[2], p[3]).replace('<g id', '<g opacity=".55" id') + K(-5, h * .2, w + 10, h * .62, p[0]) + garis(`M-5 ${h * .2}H${w + 5}M-5 ${h * .82}H${w + 5}`, p[2], .9 * u) + yasin(h * .31, 17 * u, p[2]) + sub(h * .365, p[1]) + foto('bulat', cx - 14 * u, h * .4, 28 * u, 28 * u, p[2], 1) + data(h * (o.foto ? .67 : .55), p[1], p[3], 82),
    bunga: () => K(-5, -5, w + 10, h + 10, p[0]) + rangkai(-3 * u, -3 * u, 46 * u, [p[5], '#8aa486', '#b2c6aa', p[2], p[3]]) + rangkai(w + 3 * u, h + 3 * u, 42 * u, [p[5], '#8aa486', '#b2c6aa', p[2], p[3]], -1, -1) + yasin(h * .3, 17 * u, p[1]) + sub(h * .36, p[5]) + foto('lengkung', cx - 16 * u, h * .4, 32 * u, h * .24, p[2], .5) + data(h * (o.foto ? .7 : .5), p[1], p[5], 78),
    malam: () => G('translate(-5 -5)', alam(2, w + 10, h + 10)) + yasin(h * (o.foto ? .13 : .38), 18 * u, p[2]) + sub(h * (o.foto ? .185 : .435), p[1]) + foto('bulat', cx - 15 * u, h * .27, 30 * u, 30 * u, p[2], .8) + K(-5, h * .74, w + 10, h * .3, '#150f30') + data(h * .81, p[2], p[1], 86),
    hitam: () => K(-5, -5, w + 10, h + 10, p[0]) + K(7 * u, 7 * u, w - 14 * u, h - 14 * u, 'none', 0, `stroke="${p[2]}" stroke-width="${.5 * u}"`) + [[7, 7, 1, 1], [93, 7, -1, 1]].map(([x, y, a]) => garis(`M${x * u + a * 14 * u} ${y * u}V${(y + 7) * u}H${x * u + a * 7 * u}V${(y + 14) * u}H${x * u}M${x * u + a * 14 * u} ${h - y * u}V${h - (y + 7) * u}H${x * u + a * 7 * u}V${h - (y + 14) * u}H${x * u}`, p[2], .5 * u)).join('') + yasin(h * .28, 21 * u, p[2]) + sub(h * .34, p[1]) + foto('kotak', cx - 15 * u, h * .39, 30 * u, 38 * u, p[2], .7) + data(h * (o.foto ? .72 : .52), p[2], p[1], 74),
    huruf: () => K(-5, -5, w + 10, h + 10, p[0]) + B(cx, h * .3, 39 * u, p[3]) + tx(cx, h * .3 + 17 * u, 'يس', 74 * u, { ...AR, c: p[1] }) + (o.foto ? foto('bulat', cx - 14 * u, h * .52, 28 * u, 28 * u, p[2], 1) : '') + sub(h * (o.foto ? .74 : .62), p[2], 6.4) + data(h * (o.foto ? .79 : .7), p[1], p[1], 84),
    foto: () => (o.foto ? gbr(o.foto, -5, -5, w + 10, h + 10) : G('translate(-5 -5)', alam(5, w + 10, h + 10))) + gradasi(-5, -5, w + 10, h * .4, [`${p[0]}ee`, `${p[0]}00`]) + gradasi(-5, h * .5, w + 10, h * .5 + 6, [`${p[0]}00`, `${p[0]}f5`]) + yasin(h * .14, 16 * u, p[2]) + sub(h * .195, p[1]) + data(h * .82, p[2], p[1], 88),
    polos: () => K(-5, -5, w + 10, h + 10, p[0]) + K(-5, -5, w + 10, 9 * u + 5, p[2]) + yasin(h * .24, 17 * u, p[2]) + sub(h * .3, p[1]) + (o.foto ? foto('kotak', cx - 17 * u, h * .35, 34 * u, 44 * u, p[3], .6) : garis(`M${cx - 8 * u} ${h * .36}H${cx + 8 * u}`, p[2], .8 * u)) + data(h * (o.foto ? .71 : .46), p[1], p[1], 84) + K(-5, h - 4 * u, w + 10, 4 * u + 5, p[2]),
  }; return T[id]();
}
function belakang(o, w, h) {
  const id = o.gaya, p = GAYA[id].warna[o.warna] || GAYA[id].warna[0], u = w / 100, cx = w / 2, L = { kubah: () => POLA.bintang8(-5, -5, w + 10, h + 10, 14 * u, p[0], `${p[2]}66`) + K(16 * u, h * .3, w - 32 * u, h * .4, p[0], 3 * u, `stroke="${p[2]}" stroke-width="${.8 * u}"`), batik: () => POLA.parang(-5, -5, w + 10, h + 10, 13 * u, p[0], p[2], p[3]) + K(16 * u, h * .3, w - 32 * u, h * .4, p[4], 2 * u, `stroke="${p[2]}" stroke-width="${1.2 * u}"`), mega: () => mega(w, h, p[0], p[2], p[3]).replace('<g id', '<g opacity=".55" id') + K(-5, h * .3, w + 10, h * .4, p[0]) + garis(`M-5 ${h * .3}H${w + 5}M-5 ${h * .7}H${w + 5}`, p[2], .9 * u) }[id];
  const pesan = o.keluarga?.trim() || (nama(o) ? 'Semoga amal ibadahnya diterima dan keluarga yang ditinggalkan diberi kesabaran.' : 'Semoga menjadi amal yang terus mengalir.'), gelap = !['batik', 'bunga', 'huruf', 'polos'].includes(id);
  return (L ? L() : K(-5, -5, w + 10, h + 10, p[0])) + tb(pesan, cx, h * .5, 58 * u, h * .26, F.play, { maks: 6 * u, c: gelap ? p[1] : p[5], rapat: 1.45 }) + (o.toko ? t1(cx, h - 6 * u, o.toko, 3.2 * u, 80 * u, F.lora, { c: L ? 'none' : gelap ? p[1] : p[5] }) : '');
}

/* ---------- menyusun teks Arab rata kanan-kiri ---------- */
const ukur = {}; const lb = (k, uk) => (ukur[k] ??= lebar(k, 100, 'Amiri', 400)) * uk / 100;
const tandaAyat = (x, y, uk, n, c) => { const r = uk * .43, X = x + r * 1.12, Y = y - uk * .3; return P(`M${ulang(16, (i) => { const a = i * Math.PI / 8, k = i % 2 ? r * .86 : r * 1.06; return `${i ? 'L' : ''}${q(X + Math.cos(a) * k)} ${q(Y + Math.sin(a) * k)}`; })}Z`, 'none', `stroke="${c}" stroke-width="${q(uk * .045)}"`) + tx(X, Y + uk * .17, angkaArab(n), uk * (n > 99 ? .4 : .5), { ...AR, c }); };
/** Pecah ayat jadi baris; tiap kata ditempatkan sendiri supaya rata dan sambungan hurufnya utuh. */
function barisArab(ayat, uk, w) {
  const kata = ayat.flatMap(([n, s]) => { const k = s.split(' ').filter(Boolean).reduce((r, z) => { if (r.length && r.at(-1) === '۞') r[r.length - 1] = `۞ ${z}`; else r.push(z); return r; }, []); return k.map((z, i) => ({ z, l: lb(z, uk), n: n && i === k.length - 1 ? n : 0 })); }), sp = uk * .24, tn = uk * 1.08, r = [[]]; let l = 0;
  for (const k of kata) { const L = k.l + (k.n ? tn : 0); if (l && l + sp + L > w) { r.push([]); l = 0; } r.at(-1).push(k); l += (l ? sp : 0) + L; }
  return r.map((b, i) => ({ b, akhir: i === r.length - 1, uk, sp, tn }));
}
function gambarBaris({ b, akhir, uk, sp, tn }, x, y, w, c, c2) {
  const isi = b.reduce((s, k) => s + k.l + (k.n ? tn : 0), 0), n = b.length - 1, rata = !akhir || (n > 2 && isi + sp * n > w * .86), j = rata && n ? Math.min((w - isi) / n, uk * 1.3) : sp; let X = x + w; const pakai = isi + j * n; X = x + w - (w - pakai) / 2; // baris pendek ditaruh di tengah
  return b.map((k) => { const s = tx(X, y, k.z, uk, { ...AR, a: 'end', c }); X -= k.l; let t = ''; if (k.n) { X -= tn; t = tandaAyat(X, y, uk, k.n, c2); } X -= j; return s + t; }).join('');
}

/* ---------- isi buku ---------- */
const A = (s) => [[0, s, '']], pr = (o) => o.jk === 'wanita';
const isiTahlil = (o) => {
  const w = pr(o), H = w ? 'هَا' : 'هُ', hi = w ? 'هَا' : 'هِ', lh = w ? 'لَهَا' : 'لَهُ', b = (k, a, n, t) => ({ a: 1, k, ayat: a, n, t });
  return [{ j: 'Tahlil' },
    b('Pengantar Al-Fatihah', A('إِلَى حَضْرَةِ النَّبِيِّ الْمُصْطَفَى مُحَمَّدٍ صَلَّى اللهُ عَلَيْهِ وَسَلَّمَ وَآلِهِ وَصَحْبِهِ شَيْءٌ لِلَّهِ لَهُمُ الْفَاتِحَةُ')), b(nama(o) ? `Untuk ${nama(o)}` : 'Untuk almarhum yang didoakan', A(`ثُمَّ إِلَى رُوحِ مَنِ اجْتَمَعْنَا هٰهُنَا بِسَبَبِ${w ? 'هَا' : 'هِ'} الْفَاتِحَةُ`)),
    b('Al-Ikhlas', D.ikhlas, 3, 'bas'), b('Tahlil dan takbir', A('لَا إِلٰهَ إِلَّا اللهُ وَاللهُ أَكْبَرُ')), b('Al-Falaq', D.falaq, 0, 'bas'), b('Tahlil dan takbir', A('لَا إِلٰهَ إِلَّا اللهُ وَاللهُ أَكْبَرُ')), b('An-Nas', D.nas, 0, 'bas'), b('Tahlil dan takbir', A('لَا إِلٰهَ إِلَّا اللهُ وَاللهُ أَكْبَرُ')), b('Al-Fatihah', D.fatihah),
    b('Al-Baqarah 1–5', D.baqarah1, 0, 'bas'), b('Al-Baqarah 163', D.baqarah163), b('Ayat Kursi (Al-Baqarah 255)', D.kursi), b('Al-Baqarah 284–286', D.baqarah284), b('Hud 73', D.hud), b('Al-Ahzab 33', D.ahzab33), b('Al-Ahzab 56', D.ahzab56),
    b('Selawat', A('اللَّهُمَّ صَلِّ عَلَى سَيِّدِنَا مُحَمَّدٍ وَعَلَى آلِ سَيِّدِنَا مُحَمَّدٍ'), 3), b('Hasbalah dan hauqalah', A('حَسْبُنَا اللهُ وَنِعْمَ الْوَكِيلُ نِعْمَ الْمَوْلَى وَنِعْمَ النَّصِيرُ وَلَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللهِ الْعَلِيِّ الْعَظِيمِ')), b('Istigfar', A('أَسْتَغْفِرُ اللهَ الْعَظِيمَ'), 3),
    b('Pembuka tahlil', A('أَفْضَلُ الذِّكْرِ فَاعْلَمْ أَنَّهُ لَا إِلٰهَ إِلَّا اللهُ حَيٌّ مَوْجُودٌ')), b('Tahlil', A('لَا إِلٰهَ إِلَّا اللهُ'), 100), b('Penutup tahlil', A('لَا إِلٰهَ إِلَّا اللهُ مُحَمَّدٌ رَسُولُ اللهِ صَلَّى اللهُ عَلَيْهِ وَسَلَّمَ')), b('Tasbih', A('سُبْحَانَ اللهِ وَبِحَمْدِهِ سُبْحَانَ اللهِ الْعَظِيمِ'), 33), b('Selawat', A('اللَّهُمَّ صَلِّ عَلَى حَبِيبِكَ سَيِّدِنَا مُحَمَّدٍ وَعَلَى آلِهِ وَصَحْبِهِ وَسَلِّمْ أَجْمَعِينَ'), 3), b('Al-Fatihah', A('الْفَاتِحَةُ')),
    { j: 'Doa Arwah' }, b('', A('الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ حَمْدًا يُوَافِي نِعَمَهُ وَيُكَافِئُ مَزِيدَهُ يَا رَبَّنَا لَكَ الْحَمْدُ كَمَا يَنْبَغِي لِجَلَالِ وَجْهِكَ وَعَظِيمِ سُلْطَانِكَ')), b('', A('اللَّهُمَّ صَلِّ عَلَى سَيِّدِنَا مُحَمَّدٍ وَعَلَى آلِ سَيِّدِنَا مُحَمَّدٍ')),
    b('', A('اللَّهُمَّ تَقَبَّلْ وَأَوْصِلْ ثَوَابَ مَا قَرَأْنَاهُ مِنَ الْقُرْآنِ الْعَظِيمِ وَمَا هَلَّلْنَا وَمَا سَبَّحْنَا وَمَا اسْتَغْفَرْنَا وَمَا صَلَّيْنَا عَلَى سَيِّدِنَا مُحَمَّدٍ صَلَّى اللهُ عَلَيْهِ وَسَلَّمَ هَدِيَّةً وَاصِلَةً وَرَحْمَةً نَازِلَةً وَبَرَكَةً شَامِلَةً إِلَى حَضْرَةِ نَبِيِّنَا مُحَمَّدٍ صَلَّى اللهُ عَلَيْهِ وَسَلَّمَ وَإِلَى أَرْوَاحِ جَمِيعِ الْمُسْلِمِينَ وَالْمُسْلِمَاتِ وَالْمُؤْمِنِينَ وَالْمُؤْمِنَاتِ')),
    b(w ? 'Doa untuk almarhumah' : 'Doa untuk almarhum', A(`اللَّهُمَّ اغْفِرْ ${lh} وَارْحَمْ${w ? 'هَا' : 'هُ'} وَعَافِ${hi} وَاعْفُ عَنْ${H} وَأَكْرِمْ نُزُلَ${H} وَوَسِّعْ مُدْخَلَ${H} وَاغْسِلْ${H} بِالْمَاءِ وَالثَّلْجِ وَالْبَرَدِ وَنَقِّ${hi} مِنَ الْخَطَايَا كَمَا يُنَقَّى الثَّوْبُ الْأَبْيَضُ مِنَ الدَّنَسِ وَأَبْدِلْ${H} دَارًا خَيْرًا مِنْ دَارِ${hi} وَأَهْلًا خَيْرًا مِنْ أَهْلِ${hi} وَأَدْخِلْ${H} الْجَنَّةَ وَأَعِذْ${H} مِنْ عَذَابِ الْقَبْرِ وَمِنْ عَذَابِ النَّارِ`)),
    b('', D.sapujagat.map(([, s, t]) => [0, s, t])), b('', A('وَصَلَّى اللهُ عَلَى سَيِّدِنَا مُحَمَّدٍ وَعَلَى آلِهِ وَصَحْبِهِ وَسَلَّمَ وَالْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ'))];
};
const BAS = 'بِسۡمِ ٱللَّهِ ٱلرَّحۡمَٰنِ ٱلرَّحِيمِ';
/** Alirkan semua bacaan ke halaman-halaman. */
function halamanIsi(o, w, h, p) {
  const besar = { sedang: 1, besar: 1.18, jumbo: 1.36 }[o.huruf], uk = 6.1 * besar * Math.sqrt(w / 120), mx = w * .1, W = w - mx * 2, atas = h * .108, bawah = h - h * .066, lh = uk * 1.92, tk = uk * .43, c = p[5], a = ['bunga', 'huruf', 'polos', 'batik'].includes(o.gaya) ? (o.gaya === 'batik' ? '#9a5a1e' : p[2]) : ({ kubah: '#8d6a1e', mega: p[0], malam: '#5a3f98', hitam: '#8d6a1e', foto: '#7b5f22' })[o.gaya] || p[2], hal = []; let isi = '', y = atas, judul = '';
  const tutup = () => { hal.push({ isi, judul }); isi = ''; y = atas; }, muat = (t) => { if (y + t > bawah && isi) tutup(); };
  const bab = (n, ar) => { if (isi) tutup(); judul = n; isi += P(`M${mx} ${q(y + 7.5)}l5 -7.5H${q(w - mx - 5)}l5 7.5l-5 7.5H${q(mx + 5)}Z`, p[2] === a ? a : p[0] === '#ffffff' ? a : p[0]) + (ar ? tx(w - mx - 9, y + 9.6, ar, 7, { ...AR, a: 'end', c: '#fff' }) : '') + t1(ar ? mx + 9 : w / 2, y + 9.4, n, 5.2, W * .5, F.play, { a: ar ? 'start' : 'middle', c: '#fff' }); y += 15 + uk * .5; };
  const arab = (ayat, z = {}) => { for (const b of barisArab(ayat, z.uk || uk, W)) { const l = z.uk ? z.uk * 1.92 : lh; muat(l); isi += gambarBaris(b, mx, y + l * .68, W, z.c || c, a); y += l; } };
  const terj = (s) => { const l = bungkus(s, tk, W, F.lora); for (const [i, b] of l.entries()) { muat(tk * 1.4); isi += tx(mx, y + tk, b, tk, { ...F.lora, a: 'start', c: '#4a4a44' }); y += tk * 1.4; if (i === l.length - 1) y += tk * .7; } };
  const surat = (ayat) => (o.terjemah ? ayat.forEach((v) => { muat(lh * 1.6); arab([v]); if (v[2]) terj(`${v[0] ? `${v[0]}. ` : ''}${v[2]}`); }) : arab(ayat));
  bab('Al-Fatihah', 'سورة الفاتحة'); surat(D.fatihah); bab('Surat Yasin', 'سورة يس'); arab([[0, BAS]], { c: a }); surat(D.yasin);
  if (o.tahlil) for (const x of isiTahlil(o)) { if (x.j) { bab(x.j, x.j === 'Tahlil' ? 'التهليل' : 'الدعاء'); continue; } if (x.k || x.n) { muat(tk * 2.6 + lh); y += tk; const ket = `${x.k}${x.n ? `, ${x.n} kali` : ''}`; isi += t1(w / 2, y + tk * .9, ket, tk * 1.06, W, F.lora6, { c: a }); y += tk * 1.5; } if (x.t) arab([[0, BAS]]); if (x.ayat[0][0] || x.ayat[0][2]) surat(x.ayat); else arab(x.ayat); y += uk * .2; }
  tutup(); return { hal, a };
}
const bingkai = (w, h, a, judul, no, kanan) => K(0, 0, w, h, '#fffdf8') + K(w * .052, h * .066, w * .896, h * .878, 'none', 1.4, `stroke="${a}" stroke-width=".5"`) + K(w * .064, h * .075, w * .872, h * .86, 'none', .8, `stroke="${a}" stroke-width=".2"`) + [[.052, .066], [.948, .066], [.052, .944], [.948, .944]].map(([x, y]) => G(`translate(${q(w * x)} ${q(h * y)}) rotate(45)`, K(-1.5, -1.5, 3, 3, '#fffdf8', 0, `stroke="${a}" stroke-width=".5"`) + K(-.6, -.6, 1.2, 1.2, a))).join('') + t1(w / 2, h * .047, judul, 3.1, w * .5, F.lora, { c: a }) + tx(w / 2, h * .977, no, 3.4, { ...F.lora6, c: a });
function semua(o) {
  const U = UK[o.ukuran], { w, h } = U, p = GAYA[o.gaya].warna[o.warna] || GAYA[o.gaya].warna[0], { hal, a } = halamanIsi(o, w, h, p), H = [sampul(o, w, h)], u = w / 100, cx = w / 2, kosong = K(0, 0, w, h, '#fffdf8');
  const sela = []; if (nama(o)) { // lembar mengenang: foto, nama, dan ucapan keluarga
    const y0 = o.foto ? h * .5 : h * .3; sela.push(kosong + K(w * .07, h * .05, w * .86, h * .9, 'none', 2, `stroke="${a}" stroke-width=".4"`) + (o.foto ? pasang(o.foto, 'lengkung', cx - 19 * u, h * .12, 38 * u, h * .31) + P(bentuk('lengkung', cx - 21 * u, h * .106, 42 * u, h * .335), 'none', `stroke="${a}" stroke-width=".5"`) : '') + t1(cx, y0, o.acara?.trim() || 'Mengenang', 4 * u, 74 * u, F.lora, { c: a }) + t1(cx, y0 + 9 * u, nama(o), 8 * u, 76 * u, F.play, { c: p[5] }) + t1(cx, y0 + 16 * u, o.lahir ? `Lahir: ${o.lahir}` : '', 3.9 * u, 74 * u, F.lora, { c: '#444' }) + t1(cx, y0 + 22 * u, o.wafat ? `Wafat: ${o.wafat}` : '', 3.9 * u, 74 * u, F.lora, { c: '#444' }) + tb(o.keluarga?.trim() || '', cx, h * .78, 70 * u, h * .16, F.lora, { maks: 4.3 * u, rapat: 1.5, c: '#333' }));
  } else sela.push(kosong + K(w * .07, h * .05, w * .86, h * .9, 'none', 2, `stroke="${a}" stroke-width=".4"`) + tx(cx, h * .47, 'سورة يس', 20 * u, { ...AR, c: a }) + tx(cx, h * .54, 'Yasin, Tahlil & Doa', 5 * u, { ...F.lora6, c: p[5] }));
  H.push(...sela, ...hal.map((x, i) => bingkai(w, h, a, x.judul, i + 1) + x.isi));
  while ((H.length + 1) % 4) H.push(bingkai(w, h, a, 'Catatan', H.length - 1) + garis(ulang(Math.floor(h * .8 / 9), (i) => `M${w * .1} ${q(h * .14 + i * 9)}H${w * .9}`), '#cfc6b2', .2)); H.push(belakang(o, w, h)); return { H, w, h, U };
}
/** Susun halaman jadi lembar cetak: bolak-balik, lipat tengah, staples. Buku dibuka dari kanan seperti mushaf. */
export function jilid(H, w, h, [cw, ch], naik, kanan) {
  const N = H.length, x0 = (cw - w * 2) / 2, t = ch / naik, y0 = (t - h) / 2, crop = x0 > 1 || y0 > 1, b = crop ? Math.min(2.5, x0, y0) : 0;
  const tanda = crop ? garis([[x0, y0, -1, -1], [x0 + w * 2, y0, 1, -1], [x0, y0 + h, -1, 1], [x0 + w * 2, y0 + h, 1, 1]].map(([x, y, a, z]) => `M${q(x + a * (b + .4))} ${q(y)}h${a * Math.min(5, x0 - b - .8)}M${q(x)} ${q(y + z * (b + .4))}v${z * Math.min(5, y0 - b - .8)}`).join(''), '#444', .2) : naik > 1 ? garis(`M0 ${t}h4M${cw - 4} ${t}h4`, '#444', .2) : '';
  const lbr = (ki, ka, tepi) => { const satu = (s, i) => { const c = nomor(), l = i ? 0 : -b, W = w + b; return `<clipPath id="${c}"><rect x="${tepi ? l : 0}" y="${tepi ? -b : 0}" width="${tepi ? W : w}" height="${tepi ? h + b * 2 : h}"/></clipPath>${G(`translate(${q(x0 + i * w)} ${q(y0)})`, `<g clip-path="url(#${c})">${s}</g>`)}`; }, s = satu(ki, 0) + satu(ka, 1) + tanda; return svg(cw, ch, [cw, ch], ulang(naik, (i) => G(`translate(0 ${q(i * t)})`, s))); }, r = [];
  for (let s = 0; s < N / 4; s++) { const d = [H[N - 1 - 2 * s], H[2 * s]], z = [H[2 * s + 1], H[N - 2 - 2 * s]]; if (kanan) { d.reverse(); z.reverse(); } r.push(lbr(...d, !s), lbr(...z)); } return r;
}
export default {
  nama: 'Buku Yasin & Tahlil', ket: 'Sampul foto dan nama almarhum', gaya: GAYA, siap: async () => { D ??= await (await fetch('/percetakan/yasin.json')).json(); }, berkas: (o) => o.nama, contohWarna: (c) => [c[0], c[2], c[3]],
  isian: [{ k: 'foto', l: 'Foto almarhum (boleh kosong)', t: 'foto', pj: 1 }, { k: 'nama', l: 'Nama almarhum atau almarhumah', p: 'Misal Bapak H. Ahmad bin Abdullah', pj: 1 }, { k: 'jk', l: 'Doa untuk', t: 'pilih', o: { pria: 'Almarhum (pria)', wanita: 'Almarhumah (wanita)' }, d: 'pria' }, { k: 'acara', l: 'Acara', p: 'Mengenang 40 hari wafatnya', d: 'Mengenang 40 hari wafatnya' }, { k: 'lahir', l: 'Lahir', p: '12 Mei 1950' }, { k: 'wafat', l: 'Wafat', p: '3 Januari 2027' },
    { k: 'keluarga', l: 'Ucapan keluarga', t: 'area', p: 'Terima kasih atas doa dan kehadirannya. Kami yang ditinggalkan: istri, anak, dan cucu.' }, { k: 'ukuran', l: 'Ukuran buku', t: 'pilih', o: Object.fromEntries(Object.entries(UK).map(([k, v]) => [k, v.nama])), d: 'sedang', pj: 1 }, { k: 'huruf', l: 'Huruf Arab', t: 'pilih', o: { sedang: 'Sedang', besar: 'Besar', jumbo: 'Sangat besar (lansia)' }, d: 'besar' }, { k: 'jilid', l: 'Buku dibuka', t: 'pilih', o: { kanan: 'Dari kanan, seperti mushaf', kiri: 'Dari kiri' }, d: 'kanan' },
    { k: 'terjemah', l: 'Pakai terjemah Indonesia', t: 'cek', d: false }, { k: 'tahlil', l: 'Tambah tahlil dan doa arwah', t: 'cek', d: true }, { k: 'baca', l: 'Lihat halaman urut (bukan susunan cetak)', t: 'cek', d: false }],
  contoh: { nama: 'Bapak H. Ahmad Contoh', lahir: '12 Mei 1950', wafat: '3 Januari 2027' },
  pamer: (o) => svg(120, 170, [120, 170], sampul(o, 120, 170)),
  buat(o) {
    if (!D) return { hal: [svg(120, 170, [120, 170], sampul(o, 120, 170))], mm: [120, 170], catatan: 'Memuat teks Yasin…' };
    const { H, w, h, U } = semua(o), kanan = o.jilid === 'kanan', sumber = 'Ayat dan terjemah dari quranenc.com (Kemenag), sudah dicocokkan dengan sumber kedua. Sebelum cetak banyak, minta ustaz membaca ulang satu contoh, terutama bagian tahlil dan doa.';
    if (o.baca) return { hal: H.map((s) => svg(w, h, [w, h], s)), mm: [w, h], tampil: 60, catatan: `Urutan baca ${H.length} halaman, untuk diperiksa. Matikan pilihan ini saat mau dicetak sebagai buku.`, sumber };
    return { hal: jilid(H, w, h, U.C, U.naik || 1, kanan), mm: U.C, tampil: 12, nama: ['Sampul luar', 'Sampul bagian dalam'], catatan: `Buku ${CM(w)} × ${CM(h)} cm, ${H.length} halaman. Cetak bolak-balik di kertas A4, pilih "balik di sisi ${U.C[0] > U.C[1] ? 'pendek' : 'panjang'}" dan ukuran asli (100%). Lembar 1–2 di art carton 230 gram, sisanya HVS 80 gram. Tumpuk, lipat tengah, staples${U.w === 120 ? ', lalu potong di garis sudut' : ''}.${U.naik ? ' Potong dua di tengah sebelum dilipat.' : ''}`, sumber };
  },
};
