// Ornamen & tema undangan. Semua gambar digambar dengan kode (SVG), jadi tajam saat dicetak.
// Tiap tema punya bagian atas & bawah terpisah, supaya pas di kartu cetak maupun layar HP yang tinggi.

let uid = 0;
const r1 = (n) => Math.round(n * 10) / 10;
const rad = (d) => d * Math.PI / 180;
// Acak yang hasilnya selalu sama (supaya desain tidak berubah tiap digambar ulang)
const rng = (seed) => () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
const range = (n) => Array.from({ length: n }, (_, i) => i);

/* ───── Bentuk dasar ───── */
const leaf = (x, y, len, w, ang, fill, vein = 'rgb(255 255 255 / .35)') =>
  `<g transform="translate(${r1(x)} ${r1(y)}) rotate(${r1(ang)})"><path d="M0 0C${r1(w)} ${r1(-len * .28)} ${r1(w * .75)} ${r1(-len * .78)} 0 ${r1(-len)}C${r1(-w * .75)} ${r1(-len * .78)} ${r1(-w)} ${r1(-len * .28)} 0 0Z" fill="${fill}"/><path d="M0 ${r1(-len * .06)}V${r1(-len * .86)}" stroke="${vein}" stroke-width="1.6" fill="none"/></g>`;

// Tangkai berdaun: ang 0 = ke atas, bend = lengkungan
const sprig = (x, y, ang, len, n, leafLen, fills, { bend = 40, w = .3, spread = 52, stem = fills[0] } = {}) => {
  const a = rad(ang), dx = Math.sin(a), dy = -Math.cos(a), px = Math.cos(a), py = Math.sin(a);
  const pt = (t) => [x + dx * len * t + px * bend * t * t, y + dy * len * t + py * bend * t * t];
  const tilt = (t) => ang + Math.atan2(2 * bend * t, len) * 180 / Math.PI;
  const [ex, ey] = pt(1), [cx, cy] = [x + dx * len * .5, y + dy * len * .5];
  let s = `<path d="M${r1(x)} ${r1(y)}Q${r1(cx)} ${r1(cy)} ${r1(ex)} ${r1(ey)}" stroke="${stem}" stroke-width="3" fill="none" stroke-linecap="round"/>`;
  for (let i = 0; i < n; i++) {
    const t = .14 + .82 * i / n, [lx, ly] = pt(t), l = leafLen * (1 - t * .45);
    s += leaf(lx, ly, l, l * w, tilt(t) + spread, fills[i % fills.length]) + leaf(lx, ly, l, l * w, tilt(t) - spread, fills[(i + 1) % fills.length]);
  }
  return s + leaf(ex, ey, leafLen * .6, leafLen * .6 * w, tilt(1), fills[0]);
};

// Mawar: kelopak berlapis dari luar ke dalam
const rose = (x, y, r, [c1, c2, c3], rot = 0) => {
  let s = `<g transform="translate(${x} ${y}) rotate(${rot})">`;
  [[7, .60, .50, c1], [6, .42, .42, c2], [5, .25, .33, c1], [3, .11, .23, c3]].forEach(([n, dist, size, col], k) => range(n).forEach(i => {
    const a = i / n * Math.PI * 2 + k * .5;
    s += `<circle cx="${r1(Math.cos(a) * r * dist)}" cy="${r1(Math.sin(a) * r * dist)}" r="${r1(r * size)}" fill="${col}" stroke="${c3}" stroke-opacity=".32" stroke-width="1.6"/>`;
  }));
  return s + `<path d="M${r1(-r * .1)} ${r1(r * .02)}a${r1(r * .1)} ${r1(r * .1)} 0 1 1 ${r1(r * .16)} ${r1(r * .08)}" stroke="${c3}" stroke-width="2.4" fill="none" stroke-linecap="round"/></g>`;
};
// Bunga lima kelopak (kamboja / kembang sepatu)
const bloom = (x, y, r, fill, core, rot = 0) => `<g transform="translate(${x} ${y}) rotate(${rot})">${range(5).map(i => `<path transform="rotate(${i * 72})" d="M0 0C${r1(r * .55)} ${r1(-r * .25)} ${r1(r * .5)} ${r1(-r)} 0 ${r1(-r)}C${r1(-r * .42)} ${r1(-r * .95)} ${r1(-r * .3)} ${r1(-r * .3)} 0 0Z" fill="${fill}" stroke="${core}" stroke-opacity=".3" stroke-width="1.5"/>`).join('')}<circle r="${r1(r * .2)}" fill="${core}"/></g>`;
const star = (x, y, r, fill, n = 5, inner = .45, rot = 0) => `<polygon points="${range(n * 2).map(i => { const a = i * Math.PI / n - Math.PI / 2 + rad(rot), q = i % 2 ? r * inner : r; return `${r1(x + Math.cos(a) * q)},${r1(y + Math.sin(a) * q)}`; }).join(' ')}" fill="${fill}"/>`;
const spark = (x, y, r, fill) => star(x, y, r, fill, 4, .22);
const cloud = (x, y, s, fill, op = 1) => `<g transform="translate(${x} ${y}) scale(${s})" fill="${fill}" opacity="${op}"><circle cx="0" cy="0" r="46"/><circle cx="56" cy="-22" r="60"/><circle cx="118" cy="2" r="44"/><rect x="-46" y="0" width="208" height="46" rx="23"/></g>`;
const balloon = (x, y, r, fill, string) => `<g><path d="M${x} ${r1(y + r * 1.22)}q-14 ${r1(r * .8)} 4 ${r1(r * 1.5)}t-4 ${r1(r * 1.3)}" stroke="${string}" stroke-width="2.5" fill="none"/><path d="M${x} ${r1(y + r * 1.2)}l-9 15h18z" fill="${fill}"/><path d="M${x} ${r1(y + r * 1.22)}C${r1(x - r * .65)} ${r1(y + r * .85)} ${x - r} ${r1(y + r * .4)} ${x - r} ${r1(y - r * .05)}A${r} ${r} 0 0 1 ${x + r} ${r1(y - r * .05)}C${x + r} ${r1(y + r * .4)} ${r1(x + r * .65)} ${r1(y + r * .85)} ${x} ${r1(y + r * 1.22)}Z" fill="${fill}"/><ellipse cx="${r1(x - r * .38)}" cy="${r1(y - r * .42)}" rx="${r1(r * .15)}" ry="${r1(r * .28)}" transform="rotate(28 ${r1(x - r * .38)} ${r1(y - r * .42)})" fill="#fff" opacity=".5"/></g>`;
const lantern = (x, len, s, c, glow) => `<g transform="translate(${x} 0)"><path d="M0 0V${len}" stroke="${c}" stroke-width="2.5"/><g transform="translate(0 ${len}) scale(${s})"><path d="M-14 0h28l12 20h-52z" fill="${c}"/><path d="M-26 20h52l8 52-22 34h-24l-22-34z" fill="${glow}" stroke="${c}" stroke-width="4"/><path d="M0 20v86M-15 20l-4 52 8 34M15 20l4 52-8 34" stroke="${c}" stroke-width="2.6" fill="none"/><path d="M-14 106h28l-5 14h-18z" fill="${c}"/><circle cy="-6" r="7" fill="none" stroke="${c}" stroke-width="3.5"/></g></g>`;

const svg = (h, body, pos) => `<svg class="or or-${pos}" viewBox="0 0 1000 ${h}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" preserveAspectRatio="xMidYM${pos === 't' ? 'in' : 'ax'} meet">${body}</svg>`;
const T = (h, b) => svg(h, b, 't'), B = (h, b) => svg(h, b, 'b');
const flip = (h, b) => `<g transform="translate(1000 ${h}) rotate(180)">${b}</g>`;

// Versi kecil untuk kartu yang isinya padat: rangkaian diperkecil ke arah sudutnya
const susut = (k, kiri, kanan = '') => k ? `<g transform="scale(${k})">${kiri}</g><g transform="translate(${r1(1000 - 1000 * k)} 0) scale(${k})">${kanan}</g>` : kiri + kanan;

/* ───── Rangkaian per tema (k = true untuk versi kecil) ───── */
const draw = {
  daun: (p, k) => {
    const f = [p.c1, p.c2, p.c3];
    const g = sprig(-20, 60, 112, 520, 9, 128, f, { bend: -60 }) + sprig(20, -20, 158, 470, 8, 120, [p.c2, p.c1], { bend: 50 }) + sprig(-10, 0, 134, 330, 7, 104, [p.c3, p.c2], { bend: 10 })
      + range(9).map(i => `<circle cx="${70 + i * 41}" cy="${250 - i * 24 + (i % 2) * 26}" r="${6 + i % 3 * 2}" fill="${p.acc}" opacity=".75"/>`).join('');
    const s = susut(k && .56, g, sprig(1020, 30, 245, 250, 6, 92, [p.c2, p.c3], { bend: 40 }));
    return [T(500, s), B(500, flip(500, s))];
  },
  mawar: (p, k) => {
    const L = [p.c1, p.c2], R = [p.r1, p.r2, p.r3], R2 = [p.r4, p.r1, p.r3];
    const g = sprig(150, 110, 108, 440, 7, 108, L, { bend: -50 }) + sprig(110, 150, 168, 380, 6, 104, L, { bend: 40 }) + sprig(250, 60, 90, 300, 5, 84, [p.c2, p.c1], { bend: 60 })
      + leaf(200, 190, 150, 44, 140, p.c1) + leaf(300, 130, 140, 40, 118, p.c2) + leaf(90, 260, 150, 44, 160, p.c2)
      + rose(110, 96, 132, R, 10) + rose(292, 78, 92, R2, 40) + rose(84, 282, 84, R2, 80) + rose(218, 212, 56, R, 20) + rose(410, 52, 46, R, 60) + rose(54, 402, 40, R, 15)
      + range(7).map(i => `<circle cx="${470 + i * 24}" cy="${64 + (i % 3) * 22}" r="7" fill="${p.r3}" opacity=".6"/>`).join('');
    const s = susut(k && .56, g);
    return [T(560, s), B(560, flip(560, s))];
  },
  deco: (p) => {
    const line = (d, w = 3) => `<path d="${d}" stroke="${p.acc}" stroke-width="${w}" fill="none"/>`;
    const fan = (x, y, s) => range(9).map(i => { const a = rad(180 + i * 22.5); return line(`M${x} ${y}L${r1(x + Math.cos(a) * s)} ${r1(y + Math.sin(a) * s * -1)}`, 2); }).join('') + [.35, .62, .86, 1].map(k => line(`M${x - s * k} ${y}A${s * k} ${s * k} 0 0 0 ${x + s * k} ${y}`, k === 1 ? 5 : 2)).join('');
    const corner = line('M40 420V130L130 40H420', 4) + line('M62 420V140L140 62H420', 1.8) + range(5).map(i => line(`M${40 + i * 22} ${250 - i * 22}V${130 - i * 0}L${130} ${40 + i * 0}`, 0)).join('') + line('M40 230L230 40', 2) + line('M40 260L260 40', 2) + star(118, 118, 24, p.acc, 4, .3);
    const g = corner + `<g transform="translate(1000 0) scale(-1 1)">${corner}</g>` + line('M420 40H580M420 62H580', 3) + fan(500, 40, 128) + `<path d="M500 176l18 26-18 26-18-26z" fill="${p.acc}"/>`;
    return [T(420, g), B(420, flip(420, g))];
  },
  songket: (p) => {
    const id = `s${++uid}`, g = p.acc, d = p.c1;
    // Pita belah ketupat + pucuk rebung (tumpal)
    const dia = (x, y, s) => `<path d="M${x} ${y - s}L${x + s} ${y}L${x} ${y + s}L${x - s} ${y}Z" fill="none" stroke="${g}" stroke-width="3.4"/><path d="M${x} ${y - s * .55}L${x + s * .55} ${y}L${x} ${y + s * .55}L${x - s * .55} ${y}Z" fill="${g}"/><circle cx="${x}" cy="${y}" r="${s * .16}" fill="${d}"/>`;
    const tumpal = (x) => `<g transform="translate(${x} 176)"><path d="M0 0H100L50 168Z" fill="${d}" stroke="${g}" stroke-width="3.4"/><path d="M20 10H80L50 118Z" fill="none" stroke="${g}" stroke-width="2.4"/>${dia(50, 40, 19)}<path d="M50 70l9 13-9 18-9-18z" fill="${g}"/><path d="M50 176l7 10-7 12-7-12z" fill="${g}"/></g>`;
    const body = `<defs><pattern id="${id}" width="40" height="28" patternUnits="userSpaceOnUse"><path d="M20 2L38 14L20 26L2 14Z" fill="none" stroke="${g}" stroke-width="2"/><circle cx="20" cy="14" r="3.6" fill="${g}"/></pattern></defs><rect width="1000" height="176" fill="${d}"/><rect y="12" width="1000" height="28" fill="url(#${id})"/><path d="M0 6H1000M0 46H1000M0 166H1000M0 174H1000" stroke="${g}" stroke-width="3"/>${range(11).map(i => dia(i * 100, 106, 46)).join('')}${range(10).map(i => dia(50 + i * 100, 106, 24)).join('')}${range(10).map(i => tumpal(i * 100)).join('')}`;
    return [T(380, body), B(380, flip(380, body.replaceAll(id, `${id}b`)))];
  },
  batik: (p) => {
    const id = `k${++uid}`, w = p.acc;
    const pet = (a) => `<g transform="translate(45 45) rotate(${a})"><ellipse cy="-24" rx="12.5" ry="21" fill="${p.c2}" stroke="${w}" stroke-width="2"/><circle cy="-20" r="2.6" fill="${p.c1}"/><circle cy="-29" r="2.6" fill="${p.c1}"/></g>`;
    const body = (k) => `<defs><pattern id="${id}${k}" width="90" height="90" patternUnits="userSpaceOnUse"><rect width="90" height="90" fill="${p.c1}"/>${[45, 135, 225, 315].map(pet).join('')}<path d="M39 45h12M45 39v12M-6 0h12M0-6v12M84 0h12M90-6v12M-6 90h12M0 84v12M84 90h12M90 84v12" stroke="${w}" stroke-width="2.4"/></pattern></defs>`
      + `<path d="M0 0H1000V150C880 150 860 250 700 250C600 250 580 190 500 190C420 190 400 250 300 250C140 250 120 150 0 150Z" fill="url(#${id}${k})"/><path d="M0 150C120 150 140 250 300 250C400 250 420 190 500 190C580 190 600 250 700 250C860 250 880 150 1000 150" fill="none" stroke="${w}" stroke-width="6"/><path d="M0 170C116 170 140 270 300 270C410 270 430 210 500 210C570 210 590 270 700 270C860 270 884 170 1000 170" fill="none" stroke="${w}" stroke-width="2.4"/>`
      + bloom(500, 206, 46, p.c2, w, 0) + leaf(462, 214, 82, 20, -82, p.c1) + leaf(538, 214, 82, 20, 82, p.c1);
    return [T(290, body('a')), B(290, flip(290, body('b')))];
  },
  islami: (p) => {
    const id = `i${++uid}`, g = p.acc;
    const girih = `<pattern id="${id}" width="100" height="100" patternUnits="userSpaceOnUse"><g fill="none" stroke="${g}" stroke-width="2" opacity=".55"><rect x="24" y="24" width="52" height="52"/><rect x="24" y="24" width="52" height="52" transform="rotate(45 50 50)"/><path d="M0 50h13M87 50h13M50 0v13M50 87v13M0 0l24 24M100 0L76 24M0 100l24-24M100 100L76 76"/></g></pattern>`;
    // Lengkung mihrab: area luar diberi pola, area dalam polos
    const top = `<defs>${girih}</defs><path fill-rule="evenodd" d="M0 0H1000V2600H930V470C930 330 800 300 690 220C600 154 540 120 500 60C460 120 400 154 310 220C200 300 70 330 70 470V2600H0Z" fill="${p.c1}"/><path d="M0 0H1000V2600H930V470C930 330 800 300 690 220C600 154 540 120 500 60C460 120 400 154 310 220C200 300 70 330 70 470V2600H0Z" fill="url(#${id})"/><path d="M70 2600V470C70 330 200 300 310 220C400 154 460 120 500 60C540 120 600 154 690 220C800 300 930 330 930 470V2600" fill="none" stroke="${g}" stroke-width="7"/><path d="M92 2600V474C92 346 214 316 322 238C412 172 466 138 500 92C534 138 588 172 678 238C786 316 908 346 908 474V2600" fill="none" stroke="${g}" stroke-width="2.4"/>` + lantern(170, 60, .82, g, p.c3) + lantern(830, 60, .82, g, p.c3) + lantern(270, 16, .55, g, p.c3) + lantern(730, 16, .55, g, p.c3);
    const bot = `<defs>${girih.replace(id, `${id}b`)}</defs><path d="M0 0H70V130H930V0H1000V220H0Z" fill="${p.c1}"/><path d="M0 0H70V130H930V0H1000V220H0Z" fill="url(#${id}b)"/><path d="M70 0V130H930V0" fill="none" stroke="${g}" stroke-width="7"/><path d="M92 0V108H908V0" fill="none" stroke="${g}" stroke-width="2.4"/>`;
    return [T(2600, top), B(220, bot)];
  },
  malam: (p, k) => {
    const R = rng(77);
    const stars = range(34).map(() => { const x = R() * 1000, y = R() * (k ? 190 : 420), s = 2 + R() * 4; return R() > .72 ? spark(r1(x), r1(y), s * 3.4, p.acc) : `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(s)}" fill="${p.c3}" opacity="${r1(.4 + R() * .6)}"/>`; }).join('');
    const top = stars + susut(k && .72, lantern(150, 90, .9, p.acc, p.c3) + lantern(290, 30, .62, p.acc, p.c3), `<path d="M806 60a92 92 0 1 0 62 158a108 108 0 0 1-62-158z" fill="${p.acc}"/>` + cloud(720, 300, .7, p.c2, .4)) + (k ? '' : cloud(40, 130, .8, p.c2, .5));
    const dome = (x, w, h, c) => `<path d="M${x - w} 420V${420 - h}C${x - w * 1.12} ${420 - h - w * .9} ${x - w * .25} ${420 - h - w * 1.05} ${x} ${420 - h - w * 1.6}C${x + w * .25} ${420 - h - w * 1.05} ${x + w * 1.12} ${420 - h - w * .9} ${x + w} ${420 - h}V420Z" fill="${c}"/><path d="M${x} ${420 - h - w * 1.55}v-26" stroke="${p.acc}" stroke-width="4"/><circle cx="${x}" cy="${420 - h - w * 1.55 - 32}" r="7" fill="${p.acc}"/>`;
    const tower = (x, h, c) => `<path d="M${x - 17} 420V${420 - h}H${x + 17}V420ZM${x - 25} ${420 - h}h50v-12h-50zM${x - 15} ${420 - h - 12}v-32h30v32zM${x - 19} ${420 - h - 44}L${x} ${420 - h - 98}L${x + 19} ${420 - h - 44}Z" fill="${c}"/>`;
    const win = (x, y) => `<path d="M${x - 11} ${y}v-26a11 13 0 0 1 22 0v26z" fill="${p.acc}" opacity=".85"/>`;
    const bot = dome(250, 70, 70, p.c2) + dome(760, 70, 70, p.c2) + tower(110, 220, p.c2) + tower(890, 220, p.c2) + dome(500, 118, 96, p.c1) + dome(360, 56, 60, p.c1) + dome(640, 56, 60, p.c1) + tower(215, 170, p.c1) + tower(785, 170, p.c1)
      + `<rect y="350" width="1000" height="80" fill="${p.c1}"/>` + range(9).map(i => win(180 + i * 80, 398)).join('');
    return [T(420, top), B(420, bot)];
  },
  minimal: (p) => {
    const L = [p.c1, p.c2];
    const top = `<path d="M50 460V50H380M620 50H950V460" stroke="${p.acc}" stroke-width="3" fill="none"/>` + sprig(500, 62, -84, 118, 5, 40, L, { bend: 18, w: .34 }) + sprig(500, 62, 84, 118, 5, 40, L, { bend: -18, w: .34 }) + `<circle cx="500" cy="60" r="8" fill="${p.acc}"/>`;
    const bot = `<path d="M50 0V410H380M620 410H950V0" stroke="${p.acc}" stroke-width="3" fill="none"/>` + sprig(500, 398, -96, 118, 5, 40, L, { bend: -18, w: .34 }) + sprig(500, 398, 96, 118, 5, 40, L, { bend: 18, w: .34 }) + `<circle cx="500" cy="400" r="8" fill="${p.acc}"/>`;
    return [T(460, top), B(460, bot)];
  },
  tropis: (p, k) => {
    const f = [p.c1, p.c2];
    const palm = (x, y, a, len, b, c = f) => sprig(x, y, a, len, 13, 190, c, { bend: b, w: .11, spread: 44 });
    const pisang = (x, y, a, len, c) => `<g transform="translate(${x} ${y}) rotate(${a})">${leaf(0, 0, len, len * .27, 0, c)}${range(8).map(i => { const t = -len * (.16 + i * .09); return `<path d="M0 ${r1(t)}l${r1(len * .13)} ${r1(-len * .07)}M0 ${r1(t)}l${r1(-len * .13)} ${r1(-len * .07)}" stroke="#fff" stroke-opacity=".28" stroke-width="2"/>`; }).join('')}</g>`;
    const g = palm(-40, 20, 118, 520, -80) + pisang(10, -20, 150, 430, p.c3) + palm(40, -40, 168, 420, 60, [p.c2, p.c1]) + pisang(180, -50, 118, 330, p.c2) + bloom(130, 110, 104, p.r1, p.acc, 12) + bloom(292, 74, 74, p.r2, p.acc, 40) + bloom(76, 268, 66, p.r2, p.acc, 70);
    const s = palm(1030, 10, 232, 330, 60) + bloom(935, 52, 62, p.r1, p.acc, 20);
    const z = susut(k && .54, g, s);
    return [T(540, z), B(540, flip(540, z))];
  },
  roket: (p, k) => {
    const R = rng(21);
    const stars = range(24).map(i => { const x = R() * 1000, y = R() * (k ? 210 : 400); return i % 4 ? `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(3 + R() * 4)}" fill="${p.c3}" opacity=".8"/>` : star(r1(x), r1(y), 15 + R() * 10, p.acc, 5, .5, R() * 60); }).join('');
    const rocket = `<g transform="translate(200 196) rotate(38) scale(1.12)"><path d="M-24 104C-32 150-10 170 0 206C10 170 32 150 24 104Z" fill="${p.acc}"/><path d="M-12 104C-16 132-4 146 0 166C4 146 16 132 12 104Z" fill="#fff" opacity=".8"/><path d="M-44 40L-86 104L-40 96ZM44 40L86 104L40 96Z" fill="${p.r1}"/><path d="M0-150C54-104 62-20 44 104H-44C-62-20-54-104 0-150Z" fill="#fff"/><path d="M0-150C28-126 42-92 49-56H-49C-42-92-28-126 0-150Z" fill="${p.r1}"/><circle cy="-8" r="26" fill="${p.c2}" stroke="${p.r1}" stroke-width="8"/><rect x="-44" y="70" width="88" height="14" fill="${p.r1}"/></g>`;
    const planet = `<g transform="translate(830 150)"><circle r="78" fill="${p.r2}"/><path d="M-70-30Q0-6 72-26M-76 18Q0 44 74 20" stroke="#fff" stroke-opacity=".35" stroke-width="11" fill="none"/><ellipse rx="128" ry="28" transform="rotate(-18)" fill="none" stroke="${p.acc}" stroke-width="11"/><path d="M-76-18A78 78 0 0 1 72-30L66 8L-70 22Z" fill="${p.r2}"/></g>`;
    const bot = cloud(20, 250, 1.5, '#fff', .55) + cloud(690, 240, 1.6, '#fff', .55) + cloud(330, 290, 1.7, '#fff', .8) + cloud(-60, 340, 1.8, '#fff', 1) + cloud(560, 350, 1.8, '#fff', 1) + cloud(230, 370, 1.7, '#fff', 1) + cloud(850, 370, 1.5, '#fff', 1) + `<rect y="400" width="1000" height="40" fill="#fff"/>`
      + `<g transform="translate(860 120)"><circle r="46" fill="${p.c3}"/><circle cx="-14" cy="-10" r="10" fill="${p.c2}" opacity=".45"/><circle cx="16" cy="12" r="7" fill="${p.c2}" opacity=".45"/></g>` + star(120, 110, 24, p.acc) + star(200, 170, 14, p.acc);
    return [T(440, stars + susut(k && .74, rocket, planet)), B(420, bot)];
  },
  kebun: (p, k) => {
    const kite = (x, y, s, a, c1, c2) => `<g transform="translate(${x} ${y}) rotate(${a}) scale(${s})"><path d="M0-90L62 0L0 110L-62 0Z" fill="${c1}"/><path d="M0-90L62 0H0ZM0 110L-62 0H0Z" fill="${c2}"/><path d="M0 110q34 46 0 90t0 92" stroke="${p.ink}" stroke-width="3" fill="none"/>${[150, 206, 262].map((v, i) => `<path d="M${i % 2 ? -4 : 12} ${v}l-22-12v24zM${i % 2 ? -4 : 12} ${v}l22-12v24z" fill="${i % 2 ? c1 : c2}"/>`).join('')}</g>`;
    const hot = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0-110A100 100 0 0 1 100-10C100 50 36 84 26 116H-26C-36 84-100 50-100-10A100 100 0 0 1 0-110Z" fill="${p.r1}"/><path d="M0-110C-60-90-60 40-14 116H14C60 40 60-90 0-110Z" fill="#fff" opacity=".85"/><path d="M0-110C-24-90-24 40-6 116H6C24 40 24-90 0-110Z" fill="${p.r1}"/><path d="M-24 118L-16 146M24 118L16 146" stroke="${p.ink}" stroke-width="3"/><rect x="-22" y="146" width="44" height="32" rx="7" fill="#a86a3a"/></g>`;
    const top = `<circle cx="500" cy="-14" r="104" fill="${p.acc}"/>` + range(11).map(i => `<path transform="rotate(${-75 + i * 15} 500 -14)" d="M494 106h12l-6 36z" fill="${p.acc}"/>`).join('') + cloud(120, 110, .9, '#fff') + cloud(720, 90, 1, '#fff') + susut(k && .74, kite(160, 210, .86, 18, p.r2, p.acc), hot(838, 200, .92)) + (k ? '' : cloud(380, 230, .5, '#fff', .8));
    const tree = (x, y, s, c) => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-9" y="0" width="18" height="74" rx="6" fill="#8b5a34"/><circle cy="-30" r="56" fill="${c}"/><circle cx="-34" cy="2" r="36" fill="${c}"/><circle cx="34" cy="2" r="36" fill="${c}"/>${[[-20, -44], [18, -20], [-6, 8], [30, 12]].map(([a, b]) => `<circle cx="${a}" cy="${b}" r="7" fill="${p.r1}"/>`).join('')}</g>`;
    const bot = `<path d="M0 220C180 110 330 130 520 210S860 260 1000 150V440H0Z" fill="${p.c3}"/>` + tree(150, 150, 1, p.c1) + tree(880, 150, 1.1, p.c1) + tree(262, 166, .66, p.c2) + `<path d="M0 320C200 230 420 250 600 310S880 350 1000 280V440H0Z" fill="${p.c2}"/>`
      + range(13).map(i => { const x = 36 + i * 78, y = 372 + (i % 3) * 18; return `<path d="M${x} ${y}v34" stroke="${p.c1}" stroke-width="5"/>` + bloom(x, y, 22, [p.r1, p.r2, '#fff'][i % 3], p.acc, i * 20); }).join('');
    return [T(440, top), B(430, bot)];
  },
  balon: (p, k) => {
    const R = rng(9), cs = [p.r1, p.r2, p.c1, p.c2, p.acc];
    const flag = range(12).map(i => { const x = 20 + i * 82, y = 16 + Math.sin((i + .5) / 12 * Math.PI) * 74; return `<path d="M${r1(x)} ${r1(y)}l66 0l-33 62z" fill="${cs[i % 5]}"/>`; }).join('');
    const conf = (n, h) => range(n).map(i => { const x = r1(R() * 1000), y = r1(R() * h); return i % 3 ? `<rect x="${x}" y="${y}" width="16" height="9" rx="2" transform="rotate(${r1(R() * 180)} ${x} ${y})" fill="${cs[i % 5]}"/>` : `<circle cx="${x}" cy="${y}" r="7" fill="${cs[(i + 2) % 5]}"/>`; }).join('');
    const top = `<path d="M0 14Q500 170 1000 14" stroke="${p.ink}" stroke-opacity=".4" stroke-width="3" fill="none"/>` + flag + (k ? '' : conf(24, 400)) + susut(k && .8, balloon(92, 190, 68, p.r1, p.ink) + balloon(200, 150, 56, p.c1, p.ink), balloon(908, 190, 68, p.r2, p.ink) + balloon(800, 152, 56, p.acc, p.ink));
    const gift = (x, y, s, a, b) => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-70" y="0" width="140" height="110" rx="8" fill="${a}"/><rect x="-80" y="-28" width="160" height="36" rx="8" fill="${a}"/><rect x="-80" y="-28" width="160" height="36" rx="8" fill="#000" opacity=".1"/><rect x="-12" y="-28" width="24" height="138" fill="${b}"/><path d="M0-28C-60-84-84-40 0-28C84-40 60-84 0-28Z" fill="none" stroke="${b}" stroke-width="13"/></g>`;
    const bot = (k ? '' : conf(26, 330)) + gift(120, 290, 1, p.r1, p.acc) + gift(262, 322, .72, p.c1, '#fff') + gift(880, 290, 1, p.r2, p.c1) + gift(742, 322, .72, p.acc, p.r1)
      + `<g transform="translate(500 236)"><rect x="-104" y="84" width="208" height="86" rx="14" fill="${p.r2}"/><rect x="-74" y="16" width="148" height="74" rx="12" fill="#fff"/><path d="M-104 100q17 34 35 0t35 0 34 0 35 0 35 0 34 0v-4a12 12 0 0 0-12-12H-92a12 12 0 0 0-12 12zM-74 34q18 30 37 0t37 0 37 0 37 0V28a12 12 0 0 0-12-12H-62a12 12 0 0 0-12 12z" fill="${p.r1}"/>${[-40, 0, 40].map((x, i) => `<rect x="${x - 5}" y="-28" width="10" height="44" rx="3" fill="${cs[i + 2]}"/><path d="M${x}-58c14 16 10 28 0 28s-14-12 0-28z" fill="${p.acc}"/>`).join('')}</g>`;
    return [T(430, top), B(410, bot)];
  },
};

/* ───── Font per gaya ───── */
const F = {
  script: { name: "'Great Vibes'", body: "'Cormorant Garamond'", title: "'Cormorant Garamond'", ns: 1, bs: 1 },
  deco: { name: "'Cinzel'", body: "'Cormorant Garamond'", title: "'Cinzel'", ns: .66, bs: 1 },
  adat: { name: "'Great Vibes'", body: "'Cormorant Garamond'", title: "'Cinzel'", ns: 1, bs: 1 },
  ceria: { name: "'Fredoka'", body: "'Jost'", title: "'Fredoka'", ns: .82, bs: .84 },
  modern: { name: "'Cormorant Garamond'", body: "'Jost'", title: "'Jost'", ns: .86, bs: .82 },
};

/* ───── Daftar tema. pad = ruang kosong [atas, samping, bawah] dalam % lebar kartu ───── */
export const THEMES = [
  { id: 'daun', nama: 'Daun Sage', cocok: ['nikah', 'aqiqah', 'syukuran'], font: F.script, pad: [21, 14, 21], pad2: [14, 9, 14], drift: 'daun', warna: [
    { n: 'Sage', bg: '#fbfcf8', bg2: '#eef3ea', ink: '#2f4034', acc: '#b08d45', c1: '#6f8f74', c2: '#93ad92', c3: '#b9cdb6' },
    { n: 'Zaitun tua', bg: '#23301f', bg2: '#1a2417', ink: '#f3efdf', acc: '#d9b967', c1: '#6d8450', c2: '#8ea36b', c3: '#4e643a', dark: 1 },
    { n: 'Kayu manis', bg: '#fdf9f5', bg2: '#f5e9de', ink: '#4a2e22', acc: '#b5673c', c1: '#a9714f', c2: '#c99c79', c3: '#e0c3a8' }] },
  { id: 'mawar', nama: 'Mawar', cocok: ['nikah', 'aqiqah', 'ultah'], font: F.script, pad: [25, 13, 25], pad2: [15, 8, 15], drift: 'kelopak', warna: [
    { n: 'Merah muda', bg: '#fffafa', bg2: '#fdeef0', ink: '#4c2a35', acc: '#b7657a', c1: '#7f9b7e', c2: '#a7bd9f', r1: '#f3c3cc', r2: '#eaa5b3', r3: '#b9586f', r4: '#fbe3e6' },
    { n: 'Merah marun', bg: '#fffaf7', bg2: '#f8ebe6', ink: '#3f1219', acc: '#9c1f33', c1: '#4f6b4c', c2: '#7d9770', r1: '#b32a40', r2: '#962036', r3: '#5c0f1f', r4: '#d9566a' },
    { n: 'Ungu lilac', bg: '#fdfbff', bg2: '#f1eafa', ink: '#3b2a52', acc: '#8a63b0', c1: '#7d9a86', c2: '#a5bda9', r1: '#d7c0ec', r2: '#bfa0de', r3: '#7a51a3', r4: '#ece0f7' }] },
  { id: 'deco', nama: 'Emas Mewah', cocok: ['nikah', 'syukuran', 'ultah'], font: F.deco, pad: [25, 13, 25], pad2: [23, 9, 23], drift: 'kilau', warna: [
    { n: 'Hitam emas', bg: '#14120f', bg2: '#201c16', ink: '#f6ecd4', acc: '#d8b25a', dark: 1 },
    { n: 'Marun emas', bg: '#4a0f1e', bg2: '#350914', ink: '#fbeedb', acc: '#e0b765', dark: 1 },
    { n: 'Putih emas', bg: '#fffefb', bg2: '#f7f1e3', ink: '#3a2f1a', acc: '#b98f35' }] },
  { id: 'songket', nama: 'Songket Palembang', cocok: ['nikah', 'sunat', 'syukuran'], font: F.adat, pad: [37, 12, 37], pad2: [29, 7, 29], drift: 'kilau', warna: [
    { n: 'Merah', bg: '#fffaf0', bg2: '#fbeed6', ink: '#4a0d18', acc: '#d3a03a', c1: '#8c1226' },
    { n: 'Hijau zamrud', bg: '#fdfbf2', bg2: '#eef3df', ink: '#0f3a2c', acc: '#cfa143', c1: '#0f5a43' },
    { n: 'Malam emas', bg: '#3a0a18', bg2: '#260610', ink: '#fdebc8', acc: '#e3b552', c1: '#6b1026', dark: 1 }] },
  { id: 'batik', nama: 'Batik Kawung', cocok: ['nikah', 'sunat', 'syukuran'], font: F.adat, pad: [31, 13, 31], pad2: [24, 8, 24], drift: 'kelopak', warna: [
    { n: 'Sogan', bg: '#fffaf1', bg2: '#f7ead5', ink: '#3f2411', acc: '#c98f3c', c1: '#54301a', c2: '#e9d0a4' },
    { n: 'Hijau lumut', bg: '#fbfbf3', bg2: '#edf0dc', ink: '#2a3319', acc: '#b89a3e', c1: '#3e4d26', c2: '#dfe0b5' },
    { n: 'Merah bata', bg: '#fff9f5', bg2: '#f9e6da', ink: '#4b1a10', acc: '#d29a45', c1: '#7f2a1a', c2: '#f0cfa8' }] },
  { id: 'islami', nama: 'Mihrab Islami', cocok: ['nikah', 'sunat', 'aqiqah', 'syukuran'], font: F.adat, pad: [36, 16, 17], pad2: [23,12,12.5], drift: 'kilau', warna: [
    { n: 'Hijau', bg: '#fdfcf6', bg2: '#f3f1e2', ink: '#143c2f', acc: '#c29a45', c1: '#14503c', c3: '#fff0b8' },
    { n: 'Marun', bg: '#fffaf5', bg2: '#f8ece1', ink: '#48131f', acc: '#c9a052', c1: '#6d1a2d', c3: '#ffe9b3' },
    { n: 'Tosca', bg: '#fafdfb', bg2: '#e6f3ef', ink: '#0f4744', acc: '#bf9a4b', c1: '#1d736c', c3: '#fff3c4' }] },
  { id: 'malam', nama: 'Malam Lentera', cocok: ['sunat', 'aqiqah', 'nikah', 'syukuran'], font: F.adat, pad: [33, 12, 34], pad2: [13, 8, 34], drift: 'kilau', warna: [
    { n: 'Ungu malam', bg: '#2a1646', bg2: '#4a2468', ink: '#fdf1d6', acc: '#f2c25b', c1: '#160a29', c2: '#5d3a86', c3: '#fff2c2', dark: 1 },
    { n: 'Hijau malam', bg: '#0c2f28', bg2: '#17503f', ink: '#fbf3da', acc: '#ecc163', c1: '#061c18', c2: '#2a6b58', c3: '#fff3c6', dark: 1 },
    { n: 'Senja', bg: '#5a1f3d', bg2: '#c8604a', ink: '#fff4e2', acc: '#ffd37a', c1: '#33101f', c2: '#8d3c55', c3: '#fff0c4', dark: 1 }] },
  { id: 'minimal', nama: 'Minimalis', cocok: ['nikah', 'aqiqah', 'syukuran', 'ultah'], font: F.modern, pad: [15, 13, 15], pad2: [12, 10, 12], drift: 'daun', warna: [
    { n: 'Putih hijau', bg: '#ffffff', bg2: '#f7f9f6', ink: '#22302a', acc: '#8fa08f', c1: '#7a9480', c2: '#a9bda9' },
    { n: 'Mocha', bg: '#f6f0ea', bg2: '#ece1d6', ink: '#3d2c22', acc: '#a5836a', c1: '#a5836a', c2: '#c8ad97' },
    { n: 'Arang', bg: '#25262a', bg2: '#1c1d20', ink: '#f2efe9', acc: '#c5b08c', c1: '#8b8f84', c2: '#b4b8aa', dark: 1 }] },
  { id: 'tropis', nama: 'Tropis', cocok: ['nikah', 'ultah', 'syukuran'], font: F.script, pad: [26, 13, 26], pad2: [16, 8, 16], drift: 'kelopak', warna: [
    { n: 'Kamboja', bg: '#fffdf8', bg2: '#f3f7ea', ink: '#1f3d2c', acc: '#eab13d', c1: '#2f7350', c2: '#4d9468', c3: '#7cb58a', r1: '#fff4e6', r2: '#ffd9c7' },
    { n: 'Kembang sepatu', bg: '#fffaf6', bg2: '#fdeee4', ink: '#4a1f24', acc: '#f6b73c', c1: '#39704e', c2: '#5e9369', c3: '#8db58e', r1: '#e8505b', r2: '#f58a7c' },
    { n: 'Malam tropis', bg: '#0f2a22', bg2: '#0a1d18', ink: '#fbf2dd', acc: '#f0c15a', c1: '#2c6b4f', c2: '#41876a', c3: '#1f5440', r1: '#f7a8a0', r2: '#ffe3cf', dark: 1 }] },
  { id: 'roket', nama: 'Roket Angkasa', cocok: ['sunat', 'ultah', 'aqiqah'], font: F.ceria, pad: [40, 10, 34], pad2: [21, 8, 33], drift: 'bintang', warna: [
    { n: 'Ungu', bg: '#4b2a8c', bg2: '#8a5bd0', ink: '#ffffff', acc: '#ffc93c', c1: '#36206b', c2: '#7ad3e8', c3: '#fdf0c0', r1: '#ff6b5e', r2: '#ff9f68', dark: 1 },
    { n: 'Tosca', bg: '#0f5f63', bg2: '#27a39a', ink: '#ffffff', acc: '#ffd24a', c1: '#0a4346', c2: '#bff3ea', c3: '#fff3c4', r1: '#ff7058', r2: '#ffb05c', dark: 1 },
    { n: 'Jingga senja', bg: '#a8324e', bg2: '#f48a4e', ink: '#ffffff', acc: '#ffe066', c1: '#6f1c36', c2: '#ffd9ae', c3: '#fff0c9', r1: '#5b2a86', r2: '#ffc15e', dark: 1 }] },
  { id: 'kebun', nama: 'Layangan & Balon Udara', cocok: ['sunat', 'ultah', 'aqiqah'], font: F.ceria, pad: [38, 10, 35], pad2: [22, 8, 32], drift: 'bintang', warna: [
    { n: 'Pagi cerah', bg: '#d8f1ec', bg2: '#fdf8e4', ink: '#24473b', acc: '#f8b93b', c1: '#3f8f5b', c2: '#74b85f', c3: '#a9d489', r1: '#f0655a', r2: '#ff9b54' },
    { n: 'Merah jambu', bg: '#ffe3ea', bg2: '#fff7ea', ink: '#5a2740', acc: '#ffc04d', c1: '#5aa07a', c2: '#8cc593', c3: '#bfe0b0', r1: '#e9578a', r2: '#a97be0' },
    { n: 'Kuning mentari', bg: '#fff0bf', bg2: '#fffaf0', ink: '#4d3512', acc: '#ff9f2e', c1: '#4a9264', c2: '#83bd62', c3: '#bcd97f', r1: '#e8574a', r2: '#2aa198' }] },
  { id: 'balon', nama: 'Pesta Balon', cocok: ['ultah', 'aqiqah', 'sunat'], font: F.ceria, pad: [38, 10, 37], pad2: [19, 8, 34], drift: 'bintang', warna: [
    { n: 'Permen', bg: '#fffafc', bg2: '#ffeef5', ink: '#4a2545', acc: '#ffc145', c1: '#5cc8b8', c2: '#b79bf0', r1: '#ff6f91', r2: '#ff9e6d' },
    { n: 'Mint', bg: '#f7fffb', bg2: '#e2f7ee', ink: '#1d4a3f', acc: '#f9c74f', c1: '#43aa8b', c2: '#90be6d', r1: '#f3722c', r2: '#f28482' },
    { n: 'Malam pesta', bg: '#2b1240', bg2: '#4d1f63', ink: '#fff5e6', acc: '#ffd166', c1: '#06d6a0', c2: '#b892ff', r1: '#ff5d8f', r2: '#ff924c', dark: 1 }] },
];

export const themeOf = (id) => THEMES.find(t => t.id === id) || THEMES[0];
export const paletteOf = (d) => { const t = themeOf(d.tema); return t.warna[d.warna] || t.warna[0]; };
// Kembalikan [svgAtas, svgBawah]; hanya memakai data tema milik kita (aman untuk innerHTML)
export const ornament = (d, kecil) => { uid++; return draw[themeOf(d.tema).id](paletteOf(d), kecil); };

export const themeVars = (d) => {
  const t = themeOf(d.tema), p = paletteOf(d);
  return { '--bg': p.bg, '--bg2': p.bg2, '--ink': p.ink, '--acc': p.acc, '--on': p.dark ? p.bg : '#fff',
    '--pt': t.pad[0], '--px': t.pad[1], '--pb': t.pad[2], '--pt2': t.pad2[0], '--px2': t.pad2[1], '--pb2': t.pad2[2], '--fn': t.font.name, '--fb': t.font.body, '--ft': t.font.title, '--ns': t.font.ns, '--bs': t.font.bs };
};
