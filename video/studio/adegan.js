// Mesin adegan: menggambar satu bingkai video pada waktu t. Dipakai pratinjau dan pembuatan MP4, jadi hasilnya sama.
import { TAU, muatkan, acak } from '../../poster/mesin.js';
import { GAYA, e, pantul, fon, rr } from './gaya.js';

export const RASIO = { '9:16': [1080, 1920, 'Story, Reels, TikTok'], '4:5': [1080, 1350, 'Feed Instagram'], '1:1': [1080, 1080, 'Kotak'], '16:9': [1920, 1080, 'YouTube, laptop'] };
export const BPM = { ceria: 112, santai: 80, semangat: 128, kocak: 120, hangat: 92 };
export const LAMA_TUTUP = 3;
export const total = (P) => P.adegan.reduce((n, a) => n + a.lama, 0) + (P.tutup.pakai ? LAMA_TUTUP : 0);
export const awal = (P, i) => P.adegan.slice(0, i).reduce((n, a) => n + a.lama, 0);
const lb = (m) => m.videoWidth || m.naturalWidth || m.width || 1, tg = (m) => m.videoHeight || m.naturalHeight || m.height || 1, jepit = (v, a, b) => Math.min(b, Math.max(a, v));

/** Bingkai otomatis: layar tegak → HP, layar lebar → komputer, gambar tembus pandang → bebas. */
export const alatOtomatis = (w, h, bening) => bening ? 'bebas' : w / h < .66 ? 'hp' : w / h > 1.25 ? 'komputer' : 'kartu';

/** Isi layar: gulir, dekati, atau diam. */
function isiLayar(g, m, x, y, w, h, a, u) {
  const k = w / lb(m), th = tg(m) * k; let z = 1, fx = .5, fy = .5, oy = 0; const panjang = th > h * 1.12, gerak = a.gerak === 'otomatis' ? (panjang ? 'gulir' : 'pelan') : a.gerak;
  if (gerak === 'gulir' && panjang) oy = (th - h) * e((u - .7) / Math.max(1, a.lama - 1.5)); else if (gerak === 'dekat') { z = 1 + .75 * e((u - .6) / .9) * (1 - e((u - a.lama + .7) / .5)); fx = a.fx ?? .5; fy = a.fy ?? .3; } else if (gerak === 'pelan') z = 1 + .035 * Math.min(1, u / a.lama);
  g.save(); g.translate(x + w * fx, y + h * fy); g.scale(z, z); g.translate(-w * fx, -h * fy);
  if (th < h * .985) { const q = h / tg(m); g.drawImage(m, (w - lb(m) * q) / 2, 0, lb(m) * q, h); } else g.drawImage(m, 0, -oy, w, th); g.restore();
}
/** Gambar media beserta alatnya di dalam bidang x,y,w,h. */
function lukisAlat(S, m, a, B, u) {
  const { g, k } = S, r0 = lb(m) / tg(m), bayang = (b, o) => { g.shadowColor = 'rgba(0,0,0,.38)'; g.shadowBlur = b * k; g.shadowOffsetY = o * k; }; g.save();
  if (a.alat === 'bebas') { const q = Math.min(B.w / lb(m), B.h / tg(m)) * .96, w = lb(m) * q, h = tg(m) * q; g.translate(B.x + B.w / 2, B.y + B.h / 2 + 10 * Math.sin(S.t * 1.8)); g.rotate(.022 * Math.sin(S.t * 1.3)); bayang(40, 26); g.drawImage(m, -w / 2, -h / 2, w, h); g.restore(); return; }
  const hp = a.alat === 'hp', pc = a.alat === 'komputer', r = hp ? jepit(r0, .44, .6) : pc ? jepit(r0, 1.3, 1.9) : jepit(r0, .5, 2.2), t = hp ? .032 : pc ? .02 : .022, kaki = pc ? .2 : 0; let w = B.w, h = w / r * (1 + kaki); if (h > B.h) { h = B.h; w = h / (1 + kaki) * r; } h = w / r; const x = B.x + (B.w - w) / 2, y = B.y + (B.h - h * (1 + kaki)) / 2, tb = w * (hp ? .04 : pc ? .018 : .022), sw = w - tb * 2, sh = h - tb * 2, R = hp ? w * .135 : pc ? w * .022 : w * .04;
  if (pc) { g.fillStyle = '#c9ccd4'; g.beginPath(); g.moveTo(x + w * .42, y + h - 4); g.lineTo(x + w * .58, y + h - 4); g.lineTo(x + w * .6, y + h * 1.17); g.lineTo(x + w * .4, y + h * 1.17); g.fill(); g.fillStyle = '#e8eaef'; rr(g, x + w * .33, y + h * 1.15, w * .34, h * .045, 20); g.fill(); }
  g.save(); bayang(hp ? 60 : 46, 30); g.fillStyle = hp ? '#111318' : pc ? '#17141c' : '#ffffff'; rr(g, x, y, w, h, R); g.fill(); g.restore(); if (hp || pc) { g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = Math.max(2, w * .004); rr(g, x + 2, y + 2, w - 4, h - 4, R); g.stroke(); }
  g.save(); rr(g, x + tb, y + tb, sw, sh, hp ? R - tb : Math.max(4, R - tb)); g.clip(); g.fillStyle = '#ffffff'; g.fillRect(x + tb, y + tb, sw, sh); isiLayar(g, m, x + tb, y + tb, sw, sh, a, u); g.restore();
  if (S.G.selotip && !hp && !pc) { g.fillStyle = 'rgba(244,211,94,.85)'; g.save(); g.translate(x + w / 2, y); g.rotate(-.04); g.fillRect(-90, -24, 180, 48); g.restore(); } g.restore();
}
/** Susunan tulisan dan gambar menurut ukuran video. */
export function tata(W, H, a) {
  const ada = !!a.teks.trim(), lebar = W > H; if (a.alat === 'penuh') return { T: lebar ? { x: 90, y: H - 330, w: W - 180, h: 250, a: 'c' } : { x: 70, y: H > 1700 ? 170 : 60, w: W - 140, h: H * .16, a: 'c' }, B: { x: 0, y: 0, w: W, h: H } };
  if (lebar) { const s = a.alat === 'komputer' ? 560 : 780; return ada ? { T: { x: 90, y: 160, w: s, h: H - 320, a: 'l' }, B: { x: s + 150, y: 60, w: W - s - 230, h: H - 120 } } : { B: { x: 160, y: 60, w: W - 320, h: H - 120 } }; }
  const tinggi = H > 1700, y0 = tinggi ? 150 : 44, th = H * (tinggi ? .125 : .17); return ada ? { T: { x: 60, y: y0, w: W - 120, h: th, a: 'c' }, B: { x: 60, y: y0 + th + (tinggi ? 44 : 22), w: W - 120, h: H - y0 - th - (tinggi ? 190 : 80) } } : { B: { x: 60, y: y0, w: W - 120, h: H - y0 - (tinggi ? 150 : 60) } };
}
function satu(S, P, i, m, u, geser) {
  const a = P.adegan[i], { g, W, H } = S, L = tata(W, H, a); g.save(); g.translate(geser * W, 0);
  if (a.alat === 'penuh' && m) { const q = Math.max(W / lb(m), H / tg(m)) * (1 + .07 * (a.gerak === 'diam' ? 0 : u / a.lama)), w = lb(m) * q, h = tg(m) * q; g.save(); g.beginPath(); g.rect(0, 0, W, H); g.clip(); g.drawImage(m, (W - w) / 2, (H - h) / 2, w, h); g.restore(); if (a.teks.trim()) { const l = g.createLinearGradient(0, L.T.y - 160, 0, L.T.y + L.T.h + 200); l.addColorStop(0, 'rgba(0,0,0,.55)'); l.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = l; g.fillRect(0, W > H ? L.T.y - 160 : 0, W, L.T.y + L.T.h + 200); } }
  else if (m) { const goyang = S.G.tenang ? .004 * Math.sin(S.t * .6) : .013 * Math.sin(S.t * 1.1) + .004 * S.den, B = L.B, cx = B.x + B.w / 2, cy = B.y + B.h / 2, z = 1 + .012 * S.den; g.save(); g.translate(cx, cy); g.rotate(a.alat === 'komputer' ? goyang * .25 : goyang); g.scale(z, z); g.translate(-cx, -cy); lukisAlat(S, m, a, B, u); g.restore(); }
  g.restore();
}
function hujanEmoji(S, a, u) {
  const E = [...new Intl.Segmenter('id', { granularity: 'grapheme' }).segment(a.emoji || '')].map((x) => x.segment).filter((x) => x.trim()); if (!E.length) return; const { g, W, H } = S, r = acak(17 + S.i), n = 16; g.save(); g.textAlign = 'center'; g.textBaseline = 'middle'; for (let k = 0; k < n; k++) { const m = r(.35, Math.max(.5, a.lama - 1.6)) , q = (u - m) / r(1.5, 2.3), x = (k % 2 ? r(.0, .24) : r(.76, 1)) * W, s = r(70, 130); if (q <= 0 || q >= 1) continue; g.save(); g.globalAlpha = Math.min(1, q * 8, (1 - q) * 5); g.translate(x + 40 * Math.sin(q * 5 + k), H * (1.02 - q * .95)); g.rotate(.5 * Math.sin(q * 6 + k)); g.font = `${s}px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif`; g.fillText(E[k % E.length], 0, 0); g.restore(); } g.restore();
}
function penutup(S, P, u) {
  const { g, W, H, logo } = S, T = P.tutup, lebar = W > H, cy = H * (lebar ? .3 : .34), uk = Math.min(W, H) * (lebar ? .3 : .34); if (logo && P.logo !== 'tanpa') { const q = uk / Math.max(lb(logo), tg(logo)) * pantul(u / .6) * (1 + .02 * S.den); g.save(); g.translate(W / 2, cy + 8 * Math.sin(S.t * 2)); g.rotate(.05 * Math.sin(S.t * 1.6)); g.shadowColor = 'rgba(0,0,0,.3)'; g.shadowBlur = 40 * S.k; g.shadowOffsetY = 18 * S.k; g.drawImage(logo, -lb(logo) * q / 2, -tg(logo) * q / 2, lb(logo) * q, tg(logo) * q); g.restore(); }
  const y = logo && P.logo !== 'tanpa' ? cy + uk * .62 : H * .36; if (T.judul.trim()) S.G.judul(S, { teks: T.judul, x: W * .08, y, w: W * .84, h: H * (lebar ? .24 : .17), a: 'c', u: u - .25, skala: lebar ? 1.05 : 1.15 });
  const baris = [T.ajakan, T.kontak].map((x) => x.trim()).filter(Boolean); let yy = y + H * (lebar ? .27 : .2); baris.forEach((t, i) => { const k = pantul((u - .55 - i * .18) / .5); if (k <= 0) return; const { uk: s } = muatkan(t, { f: 'kuat', uk: i ? 44 : 50, min: 22, w: W * .74, baris: 1 }); g.save(); g.font = fon('kuat', s); const w = g.measureText(t).width + s * 1.7, h = s * 2; g.translate(W / 2, yy + h / 2); g.scale(k, k); g.fillStyle = i ? 'rgba(0,0,0,.55)' : '#ffffff'; rr(g, -w / 2, -h / 2, w, h, h / 2); g.fill(); g.fillStyle = i ? '#ffffff' : '#17131c'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, 0, s * .05); g.restore(); yy += h + 22; });
}
/**
 * Gambar satu bingkai. media(i) mengembalikan gambar/kanvas/video adegan ke-i, atau null bila belum siap.
 * k = skala kanvas (untuk bayangan, yang tidak ikut skala konteks).
 */
export function lukis(g, P, t, media, logo, k = 1) {
  const [W, H] = RASIO[P.rasio], G = GAYA[P.gaya], n = P.adegan.length; let i = 0, t0 = 0; while (i < n && t >= t0 + P.adegan[i].lama) t0 += P.adegan[i++].lama; const u = t - t0, tutup = i >= n, b = 60 / (BPM[P.musik] || 0), den = Number.isFinite(b) && !G.tenang ? Math.exp(-(t % b) * 7) : 0, S = { g, W, H, t, i, u, den, G, k, logo };
  g.save(); G.latar(S);
  if (tutup) { if (P.tutup.pakai) { if (n && u < .45) satu({ ...S, i: n - 1 }, P, n - 1, media(n - 1), P.adegan[n - 1].lama, -e(u / .45) * 1.2); penutup(S, P, u); } }
  else { const a = P.adegan[i], q = i ? e(u / .5) : 1, m = media(i); if (i && q < 1) satu({ ...S, i: i - 1 }, P, i - 1, media(i - 1), P.adegan[i - 1].lama, -q * 1.15); if (i) satu(S, P, i, m, u, (1 - q) * 1.1); else { g.save(); g.translate(0, (1 - pantul(u / .7)) * H); satu(S, P, i, m, u, 0); g.restore(); }
    if (a.teks.trim()) { const L = tata(W, H, a).T; G.judul(S, { ...L, teks: a.teks, a: m ? L.a : 'c', ...(m ? {} : { x: W * .07, y: H * .25, w: W * .86, h: H * .5 }), u: u - .12, skala: m ? (W > H ? 1.05 : 1) : 1.7 }); } hujanEmoji(S, a, u);
    if (logo && P.logo !== 'tanpa') { const s = Math.min(W, H) * .15, q2 = s / Math.max(lb(logo), tg(logo)) * pantul((t - .8) / .6); g.save(); g.translate(W - s * .78, H - s * (H > 1700 ? 1.25 : .72)); g.rotate((G.tenang ? .02 : .07) * Math.sin(t * 2.4)); if (q2 > 0) g.drawImage(logo, -lb(logo) * q2 / 2, -tg(logo) * q2 / 2, lb(logo) * q2, tg(logo) * q2); g.restore(); } }
  const T = total(P), f = Math.min(1, (T - t) / .35); if (f < 1) { g.fillStyle = `rgba(0,0,0,${1 - Math.max(0, f)})`; g.fillRect(0, 0, W, H); } g.restore();
}
