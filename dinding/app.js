// Stiker Dinding: kolase, kata-kata, ayat, dan karakter. Ketuk kartu untuk mengedit sendiri.
import { h } from '../dokumen/lembar.js';
import { svg, dadu } from '../kreasi/alat.js';
import { PALET, palet } from './palet.js';
import { svgKartu, pakaiFoto, kartuKata, kartuAyat, kartuGambar, kartuKarakter, kartuLucu, kartuFoto, kartuHero, GENG, GAMBARAN, SIAP_KAR, KATA, AYAT, NAMA, TOKOH, benihBaru } from './kartu.js';
import { KEL_KATA, RESEP, RESEP_P, panjang } from './kata.js';
import { KEL_AYAT } from './ayat.js';
import { namaKar } from './karakter.js';
import { UKURAN, SUSUN, letakan, gambarDinding, lembar } from './cetak.js';
import { gambar as jadiGambar, pdf, cetak } from '../kreasi/ekspor.js';
import { baca, tulis } from './simpan.js';
import { bukaSunting } from './sunting.js';
import { halFotoku } from './fotoku.js';

await Promise.all(['600 20px Fredoka', '400 20px QAnton', '400 20px QBangers', '800 20px QBrico', '400 20px QCaveat', '400 20px QKaushan', '400 20px QLilita', '400 20px QShrik', '800 20px QUnbound', '400 20px QYeseva', '400 20px QSerif', '500 20px QCinzel', '400 20px QVibes', '700 20px QBarlow'].map((f) => document.fonts.load(f)).concat(document.fonts.load('400 20px Amiri', 'ب'))).catch(() => {});
const $ = (s) => document.querySelector(s), app = $('#app'), TAB = { fotoku: 'Fotoku', kolase: 'Kolase', kata: 'Kata', ayat: 'Ayat', karakter: 'Karakter' }, TEMBOK = ['#f3efe6', '#ffffff', '#f6e3e3', '#dfe8dc', '#e6e0f0', '#cfd8dc', '#3b3a40'];
const lama = (await baca('keadaan')) || {}, foto = (await baca('foto')) || {}; pakaiFoto(foto);
const S = { tab: 'fotoku', tema: 'mawar', susun: 'hati', isi: { gambar: 1, karakter: 1, hero: 1, kata: 1, ayat: 0 }, uk: 'k4', tembok: 0, kelKata: 'panjang', kelAyat: 'tenang', kelKar: 'hero', teks: '', kartu: [], ...lama };
if (lama.isi && lama.isi.hero === undefined) { S.isi = { ...lama.isi, hero: 1 }; S.kelKar = 'hero'; }   // pengguna lama ikut melihat jagoan
if (!lama.kenalFoto) { S.tab = 'fotoku'; S.kenalFoto = 1; }   // bagian baru langsung kelihatan
if (TAB[location.hash.slice(1)]) S.tab = location.hash.slice(1); if (!PALET[S.tema]) S.tema = 'mawar'; if (!SUSUN[S.susun]) S.susun = 'hati';
let js; const simpan = () => { clearTimeout(js); js = setTimeout(() => tulis('keadaan', JSON.parse(JSON.stringify(S))), 400); }, simpanFoto = () => tulis('foto', foto);
let tk; export const kabar = (t, ms = 4200) => { const e = $('#kabar'), w = [...document.querySelectorAll('dialog[open]')].pop() || document.body; if (e.parentNode !== w) w.append(e); e.textContent = t; e.classList.add('ada'); clearTimeout(tk); tk = setTimeout(() => e.classList.remove('ada'), ms); };
const IK = { kembali: 'M15 5l-7 7 7 7', acak: 'M4 7h3c5 0 5 10 10 10h3M4 17h3c5 0 5-10 10-10h3M17 4l3 3-3 3M17 14l3 3-3 3', gambar: 'M4 5h16v14H4zM4 16l5-5 4 4 3-3 4 4', cetak: 'M7 9V4h10v5M7 17H4.5V9h15v8H17M7 14h10v6H7z', wa: 'M4 20l1.3-4A8 8 0 1 1 8.5 19zM9 9.500c.3 2.8 2.7 5 5.5 5.5', unduh: 'M12 4v11m-4.5-4L12 15.5 16.5 11M5 20h14' };
const ik = (n) => h('i', { class: 'ik', html: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${IK[n]}"/></svg>` });
const mata = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { mata.unobserve(e.target); e.target.lukis(); } }), { rootMargin: '500px' });
const nanti = (buat, k = 'kr') => { const e = h('span', { class: k }); e.lukis = () => { e.innerHTML = buat(); }; mata.observe(e); return e; };
const chip = (daftar, kini, pakai, label) => h('div', { class: 'cp', role: 'group', 'aria-label': label }, Object.entries(daftar).map(([k, n]) => h('button', { type: 'button', 'aria-pressed': String(k === kini), onclick: () => pakai(k) }, n)));
const pilihTema = (pakai) => h('div', { class: 'cp tm', role: 'group', 'aria-label': 'Tema warna' }, Object.entries(PALET).map(([k, [n, ...w]]) => h('button', { type: 'button', 'aria-pressed': String(k === S.tema), onclick: () => { S.tema = k; simpan(); pakai(); } }, h('i', {}, [1, 2, 3, 4].map((i) => h('b', { style: `background:${w[i]}` }))), n)));

/* ---------- isi kolase otomatis; kartu yang sudah diedit tidak ikut diacak ---------- */
const kocok = (a, R) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(R(0, i + .9999)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
function acakIsi(baru = true) {
  const n = letakan(S.susun).o.length, R = dadu(benihBaru()), I = S.isi, jenis = Object.entries({ gambar: 6, karakter: 2, hero: 2, kata: 3, ayat: 2 }).filter(([k]) => I[k]), jatah = jenis.length ? jenis : [['gambar', 1]], jml = jatah.reduce((a, [, v]) => a + v, 0);
  const g = kocok(GAMBARAN, R), kr = kocok([...SIAP_KAR.map((o, i) => () => kartuKarakter(o, i)), ...kocok(TOKOH, R).slice(0, 60).map((id, i) => () => kartuLucu(id, i))], R), kt = kocok(Object.keys(KATA).filter((k) => k !== 'toko').flatMap((k) => KATA[k]), R), ay = kocok(AYAT.map((_, i) => i), R), rs = Math.floor(R(0, 20)); let a = 0, b = 0, c = 0, d = 0, e = 0; const hr = kocok(GENG, R);
  const urutan = kocok(jatah.flatMap(([k, v]) => Array(Math.max(1, Math.round(n * v / jml))).fill(k)), R), buat = { gambar: () => a < g.length ? kartuGambar(g[a++], benihBaru()) : kr[b++](), karakter: () => kr[b++](), hero: () => kartuHero(hr[e % hr.length], e++ * 3 + rs, true), kata: () => kartuKata(kt[c], rs + c++), ayat: () => kartuAyat(ay[d % ay.length], d++) };
  S.kartu = Array.from({ length: n }, (_, i) => S.kartu[i] && (S.kartu[i].tetap || !baru) ? S.kartu[i] : buat[urutan[i % urutan.length]]()); simpan();
}
async function fotoKecil(f, maks = 1100) { const u = URL.createObjectURL(f), g = new Image(); try { g.src = u; await g.decode(); const k = Math.min(1, maks / Math.max(g.naturalWidth, g.naturalHeight)), c = document.createElement('canvas'); c.width = Math.round(g.naturalWidth * k); c.height = Math.round(g.naturalHeight * k); c.getContext('2d').drawImage(g, 0, 0, c.width, c.height); return { src: c.toDataURL('image/jpeg', .86), w: c.width, h: c.height }; } finally { URL.revokeObjectURL(u); } }
/** Ambil foto dari HP, kembalikan daftar id. */
export const ambilFoto = (banyak) => new Promise((ok) => { const f = h('input', { type: 'file', accept: 'image/*', multiple: banyak }); f.onchange = async () => { const o = []; for (const x of [...f.files].slice(0, 30)) { try { const id = `f${benihBaru()}`; foto[id] = await fotoKecil(x); o.push(id); } catch { kabar(`${x.name} tidak bisa dibuka. Coba foto JPG atau PNG.`); } } if (o.length) simpanFoto(); ok(o); }; f.addEventListener('cancel', () => ok([])); f.click(); });

/* ---------- berkas ---------- */
const unduh = (b, n) => { const u = URL.createObjectURL(b), a = h('a', { href: u, download: n }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 3e4); };
const lapor = (i, n) => { if (n > 2) kabar(`Menyiapkan lembar ${i} dari ${n}…`, 9e4); };
export async function kirim(jenis, tombol, hasil, nama) {
  if (document.body.dataset.sibuk) return; document.body.dataset.sibuk = 1; tombol.classList.add('jalan');
  try {
    await new Promise((r) => setTimeout(r, 30));
    if (jenis === 'cetak') cetak(await hasil()); else if (jenis === 'gambar') { const { s, mm } = await hasil(); unduh(await jadiGambar(s, mm), `${nama}.jpg`); kabar('Gambar tersimpan.'); } else {
      const b = await pdf(await hasil(), lapor), f = new File([b], `${nama}.pdf`, { type: 'application/pdf' });
      if (jenis === 'wa' && navigator.canShare?.({ files: [f] })) { try { await navigator.share({ files: [f] }); kabar('Selesai.'); return; } catch (e) { if (e.name === 'AbortError') return kabar('Batal dikirim.'); } }
      unduh(b, f.name); kabar(jenis === 'wa' ? 'PDF sudah diunduh. Lampirkan berkasnya di WhatsApp.' : 'PDF sudah diunduh.');
    }
  } catch (e) { console.error(e); kabar('Belum berhasil. Coba sekali lagi.'); } finally { delete document.body.dataset.sibuk; tombol.classList.remove('jalan'); }
}
export const tombolCetak = (hasil, nama, gambarSatu) => h('div', { class: 'ak' }, [['wa', 'wa', 'Kirim PDF ke WA', 'tu'], ['cetak', 'cetak', 'Cetak', 'tb'], ['pdf', 'unduh', 'PDF', 'tb'], ['gambar', 'gambar', 'Gambar', 'tb']].map(([a, i, n, k]) => h('button', { type: 'button', class: k, onclick: (e) => kirim(a, e.currentTarget, a === 'gambar' ? gambarSatu : hasil, nama) }, ik(i), n)));
export const pilihUkuran = (sesudah) => h('div', { class: 'cp uk', role: 'group', 'aria-label': 'Ukuran cetak' }, Object.entries(UKURAN).map(([k, [a, b]]) => h('button', { type: 'button', 'aria-pressed': String(k === S.uk), onclick: (e) => { S.uk = k; simpan(); [...e.currentTarget.parentNode.children].forEach((x) => x.setAttribute('aria-pressed', String(x === e.currentTarget))); sesudah?.(); } }, h('strong', {}, a), h('small', {}, b))));
export const cetakSatu = (k) => [h('h3', {}, 'Ukuran dan cetak'), pilihUkuran(), tombolCetak(() => lembar([k()], S.tema, S.uk), 'Stiker dinding', () => ({ s: svg(100, 140, [200, 280], svgKartu(k(), S.tema).replace('<svg ', '<svg x="0" y="0" width="100" height="140" ')), mm: [200, 280] }))];
export const temaKini = () => S.tema;

/* ---------- halaman ---------- */
const sunting = (k, x = {}) => bukaSunting(k, { tema: S.tema, foto, ...x });
function dinding() {
  const L = letakan(S.susun), e = h('div', { class: 'tb-d', style: `aspect-ratio:${L.rasio};background-color:${TEMBOK[S.tembok]}` }, L.o.map((p, i) => { const b = h('button', { type: 'button', class: 'kd', 'aria-label': `Kartu ${i + 1}, ketuk untuk mengedit`, style: `left:${p.x}%;top:${p.y}%;width:${p.w}%;transform:rotate(${p.r}deg)`, onclick: () => sunting(S.kartu[i], { selesai: (k) => { S.kartu[i] = { ...k, tetap: 1 }; simpan(); b.innerHTML = svgKartu(S.kartu[i], S.tema); } }) }); b.innerHTML = svgKartu(S.kartu[i], S.tema); return b; })); return e;
}
function halKolase() {
  if (S.kartu.length < letakan(S.susun).o.length) acakIsi(false);
  const wadah = h('div', { class: 'wd' }), ulang = () => wadah.replaceChildren(dinding()), n = letakan(S.susun).o.length, kartu = () => S.kartu.slice(0, letakan(S.susun).o.length); ulang();
  const saklar = (k, t) => h('button', { type: 'button', 'aria-pressed': String(!!S.isi[k]), onclick: (e) => { S.isi[k] = S.isi[k] ? 0 : 1; e.currentTarget.setAttribute('aria-pressed', String(!!S.isi[k])); acakIsi(); ulang(); } }, t);
  return [h('div', { class: 'du' }, h('section', {}, wadah, h('p', { class: 'kt' }, 'Ketuk satu kartu untuk mengeditnya.'), h('div', { class: 'ak' }, h('button', { type: 'button', class: 'tu', onclick: () => { acakIsi(); ulang(); } }, ik('acak'), 'Acak lagi'), h('button', { type: 'button', class: 'tb', onclick: async () => { const o = await ambilFoto(true); if (!o.length) return; const kos = kocok(kartu().map((_, i) => i).filter((i) => !S.kartu[i].tetap), dadu(benihBaru())); o.forEach((id, i) => { const j = kos[i] ?? i % n; S.kartu[j] = { ...kartuFoto(id), tetap: 1 }; }); simpan(); ulang(); kabar('Fotomu sudah masuk, warnanya ikut tema. Ketuk kalau mau warna asli.'); } }, ik('gambar'), 'Masukkan foto'))),
    h('section', {}, h('h2', {}, 'Tema warna'), pilihTema(halaman), h('h2', {}, 'Isi'), h('div', { class: 'cp', role: 'group', 'aria-label': 'Isi kolase' }, saklar('gambar', 'Gambar'), saklar('karakter', 'Karakter'), saklar('hero', 'Jagoan'), saklar('kata', 'Kata'), saklar('ayat', 'Ayat')), h('h2', {}, 'Susunan'), chip(Object.fromEntries(Object.entries(SUSUN).map(([k, x]) => [k, `${x.n} · ${x.r.join('').replace(/0/g, '').length}`])), S.susun, (k) => { S.susun = k; simpan(); halaman(); }, 'Susunan'),
      h('h2', {}, 'Warna tembok'), h('div', { class: 'cp wt', role: 'group', 'aria-label': 'Warna tembok' }, TEMBOK.map((w, i) => h('button', { type: 'button', 'aria-label': `Tembok ${i + 1}`, 'aria-pressed': String(i === S.tembok), style: `background:${w}`, onclick: () => { S.tembok = i; simpan(); halaman(); } }))),
      h('h2', {}, 'Ukuran tiap kartu'), pilihUkuran(), tombolCetak(() => lembar(kartu(), S.tema, S.uk, { susun: S.susun, latar: TEMBOK[S.tembok] }), `Kolase dinding ${PALET[S.tema][0]}`, () => { const D = gambarDinding(kartu(), S.tema, S.susun, TEMBOK[S.tembok]), mm = [240, 240 * D.h / D.w]; return { s: svg(Math.round(D.w), Math.round(D.h), mm, D.isi), mm }; }), h('p', { class: 'kt' }, 'Di PDF ada lembar cara menempel. Pakai kertas stiker, atau art paper lalu tempel dengan selotip dua sisi.')))];
}
const galeri = (daftar) => h('ul', { class: 'gl' }, daftar.map(([k, nama]) => h('li', {}, h('button', { type: 'button', class: 'kb', 'aria-label': nama, onclick: () => sunting(k, { masuk: (x) => { const n = letakan(S.susun).o.length; if (S.kartu.length < n) acakIsi(false); let i = S.kartu.slice(0, n).findIndex((z) => !z.tetap); if (i < 0) i = 0; S.kartu[i] = { ...x, tetap: 1 }; simpan(); kabar(`Masuk ke kolase, kartu nomor ${i + 1}.`); } }) }, nanti(() => svgKartu(k, S.tema))))));
let jt; function halKata() {
  const isi = h('div'), gb = () => { mata.disconnect(); const t = S.teks.trim(); isi.replaceChildren(galeri(t ? (panjang(t) ? RESEP_P : RESEP).map((_, n) => [kartuKata(t, n), `${t}, gaya ${n + 1}`]) : KATA[S.kelKata].flatMap((x, i) => [[kartuKata(x, i * 5 + 2), x], [kartuKata(x, i * 5 + 13), x]]))); }; const kt = h('textarea', { rows: '3', maxlength: '420', placeholder: 'Tulis kata-katamu, boleh panjang. Baris pertama jadi judul.', 'aria-label': 'Kata-katamu', oninput: (e) => { S.teks = e.target.value; clearTimeout(jt); jt = setTimeout(() => { simpan(); gb(); }, 350); } }); kt.value = S.teks; gb();
  return [h('div', { class: 'sd' }, kt), chip(KEL_KATA, S.teks.trim() ? '' : S.kelKata, (k) => { S.kelKata = k; S.teks = ''; simpan(); halaman(); }, 'Kelompok kata'), pilihTema(halaman), isi];
}
const halAyat = () => [chip(KEL_AYAT, S.kelAyat, (k) => { S.kelAyat = k; simpan(); halaman(); }, 'Kelompok ayat'), pilihTema(halaman), h('p', { class: 'kt' }, 'Terjemah Kementerian Agama. Tempel di tempat yang bersih dan tinggi, jangan di dekat toilet.'), galeri(AYAT.map((a, i) => [i, a]).filter(([, a]) => a[0] === S.kelAyat).map(([i, a], n) => [kartuAyat(i, n), a[3]]))];
const halKar = () => [chip({ hero: 'Jagoan', baru: 'Geng QCode', lucu: 'Hewan, buah & kue', suasana: 'Gambar suasana' }, S.kelKar, (k) => { S.kelKar = k; simpan(); halaman(); }, 'Kelompok karakter'), pilihTema(halaman), S.kelKar === 'hero' ? h('p', { class: 'kt' }, 'Jagoan buatan QCode. Nama, kostum, topeng, dan kekuatannya bisa diganti.') : null, galeri(S.kelKar === 'hero' ? [...GENG.map((x, i) => [kartuHero(x, i), x.nama]), ...GENG.map((x, i) => [kartuHero(x, i * 3 + 1, true), `${x.nama}, tanpa tulisan`])] : S.kelKar === 'baru' ? SIAP_KAR.map((o, i) => [kartuKarakter(o, i), namaKar(o)]) : S.kelKar === 'lucu' ? TOKOH.map((id, i) => [kartuLucu(id, i), NAMA[id]]) : GAMBARAN.map((g) => [kartuGambar(g), g]))];
function halaman() {
  const y = scrollY, gs = [...app.querySelectorAll('.cp')].map((x) => x.scrollLeft); mata.disconnect();
  app.replaceChildren(h('header', { class: 'atas' }, h('button', { type: 'button', class: 'bl', 'aria-label': 'Kembali', onclick: () => { if (history.length > 1) history.back(); else location.href = '/'; } }, ik('kembali')), h('h1', {}, 'Stiker Dinding')),
    h('nav', { class: 'jn', 'aria-label': 'Bagian' }, Object.entries(TAB).map(([k, n]) => h('button', { type: 'button', 'aria-pressed': String(k === S.tab), onclick: () => { if (S.tab === k) return; S.tab = k; simpan(); history.replaceState(null, '', `#${k}`); halaman(); scrollTo(0, 0); } }, n))), h('main', {}, { fotoku: halFotoku, kolase: halKolase, kata: halKata, ayat: halAyat, karakter: halKar }[S.tab]()));
  scrollTo(0, y); app.querySelectorAll('.cp').forEach((x, i) => { x.scrollLeft = gs[i] || 0; const a = x.querySelector('[aria-pressed=true]'); if (a && (a.offsetLeft < x.scrollLeft || a.offsetLeft + a.offsetWidth > x.scrollLeft + x.clientWidth)) x.scrollLeft = a.offsetLeft - 40; });
}
if (!S.kartu.length) acakIsi(); halaman();
