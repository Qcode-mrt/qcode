// Huruf satu goresan untuk menebalkan. Garis atas y=0, tengah y=50, dasar y=100, ekor y=140.
const V = 'M8 0V100', PERUT = 'M50 62C40 44 5 46 5 75C5 104 40 106 50 88';
const G = {
  A: [80, 'M40 0L6 100', 'M40 0L74 100', 'M18 64H62'], B: [66, V, 'M8 0H34A23.500 23.500 0 0 1 34 47H8', 'M8 47H34A26.500 26.500 0 0 1 34 100H8'], C: [80, 'M76 22A40 50 0 1 0 76 78'], D: [76, V, 'M8 0H26C88 0 88 100 26 100H8'], E: [62, V, 'M8 0H56', 'M8 48H48', 'M8 100H56'], F: [60, V, 'M8 0H56', 'M8 48H46'],
  G: [86, 'M76 20A40 50 0 1 0 82 58H54'], H: [76, V, 'M68 0V100', 'M8 48H68'], I: [20, 'M10 0V100'], J: [52, 'M44 0V72C44 110 6 110 6 78'], K: [66, V, 'M60 0L8 60', 'M27 40L62 100'], L: [58, 'M8 0V100H54'], M: [92, V, 'M8 0L46 66L84 0', 'M84 0V100'], N: [78, V, 'M8 0L70 100', 'M70 0V100'],
  O: [90, 'M45 0A40 50 0 0 0 45 100A40 50 0 0 0 45 0'], P: [66, V, 'M8 0H34A26 26 0 0 1 34 52H8'], Q: [92, 'M45 0A40 50 0 0 0 45 100A40 50 0 0 0 45 0', 'M56 72L86 104'], R: [68, V, 'M8 0H34A26 26 0 0 1 34 52H8', 'M32 52L62 100'], S: [64, 'M57 17C46 -6 7 -5 7 25C7 53 59 46 59 74C59 107 12 106 4 82'], T: [76, 'M38 0V100', 'M4 0H72'],
  U: [76, 'M8 0V64C8 112 68 112 68 64V0'], V: [76, 'M4 0L38 100L72 0'], W: [102, 'M4 0L27 100L51 22L75 100L98 0'], X: [72, 'M6 0L66 100', 'M66 0L6 100'], Y: [72, 'M6 0L36 50', 'M66 0L36 50V100'], Z: [70, 'M6 0H64L6 100H64'],
  a: [58, PERUT, 'M50 50V100'], b: [58, V, 'M8 62C18 44 53 46 53 75C53 104 18 106 8 88'], c: [54, 'M49 61C37 42 6 47 6 75C6 103 37 108 49 89'], d: [58, PERUT, 'M50 0V100'], e: [58, 'M6 74H52C52 40 6 41 6 75C6 105 40 107 51 90'], f: [42, 'M38 9C31 -4 18 0 18 18V100', 'M4 50H34'], g: [58, PERUT, 'M50 50V118C50 147 14 146 8 128'],
  h: [58, V, 'M8 70C16 44 50 42 50 70V100'], i: [20, 'M10 50V100', '.10 27'], j: [32, 'M24 50V120C24 141 8 142 2 133', '.24 27'], k: [52, V, 'M45 50L8 82', 'M24 69L47 100'], l: [20, 'M10 0V100'], m: [86, 'M8 50V100', 'M8 68C14 44 43 44 43 68V100', 'M43 68C49 44 78 44 78 68V100'], n: [58, 'M8 50V100', 'M8 70C16 44 50 42 50 70V100'],
  o: [58, 'M29 50A24 25 0 0 0 29 100A24 25 0 0 0 29 50'], p: [58, 'M8 50V140', 'M8 62C18 44 53 46 53 75C53 104 18 106 8 88'], q: [58, PERUT, 'M50 50V140'], r: [42, 'M8 50V100', 'M8 70C12 52 26 45 39 54'], s: [46, 'M41 59C33 45 7 46 7 63C7 78 42 71 42 87C42 105 11 105 4 90'], t: [42, 'M18 16V84C18 100 30 103 39 96', 'M4 50H36'],
  u: [58, 'M8 50V80C8 107 50 107 50 80V50', 'M50 50V100'], v: [52, 'M5 50L26 100L47 50'], w: [76, 'M5 50L21 100L38 58L55 100L71 50'], x: [50, 'M5 50L45 100', 'M45 50L5 100'], y: [54, 'M5 50L28 100', 'M50 50L17 140'], z: [50, 'M6 50H44L6 100H44'],
  0: [60, 'M30 0A25 50 0 0 0 30 100A25 50 0 0 0 30 0'], 1: [36, 'M6 22L26 0V100'], 2: [62, 'M6 24C10 -8 55 -8 54 27C53 54 20 74 4 100H58'], 3: [60, 'M6 14C18 -8 51 -4 50 23C49 42 34 48 22 48C42 48 56 55 55 75C53 107 14 106 4 86'], 4: [66, 'M40 0L4 68H62', 'M46 38V100'], 5: [60, 'M12 0L8 45C26 31 56 40 55 70C54 105 16 108 4 88', 'M12 0H52'],
  6: [62, 'M48 3C20 14 6 44 6 70C6 110 56 110 56 70C56 38 16 38 7 62'], 7: [60, 'M4 0H56L22 100'], 8: [62, 'M51 18C46 -6 8 -6 8 22C8 48 56 46 56 76C56 108 5 108 5 76C5 46 52 48 51 18'], 9: [60, 'M53 32C52 -10 6 -10 6 28C6 64 48 62 53 32C54 66 42 90 22 100'],
  '-': [44, 'M8 62H36'], "'": [18, 'M9 0V18'], '.': [18, '.9 98'], '+': [60, 'M30 24V84', 'M4 54H56'], '=': [60, 'M4 40H56', 'M4 66H56'],
};
const SELA = 16, r1 = (x) => Math.round(x * 100) / 100;
export const adaHuruf = (t) => [...t].every((x) => x === ' ' || G[x]);
export const lebarKata = (t) => [...t].reduce((n, x) => n + (x === ' ' ? 40 : (G[x]?.[0] || 0) + SELA), -SELA);
const goresan = (h, x0) => h.slice(1).map((s) => s[0] === '.' ? `<circle cx="${x0 + +s.slice(1).split(' ')[0]}" cy="${s.split(' ')[1]}" r="6.500" class="tk"/>` : `<path d="${s}" transform="translate(${x0} 0)"/>`).join('');
/** Tulisan titik-titik. s = tinggi huruf besar dalam px. */
export function titik(t, x, y, s, { warna = '#8b8b8b', tebal = 4.2, jarak = 9 } = {}) {
  const k = s / 100; let n = 0, o = ''; for (const c of t) { if (c === ' ') { n += 40; continue; } if (!G[c]) continue; o += goresan(G[c], n); n += G[c][0] + SELA; }
  return `<g transform="translate(${r1(x)} ${r1(y)}) scale(${r1(k * 100) / 100})" fill="none" stroke="${warna}" stroke-width="${r1(tebal / k)}" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="0.1 ${r1(jarak / k)}">${o.replaceAll('class="tk"', `fill="${warna}" stroke="none"`)}</g>`;
}
/** Huruf besar berongga: anak menelusuri bagian dalamnya, mulai dari lingkaran bernomor. */
export function rongga(c, x, y, s) {
  const k = s / 100, h = G[c], o = goresan(h, 0), g = (w, z, ex = '') => `<g fill="none" stroke="${w}" stroke-width="${z}" stroke-linecap="round" stroke-linejoin="round" ${ex}>${o.replace('r="6.500" class="tk"', ex ? 'r="2.500" fill="#8b8b8b" stroke="none"' : 'r="1"')}</g>`, dekat = [];
  const mulai = h.slice(1).map((d, i) => { if (d[0] === '.') return ''; let [a, b] = d.slice(1).match(/-?[\d.]+/g).map(Number); while (dekat.some(([p, q]) => Math.hypot(p - a, q - b) < 13)) { b += /[VL]/.test(d) && !/H/.test(d) ? 13 : 0; a += /H|C|A/.test(d) ? 13 : 0; if (!/[VLHCA]/.test(d)) break; } dekat.push([a, b]); return `<circle cx="${a}" cy="${b}" r="5.600" fill="#1a1a1a"/><text x="${a}" y="${b + 2.900}" font-family="Fredoka" font-weight="600" font-size="8.500" fill="#fff" text-anchor="middle">${i + 1}</text>`; }).join('');
  return `<g transform="translate(${r1(x)} ${r1(y)}) scale(${r1(k)})">${g('#1a1a1a', 20)}${g('#fff', 17.4)}${g('#8b8b8b', 1.8, 'stroke-dasharray="0.1 5"')}${mulai}</g>`;
}
export const lebarHuruf = (c) => G[c][0];
