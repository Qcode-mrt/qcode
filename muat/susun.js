// Menyusun kotak di lantai atau di palet. Semua ukuran cm.
const EPS = 1e-6, lt = (a, b) => Math.floor(a / b + EPS);
function rata(L, W, a, b) { const k = lt(L, a), r = lt(W, b); return { n: k * r, isi: [{ k, r, a, b, x: 0, y: 0 }] }; }
/** Susunan kincir: empat blok berputar mengelilingi lubang kecil di tengah, seperti cara menata palet 120 x 100 di kontainer. */
function kincir(L, W, a, b, baik) {
  const ka = lt(L, a), rb = lt(W, b); if (ka * rb > 40 || ka < 1 || rb < 1) return baik;
  for (let k1 = 1; k1 <= ka; k1++) for (let r1 = 1; r1 <= rb; r1++) for (let k3 = 1; k3 <= ka; k3++) for (let r3 = 1; r3 <= rb; r3++) {
    if ((k1 + k3) * a > L + EPS && (r1 + r3) * b > W + EPS) continue; const k2 = lt(L - k1 * a, b), r2 = lt(W - r3 * b, a), k4 = lt(L - k3 * a, b), r4 = lt(W - r1 * b, a), n = k1 * r1 + k2 * r2 + k3 * r3 + k4 * r4; if (n <= baik.n) continue;
    if (L - k2 * b < k4 * b - EPS && r2 * a > W - r4 * a + EPS) continue;   // blok 2 dan 4 bertabrakan
    if (k2 * r2 && L - k2 * b < k1 * a - EPS) continue; if (k4 * r4 && W - r4 * a < r1 * b - EPS) continue;
    baik = { n, isi: [{ k: k1, r: r1, a, b, x: 0, y: 0 }, { k: k2, r: r2, a: b, b: a, x: L - k2 * b, y: 0 }, { k: k3, r: r3, a, b, x: L - k3 * a, y: W - r3 * b }, { k: k4, r: r4, a: b, b: a, x: 0, y: W - r4 * a }].filter((t) => t.k && t.r) };
  } return baik;
}
/** Isi bidang L x W dengan kotak a x b. Bidangnya boleh dibelah dua sampai beberapa kali supaya arah kotaknya bisa campur. */
function belah(L, W, a, b, dalam, putar) {
  const A = rata(L, W, a, b), B = putar ? rata(L, W, b, a) : A; let baik = B.n > A.n ? B : A; const batas = Math.floor(L * W / (a * b) + EPS); if (!putar || a === b || baik.n >= batas) return baik; baik = kincir(L, W, a, b, baik); if (!dalam || baik.n >= batas) return baik;
  const potong = (P) => { const s = new Set(); for (let i = 0; i * a <= P + EPS; i++) { s.add(Math.round(i * a * 1e4) / 1e4); const r = lt(P - i * a, b); for (const j of [1, r]) if (j > 0) s.add(Math.round((i * a + j * b) * 1e4) / 1e4); } for (let j = 1; j * b <= P + EPS; j++) s.add(Math.round(j * b * 1e4) / 1e4); return [...s].filter((x) => x > EPS && x < P - EPS).sort((x, y) => x - y); };
  const coba = (p, q, dx, dy) => { const n = p.n + q.n; if (n > baik.n) baik = { n, isi: [...p.isi, ...q.isi.map((t) => ({ ...t, x: t.x + dx, y: t.y + dy }))] }; };
  for (const c of potong(L)) { coba(belah(c, W, a, b, dalam - 1, putar), belah(L - c, W, a, b, dalam - 1, putar), c, 0); if (baik.n >= batas) return baik; }
  for (const c of potong(W)) { coba(belah(L, c, a, b, dalam - 1, putar), belah(L, W - c, a, b, dalam - 1, putar), 0, c); if (baik.n >= batas) return baik; }
  return baik;
}
/** Satu lapis: jumlah terbanyak dan posisi tiap kotak. */
export function lapis(L, W, a, b, putar = true) {
  if (!(a > 0 && b > 0 && L > 0 && W > 0)) return { n: 0, pos: [] }; const kecil = L * W / (a * b) > 130, r = belah(L, W, a, b, kecil ? 1 : 2, putar), pos = [];
  for (const t of r.isi) for (let i = 0; i < t.k; i++) for (let j = 0; j < t.r; j++) pos.push({ x: t.x + i * t.a, y: t.y + j * t.b, p: t.a, l: t.b }); return { n: pos.length, pos };
}
/** Muat ke satu kendaraan. o: {L,W,T,berat} kendaraan; {p,l,t,kg} dus; putar, tumpuk (0 = bebas), palet: null atau {p,l,t,kg,tinggi,tumpuk}. */
export function muat(K, D, o) {
  const batasKg = (n, kg) => (kg > 0 && K.berat > 0 ? Math.min(n, lt(K.berat, kg)) : n), lapisTinggi = (T) => { const n = lt(T, D.t); return o.tumpuk ? Math.min(n, o.tumpuk) : n; };
  if (o.palet) {
    const P = o.palet, susun = P.tumpuk || 1, tinggiDus = Math.min(P.tinggi - P.t, K.T / susun - P.t), atas = lapis(P.p, P.l, D.p, D.l, o.putar), lap = Math.max(0, lapisTinggi(tinggiDus)), per = atas.n * lap, lantai = lapis(K.L, K.W, P.p, P.l, true), ruang = lantai.n * susun, kg = per * D.kg + P.kg, nP = batasKg(ruang, kg);
    return { mode: 'palet', per, lap, atas, lantai, ruang, palet: per ? nP : 0, n: nP * per, kg: nP * kg, volume: nP * per * D.p * D.l * D.t / (K.L * K.W * K.T), batas: !per ? 'kosong' : nP < ruang ? 'berat' : 'ruang', tinggiP: P.t + lap * D.t, susun };
  }
  const atas = lapis(K.L, K.W, D.p, D.l, o.putar), lap = lapisTinggi(K.T), ruang = atas.n * lap, n = batasKg(ruang, D.kg);
  return { mode: 'curah', atas, lap, ruang, n, kg: n * D.kg, volume: n * D.p * D.l * D.t / (K.L * K.W * K.T), batas: !n ? 'kosong' : n < ruang ? 'berat' : 'ruang' };
}
