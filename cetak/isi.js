// Mengubah data jadi halaman siap cetak untuk CV, kartu nama, daftar harga, dan sertifikat.
import { h, tintaDi } from '../dokumen/lembar.js';
import { hias, lambang } from '../dokumen/hias.js';
import { tema } from '../dokumen/data.js';
import { tgl, hariIni, ribu } from '../dokumen/hitung.js';
import { DESAIN, JENIS, CONTOH, CONTOH_DESAIN, BENTUK, KERTAS_MENU } from './data.js';
import { stiker } from './stiker.js';
import qrcode from './lib/qrcode.mjs';
export { h };
const HEX = /^#[0-9a-f]{6}$/i;
export const desain = (jenis, id) => DESAIN[jenis].find((d) => d.id === id) || DESAIN[jenis][0];
export const warnaDari = (P, jenis) => Array.isArray(P.warna) && P.warna.every((x) => HEX.test(x)) ? P.warna : desain(jenis, P.desain).c;
export const baris = (t) => String(t || '').split('\n').map((x) => x.trim()).filter(Boolean);
const inisial = (n) => String(n || 'Q').replace(/\b(PT|CV|UD|TB|Toko)\b\.?/gi, '').trim().split(/\s+/).slice(0, 2).map((x) => x.replace(/[^\p{L}\p{N}]/gu, '')[0] || '').join('').toUpperCase() || 'Q';
const BONEKA = `<svg viewBox="0 0 90 120" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="90" height="120" fill="#b9c4c9"/><path d="M8 120C8 92 24 84 45 84S82 92 82 120Z" fill="#fbfbfb"/><path d="M36 74h18v14L45 98 36 88Z" fill="#c98f66"/><path d="M45 98l-7-8-6 4 8 14zM45 98l7-8 6 4-8 14z" fill="#dfe3e6"/><ellipse cx="45" cy="54" rx="20" ry="25" fill="#dba67c"/><path d="M23 62C16 26 32 18 46 18S76 28 67 62C66 48 60 40 52 37 44 42 30 40 27 46 25 50 24 56 23 62Z" fill="#2a2126"/><circle cx="37.500" cy="56" r="1.900" fill="#2a2126"/><circle cx="52.500" cy="56" r="1.900" fill="#2a2126"/><path d="M39 68q6 4 12 0" stroke="#8f4f3c" stroke-width="1.800" fill="none" stroke-linecap="round"/></svg>`;

/** Alat baca data: teks asli, atau contoh (samar saat menyunting, hilang saat jadi). */
function pembaca(jenis, P, mode) {
  const d = P.data || {}, c = { ...CONTOH[jenis], ...CONTOH_DESAIN[jenis]?.[P.desain] }, samar = mode === 'sunting' ? ' gh' : '';
  const ada = (k) => String(d[k] ?? '').trim();
  return { d, c, samar, mode, ada, mentah: (k) => ada(k) || (mode === 'jadi' ? '' : c[k] || ''), t: (k, f = (x) => x) => ada(k) ? f(ada(k)) : mode === 'jadi' || !c[k] ? null : samar ? h('span', { class: 'gh' }, f(c[k])) : f(c[k]),
    daftar: (k, f) => { const x = (d[k] || []).filter((q) => Object.values(q).some((v) => String(v || '').trim())); return x.length ? [x, ''] : mode === 'jadi' ? [[], ''] : [c[k] || [], samar]; } };
}
const bungkus = (kelas, w, t, [a, b], font, ...isi) => h('article', { class: `lb ${kelas} f-${font}`, style: `width:${w}px;height:${t}px;--a:${a};--b:${b};--ta:${tintaDi(a)};--tb:${tintaDi(b)}` }, isi);
const latar = (id, w, t, s, [a, b]) => h('div', { class: 'hias', html: hias(id, w, t, s, a, b) });
/** Kecilkan tulisan bertanda data-pas sampai muat di tempatnya. */
function paskan(root) { for (const e of root.querySelectorAll('[data-pas]')) { let k = 1; const batas = parseFloat(e.dataset.pas) || Infinity; while (k > .4 && (e.scrollWidth > e.clientWidth + 1 || e.scrollHeight > batas)) { k -= .04; e.style.fontSize = `${k}em`; if (!e.dataset.dasar) { e.dataset.dasar = 1; } } }
  const r = root.querySelector('.sk-r'); if (r && !root.classList.contains('sk-etalase')) { const batas = ({ 'sk-cincin': 384, 'sk-rendabulat': 400, 'sk-karangan': 408, 'sk-kuno': 456 }[root.classList[2]] || root.offsetHeight - (root.classList.contains('sk-bulat') ? 62 : 26)); let z = parseFloat(getComputedStyle(r).fontSize); while (z > 9 && r.offsetTop + r.offsetHeight > batas) r.style.fontSize = `${z -= .5}px`; }
  return root; }
const pasTeks = (tag, kelas, isi, tinggi) => h(tag, { class: kelas }, h('span', { class: 'ps', 'data-pas': tinggi || 'x' }, isi));
const nomorWa = (t) => { const n = String(t || '').replace(/\D/g, ''); return n.startsWith('0') ? `62${n.slice(1)}` : n; };
export function kodeQr(teks, w = '#111') { const q = qrcode(0, 'M'); q.addData(teks); q.make(); const n = q.getModuleCount(); let p = ''; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (q.isDark(y, x)) p += `M${x} ${y}h1v1h-1z`; return h('i', { class: 'qr', html: `<svg viewBox="-2 -2 ${n + 4} ${n + 4}" shape-rendering="crispEdges"><path d="M-2-2h${n + 4}v${n + 4}h-${n + 4}z" fill="#fff"/><path d="${p}" fill="${w}"/></svg>` }); }
const logoEl = (d, nama, samar, a, b, bentuk = 'bulat') => d.logo ? h('img', { class: 'lg', src: d.logo, alt: '' }) : nama ? h('i', { class: `lg${samar}`, html: lambang(bentuk, inisial(nama), a, b, tintaDi(a)) }) : null;

/* ================= CV ================= */
function cv(P, mode, ukur) {
  const D = desain('cv', P.desain), W = warnaDari(P, 'cv'), R = pembaca('cv', P, mode), { t, d } = R;
  const foto = d.foto ? h('img', { class: 'ft', src: d.foto, alt: '' }) : mode === 'jadi' ? null : h('i', { class: `ft${R.samar}`, html: BONEKA });
  const bagian = (j, ...isi) => h('section', {}, h('h3', {}, j), isi);
  const kontak = () => { const l = [['Telepon', 'telp'], ['Email', 'email'], ['Alamat', 'alamat'], ['Lahir', 'ttl'], ['Tautan', 'tautan']].map(([n, k]) => { const v = t(k); return v && h('p', { class: `kt-${k}` }, h('small', {}, n), h('span', {}, v)); }).filter(Boolean); return l.length ? l : null; };
  const daftarBaris = (k, j, kelas = '') => { const x = R.mentah(k); return x ? bagian(j, h('ul', { class: `${kelas}${R.ada(k) ? '' : R.samar}` }, baris(x).map((q) => h('li', {}, q)))) : null; };
  const sisi = () => [['klasik', 'ats', 'puncak', 'miring', 'lembut', 'tegas'].includes(D.id) ? null : kontak() && bagian('Kontak', h('div', { class: 'kk' }, kontak())), daftarBaris('keahlian', 'Keahlian', 'ahli'), daftarBaris('pelatihan', 'Pelatihan'), daftarBaris('bahasa', 'Bahasa')].filter(Boolean);
  const blok = []; if (t('ringkas')) blok.push(() => bagian('Tentang Saya', h('p', { class: 'rk' }, t('ringkas'))));
  for (const [k, j, u] of [['kerja', 'Pengalaman Kerja', 'jabatan'], ['sekolah', 'Pendidikan', 'jurusan']]) { const [x, g] = R.daftar(k); x.forEach((q, i) => blok.push(() => h('section', { class: `bt${i ? ' lj' : ''}` }, i ? null : h('h3', {}, j), h('div', { class: `it${g}` }, h('div', { class: 'it-a' }, h('b', {}, q[u] || q.tempat), h('time', {}, q.waktu || '')), q[u] && q.tempat ? h('em', {}, q.tempat) : null, baris(q.uraian).length ? h('ul', {}, baris(q.uraian).map((z) => h('li', {}, z.replace(/^[-•*]\s*/, '')))) : null)))); }
  if (D.satu) sisi().forEach((x, i) => blok.push(() => sisi()[i]));
  const halaman = (isi, ke, k) => { const kepala = ke ? null : h('header', { class: 'cv-h' }, foto?.cloneNode(true), h('div', { class: 'nm' }, pasTeks('h1', '', t('nama')), h('p', { class: 'ps2' }, t('posisi')), ['klasik', 'ats', 'puncak', 'miring', 'lembut', 'tegas'].includes(D.id) ? h('div', { class: 'kb' }, kontak()) : null)); const e = bungkus(`cv cv-${D.id}${ke ? ' lanjutan' : ''}${foto ? '' : ' tf'}`, 794, 1123, W, D.font, h('div', { class: 'dk' }), kepala, D.satu ? null : h('aside', { class: 'sm' }, ke ? null : sisi()), h('div', { class: 'ut' }, isi.map((f) => f()))); e.style.setProperty('--k', k); return e; };
  const muat = (e) => { ukur.replaceChildren(e); paskan(e); return ['.ut', '.sm'].every((s) => { const q = e.querySelector(s); return !q || q.scrollHeight <= q.clientHeight + 1; }); };
  const hasil = []; for (const k of [1.1, 1.05, 1, .95, .9, .86]) { const e = halaman(blok, 0, k); if (muat(e)) { hasil.push(e); break; } }
  if (!hasil.length) { let sisa = [...blok]; for (let ke = 0; ke < 6 && sisa.length; ke++) { let n = sisa.length, e; while (n > 1 && !muat(e = halaman(sisa.slice(0, n), ke, .9))) n--; if (n === 1) muat(e = halaman(sisa.slice(0, 1), ke, .9)); hasil.push(e); sisa = sisa.slice(n); } }
  if (d.pakaiSurat) hasil.unshift(suratLamaran(R, W, D));
  return hasil;
}
function suratLamaran(R, W, D) {
  const { t, mentah } = R, dt = R.d.tanggal || hariIni(), [[sek], gs] = R.daftar('sekolah'), posisi = () => t('lowongan') || t('posisi') || '........................', pt = () => t('perusahaan') || '........................', sumber = mentah('sumber');
  const br = [['Nama', t('nama')], ['Tempat, tanggal lahir', t('ttl')], ['Pendidikan terakhir', sek ? h('span', { class: gs.trim() }, [sek.jurusan, sek.tempat].filter(Boolean).join(', ')) : null], ['Alamat', t('alamat')], ['Telepon / WA', t('telp')], ['Email', t('email')]].filter(([, v]) => v);
  return bungkus('srt', 794, 1123, W, D.font === 'barlow' ? 'albert' : D.font, h('p', { class: 'tg' }, t('kota') ? [t('kota'), ', '] : '', tgl(dt)), h('p', {}, 'Perihal: Lamaran pekerjaan'), h('p', {}, 'Yth. Bapak/Ibu Pimpinan HRD', h('br'), pt(), h('br'), 'di Tempat'), h('p', {}, 'Dengan hormat,'), h('p', {}, sumber ? ['Berdasarkan informasi lowongan dari ', t('sumber'), ', saya'] : 'Saya', ' mengajukan lamaran untuk posisi ', h('b', {}, posisi()), ' di ', pt(), '. Berikut data diri saya:'), h('table', {}, br.map(([k, v]) => h('tr', {}, h('td', {}, k), h('td', {}, ':'), h('td', {}, v)))), t('ringkas') ? h('p', {}, t('ringkas')) : null, h('p', {}, 'Sebagai bahan pertimbangan, saya lampirkan daftar riwayat hidup dan dokumen pendukung lainnya.'), h('p', {}, 'Saya berharap mendapat kesempatan wawancara agar dapat menjelaskan kemampuan saya lebih lanjut. Atas perhatian Bapak/Ibu, saya ucapkan terima kasih.'), h('div', { class: 'ttd' }, 'Hormat saya,', h('i'), h('b', {}, t('nama'))));
}

/* ================= KARTU NAMA ================= */
function kartu(P, mode, ukur) {
  const D = desain('kartu', P.desain), W = warnaDari(P, 'kartu'), R = pembaca('kartu', P, mode), { t, d } = R, [a, b] = W, blok = D.tata === 'blok', T = tema(D.hias);
  const usaha = R.mentah('usaha'), sm = d.usaha ? '' : R.samar, logo = () => logoEl(d, usaha, sm, blok ? '#ffffff' : D.tata === 'samping' ? b : a, blok ? a : b, T.logo);
  const kontak = h('div', { class: 'kt' }, ['telp', 'email', 'web', 'alamat'].map((k) => { const v = t(k); return v && h('span', {}, v); }));
  const depan = bungkus(`kn kn-${D.tata} kn-${D.id}`, 680, 416, W, D.font, latar(D.hias, 680, 416, D.tata === 'samping' ? 1.14 : .8, W), h('div', { class: 'kn-u' }, logo(), h('div', { class: 'us' }, pasTeks('strong', '', t('usaha'), 0), h('em', {}, t('bidang')))), h('div', { class: 'kn-b' }, h('div', { class: 'or' }, pasTeks('b', '', t('nama')), h('small', {}, t('jabatan'))), kontak));
  const qr = d.qr && nomorWa(R.mentah('telp')).length > 6, belakang = bungkus(`kn bl${qr ? ' ada-qr' : ''}`, 680, 416, W, D.font, h('div', { class: 'bl-h', html: hias(D.hias, 680, 416, .8, `${tintaDi(a)}`, tintaDi(a)).replaceAll('H-3Z" fill="#fff"', 'H-3Z" style="fill:var(--a)"') }), h('div', { class: 'bl-i' }, d.logo ? h('span', { class: 'lg-k' }, h('img', { class: 'lg', src: d.logo, alt: '' })) : usaha ? h('i', { class: `lg${sm}`, html: lambang(T.logo === 'cincin' ? 'bulat' : T.logo, inisial(usaha), b, a, tintaDi(b)) }) : null, pasTeks('strong', '', t('usaha')), h('em', {}, t('bidang'))), qr ? h('div', { class: 'bl-q' }, kodeQr(`https://wa.me/${nomorWa(R.mentah('telp'))}`), h('small', {}, 'Pindai untuk chat')) : null);
  return [depan, belakang].map((e) => { ukur.replaceChildren(e); return paskan(e); });
}

/* ================= DAFTAR HARGA ================= */
const HARGA = /^(.*?)[\s.:=–-]*(?:rp\.?\s*)?(\d[\d.,]*)\s*(k|rb|ribu|jt|juta)?\s*$/i;
export function uraiMenu(teks) { return baris(teks).map((x) => { const m = x.match(HARGA); let nama = x, harga = null; if (m && m[1]) { nama = m[1]; const f = (m[3] || '').toLowerCase(); harga = f ? parseFloat(m[2].replace(',', '.')) * (/^j/.test(f) ? 1e6 : 1e3) : Number(m[2].replace(/[.,]/g, '')); } const k = nama.match(/\(([^)]*)\)/); return { nama: nama.replace(/\s*\([^)]*\)\s*/, ' ').trim(), ket: k?.[1] || '', harga }; }); }
function menu(P, mode, ukur) {
  const D = desain('menu', P.desain), W = warnaDari(P, 'menu'), R = pembaca('menu', P, mode), { t, d } = R, T = D.gelap ? { pad: [70, 70, 84, 70], logo: 'cincin' } : tema(D.hias), [a, b] = W, nama = R.mentah('nama');
  const uang = (n) => n == null ? '' : d.gaya === 'k' && n >= 1000 ? `${String(Math.round(n / 100) / 10).replace('.', ',')}K` : `${d.gaya === 'rp' ? 'Rp ' : ''}${ribu(n)}`, [kel, g] = R.daftar('kelompok');
  const blok = kel.map((k) => () => h('section', { class: g }, k.judul ? h('h3', {}, k.judul) : null, h('ul', {}, uraiMenu(k.isi).map((x) => h('li', {}, h('p', {}, h('b', {}, x.nama), h('i'), h('span', {}, uang(x.harga))), x.ket ? h('small', {}, x.ket) : null)))));
  const qr = d.qr && nomorWa(R.mentah('telp')).length > 6;
  const halaman = (isi, ke, k, kolom) => { const [p1, p2, p3, p4] = T.pad, e = bungkus(`mn mn-${D.id}${D.gelap ? ' gelap' : ''}`, 794, 1123, W, D.font, D.gelap ? h('div', { class: 'gl' }) : latar(D.hias, 794, 1123, 1, W), h('div', { class: 'mn-i', style: `inset:${p1}px ${p2}px ${Math.max(60, p3 * .86)}px ${p4}px` }, h('header', {}, logoEl(d, d.logo ? nama : D.gelap ? '' : nama, d.nama ? '' : R.samar, a, b, T.logo), h('div', {}, pasTeks('h1', '', t('nama')), h('p', {}, t('slogan')))), h('h2', {}, h('span', {}, R.ada('judul') || CONTOH_DESAIN.menu[D.id]?.judul || 'Menu')), h('div', { class: `kl kl${kolom}` }, isi.map((f) => f())), h('footer', {}, qr ? h('div', { class: 'mq' }, kodeQr(`https://wa.me/${nomorWa(R.mentah('telp'))}`), h('small', {}, 'Pesan di sini')) : null, h('div', {}, t('catatan') && h('p', {}, t('catatan')), h('p', {}, h('b', {}, t('telp')), h('span', {}, t('alamat'))))))); e.style.setProperty('--k', k); return e; };
  const muat = (e) => { ukur.replaceChildren(e); paskan(e); const q = e.querySelector('.kl'); return q.scrollHeight <= q.clientHeight + 1 && q.scrollWidth <= q.clientWidth + 1; };
  const n = kel.reduce((x, k) => x + baris(k.isi).length + 2, 0), kolom = n > 19 ? 2 : 1; for (const k of [1.5, 1.4, 1.3, 1.2, 1.1, 1, .92, .85, .78]) { const e = halaman(blok, 0, k, kolom); if (muat(e)) return [e]; }
  const hasil = []; let sisa = [...blok]; for (let ke = 0; ke < 8 && sisa.length; ke++) { let i = sisa.length, e; while (i > 1 && !muat(e = halaman(sisa.slice(0, i), ke, .9, 2))) i--; if (i === 1) for (const k of [.9, .8, .7, .6]) if (muat(e = halaman(sisa.slice(0, 1), ke, k, 2))) break; hasil.push(e); sisa = sisa.slice(i); } return hasil;
}

/* ================= SERTIFIKAT ================= */
const urutNomor = (n, i) => n.replace(/\d+/, (x) => String(Number(x) + i).padStart(x.length, '0'));
const medali = (a, b) => `<svg viewBox="0 0 80 110" aria-hidden="true"><path d="M22 58L10 106l17-9 9 13 6-40zM58 58l12 48-17-9-9 13-6-40z" fill="${a}"/><path d="${Array.from({ length: 40 }, (_, i) => { const r = i % 2 ? 33 : 38, q = i * Math.PI / 20; return `${i ? 'L' : 'M'}${(40 + r * Math.cos(q)).toFixed(1)} ${(40 + r * Math.sin(q)).toFixed(1)}`; }).join('')}Z" fill="${b}"/><circle cx="40" cy="40" r="25" fill="none" stroke="#fff" stroke-width="2"/><path d="M40 24l4.900 10 11 1.600-8 7.800 1.900 11L40 49.200 30.200 54.400l1.900-11-8-7.800 11-1.600z" fill="#fff"/></svg>`;
function sertifikat(P, mode, ukur, satu) {
  const D = desain('sertifikat', P.desain), W = warnaDari(P, 'sertifikat'), R = pembaca('sertifikat', P, mode), { t, d } = R, [a, b] = W, L = JENIS.sertifikat, orang = baris(d.penerima), nama = orang.length ? orang : [null], no = R.mentah('nomor'), dt = d.tanggal || (mode === 'jadi' && !d.acara ? '' : hariIni());
  return (satu ? nama.slice(0, 1) : nama).map((x, i) => { const ttd = [['ttd1', 'jab1'], ['ttd2', 'jab2']].filter(([k]) => R.ada(k) || (mode !== 'jadi' && !(k === 'ttd2' && R.ada('ttd1')))), lg = logoEl(d, d.logo ? 'x' : '', '', a, b);
    const e = bungkus(`sf sf-${D.id}`, L.w, L.h, W, D.font, latar(D.hias, L.w, L.h, 1.04, W), h('div', { class: 'sf-i' }, lg, h('p', { class: 'py' }, t('penyelenggara')), pasTeks('h1', '', R.ada('judul') || R.c.judul), no ? h('p', { class: `no${R.ada('nomor') ? '' : R.samar}` }, `Nomor: ${urutNomor(no, i)}`) : null, h('p', { class: 'kp' }, 'diberikan kepada'), pasTeks('h2', '', x || (mode === 'jadi' ? h('span', { class: 'titik' }) : h('span', { class: R.samar.trim() }, R.c.penerima))), R.mentah('sebagai') ? h('p', { class: 'sb' }, 'sebagai ', h('b', {}, t('sebagai'))) : null, h('p', { class: 'ac' }, R.mentah('acara') ? [R.mentah('sebagai') ? 'dalam ' : 'atas partisipasinya dalam ', h('b', {}, t('acara'))] : null), h('p', { class: 'ur' }, t('uraian'))), h('div', { class: `sf-t n${ttd.length}` }, ttd.map(([k, j], q) => h('div', {}, h('small', {}, q === ttd.length - 1 && dt ? [t('kota') ? [t('kota'), ', '] : '', tgl(dt)] : '\u00a0'), h('i'), h('b', {}, t(k)), h('span', {}, t(j)))), h('i', { class: 'md', html: medali(a, b) })));
    ukur.replaceChildren(e); return paskan(e); });
}

/** Hasil: { hal: elemen halaman, mm: ukuran sebenarnya } */
export function susun(jenis, P, mode, ukur, satu) {
  if (jenis === 'stiker') { const D = desain('stiker', P.desain), B = BENTUK[D.b], R = pembaca('stiker', P, mode), e = stiker(D, B, warnaDari(P, 'stiker'), R, { h, bungkus, pasTeks }), s = (Number(P.data?.ukuran) || 5) * 10; ukur.replaceChildren(e); paskan(e); ukur.replaceChildren(); return { hal: [e], mm: D.b === 'tinggi' ? [s, s * 1.4] : D.b === 'lebar' ? [s * 1.4, s] : [s, s] }; }
  const hal = { cv, kartu, menu, sertifikat }[jenis](P, mode, ukur, satu); ukur.replaceChildren(); return { hal, mm: jenis === 'menu' ? KERTAS_MENU[P.data?.kertas] || KERTAS_MENU.A4 : JENIS[jenis].mm };
}
/** Susun satu desain berulang di kertas A4, dengan garis potong tipis. */
export function lembarA4(e, [w, t], bulat) {
  const SELA = 2, TEPI = 7, n = Math.max(1, Math.floor((210 - 2 * TEPI + SELA + .01) / (w + SELA))), m = Math.max(1, Math.floor((297 - 2 * TEPI + SELA + .01) / (t + SELA))), px = 794 / 210, x0 = (210 - n * w - (n - 1) * SELA) / 2, y0 = (297 - m * t - (m - 1) * SELA) / 2, L = h('article', { class: 'lb a4', style: 'width:794px;height:1123px' });
  const lebar = parseFloat(e.style.width); for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const c = e.cloneNode(true); c.style.transform = `scale(${w * px / lebar})`; L.append(h('div', { class: `pt${bulat ? ' bd' : ''}`, style: `left:${(x0 + i * (w + SELA)) * px}px;top:${(y0 + j * (t + SELA)) * px}px;width:${w * px}px;height:${t * px}px` }, c)); } L.dataset.n = n * m; return L;
}
