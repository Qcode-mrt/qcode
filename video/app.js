// Bikin Video: pilih jenis, isi teks dan foto, video dibuat di perangkat ini, lalu dikirim ke WA.
import { h } from '../dokumen/lembar.js';
import { muatFoto, simpanFoto, fotoKecil } from '../percetakan/simpanan.js';
import { rekam } from './rekam.js';
import { muatGambar } from './kanvas.js';
import kantor from './kantor.js';
import undangan from './undangan.js';
import promo from './promo.js';
import ucapan from './ucapan.js';

const JENIS = Object.fromEntries([kantor, undangan, promo, ucapan].map((x) => [x.id, x])), KUNCI = 'qcode-video', $ = (s) => document.querySelector(s), app = $('#app'), tenang = matchMedia('(prefers-reduced-motion:reduce)').matches;
const S = (() => { try { return JSON.parse(localStorage.getItem(KUNCI)) || {}; } catch { return {}; } })(), FOTO = await muatFoto(), GAMBAR = {};
const simpan = () => { try { localStorage.setItem(KUNCI, JSON.stringify(S)); } catch { /* penyimpanan penuh: tetap jalan */ } };
let tk; const elKabar = $('#kabar'), kabar = (t, lama = 4500) => { const e = elKabar; /* ikut masuk ke dialog supaya tidak tertutup */ ($('dialog[open]') || document.body).append(e); e.textContent = t; e.classList.add('ada'); clearTimeout(tk); tk = setTimeout(() => e.classList.remove('ada'), lama); };
const IK = { kembali: 'M15 5l-7 7 7 7', main: 'M8 5l11 7-11 7z', jeda: 'M8 5v14M16 5v14', suara: 'M4 10v4h4l5 4V6L8 10zM16.500 9a4 4 0 0 1 0 6M19 6.500a8 8 0 0 1 0 11', bisu: 'M4 10v4h4l5 4V6L8 10zM17 10l4 4M21 10l-4 4', foto: 'M4 5h16v14H4zM4 16l5-5 4 4 3-3 4 4', wa: 'M4 20l1.300-4A8 8 0 1 1 8.500 19zM9 9.500c.3 2.800 2.700 5 5.500 5.500', unduh: 'M12 4v11m-4.500-4L12 15.500 16.500 11M5 20h14', film: 'M4 6h11v12H4zM15 10l5-3v10l-5-3', salin: 'M9 9h10v11H9zM5 15V4h10' };
const ik = (n) => h('i', { class: 'ik', html: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${IK[n]}"/></svg>` });

/** Isian lengkap satu video: bawaan + simpanan + foto yang sudah siap digambar. */
async function data(J) {
  const s = S[J.id] || {}, gaya = J.gaya[s.gaya] ? s.gaya : Object.keys(J.gaya)[0], o = { ...Object.fromEntries(J.isian.map((f) => [f.k, f.d ?? ''])), ...J.gaya[gaya].isi, ...s, gaya };
  for (const f of J.isian) if (f.t === 'foto') { const p = FOTO[`video-${J.id}.${f.k}`]; o[f.k] = p ? (GAMBAR[`${J.id}.${f.k}`] ??= await muatGambar(p.src).catch(() => null)) : null; }
  await Promise.all(J.huruf.map((x) => { const [b, ...n] = x.split(' '); return document.fonts.load(`${b} 40px "${n.join(' ')}"`); })).catch(() => {}); return o;
}
const lagu = (J, o) => `musik/${typeof J.musik === 'function' ? J.musik(o) : J.musik}.m4a`;
const lukis = (kv, gambar, t) => { const k = kv.getContext('2d'); k.setTransform(1, 0, 0, 1, 0, 0); k.scale(kv.width / 1080, kv.width / 1080); gambar(k, t); };
const kepala = (n, balik) => h('header', { class: 'atas' }, balik ? h('button', { type: 'button', class: 'bl', 'aria-label': 'Semua video', onclick: () => { location.hash = ''; } }, ik('kembali')) : h('a', { class: 'bl', href: '/', 'aria-label': 'Kembali ke QCode' }, ik('kembali')), h('h1', {}, n));

/* ---------- pilihan video ---------- */
let bersih = () => {};
function rak() {
  document.title = 'Bikin Video · QCode';
  app.replaceChildren(kepala('Bikin Video'), h('main', {}, h('p', { class: 'pem' }, 'Pilih satu, ganti teks dan fotonya, lalu kirim ke WA. Videonya dibuat di HP ini, fotomu tidak diunggah ke mana pun.'), h('p', { class: 'pem' }, h('a', { class: 'tb', href: 'studio/' }, ik('film'), 'Studio Video: dari foto dan layar'), ' ', h('a', { class: 'tb', href: '../status/' }, ik('wa'), 'Kirim video dari galeri ke status')), h('ul', { class: 'rak' }, Object.values(JENIS).map((J) => {
    const l = h('span', { class: 'lr' }); if (J.gambarPoster) l.append(h('img', { src: J.gambarPoster, alt: '' })); else { const c = h('canvas', { width: 360, height: 640 }); l.append(c); data(J).then((o) => J.siap(o)).then((g) => lukis(c, g, J.poster)).catch((e) => console.error(e)); }
    return h('li', {}, h('button', { type: 'button', onclick: () => { location.hash = J.id; } }, l, h('strong', {}, J.nama), h('small', {}, J.ket)));
  }))));
}

/* ---------- meja kerja ---------- */
function meja(J) {
  document.title = `${J.nama} · QCode`; const HD = Math.min(720, Math.round(Math.min(440, innerWidth) * Math.min(2, devicePixelRatio || 1))), kv = h('canvas', { width: HD, height: Math.round(HD * 16 / 9), role: 'img', 'aria-label': 'Pratinjau video' }), mt = h('div', { class: 'mt', role: 'status' }, J.berat ? 'Menyiapkan kantor 3D…' : 'Menyiapkan video…'), geser = h('input', { type: 'range', min: 0, max: J.lama, step: .01, value: 0, 'aria-label': 'Posisi video' }), bMain = h('button', { type: 'button' }), bSuara = h('button', { type: 'button' }), au = new Audio(); au.preload = 'none';
  let g = null, o = null, main = !tenang, t = main ? 0 : J.poster, lalu = 0, hidup = true, bunyi = false, giliran = 0;
  const tombol = () => { bMain.replaceChildren(ik(main ? 'jeda' : 'main')); bMain.setAttribute('aria-label', main ? 'Jeda' : 'Putar'); bSuara.replaceChildren(ik(bunyi ? 'suara' : 'bisu')); bSuara.setAttribute('aria-label', bunyi ? 'Matikan suara' : 'Nyalakan suara'); };
  const samakan = () => { if (!bunyi || !main) return au.pause(); const u = lagu(J, o || {}); if (!au.src.endsWith(u)) au.src = u; au.currentTime = Math.min(t, J.lama - .05); au.play().catch(() => { bunyi = false; tombol(); }); };
  const putar = (w) => { if (!hidup) return; requestAnimationFrame(putar); const dt = Math.min(.1, (w - lalu) / 1000); lalu = w; if (!g || document.hidden || $('dialog[open]')) return; if (main) { t += dt; if (t >= J.lama) { t = 0; samakan(); } else if (bunyi && !au.paused && Math.abs(au.currentTime - t) > .18) t = Math.min(J.lama - .01, au.currentTime); geser.value = t; } else if (!putar.kotor) return; putar.kotor = false; try { lukis(kv, g, t); } catch (e) { console.error(e); g = null; } };
  bMain.onclick = () => { main = !main; tombol(); samakan(); }; bSuara.onclick = () => { bunyi = !bunyi; if (bunyi) main = true; tombol(); samakan(); }; geser.oninput = () => { t = +geser.value; putar.kotor = true; if (bunyi && main) samakan(); };
  const segarkan = async () => { const n = ++giliran; try { const d = await data(J), x = await J.siap(d); if (n !== giliran || !hidup) return; o = d; g = x; putar.kotor = true; mt.hidden = true; } catch (e) { console.error(e); if (n === giliran) { mt.hidden = false; mt.textContent = J.berat ? 'Kantor 3D tidak bisa dibuka di HP ini. Pilih jenis video lain.' : 'Pratinjau gagal dibuat. Muat ulang halaman.'; } } };
  let ts; const ubah = (k, v) => { (S[J.id] ??= {})[k] = v; simpan(); clearTimeout(ts); ts = setTimeout(segarkan, 260); };

  const kolom = () => J.isian.flatMap((f) => { const now = S[J.id]?.[f.k] ?? J.gaya[S[J.id]?.gaya || Object.keys(J.gaya)[0]]?.isi?.[f.k] ?? f.d ?? '', a = f.kel ? [h('h2', {}, f.kel)] : [];
    if (f.t === 'foto') { const kt = h('div', { class: 'ft' }), kc = `video-${J.id}.${f.k}`; const isi = () => { const p = FOTO[kc], inp = h('input', { type: 'file', accept: 'image/*', class: 'sr', onchange: async () => { const x = inp.files[0]; if (!x) return; try { FOTO[kc] = await fotoKecil(x, 1600); } catch { return kabar('Foto ini tidak bisa dibaca. Coba foto JPG atau PNG.'); } delete GAMBAR[`${J.id}.${f.k}`]; simpanFoto(kc, FOTO[kc]); isi(); segarkan(); } }); kt.replaceChildren(...[p && h('img', { src: p.src, alt: '' }), h('label', {}, ik('foto'), p ? 'Ganti foto' : 'Pilih foto', inp), p && h('button', { type: 'button', onclick: () => { FOTO[kc] = null; delete GAMBAR[`${J.id}.${f.k}`]; simpanFoto(kc, null); isi(); segarkan(); } }, 'Hapus')].filter(Boolean)); }; isi(); return [...a, h('div', { class: 'f', role: 'group', 'aria-label': f.n }, h('span', {}, f.n), kt)]; }
    const e = h(f.t === 'area' ? 'textarea' : 'input', { name: f.k, maxlength: f.m, placeholder: f.c ? `Contoh: ${f.c}` : null, ...(f.t === 'area' ? {} : { type: f.t === 'tanggal' ? 'date' : 'text', autocomplete: 'off' }), ...(f.angka ? { inputmode: 'numeric' } : {}), oninput: () => ubah(f.k, e.value) }); e.value = now; return [...a, h('label', { class: 'f' }, f.n, e)]; });
  const isian = h('div', { class: 'is' }), susunIsian = () => { const gy = S[J.id]?.gaya || Object.keys(J.gaya)[0], ps = Object.entries(J.gaya); isian.replaceChildren(...[ps.length > 1 && h('h2', {}, J.namaGaya || 'Gaya'), ps.length > 1 && h('div', { class: 'gy', role: 'group', 'aria-label': J.namaGaya || 'Gaya' }, ps.map(([i, x]) => h('button', { type: 'button', 'aria-pressed': String(i === gy), style: `--a:${x.c[0]};--z:${x.c[1]}`, onclick: () => { const s = S[J.id] ??= {}; /* teks bawaan ikut berganti; teks buatan pemakai tetap */ for (const k of Object.keys(x.isi || {})) if (ps.some(([, q]) => q.isi?.[k] === s[k])) delete s[k]; s.gaya = i; simpan(); susunIsian(); t = main ? 0 : J.poster; segarkan().then(samakan); isian.querySelector('[aria-pressed=true]')?.focus({ preventScroll: true }); } }, h('i'), x.n))), h('h2', {}, 'Isi video'), ...kolom(),
    h('fieldset', { class: 'kl' }, h('legend', {}, 'Ukuran video'), [['720', 'Ringan', 'Cocok untuk story WA'], ['1080', 'Full HD', 'IG, TikTok, Facebook']].map(([v, n, s]) => h('label', {}, h('input', { type: 'radio', name: 'kualitas', value: v, checked: (S.kualitas || '720') === v, onchange: () => { S.kualitas = v; simpan(); } }), h('span', {}, h('b', {}, n), h('small', {}, s))))),
    h('div', { class: 'ak' }, h('button', { type: 'button', class: 'tu', onclick: () => { main = false; tombol(); samakan(); clearTimeout(ts); buat(J); } }, ik('film'), 'Buat video'))].filter(Boolean)); };
  susunIsian(); tombol(); app.replaceChildren(kepala(J.nama, 1), h('main', { class: 'kj' }, h('div', { class: 'ly' }, h('div', { class: 'kv' }, kv, h('div', { class: 'pt' }, bMain, geser, bSuara), mt)), isian)); segarkan(); requestAnimationFrame(putar);
  bersih = () => { hidup = false; au.pause(); au.removeAttribute('src'); clearTimeout(ts); };
}

/* ---------- membuat dan mengirim ---------- */
const unduh = (b, n) => { const u = URL.createObjectURL(b), a = h('a', { href: u, download: n }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 6e4); };
async function buat(J) {
  const henti = new AbortController(), pr = h('div', { class: 'pr' }, '0%'), br = h('i'), isi = h('div', { class: 'dl' }, h('h2', {}, 'Videomu sedang dibuat'), pr, h('div', { class: 'bar' }, br), h('p', {}, J.berat ? 'Kartun 3D butuh beberapa menit. Biarkan halaman ini terbuka.' : 'Biarkan halaman ini terbuka sampai selesai.'), h('button', { type: 'button', class: 'tb', onclick: () => henti.abort() }, 'Batal')), d = h('dialog', { 'aria-label': 'Membuat video' }, isi); let url;
  d.addEventListener('cancel', (e) => { if (!url) { e.preventDefault(); henti.abort(); } }); d.addEventListener('close', () => { if (url) URL.revokeObjectURL(url); d.remove(); }); document.body.append(d); d.showModal();
  try {
    const o = await data(J), b = await rekam({ gambar: await J.siap(o), lama: J.lama, lebar: +(S.kualitas || 720), musik: lagu(J, o), tanda: henti.signal, lapor: (p) => { pr.textContent = `${Math.round(p * 100)}%`; br.style.transform = `scaleX(${p})`; } });
    const nama = `${J.nama} ${o.n1 ? `${o.n1} ${o.n2}` : o.toko || o.judul || ''}`.replace(/[^\p{L}\p{N}]+/gu, ' ').trim() + (b.type.includes('webm') ? '.webm' : '.mp4'), f = new File([b], nama, { type: b.type }), ct = J.caption(o), bisa = !!navigator.canShare?.({ files: [f] }); url = URL.createObjectURL(b);
    const kirim = async () => {
      if (!bisa) { unduh(b, nama); open('https://web.whatsapp.com/', '_blank', 'noopener'); return kabar('Video sudah diunduh. Lampirkan berkasnya di WhatsApp Web.', 7000); }
      const p = { files: [f], text: ct }; try { await navigator.share(navigator.canShare(p) ? p : { files: [f] }); } catch (e) { if (e.name !== 'AbortError') { unduh(b, nama); kabar('Menu kirim tidak terbuka, jadi videonya diunduh. Kirim dari galeri.', 7000); } }
    };
    const v = h('video', { src: url, controls: true, playsinline: true, loop: true }), bw = h('button', { type: 'button', class: 'tw', onclick: kirim }, ik('wa'), 'Kirim ke WA');
    isi.replaceChildren(h('h2', {}, 'Videonya jadi'), v, bw, h('p', {}, bisa ? `${(b.size / 1048576).toFixed(1).replace('.', ',')} MB. Pilih WhatsApp, lalu Status Saya atau nama orangnya.` : `${(b.size / 1048576).toFixed(1).replace('.', ',')} MB. Di komputer, videonya diunduh dulu lalu dilampirkan.`), h('div', { class: 'dua' }, h('button', { type: 'button', class: 'tb', onclick: () => { unduh(b, nama); kabar('Video sudah diunduh.'); } }, ik('unduh'), 'Simpan'), h('button', { type: 'button', class: 'tb', onclick: () => navigator.clipboard.writeText(ct).then(() => kabar('Caption sudah disalin.'), () => kabar('Caption tidak bisa disalin di browser ini.')) }, ik('salin'), 'Salin caption')), h('button', { type: 'button', class: 'tb', onclick: () => d.close() }, 'Ubah lagi')); bw.focus(); v.play().catch(() => {});
  } catch (e) { d.close(); if (e.name === 'AbortError') return kabar('Batal dibuat.'); console.error(e); kabar(/^(Musik|Browser)/.test(e.message) ? e.message : 'Videonya gagal dibuat. Tutup aplikasi lain, lalu coba ukuran Ringan.', 8000); }
}
function rute() { bersih(); bersih = () => {}; scrollTo(0, 0); const J = JENIS[location.hash.slice(1)]; J ? meja(J) : rak(); }
addEventListener('hashchange', rute); rute();
