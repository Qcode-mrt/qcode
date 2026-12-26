// Bentuk dasar ornamen (SVG): daun, bunga, bintang, awan, dan kawan-kawan. Dipakai semua tema.

export const r1 = (n) => Math.round(n * 10) / 10;
export const rad = (d) => d * Math.PI / 180;
// Acak yang hasilnya selalu sama (supaya desain tidak berubah tiap digambar ulang)
export const rng = (seed) => () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
export const range = (n) => Array.from({ length: n }, (_, i) => i);

/* ───── Bentuk dasar ───── */
export const leaf = (x, y, len, w, ang, fill, vein = 'rgb(255 255 255 / .35)') =>
  `<g transform="translate(${r1(x)} ${r1(y)}) rotate(${r1(ang)})"><path d="M0 0C${r1(w)} ${r1(-len * .28)} ${r1(w * .75)} ${r1(-len * .78)} 0 ${r1(-len)}C${r1(-w * .75)} ${r1(-len * .78)} ${r1(-w)} ${r1(-len * .28)} 0 0Z" fill="${fill}"/><path d="M0 ${r1(-len * .06)}V${r1(-len * .86)}" stroke="${vein}" stroke-width="1.6" fill="none"/></g>`;

// Tangkai berdaun: ang 0 = ke atas, bend = lengkungan
export const sprig = (x, y, ang, len, n, leafLen, fills, { bend = 40, w = .3, spread = 52, stem = fills[0] } = {}) => {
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
export const rose = (x, y, r, [c1, c2, c3], rot = 0) => {
  let s = `<g transform="translate(${x} ${y}) rotate(${rot})">`;
  [[7, .60, .50, c1], [6, .42, .42, c2], [5, .25, .33, c1], [3, .11, .23, c3]].forEach(([n, dist, size, col], k) => range(n).forEach(i => {
    const a = i / n * Math.PI * 2 + k * .5;
    s += `<circle cx="${r1(Math.cos(a) * r * dist)}" cy="${r1(Math.sin(a) * r * dist)}" r="${r1(r * size)}" fill="${col}" stroke="${c3}" stroke-opacity=".32" stroke-width="1.6"/>`;
  }));
  return s + `<path d="M${r1(-r * .1)} ${r1(r * .02)}a${r1(r * .1)} ${r1(r * .1)} 0 1 1 ${r1(r * .16)} ${r1(r * .08)}" stroke="${c3}" stroke-width="2.4" fill="none" stroke-linecap="round"/></g>`;
};
// Bunga lima kelopak (kamboja / kembang sepatu)
export const bloom = (x, y, r, fill, core, rot = 0) => `<g transform="translate(${x} ${y}) rotate(${rot})">${range(5).map(i => `<path transform="rotate(${i * 72})" d="M0 0C${r1(r * .55)} ${r1(-r * .25)} ${r1(r * .5)} ${r1(-r)} 0 ${r1(-r)}C${r1(-r * .42)} ${r1(-r * .95)} ${r1(-r * .3)} ${r1(-r * .3)} 0 0Z" fill="${fill}" stroke="${core}" stroke-opacity=".3" stroke-width="1.5"/>`).join('')}<circle r="${r1(r * .2)}" fill="${core}"/></g>`;
export const star = (x, y, r, fill, n = 5, inner = .45, rot = 0) => `<polygon points="${range(n * 2).map(i => { const a = i * Math.PI / n - Math.PI / 2 + rad(rot), q = i % 2 ? r * inner : r; return `${r1(x + Math.cos(a) * q)},${r1(y + Math.sin(a) * q)}`; }).join(' ')}" fill="${fill}"/>`;
export const spark = (x, y, r, fill) => star(x, y, r, fill, 4, .22);
export const cloud = (x, y, s, fill, op = 1) => `<g transform="translate(${x} ${y}) scale(${s})" fill="${fill}" opacity="${op}"><circle cx="0" cy="0" r="46"/><circle cx="56" cy="-22" r="60"/><circle cx="118" cy="2" r="44"/><rect x="-46" y="0" width="208" height="46" rx="23"/></g>`;
export const balloon = (x, y, r, fill, string) => `<g><path d="M${x} ${r1(y + r * 1.22)}q-14 ${r1(r * .8)} 4 ${r1(r * 1.5)}t-4 ${r1(r * 1.3)}" stroke="${string}" stroke-width="2.5" fill="none"/><path d="M${x} ${r1(y + r * 1.2)}l-9 15h18z" fill="${fill}"/><path d="M${x} ${r1(y + r * 1.22)}C${r1(x - r * .65)} ${r1(y + r * .85)} ${x - r} ${r1(y + r * .4)} ${x - r} ${r1(y - r * .05)}A${r} ${r} 0 0 1 ${x + r} ${r1(y - r * .05)}C${x + r} ${r1(y + r * .4)} ${r1(x + r * .65)} ${r1(y + r * .85)} ${x} ${r1(y + r * 1.22)}Z" fill="${fill}"/><ellipse cx="${r1(x - r * .38)}" cy="${r1(y - r * .42)}" rx="${r1(r * .15)}" ry="${r1(r * .28)}" transform="rotate(28 ${r1(x - r * .38)} ${r1(y - r * .42)})" fill="#fff" opacity=".5"/></g>`;
export const lantern = (x, len, s, c, glow) => `<g transform="translate(${x} 0)"><path d="M0 0V${len}" stroke="${c}" stroke-width="2.5"/><g transform="translate(0 ${len}) scale(${s})"><path d="M-14 0h28l12 20h-52z" fill="${c}"/><path d="M-26 20h52l8 52-22 34h-24l-22-34z" fill="${glow}" stroke="${c}" stroke-width="4"/><path d="M0 20v86M-15 20l-4 52 8 34M15 20l4 52-8 34" stroke="${c}" stroke-width="2.6" fill="none"/><path d="M-14 106h28l-5 14h-18z" fill="${c}"/><circle cy="-6" r="7" fill="none" stroke="${c}" stroke-width="3.5"/></g></g>`;

export const svg = (h, body, pos) => `<svg class="or or-${pos}" viewBox="0 0 1000 ${h}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" preserveAspectRatio="xMidYM${pos === 't' ? 'in' : 'ax'} meet">${body}</svg>`;
export const T = (h, b) => svg(h, b, 't'), B = (h, b) => svg(h, b, 'b');
export const flip = (h, b) => `<g transform="translate(1000 ${h}) rotate(180)">${b}</g>`;

// Versi kecil untuk kartu yang isinya padat: rangkaian diperkecil ke arah sudutnya
export const susut = (k, kiri, kanan = '') => k ? `<g transform="scale(${k})">${kiri}</g><g transform="translate(${r1(1000 - 1000 * k)} 0) scale(${k})">${kanan}</g>` : kiri + kanan;

