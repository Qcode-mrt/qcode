// Jas, kemeja, dan blazer gambar sendiri. Satuan = tinggi kepala; titik (0,0) = dagu, sumbu y ke bawah.
import { kanvas } from './potong.js';
export const MODEL = {
  dasi: { n: 'Jas dan dasi', untuk: 'pria', jas: 1, kerah: 1, dasi: 1 }, kupu: { n: 'Jas, kupu-kupu', untuk: 'pria', jas: 1, kerah: 1, kupu: 1 }, buka: { n: 'Jas tanpa dasi', untuk: 'pria', jas: 1, kerah: 1, buka: 1 }, kemeja: { n: 'Kemeja dan dasi', untuk: 'pria', kerah: 1, dasi: 1 },
  blazer: { n: 'Blazer kemeja', untuk: 'wanita', jas: 1, kerah: 1, buka: 1, ramping: 1 }, bulat: { n: 'Blazer dalaman', untuk: 'wanita', jas: 1, bulat: 1, ramping: 1 }, hijab: { n: 'Blazer hijab', untuk: 'wanita', jas: 1, hijab: 1, ramping: 1 },
};
export const KAIN = [['Hitam', '#1d1e22'], ['Navy', '#1f2b45'], ['Abu', '#55585f'], ['Cokelat', '#4e3a2d'], ['Marun', '#5a1f2b'], ['Hijau', '#23443a'], ['Krem', '#cdbb9d']];
export const KEMEJA = [['Putih', '#f6f6f7'], ['Biru muda', '#c9daec'], ['Hitam', '#26262a'], ['Merah muda', '#efd3d6']];
export const DASI = [['Marun', '#7d1d2d'], ['Navy', '#22335c'], ['Hitam', '#1b1b1f'], ['Emas', '#a9812f'], ['Hijau', '#1f5a46'], ['Abu', '#7f858e']];
const geser = (hex, k) => { const n = parseInt(hex.slice(1), 16), f = (c) => Math.max(0, Math.min(255, Math.round(k < 0 ? c * (1 + k) : c + (255 - c) * k))); return `rgb(${f(n >> 16)},${f(n >> 8 & 255)},${f(n & 255)})`; };
/* serat kain halus supaya tidak tampak seperti tempelan rata */
let serat; const tekstur = () => { if (serat) return serat; serat = kanvas(128, 128); const g = serat.getContext('2d'), d = g.createImageData(128, 128); let s = 7; for (let i = 0; i < 128 * 128; i++) { s = s * 16807 % 2147483647; const x = i % 128, y = i >> 7, v = ((x + y) % 4 < 2 ? 150 : 106) + (s % 60 - 30); d.data.set([v, v, v, 255], i * 4); } g.putImageData(d, 0, 0); return serat; };
const jalur = (s) => new Path2D(s), cermin = (g, f) => { f(1); g.save(); g.scale(-1, 1); f(-1); g.restore(); };

const BADAN = 'M.255 .1C.36 .2 .5 .285 .7 .345C.92 .405 1.08 .5 1.15 .72C1.24 1.05 1.28 1.8 1.3 3.2L-.02 3.2L-.02 1.5Z', RAMPING = 'M.255 .12C.35 .235 .47 .32 .63 .385C.83 .455 .97 .55 1.03 .77C1.1 1.08 1.14 1.8 1.16 3.2L-.02 3.2L-.02 1.5Z', BADAN_KEMEJA = 'M.24 .1C.36 .21 .5 .3 .7 .365C.9 .43 1.04 .52 1.1 .74C1.18 1.05 1.2 1.8 1.22 3.2L-.02 3.2L-.02 .3Z';
const KERAH_JAS = 'M.262 .085C.315 .17 .365 .25 .4 .345L.565 .47L.455 .565C.44 .58 .425 .58 .41 .565C.34 .43 .27 .28 .225 .135Z', LAPEL = 'M.232 .15C.275 .3 .345 .45 .415 .57L.6 .545C.54 .82 .34 1.2 .03 1.56L-.02 1.5C.02 1.05 .16 .6 .232 .15Z';
/** Bagian badan lama yang tampak di atas bahu dihapus lembut; kepala, leher, dan rambut panjang dibiarkan. */
export function hapusBadan(g, J, px) {
  if (J.rambut) return; g.save(); g.globalCompositeOperation = 'destination-out'; g.shadowColor = '#000'; g.shadowBlur = .05 * px; g.shadowOffsetX = 40 * px; g.translate(-40, 0); // hanya bayangannya yang menghapus, supaya tepinya lembut
  for (const k of [1, -1]) { g.save(); g.scale(1, 1); g.fill(jalur(`M${k * .29} .1C${k * .3} 0 ${k * .4} -.1 ${k * .6} -.14L${k * 6} -.14L${k * 6} 6L${k * .29} 6Z`)); g.restore(); } g.restore();
}
/** Menggambar pakaian. `g` sudah diatur ke satuan kepala; `px` = piksel per satuan, untuk kehalusan bayangan. */
export function lukisJas(g, J, px) {
  const M = MODEL[J.model], C = J.kain, K = J.kemeja, D = J.dasi, terang = parseInt(C.slice(1, 3), 16) > 150; g.save(); g.lineJoin = g.lineCap = 'round';
  const bayang = (w, k, y = .01) => { g.shadowColor = `rgba(0,0,0,${w})`; g.shadowBlur = k * px; g.shadowOffsetY = y * px; }, polos = () => { g.shadowColor = '#0000'; g.shadowBlur = 0; g.shadowOffsetY = 0; }, isi = (p, a, b, c, d, stop) => { const l = g.createLinearGradient(a, b, c, d); stop.forEach(([o, w]) => l.addColorStop(o, w)); g.fillStyle = l; g.fill(p); }, kain = (p, kuat = .2) => { g.save(); g.clip(p); g.globalCompositeOperation = 'soft-light'; g.globalAlpha = kuat; const t = g.createPattern(tekstur(), 'repeat'); t.setTransform(new DOMMatrix().scale(.0042)); g.fillStyle = t; g.fillRect(-.1, 0, 1.6, 3.3); g.restore(); };
  if (M.hijab || M.buka || M.bulat) { g.save(); g.globalCompositeOperation = 'destination-over'; g.fillStyle = K; g.fillRect(-.4, .28, .8, 3); g.restore(); }
  /* kemeja atau dalaman */
  if (M.kerah) {
    const p = M.jas ? jalur('M.25 .12L.5 .4L.2 3.2L-.01 3.2L-.01 .3C.1 .29 .2 .22 .25 .12Z') : jalur(BADAN_KEMEJA); if (M.buka) { /* kancing atas terbuka: kulit leher tetap kelihatan */ }
    const tubuh = M.buka ? jalur('M.25 .12L.5 .4L.2 3.2L-.01 3.2L-.01 .4C.07 .36 .19 .26 .25 .12Z') : p; cermin(g, () => { isi(tubuh, 0, .2, 1.1, .9, [[0, geser(K, -.04)], [.3, K], [1, geser(K, -.2)]]); kain(tubuh, .08); });
    g.strokeStyle = geser(K, -.2); g.lineWidth = .006; g.stroke(jalur(`M.045 ${M.buka ? .4 : .34}V3.2`)); if (!M.dasi) for (let y = M.buka ? .52 : .52; y < 2; y += .27) { g.fillStyle = geser(K, -.28); g.beginPath(); g.arc(.012, y, .0135, 0, 7); g.fill(); g.fillStyle = geser(K, .5); g.beginPath(); g.arc(.01, y - .002, .0095, 0, 7); g.fill(); }
    if (!M.jas) cermin(g, () => { g.strokeStyle = geser(K, -.16); g.lineWidth = .009; g.stroke(jalur('M.86 .43C.8 .62 .78 .9 .8 1.3')); isi(jalur('M.5 .5C.42 .8 .38 1.2 .36 1.8L.5 1.8C.5 1.2 .52 .8 .6 .52Z'), .36, 0, .6, 0, [[0, '#0000'], [.5, 'rgba(0,0,0,.045)'], [1, '#0000']]); });
  }
  if (M.bulat) { const p = jalur('M.25 .1L.5 .4L.2 3.2L-.01 3.2L-.01 .37C.12 .365 .21 .27 .25 .1Z'); cermin(g, () => { isi(p, 0, .3, .4, .8, [[0, K], [1, geser(K, -.22)]]); kain(p, .1); g.strokeStyle = geser(K, -.16); g.lineWidth = .008; g.stroke(jalur('M-.01 .392C.125 .387 .222 .29 .262 .125')); }); }
  /* jas */
  if (M.jas) {
    const b = jalur(M.ramping ? RAMPING : BADAN), sisi = (s) => {
      bayang(.32, .035); g.fillStyle = C; g.save(); g.clip(jalur('M-.02 -1L3 -1L3 4L-.02 4Z')); const bukaan = new Path2D(b); g.fill(bukaan); polos(); g.restore();
      isi(b, .15, .2, 1.15, 1, s > 0 ? [[0, geser(C, terang ? .06 : .07)], [.55, C], [1, geser(C, -.38)]] : [[0, geser(C, .02)], [.5, geser(C, -.08)], [1, geser(C, -.45)]]);
      isi(b, .5, .3, .62, .72, [[0, 'rgba(255,255,255,.10)'], [.4, 'rgba(255,255,255,.03)'], [1, '#fff0']]); kain(b, terang ? .22 : .34);
      g.strokeStyle = geser(C, -.45); g.lineWidth = .009; g.stroke(jalur(M.ramping ? 'M.86 .485C.79 .66 .77 .95 .8 1.5' : 'M.96 .44C.885 .64 .86 .95 .9 1.5')); g.strokeStyle = 'rgba(255,255,255,.06)'; g.stroke(jalur(M.ramping ? 'M.872 .487C.802 .662 .782 .952 .812 1.5' : 'M.972 .442C.897 .642 .872 .952 .912 1.5'));
    };
    /* bukaan depan dipotong dulu supaya kemeja tetap kelihatan */
    const lubang = jalur('M-3 -1H3V4H-3ZM.232 .1C.215 .52 .13 1.05 0 1.5C-.13 1.05 -.215 .52 -.232 .1Z'); g.save(); g.clip(lubang, 'evenodd'); cermin(g, sisi); g.restore();
    const lipat = (s) => { const T = geser(C, terang ? .1 : s > 0 ? .17 : .12), G2 = geser(C, -.2); bayang(.75, .045, .02); g.fillStyle = C; g.fill(jalur(LAPEL)); polos(); isi(jalur(LAPEL), .05, .3, .58, .8, [[0, G2], [.4, T], [1, geser(C, .05)]]); kain(jalur(LAPEL), terang ? .22 : .34); bayang(.3, .016, .006); g.fillStyle = C; g.fill(jalur(KERAH_JAS)); polos(); isi(jalur(KERAH_JAS), .24, .1, .52, .5, [[0, geser(C, -.25)], [.4, T], [1, C]]); kain(jalur(KERAH_JAS), terang ? .22 : .34); g.strokeStyle = geser(C, -.42); g.lineWidth = .0075; g.stroke(jalur('M.225 .135C.27 .28 .34 .43 .41 .565')); g.strokeStyle = terang ? 'rgba(255,255,255,.35)' : 'rgba(255,255,255,.26)'; g.lineWidth = .005; g.stroke(jalur('M.6 .545C.54 .82 .34 1.2 .03 1.56M.4 .345L.565 .47L.455 .565')); };
    cermin(g, lipat);
    g.fillStyle = geser(C, -.5); g.beginPath(); g.arc(.05, 1.68, .032, 0, 7); g.fill(); g.fillStyle = geser(C, .14); g.beginPath(); g.arc(.047, 1.676, .024, 0, 7); g.fill();
    if (!M.ramping || M.untuk === 'pria') { const s = jalur('M.56 1.06L.79 .99L.8 1.045L.57 1.115Z'); g.fillStyle = geser(C, -.25); g.fill(s); if (M.dasi || M.kupu) { g.fillStyle = '#f4f4f5'; g.fill(jalur('M.575 1.055L.6 1.005L.645 1.03L.69 .98L.735 1.005L.775 .955L.785 .993L.575 1.058Z')); } }
  }
  /* dasi */
  if (M.dasi) {
    const p = jalur('M-.045 .425L.045 .425C.07 .7 .115 1.1 .125 1.7L0 1.86L-.125 1.7C-.115 1.1 -.07 .7 -.045 .425Z'), s = jalur('M-.092 .315C-.05 .29 .05 .29 .092 .315L.052 .437C.02 .45 -.02 .45 -.052 .437Z'); g.save(); if (M.jas) g.clip(jalur('M-.232 .1L.232 .1C.215 .52 .13 1.05 0 1.5C-.13 1.05 -.215 .52 -.232 .1Z'));
    bayang(.4, .025, .008); g.fillStyle = D; g.fill(p); polos(); isi(p, -.12, 0, .12, 0, [[0, geser(D, -.3)], [.38, geser(D, .1)], [.62, D], [1, geser(D, -.38)]]); if (J.corak) { g.save(); g.clip(p); g.strokeStyle = geser(D, .42); g.lineWidth = .016; for (let y = .3; y < 2.2; y += .13) g.stroke(jalur(`M-.2 ${y + .13}L.2 ${y - .13}`)); g.restore(); } bayang(.45, .02, .008); g.fillStyle = D; g.fill(s); polos(); isi(s, -.09, .3, .09, .42, [[0, geser(D, -.16)], [.4, geser(D, .16)], [1, geser(D, -.3)]]); if (J.corak) { g.save(); g.clip(s); g.strokeStyle = geser(D, .42); g.lineWidth = .016; g.stroke(jalur('M-.2 .47L.2 .29')); g.restore(); } g.strokeStyle = 'rgba(0,0,0,.28)'; g.lineWidth = .006; g.stroke(jalur('M-.03 .455C-.02 .53 -.005 .58 .004 .63')); g.restore();
  }
  /* kerah kemeja di atas simpul dasi */
  if (M.kerah) cermin(g, (s) => {
    const p = jalur(M.buka ? 'M.236 .03C.262 .075 .285 .125 .3 .175L.29 .29L.19 .485C.125 .43 .07 .4 .025 .405C.095 .33 .18 .23 .204 .1Z' : 'M.232 .045C.262 .09 .29 .14 .31 .19C.28 .3 .235 .4 .18 .485C.115 .435 .055 .37 .004 .305C.09 .27 .17 .19 .208 .09Z'); bayang(.34, .022, .01); g.fillStyle = K; g.fill(p); polos(); isi(p, .22, .08, .14, .46, [[0, geser(K, s > 0 ? -.05 : -.1)], [.4, geser(K, .3)], [1, geser(K, -.06)]]); g.strokeStyle = geser(K, -.2); g.lineWidth = .0045; g.stroke(p); g.setLineDash([.009, .007]); g.strokeStyle = geser(K, -.15); g.lineWidth = .003; g.stroke(jalur(M.buka ? 'M.283 .285L.187 .465' : 'M.297 .195C.268 .295 .225 .39 .177 .466C.12 .42 .07 .365 .025 .309')); g.setLineDash([]);
  });
  if (M.kupu) { const p = jalur('M.028 .345C.09 .28 .165 .27 .2 .29C.215 .35 .215 .39 .2 .45C.165 .465 .09 .455 .028 .39Z'); bayang(.4, .02, .01); cermin(g, () => { g.fillStyle = D; g.fill(p); }); polos(); cermin(g, () => { isi(p, .02, .3, .21, .44, [[0, geser(D, -.35)], [.45, geser(D, .12)], [1, geser(D, -.2)]]); g.strokeStyle = 'rgba(0,0,0,.3)'; g.lineWidth = .006; g.stroke(jalur('M.04 .36C.075 .35 .1 .335 .12 .325M.04 .378C.075 .385 .1 .395 .115 .405')); }); const s = jalur('M-.033 .332C-.01 .324 .01 .324 .033 .332L.03 .405C.01 .412 -.01 .412 -.03 .405Z'); isi(s, -.03, 0, .03, 0, [[0, geser(D, -.15)], [.4, geser(D, .2)], [1, geser(D, -.3)]]); }
  g.restore();
}
/** Gambar contoh kecil tanpa foto, untuk kartu pilihan. */
export function contohJas(J, w = 120, t = 96) { const c = kanvas(w, t), g = c.getContext('2d'), s = w / 1.9; g.setTransform(s, 0, 0, s, w / 2, t * .02); lukisJas(g, J, s); return c; }
