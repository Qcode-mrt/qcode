// Pemandangan berkabut berlapis, bingkai emas berbunga, dan rangkaian bunga untuk tema "Taman Berkabut".
// Semua digambar dengan kode (SVG) buatan sendiri.
import { r1, rng, range, rad, leaf, sprig, rose } from './bentuk.js';

let uid = 0;
const id = () => `p${++uid}`;
const taruh = (x, y, s, b, rot = 0) => `<g transform="translate(${r1(x)} ${r1(y)}) rotate(${r1(rot)}) scale(${s})">${b}</g>`;
const turun = (i, a, b, y2 = 1) => `<linearGradient id="${i}" x1="0" y1="0" x2="0" y2="${y2}"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;

/* ───── Lapisan pemandangan (1400 × 800) ───── */
const gunung = (titik, dasar = 800) => { let s = `M-20 ${dasar}V${titik[0][1]}`; for (let i = 0; i < titik.length - 1; i++) { const [x, y] = titik[i], [a, b] = titik[i + 1], m = (x + a) / 2; s += `C${r1(m)} ${y} ${r1(m)} ${b} ${a} ${b}`; } return `${s}V${dasar}Z`; };
// Rimbun: deretan bulatan yang puncaknya naik turun
const rimbun = (seed, y, naik, r) => { const a = rng(seed); let s = '', x = -40; while (x < 1460) { const q = r * (.75 + a() * .6), t = y - naik * (.5 + .5 * Math.sin(x / 190 + seed)) - a() * r * .4; s += `M${r1(x - q)} ${r1(t)}a${r1(q)} ${r1(q)} 0 1 1 ${r1(q * 2)} 0V800H${r1(x - q)}Z`; x += q * 1.15; } return s; };
const semak = (seed, y, n, besar) => { const a = rng(seed), jalur = ['', '', '']; for (let i = 0; i < n; i++) { const cx = -30 + 1460 * (i + a() * .7) / n, cy = y + (a() - .5) * 46, m = 52; for (let j = 0; j < m; j++) { const sd = -Math.PI * (.02 + .96 * a()), d = besar * (.1 + .95 * Math.sqrt(a())), l = besar * (.2 + .16 * a()), x = cx + Math.cos(sd) * d, z = cy + Math.sin(sd) * d * .92, ux = Math.cos(sd + (a() - .5)), uy = Math.sin(sd + (a() - .5)), w = l * .36; jalur[j % 3] += `M${r1(x)} ${r1(z)}Q${r1(x + ux * l * .5 - uy * w)} ${r1(z + uy * l * .5 + ux * w)} ${r1(x + ux * l)} ${r1(z + uy * l)}Q${r1(x + ux * l * .5 + uy * w)} ${r1(z + uy * l * .5 - ux * w)} ${r1(x)} ${r1(z)}Z`; } } return jalur; };
const lapis = (p) => {
  const [k1, k2, k3, k4, k5] = p.k, putih = p.bg, g = range(5).map(id), isi = [
    [0, turun(g[0], k1, putih), `<path d="${gunung([[-20, 420], [150, 300], [330, 390], [560, 190], [790, 372], [1010, 270], [1230, 390], [1420, 310]])}" fill="url(#${g[0]})"/>`],
    [.25, turun(g[1], k2, putih), `<path d="${gunung([[-20, 350], [190, 460], [420, 330], [660, 470], [900, 380], [1130, 480], [1420, 360]])}" fill="url(#${g[1]})" opacity=".9"/>`],
    [.5, turun(g[2], k3, putih), `<path d="${rimbun(7, 520, 70, 46)}" fill="url(#${g[2]})" opacity=".85"/>`],
    [.8, turun(g[3], k4, putih), `<path d="${rimbun(23, 600, 90, 60)}" fill="url(#${g[3]})" opacity=".8"/>`],
    [1.2, turun(g[4], putih, putih), (() => { const s = semak(5, 668, 13, 112), w = [k5, k4, k2]; return s.map((d, i) => `<path d="${d}" fill="${w[i]}" opacity="${[.62, .7, .95][i]}"/>`).join('') + `<path d="${rimbun(41, 762, 14, 40)}" fill="url(#${g[4]})" opacity=".92"/>`; })()],
  ]; return isi;
};
const satuSvg = (def, isi, cls = '') => `<svg class="${cls}" viewBox="0 0 1400 800" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><defs>${def}</defs>${isi}</svg>`;
/** Untuk halaman online: tiap lapisan elemen sendiri supaya bisa bergerak beda kecepatan. */
export const pemandangan = (p) => `<div class="pmd" aria-hidden="true"><i class="pmd-sr"></i>${lapis(p).map(([d, def, isi]) => `<div class="pmd-l" data-d="${d}">${satuSvg(def, isi)}</div>`).join('')}<i class="pmd-kb"></i><i class="pmd-kb dua"></i><i class="pmd-sj"></i></div>`;

/* ───── Bunga ───── */
const anggrek = (x, y, r, c, inti, rot = 0) => taruh(x, y, r / 100, [0, 128, 232].map((a) => `<path transform="rotate(${a})" d="M0 0C34-26 36-84 0-100C-36-84-34-26 0 0Z" fill="${c}" stroke="${inti}" stroke-opacity=".28" stroke-width="2"/>`).join('') + [66, -66].map((a) => `<path transform="rotate(${a})" d="M0 4C52-10 74-74 34-98C10-110-10-110-34-98C-74-74-52-10 0 4Z" fill="${c}" stroke="${inti}" stroke-opacity=".32" stroke-width="2"/><path transform="rotate(${a})" d="M0-14V-70M0-20L-16-62M0-20L16-62" stroke="${inti}" stroke-opacity=".22" stroke-width="2.500" fill="none"/>`).join('') + `<path d="M0-6C20-4 26 14 14 26C8 40-8 40-14 26C-26 14-20-4 0-6Z" fill="${inti}"/><circle cy="4" r="8" fill="#fff" opacity=".75"/>`, rot);
const dahlia = (x, y, r, [a, b, c], rot = 0) => taruh(x, y, r / 100, [[16, 100, 24, c], [16, 88, 22, b], [13, 70, 20, a], [10, 50, 16, b], [7, 30, 12, a]].map(([n, l, w, f], k) => range(n).map((i) => `<path transform="rotate(${r1(i * 360 / n + k * 9)})" d="M0 0C${w}${-l * .35} ${w * .8}${-l * .8} 0${-l}C${-w * .8}${-l * .8} ${-w}${-l * .35} 0 0Z" fill="${f}" stroke="${c}" stroke-opacity=".3" stroke-width="1.500"/>`).join('')).join('') + `<circle r="9" fill="${c}"/>`, rot);
const emasRanting = (x, y, len, ang, e, muda) => taruh(x, y, 1, `<path d="M0 0Q${r1(len * .16)} ${r1(-len * .5)} 0 ${-len}" stroke="${e}" stroke-width="3.500" fill="none"/>` + range(9).map((i) => { const t = -len * (.22 + i * .088), s = i % 2 ? 1 : -1, q = 15 - i * .8, dx = len * .16 * 4 * (-t / len) * (1 + t / len) * .5; return `<path d="M${r1(dx)} ${r1(t)}q${s * 9} -4 ${s * 15} -13" stroke="${e}" stroke-width="2.500" fill="none"/><ellipse cx="${r1(dx + s * 19)}" cy="${r1(t - 20)}" rx="${r1(q * .5)}" ry="${r1(q * .8)}" transform="rotate(${s * 32} ${r1(dx + s * 19)} ${r1(t - 20)})" fill="${i % 3 ? e : muda}"/>`; }).join(''), ang);
const kayuPutih = (x, y, len, ang, a, b, bend = 30) => sprig(x, y, ang, len, 8, len * .2, [a, b], { bend, w: .46, spread: 62, stem: a });
const MUDA = '#ecd193';
/** Buket: dahlia besar, anggrek krem, mawar kecil, daun, dan ranting emas. Pusat di 0,0. */
export const buket = (p) => {
  const R = [p.r1, p.r2, p.r3], K = ['#fffdf5', p.r4, p.acc];
  return kayuPutih(0, 0, 250, -128, p.c1, p.c2, 20) + kayuPutih(0, 0, 230, 38, p.c2, p.c1, -30) + kayuPutih(0, 0, 210, 128, p.c1, p.c2, 26) + kayuPutih(0, 0, 200, -42, p.c2, p.c1, -20)
    + emasRanting(-40, -20, 235, -94, p.acc, MUDA) + emasRanting(30, 30, 235, 156, p.acc, MUDA) + emasRanting(20, -50, 170, 8, p.acc, MUDA)
    + leaf(-30, 40, 150, 38, -150, p.c1) + leaf(40, 40, 140, 36, 110, p.c2) + leaf(10, -30, 130, 34, 60, p.c1)
    + dahlia(52, -46, 92, R, 8) + rose(66, 74, 62, R, 30) + rose(-70, -56, 48, K, 12) + anggrek(-34, 22, 64, p.r4, p.acc, -12) + anggrek(28, 128, 46, p.r4, p.acc, 24) + anggrek(-112, -4, 42, p.r4, p.acc, -34) + rose(134, 18, 34, K, 50);
};
/** Taman di tepi bawah: simetris kiri dan kanan. */
export const taman = (p, h) => {
  const R = [p.r1, p.r2, p.r3], K = ['#fffdf5', p.r4, p.acc], y = h;
  const kiri = emasRanting(70, y - 90, 230, -8, p.acc, MUDA) + emasRanting(250, y - 60, 190, 14, p.acc, MUDA) + kayuPutih(150, y - 40, 260, -4, p.c1, p.c2, 26) + kayuPutih(20, y - 60, 280, 10, p.c2, p.c1, -20) + kayuPutih(330, y - 20, 190, 22, p.c1, p.c2, 20) + kayuPutih(430, y - 10, 130, 38, p.c2, p.c1, 14)
    + leaf(210, y - 40, 150, 40, 18, p.c1) + leaf(300, y - 20, 130, 36, 46, p.c2) + leaf(110, y - 80, 140, 38, -20, p.c2) + leaf(400, y, 110, 30, 62, p.c1)
    + anggrek(38, y - 176, 58, p.r4, p.acc, -14) + anggrek(214, y - 136, 54, p.r4, p.acc, 12) + rose(290, y - 58, 60, K, 20) + dahlia(120, y - 78, 106, R, 6) + rose(6, y - 40, 78, K, 60) + anggrek(222, y - 30, 48, p.r4, p.acc, -20) + dahlia(384, y - 26, 56, R, 20) + rose(454, y - 12, 34, K, 10);
  return `${kiri}<g transform="translate(1000 0) scale(-1 1)">${kiri}</g>`;
};
/** Pemandangan jadi satu gambar, untuk kartu cetak. */
export const lanskapCetak = (p, w, h) => { const L = lapis(p); return `<svg x="0" y="0" width="${w}" height="${h}" viewBox="0 0 1400 800" preserveAspectRatio="xMidYMax slice"><defs>${L.map((l) => l[1]).join('')}</defs>${L.map((l) => l[2]).join('')}</svg>`; };

/* ───── Bingkai emas ───── */
const emas = (i, a) => `<linearGradient id="${i}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset=".25" stop-color="${MUDA}"/><stop offset=".5" stop-color="${a}"/><stop offset=".75" stop-color="#f6e5b8"/><stop offset="1" stop-color="${a}"/></linearGradient>`;
/** Bingkai lengkung 400 × 560 dengan dua buket yang menimpa sudutnya. */
export const bingkai = (p) => { const g = id(), lengkung = (m) => `M${m} ${560 - m}V200A${200 - m} ${200 - m} 0 0 1 ${400 - m} 200V${560 - m}Z`;
  return `<svg class="bk-s" viewBox="0 0 400 560" aria-hidden="true"><defs>${emas(g, p.acc)}</defs><path d="${lengkung(4)}" fill="none" stroke="url(#${g})" stroke-width="9"/><path d="${lengkung(16)}" fill="none" stroke="#fff" stroke-width="10"/><path d="${lengkung(16)}" fill="none" stroke="${p.acc}" stroke-width="2.500" stroke-dasharray=".1 7" stroke-linecap="round"/><path d="${lengkung(23)}" fill="none" stroke="url(#${g})" stroke-width="2"/>`
    + `<g fill="none" stroke="url(#${g})" stroke-width="4" stroke-linecap="round">${[1, -1].map((s) => `<path d="M200 0C${200 + s * 22}-34 ${200 + s * 66}-30 ${200 + s * 58}-6C${200 + s * 52} 8 ${200 + s * 36}-2 ${200 + s * 44}-10M200-4C${200 + s * 10}-26 ${200 + s * 26}-52 ${200 + s * 8}-56"/>`).join('')}</g><circle cx="200" cy="-8" r="7" fill="${p.acc}"/><path d="m200-74 6 14-6 10-6-10Z" fill="${p.acc}"/>`
    + `<g class="bk-b">${taruh(368, 74, .78, buket(p), 0)}</g><g class="bk-b dua">${taruh(30, 486, .78, buket(p), 184)}</g></svg>`; };
/** Medali inisial berkalung daun emas, untuk undangan tanpa foto. */
export const medali = (p) => { const g = id(); return `<svg class="md-s" viewBox="-200 -200 400 400" aria-hidden="true"><defs>${emas(g, p.acc)}</defs>${taruh(-104, 112, .62, buket(p), 200)}${taruh(108, -108, .62, buket(p))}<circle r="126" fill="#fffefb"/><circle r="126" fill="none" stroke="url(#${g})" stroke-width="6"/><circle r="112" fill="none" stroke="${p.acc}" stroke-width="2" stroke-dasharray=".1 7" stroke-linecap="round"/>${range(34).map((i) => { const a = i * 360 / 34 + 5; return a > 25 && a < 65 || a > 205 && a < 250 ? '' : `<g transform="rotate(${r1(a)}) translate(0 -134)">${leaf(0, 0, 34, 9, 62, p.acc, 'none')}${leaf(0, 0, 30, 8, 24, MUDA, 'none')}</g>`; }).join('')}</svg>`; };
