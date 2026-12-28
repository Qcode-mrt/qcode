// Pembuat undangan: pilih desain → isi data → cetak / kirim online. Semua data disimpan di peramban ini saja.
import { JENIS, KALIMAT, PENUTUP, GAYA_WA, pesanWa, pesanSendiri, tglPanjang, igNama, laguUrl, contoh, kemas, rapikan, noWa, namaAcara, https, slugOk } from './data.js';
import { THEMES, themeOf, KAT } from './ornamen.js';
import { h, kartu, muat } from './view.js';
import { PEMBUKA } from './gerak.js';
import { api, token } from './api.js';
import { ambil as ambilFotoHp, ambilLain, taruh, taruhLain, hapusSemua, kecilkan, kotakkan, bacaLagu, saring, saringLagu } from './foto.js';

const KEY = 'qcode-undangan', $ = (s, r = document) => r.querySelector(s);
const LANGKAH = [['desain', 'Desain'], ['isi', 'Isi data'], ['cetak', 'Cetak'], ['online', 'Kirim online']];
const UKURAN = {
  'a5':    { label: 'A5 · 1 kartu per lembar', page: '148mm 210mm', w: 148, ht: 210, per: 1, kol: 1 },
  'a4-2':  { label: 'A4 · 2 kartu ukuran A5', page: '297mm 210mm', w: 297, ht: 210, per: 2, kol: 2 },
  'a4-4':  { label: 'A4 · 4 kartu ukuran A6', page: '210mm 297mm', w: 210, ht: 297, per: 4, kol: 2 },
};
const BERAT = ['fotoHp', 'fotoMuka', 'laguHp'];   // disimpan di IndexedDB, bukan localStorage
const lokal = (x = {}) => ({ tamu: String(x.tamu || ''), pesan: pesanSendiri(x.pesan), gayaWa: GAYA_WA[x.gayaWa] ? x.gayaWa : '', fotoCetak: muatFoto(x.fotoCetak), fotoHp: [], fotoMuka: { a: '', b: '' }, laguHp: '', slug: slugOk(x.slug) ? x.slug : '', terbit: String(x.terbit || ''), media: x.media && typeof x.media === 'object' ? x.media : {} });
const S = { langkah: 'desain', jenis: 'nikah', kat: 'semua', galWarna: {}, d: null, semua: {}, ukuran: 'a4-4', sisi: 1, tamuMode: 'kosong' };
let app, tSimpan, tPrev, malas;

/* ───── Penyimpanan ───── */
const baca = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } };
const tulis = () => { try { localStorage.setItem(KEY, JSON.stringify({ aktif: S.d?.id, semua: S.semua }, (k, v) => BERAT.includes(k) ? undefined : v)); return true; } catch { toast('Penyimpanan browser penuh. Unduh cadangan lalu hapus undangan lama.'); return false; } };
const simpan = () => { if (S.d) S.semua[S.d.id] = S.d; clearTimeout(tSimpan); tSimpan = setTimeout(tulis, 300); };
const baru = (jenis, tema, warna) => { S.d = { ...contoh(jenis, tema, warna), id: `u${Date.now().toString(36)}`, ...lokal(), ubah: false }; simpan(); };
const muatFoto = (s) => /^data:image\/(jpeg|png|webp);/.test(s || '') ? s : '';

let tToast;
function toast(t) { let e = $('.toast'); if (!e) { e = h('div', { class: 'toast', role: 'status' }); document.body.append(e); } e.textContent = t; e.classList.add('on'); clearTimeout(tToast); tToast = setTimeout(() => e.classList.remove('on'), 2600); }
const salin = async (t, pesan) => { try { await navigator.clipboard.writeText(t); toast(pesan); } catch { toast('Tidak bisa menyalin otomatis di browser ini.'); } };
const unduh = (blobOrUrl, nama) => { const url = typeof blobOrUrl === 'string' ? blobOrUrl : URL.createObjectURL(blobOrUrl); const a = h('a', { href: url, download: nama }); document.body.append(a); a.click(); a.remove(); };
const berkas = () => (namaAcara(S.d) || 'undangan').toLowerCase().replace(/&/g, 'dan').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'undangan';

/* ───── Tamu & link ───── */
// Satu baris = satu tamu: "Nama" atau "Nama, 0812…"
const tamu = () => (S.d.tamu || '').split('\n').map(b => b.trim()).filter(Boolean).slice(0, 1000).map(b => { const m = /^(.*?)[,;\t]\s*(\+?[\d\s()-]{8,})$/.exec(b); return m ? { nama: m[1].trim().slice(0, 80), no: noWa(m[2]) } : { nama: b.slice(0, 80), no: '' }; });
// Nama tamu ditaruh setelah # supaya tidak terkirim ke server dan halamannya cepat dibuka
const alamatPendek = (slug) => /\.github\.io$/.test(location.hostname) ? `${location.host}${location.pathname}?u=${slug}` : `${location.host}/u/${slug}`;
const linkTamu = (n = '') => { const to = n ? `to=${encodeURIComponent(n)}` : ''; return sudahTerbit() ? `${location.protocol}//${alamatPendek(S.d.slug)}${to && `#${to}`}` : `${location.origin}${location.pathname}#u=${kemas(S.d)}${to && `&${to}`}`; };
const linkCoba = (n) => `${location.origin}${location.pathname}#u=${kemas(S.d)}&hp=${S.d.id}${n ? `&to=${encodeURIComponent(n)}` : ''}`;   // pratinjau di perangkat ini, lengkap dengan foto
const gayaWa = () => S.d.gayaWa || (S.d.nuansa === 'islami' ? 'islami' : 'formal');
const templat = () => S.d.pesan || pesanWa(S.d.jenis, gayaWa());
const pesan = (t) => { const isi = { nama: t.nama, link: linkTamu(t.umum ? '' : t.nama), mempelai: namaAcara(S.d), tanggal: tglPanjang(S.d.acara[0]?.tgl), pengundang: S.d.keluarga || namaAcara(S.d) }; return templat().replace(/\{(nama|link|mempelai|tanggal|pengundang)\}/g, (_, k) => isi[k]).replace(/\n{3,}/g, '\n\n').trim(); };
const sudahTerbit = () => !!(S.d.slug && S.d.terbit);
const belumIkut = () => [S.d.fotoHp.length && `${S.d.fotoHp.length} foto`, (S.d.fotoMuka.a || S.d.fotoMuka.b) && 'foto mempelai', S.d.laguHp && 'lagu'].filter(Boolean);

/* ───── Kerangka ───── */
/** Data dari Admin Undangan: undangan baru dengan isian itu, yang tidak diketahui dikosongkan (bukan contoh). */
function dariIsian(x) {
  if (!x || !JENIS[x.jenis]) return false;
  baru(x.jenis, 'daun', 0);
  const d = rapikan({ ...S.d, a: x.a, b: x.b, acara: x.acara, keluarga: x.keluarga, maps: x.maps, wa: x.wa, rek: [] });
  if (!d.acara.length) d.acara = [{ nama: 'Acara', tgl: '', mulai: '', selesai: '', tempat: '', alamat: '' }];
  Object.assign(S.d, d, { ubah: true }); S.jenis = d.jenis; simpan(); return true;
}
export function mulai(root, isian) {
  app = root; document.title = 'Undangan · QCode'; document.body.classList.add('ed');
  const db = baca();
  for (const [id, x] of Object.entries(db.semua || {})) { const d = rapikan(x); if (d) S.semua[id] = { ...d, id, ...lokal(x), ubah: !!x.ubah }; }
  S.d = S.semua[db.aktif] || null; if (S.d) { S.jenis = S.d.jenis; }
  const terisi = dariIsian(isian);
  app.replaceChildren(
    h('header', { class: 'top' }, h('a', { class: 'balik', href: '../', 'aria-label': 'Kembali ke QCode' }, '←'), h('h1', {}, 'Undangan'), h('div', { class: 'sel', id: 'sel' })),
    h('nav', { class: 'stp', 'aria-label': 'Langkah' }, LANGKAH.map(([k, l], i) => h('button', { type: 'button', 'data-k': k, onclick: () => ke(k) }, h('b', {}, String(i + 1)), l))),
    h('main', { id: 'isi' }), h('div', { id: 'cetakan', 'aria-hidden': 'true' }));
  document.fonts.addEventListener?.('loadingdone', () => muat(document));
  addEventListener('resize', () => { clearTimeout(tPrev); tPrev = setTimeout(() => muat(app), 150); });
  ke('desain'); if (terisi) toast('Data pemesan sudah terisi. Tinggal pilih desainnya.');
  // Foto dimuat menyusul dari IndexedDB
  Promise.all(Object.values(S.semua).map(async d => { d.fotoHp = await ambilFotoHp(d.id); const l = await ambilLain(d.id); d.fotoMuka = l.muka; d.laguHp = l.lagu; })).then(() => { if (S.langkah !== 'desain') ke(S.langkah); });
}
function ke(k) {
  if (k !== 'desain' && !S.d) { toast('Pilih satu desain dulu.'); k = 'desain'; }
  S.langkah = k; document.querySelectorAll('.stp button').forEach(b => b.setAttribute('aria-current', b.dataset.k === k ? 'step' : 'false'));
  daftar(); ({ desain, isi, cetak, online: kirim })[k](); scrollTo(0, 0);
}
// Pilihan undangan tersimpan
function daftar() {
  const ids = Object.keys(S.semua).reverse();
  $('#sel').replaceChildren(...(ids.length ? [h('select', { 'aria-label': 'Undangan tersimpan', onchange: (e) => { S.d = S.semua[e.target.value]; S.jenis = S.d.jenis; simpan(); ke(S.langkah === 'desain' ? 'isi' : S.langkah); } },
    ids.map(id => h('option', { value: id, selected: id === S.d?.id }, `${namaAcara(S.semua[id]) || 'Tanpa nama'} · ${JENIS[S.semua[id].jenis].label}`)))] : []));
}

/* ───── 1. Galeri desain ───── */
function desain() {
  const list = THEMES.filter(t => S.kat === 'semua' || t.kat === S.kat).sort((a, b) => b.cocok.includes(S.jenis) - a.cocok.includes(S.jenis));
  // Kartu baru digambar saat hampir terlihat, supaya galeri tetap ringan di HP
  malas?.disconnect(); malas = new IntersectionObserver((es) => es.forEach(x => { if (x.isIntersecting) { malas.unobserve(x.target); x.target.gambar(); } }), { rootMargin: '500px' });
  const gal = h('div', { class: 'gal' }, list.map(t => {
    const punya = S.d?.jenis === S.jenis, dipakai = punya && S.d.tema === t.id, w = S.galWarna[t.id] ?? (dipakai ? S.d.warna : 0);
    const kotak = h('div', { class: 'gk' }), gambar = (i) => { const c = contoh(S.jenis, t.id, i); if (punya && S.d.ubah) Object.assign(c, { a: S.d.a, b: S.d.b, acara: S.d.acara, judul: S.d.judul }); kotak.replaceChildren(kartu(c, 'sampul', '', { polos: true })); muat(kotak); };
    const pilih = () => { const i = S.galWarna[t.id] ?? w; if (S.d?.jenis === S.jenis) { S.d.tema = t.id; S.d.warna = i; simpan(); } else baru(S.jenis, t.id, i); toast(`Desain ${t.nama} dipakai`); ke('isi'); };
    const ket = h('small', {}, t.warna[w].n);
    const el = h('article', { class: `gc${dipakai ? ' on' : ''}` }, h('button', { type: 'button', class: 'gb', onclick: pilih, 'aria-label': `Pakai desain ${t.nama}` }, kotak),
      h('div', { class: 'gi' }, h('div', {}, h('h3', {}, t.nama), ket),
        h('div', { class: 'gw', role: 'group', 'aria-label': `Warna ${t.nama}` }, t.warna.map((c, i) => h('button', { type: 'button', 'aria-pressed': String(i === w), title: c.n, 'aria-label': `Warna ${c.n}`, style: `--a:${c.dark ? c.bg : c.c1 || c.bg2};--b:${c.r1 || c.acc}`, onclick: (e) => { S.galWarna[t.id] = i; gambar(i); ket.textContent = c.n; e.currentTarget.parentElement.querySelectorAll('button').forEach((b, j) => b.setAttribute('aria-pressed', String(j === i))); } })))));
    malas.observe(kotak); kotak.gambar = () => gambar(S.galWarna[t.id] ?? w); return el;
  }));
  $('#isi').className = 'pg'; $('#isi').replaceChildren(
    h('div', { class: 'kep' }, h('h2', {}, 'Mau bikin undangan apa?'), h('p', {}, `${THEMES.length} desain, masing-masing 3 warna. Satu desain bisa dicetak dan sekaligus jadi undangan online.`),
      h('div', { class: 'aks ktl' }, h('a', { class: 'bt', href: 'katalog/', target: '_blank', rel: 'noopener' }, 'Buka katalog & video'), tombol('Salin link katalog', () => salin(new URL('katalog/', location.href.split('#')[0]).href, 'Link katalog tersalin')))),
    h('div', { class: 'cps', role: 'group', 'aria-label': 'Jenis acara' }, Object.entries(JENIS).map(([k, j]) => h('button', { type: 'button', 'aria-pressed': String(k === S.jenis), onclick: () => { S.jenis = k; desain(); } }, j.label)),
      S.d?.jenis === S.jenis && h('button', { type: 'button', class: 'plus', onclick: () => { baru(S.jenis, S.d.tema, S.d.warna); toast('Undangan baru dibuat'); ke('isi'); } }, `+ Undangan ${JENIS[S.jenis].label.toLowerCase()} baru`)),
    h('div', { class: 'cps gaya', role: 'group', 'aria-label': 'Gaya desain' }, Object.entries(KAT).map(([k, l]) => h('button', { type: 'button', 'aria-pressed': String(k === S.kat), onclick: () => { S.kat = k; desain(); } }, l, h('small', {}, String(k === 'semua' ? THEMES.length : THEMES.filter(t => t.kat === k).length))))), gal);
}

/* ───── 2. Formulir ───── */
const ambil = (p) => p.split('.').reduce((o, k) => o?.[k], S.d);
const pasang = (p, v) => { const k = p.split('.'), z = k.pop(); k.reduce((o, x) => o[x], S.d)[z] = v; S.d.ubah = true; simpan(); segar(); };
const isian = (label, path, { tipe = 'text', bantu, max = 300, baris, contohnya, ...lain } = {}) => {
  const el = baris ? h('textarea', { rows: String(baris), maxlength: String(max) }) : h('input', { type: tipe, maxlength: ['text', 'url', 'tel'].includes(tipe) ? String(max) : null, placeholder: contohnya, ...lain });
  el.value = ambil(path) ?? ''; el.addEventListener('input', () => pasang(path, el.value));
  return h('label', { class: 'fl' }, h('span', {}, label), el, bantu && h('small', {}, bantu));
};
const dua = (...k) => h('div', { class: 'f2' }, ...k);
const grup = (judul, ket, ...k) => h('section', { class: 'fg' }, h('h3', {}, judul), ket && h('p', {}, ket), ...k);
const tombol = (t, fn, cls = '') => h('button', { type: 'button', class: `bt ${cls}`, onclick: fn }, t);

function isi() {
  const d = S.d, J = JENIS[d.jenis], anak = ['sunat', 'aqiqah', 'ultah'].includes(d.jenis);
  const orang = (k, judul, ket) => grup(judul, ket, dua(isian('Nama panggilan', `${k}.panggil`, { max: 60, bantu: 'Tampil besar di undangan' }), isian(d.jenis === 'syukuran' ? 'Nama acara' : 'Nama lengkap', `${k}.nama`, { max: 90 })), isian(d.jenis === 'syukuran' ? 'Keterangan (boleh kosong)' : 'Orang tua', `${k}.ortu`, { max: 200 }),
    d.jenis !== 'syukuran' && [h('div', { class: 'muka' }, d.fotoMuka[k] ? h('img', { src: d.fotoMuka[k], alt: `Foto ${d[k].panggil}` }) : h('span', { class: 'kos', 'aria-hidden': 'true' }), h('div', {}, h('b', {}, 'Foto di undangan online'), h('label', { class: 'bt' }, d.fotoMuka[k] ? 'Ganti foto' : 'Pilih foto', h('input', { type: 'file', accept: 'image/*', class: 'sr', 'data-muka': k, onchange: (e) => e.target.files[0] && fotoMuka(k, e.target.files[0]) })), d.fotoMuka[k] && tombol('Hapus', () => fotoMuka(k, null), 'kecil'))),
      J.dua && isian('Instagram (boleh kosong)', `${k}.ig`, { max: 100, contohnya: '@namaakun' })]);
  const ubahList = (nama, isi) => { d[nama] = isi; d.ubah = true; simpan(); isiUlang(); };
  const acara = grup('Waktu & tempat', null, d.acara.map((e, i) => h('div', { class: 'blk' }, h('div', { class: 'bk' }, h('b', {}, `Acara ${i + 1}`), d.acara.length > 1 && tombol('Hapus', () => ubahList('acara', d.acara.filter((_, j) => j !== i)), 'kecil')),
    dua(isian('Nama acara', `acara.${i}.nama`, { max: 60 }), isian('Tanggal', `acara.${i}.tgl`, { tipe: 'date' })), dua(isian('Jam mulai', `acara.${i}.mulai`, { tipe: 'time' }), isian('Jam selesai (boleh kosong)', `acara.${i}.selesai`, { tipe: 'time' })),
    isian('Nama tempat', `acara.${i}.tempat`, { max: 120 }), isian('Alamat', `acara.${i}.alamat`, { baris: 2 }))),
    d.acara.length < 3 && tombol('+ Tambah acara', () => { const l = d.acara.at(-1) || {}; ubahList('acara', [...d.acara, { nama: 'Acara', tgl: l.tgl || '', mulai: '', selesai: '', tempat: l.tempat || '', alamat: l.alamat || '' }]); }),
    h('label', { class: 'fl' }, h('span', {}, 'Zona waktu'), (() => { const s = h('select', {}, ['WIB', 'WITA', 'WIT'].map(z => h('option', { selected: z === d.zona }, z))); s.addEventListener('change', () => pasang('zona', s.value)); return s; })()),
    isian('Link Google Maps', 'maps', { tipe: 'url', max: 600, contohnya: 'https://maps.app.goo.gl/…', bantu: 'Jadi kode QR di kartu cetak dan tombol peta di undangan online.' }));
  const foto = grup('Foto', 'Boleh dilewati. Undangan tetap bagus tanpa foto.',
    h('div', { class: 'ft' }, d.fotoCetak ? h('img', { src: d.fotoCetak, alt: 'Foto kartu' }) : h('span', { class: 'kos', 'aria-hidden': 'true' }), h('div', {}, h('b', {}, 'Foto untuk kartu cetak'), h('label', { class: 'bt' }, d.fotoCetak ? 'Ganti foto' : 'Pilih foto', h('input', { type: 'file', accept: 'image/*', class: 'sr', onchange: (e) => e.target.files[0] && ambilFoto(e.target.files[0]) })), d.fotoCetak && tombol('Hapus', () => { d.fotoCetak = ''; simpan(); isiUlang(); }, 'kecil'))),
    );
  const prewed = grup(d.jenis === 'nikah' ? 'Foto prewedding (undangan online)' : 'Foto untuk undangan online', 'Maksimal 10 foto. Foto pertama tampil di halaman depan, semuanya masuk galeri.',
    h('div', { class: 'fw' }, d.fotoHp.map((f, i) => h('figure', {}, h('img', { src: f, alt: `Foto ${i + 1}` }), i === 0 ? h('b', {}, 'Depan') : h('button', { type: 'button', class: 'dpn', onclick: () => fotoHp([f, ...d.fotoHp.filter((_, j) => j !== i)]) }, 'Jadikan depan'), h('button', { type: 'button', class: 'hps', 'aria-label': `Hapus foto ${i + 1}`, onclick: () => fotoHp(d.fotoHp.filter((_, j) => j !== i)) }, '×')))),
    d.fotoHp.length < 10 && h('label', { class: 'bt utama', id: 'pilihFoto' }, d.fotoHp.length ? '+ Tambah foto' : 'Pilih foto dari galeri', h('input', { type: 'file', accept: 'image/*', multiple: true, class: 'sr', onchange: (e) => tambahFoto([...e.target.files]) })),
    h('details', {}, h('summary', {}, 'Pakai link foto (Google Drive)'), (() => { const t = h('textarea', { rows: '3', placeholder: 'https://drive.google.com/file/d/…' }); t.value = d.foto.join('\n'); t.addEventListener('input', () => pasang('foto', t.value.split('\n').map(x => x.trim()).filter(Boolean).slice(0, 10))); return h('label', { class: 'fl' }, h('span', {}, 'Link foto'), t, h('small', {}, 'Satu link per baris. Atur berbagi ke "Siapa saja yang memiliki link".')); })()));
  const kisah = grup(J.dua ? 'Kisah cinta' : 'Cerita singkat', 'Tampil sebagai garis waktu di undangan online. Bagian ini tidak muncul kalau kosong.',
    d.kisah.map((k, i) => h('div', { class: 'blk' }, h('div', { class: 'bk' }, h('b', {}, `Bagian ${i + 1}`), tombol('Hapus', () => ubahList('kisah', d.kisah.filter((_, j) => j !== i)), 'kecil')),
      dua(isian('Judul', `kisah.${i}.judul`, { max: 80, contohnya: ['Pertama bertemu', 'Mulai dekat', 'Lamaran'][i] || 'Menuju hari bahagia' }), isian('Waktu', `kisah.${i}.waktu`, { max: 40, contohnya: 'Maret 2024' })), isian('Cerita', `kisah.${i}.isi`, { baris: 3, max: 700 }))),
    d.kisah.length < 6 && tombol('+ Tambah bagian cerita', () => ubahList('kisah', [...d.kisah, { judul: '', waktu: '', isi: '' }])));
  const live = grup('Siaran langsung', 'Untuk tamu yang tidak bisa hadir. Tidak muncul kalau kosong.', isian('Link siaran', 'live', { tipe: 'url', max: 600, contohnya: 'https://instagram.com/…', bantu: 'Instagram, YouTube, TikTok, Zoom, atau lainnya.' }), isian('Jadwal siaran', 'liveKet', { max: 160, contohnya: 'Rabu, 24 Februari, 08.00 WIB' }));
  const pembuka = grup('Animasi pembuka', 'Yang dilihat tamu waktu memencet "Buka Undangan".', h('div', { class: 'cps' }, Object.entries(PEMBUKA).map(([k, l]) => h('button', { type: 'button', 'aria-pressed': String((d.bukaan || 'otomatis') === k), onclick: () => { pasang('bukaan', k); isiUlang(); } }, l))), h('div', { class: 'aks' }, h('a', { class: 'bt', target: '_blank', rel: 'noopener', href: '#', onclick: (e) => { e.currentTarget.href = linkCoba(''); } }, 'Lihat animasinya')));
  const lagu = grup('Musik', null, h('label', { class: 'ck' }, h('input', { type: 'checkbox', checked: d.musik, onchange: (e) => { pasang('musik', e.target.checked); isiUlang(); } }), 'Putar musik saat undangan dibuka'),
    d.musik && h('div', { class: 'blk lagu' }, h('b', {}, d.laguHp ? 'Lagu pilihan sendiri' : laguUrl(d.lagu) ? 'Lagu dari link' : 'Sekarang memakai musik lembut bawaan'), d.laguHp && h('audio', { controls: true, src: d.laguHp }),
      h('div', { class: 'aks' }, h('label', { class: 'bt' }, d.laguHp ? 'Ganti lagu' : 'Pilih lagu dari HP', h('input', { type: 'file', accept: '.mp3,.m4a,audio/mpeg,audio/mp4', class: 'sr', id: 'pilihLagu', onchange: (e) => e.target.files[0] && gantiLagu(e.target.files[0]) })), d.laguHp && tombol('Hapus', () => gantiLagu(null), 'kecil')),
      !d.laguHp && isian('Atau link lagu langsung', 'lagu', { tipe: 'url', max: 600, contohnya: 'https://…/lagu.mp3' }), h('small', {}, 'MP3 atau M4A, maksimal 6 MB. Pakai lagu yang memang boleh Anda gunakan.')));
  const kiri = h('div', { class: 'frm' },
    grup('Gaya kalimat', null, h('div', { class: 'cps' }, [['islami', 'Islami'], ['umum', 'Umum']].map(([k, l]) => h('button', { type: 'button', 'aria-pressed': String(d.nuansa === k), onclick: () => {
      const lama = KALIMAT[d.jenis][d.nuansa], bru = KALIMAT[d.jenis][k]; ['pembuka', 'kutip', 'sumber'].forEach(x => { if (d[x] === lama[x]) d[x] = bru[x]; });   // kalimat yang sudah diubah sendiri tidak ditimpa
      d.nuansa = k; simpan(); isiUlang(); } }, l))), isian('Judul undangan', 'judul', { max: 80 })),
    J.dua ? [orang('a', 'Mempelai wanita'), orang('b', 'Mempelai pria')] : orang('a', anak ? 'Data anak' : 'Data acara'),
    acara, grup('Kalimat undangan', null, isian('Pembuka', 'pembuka', { baris: 4, max: 500 }), isian('Kutipan / doa', 'kutip', { baris: 3, max: 500 }), isian('Sumber kutipan', 'sumber', { max: 80 }), isian('Penutup', 'penutup', { baris: 3, max: 500 }), isian('Kami yang mengundang', 'keluarga', { max: 160 }), isian('Turut mengundang (boleh kosong)', 'turut', { baris: 2, max: 600 })), prewed, foto, kisah, live, pembuka, lagu,
    grup('Khusus undangan online', null, isian('Nomor WhatsApp untuk konfirmasi hadir', 'wa', { tipe: 'tel', max: 20, contohnya: '0812…', bantu: 'Jawaban tamu masuk ke nomor ini. Kosongkan bila tidak perlu.' }),
      d.rek.map((r, i) => h('div', { class: 'blk' }, h('div', { class: 'bk' }, h('b', {}, `Rekening / e-wallet ${i + 1}`), tombol('Hapus', () => ubahList('rek', d.rek.filter((_, j) => j !== i)), 'kecil')), dua(isian('Bank / e-wallet', `rek.${i}.bank`, { max: 40 }), isian('Nomor', `rek.${i}.no`, { max: 40 })), isian('Atas nama', `rek.${i}.an`, { max: 60 }))),
      d.rek.length < 3 && tombol('+ Tambah rekening tanda kasih', () => ubahList('rek', [...d.rek, { bank: '', no: '', an: '' }])), isian('Alamat kirim kado (boleh kosong)', 'alamatKado', { baris: 2 }),
      h('label', { class: 'ck' }, h('input', { type: 'checkbox', checked: d.buku, onchange: (e) => pasang('buku', e.target.checked) }), 'Tampilkan buku tamu (setelah diterbitkan)')),
    grup('Kelola', null, h('div', { class: 'aks' }, tombol('Unduh cadangan', () => unduh(new Blob([JSON.stringify(S.d)], { type: 'application/json' }), `${berkas()}.json`)),
      h('label', { class: 'bt' }, 'Buka cadangan', h('input', { type: 'file', accept: '.json,application/json', class: 'sr', onchange: async (e) => { try { const x = JSON.parse(await e.target.files[0].text()), r = rapikan(x); if (!r) throw 0; S.d = { ...r, id: `u${Date.now().toString(36)}`, ...lokal({ ...x, slug: '', terbit: '', media: {} }), fotoHp: saring(x.fotoHp), fotoMuka: { a: saring([x.fotoMuka?.a])[0] || '', b: saring([x.fotoMuka?.b])[0] || '' }, laguHp: saringLagu(x.laguHp), ubah: true }; await Promise.all([taruh(S.d.id, S.d.fotoHp), taruhLain(S.d.id, 'a', S.d.fotoMuka.a), taruhLain(S.d.id, 'b', S.d.fotoMuka.b), taruhLain(S.d.id, 'lagu', S.d.laguHp)]); S.jenis = r.jenis; simpan(); toast('Cadangan dibuka'); ke('isi'); } catch { toast('Berkas ini bukan cadangan undangan.'); } } })),
      (() => { const b = tombol('Hapus undangan ini', () => { if (sudahTerbit()) return toast('Undangan masih tayang. Turunkan dulu di Kirim online.'); if (!b.dataset.y) { b.dataset.y = '1'; b.textContent = 'Pencet lagi untuk hapus'; setTimeout(() => { delete b.dataset.y; b.textContent = 'Hapus undangan ini'; }, 3500); return; } hapusSemua(S.d.id).catch(() => {}); delete S.semua[S.d.id]; S.d = null; tulis(); toast('Undangan dihapus'); ke('desain'); }, 'bahaya'); return b; })())),
    h('div', { class: 'lanjut' }, tombol('Cetak undangan', () => ke('cetak'), 'utama'), tombol('Kirim online', () => ke('online'), 'utama')));
  $('#isi').className = 'pg dua'; $('#isi').replaceChildren(kiri, h('aside', { class: 'prv' }, h('div', { id: 'prv', class: 'prv-k' })), h('button', { type: 'button', class: 'lihat', onclick: intip }, 'Lihat kartu'));
  segar(0);
}
const isiUlang = () => { const y = scrollY; isi(); scrollTo(0, y); daftar(); };
function segar(ms = 220) { clearTimeout(tPrev); tPrev = setTimeout(() => { const p = $('#prv'); if (p) { p.replaceChildren(kartu(S.d, 'satu')); muat(p); } daftar(); }, ms); }
function intip() { const w = h('div', { class: 'dk' }, kartu(S.d, 'satu')), dlg = h('dialog', { class: 'intip', onclick: () => dlg.close(), onclose: () => dlg.remove() }, w, h('button', { type: 'button', class: 'bt' }, 'Tutup')); document.body.append(dlg); dlg.showModal(); muat(dlg); }
async function fotoHp(isi) { S.d.fotoHp = isi; S.d.ubah = true; try { await taruh(S.d.id, isi); } catch { toast('Foto tidak bisa disimpan. Ruang penyimpanan HP mungkin penuh.'); } simpan(); isiUlang(); }
async function simpanLain(k, isi) { S.d.ubah = true; try { await taruhLain(S.d.id, k, isi); } catch { toast('Tidak bisa disimpan. Ruang penyimpanan HP mungkin penuh.'); } simpan(); isiUlang(); }
async function fotoMuka(k, f) { let isi = ''; if (f) { try { isi = await kotakkan(f); } catch { return toast('Foto ini tidak bisa dibaca. Coba format JPG atau PNG.'); } } S.d.fotoMuka[k] = isi; await simpanLain(k, isi); }
async function gantiLagu(f) { let isi = ''; if (f) { try { isi = await bacaLagu(f); } catch (e) { return toast(e.message); } } S.d.laguHp = isi; await simpanLain('lagu', isi); if (isi) toast('Lagu dipasang'); }
async function tambahFoto(files) {
  const id = S.d.id, sisa = 10 - S.d.fotoHp.length, baru = []; let gagal = 0; toast('Menyiapkan foto…');
  for (const f of files.slice(0, sisa)) { try { baru.push(await kecilkan(f)); } catch { gagal++; } }
  if (S.d?.id !== id) return;
  await fotoHp([...S.d.fotoHp, ...baru]);
  toast(gagal ? `${gagal} foto tidak bisa dibaca. Coba format JPG.` : files.length > sisa ? 'Maksimal 10 foto, sisanya tidak dimasukkan.' : `${baru.length} foto ditambahkan`);
}
async function ambilFoto(f) {
  try { const b = await createImageBitmap(f, { imageOrientation: 'from-image' }), n = 720, s = Math.min(b.width, b.height), c = h('canvas', { width: n, height: n }); c.getContext('2d').drawImage(b, (b.width - s) / 2, (b.height - s) * .35, s, s, 0, 0, n, n); S.d.fotoCetak = c.toDataURL('image/jpeg', .86); S.d.ubah = true; simpan(); isiUlang(); }
  catch { toast('Foto ini tidak bisa dibaca. Coba format JPG atau PNG.'); }
}
const ingat = () => !S.d.ubah && h('p', { class: 'ingat' }, 'Isinya masih contoh. ', tombol('Isi data dulu', () => ke('isi'), 'kecil'));

/* ───── 3. Cetak ───── */
const kosongTamu = () => S.tamuMode === 'kosong' || !tamu().length;
function lembar() {
  const u = UKURAN[S.ukuran], orang = kosongTamu() ? Array(u.per).fill('') : tamu().map(t => t.nama), out = [];
  for (let i = 0; i < orang.length; i += u.per) {
    const grup = orang.slice(i, i + u.per), depan = Array.from({ length: u.per }, (_, j) => j < grup.length ? grup[j] : null);
    const hal = (sisi, arr) => h('section', { class: 'lbr', style: `width:${u.w}mm;height:${u.ht}mm;grid-template-columns:repeat(${u.kol},1fr)` }, arr.map(n => n == null ? h('div') : kartu(S.d, sisi, n)));
    if (S.sisi === 1) out.push(hal('satu', depan));
    else { const belakang = []; for (let r = 0; r < u.per; r += u.kol) belakang.push(...depan.slice(r, r + u.kol).reverse()); out.push(hal('sampul', depan), hal('isi', belakang)); }   // kolom dibalik agar pas saat bolak-balik
  }
  return out;
}
function cetak() {
  const n = tamu().length, u = UKURAN[S.ukuran], kartuN = kosongTamu() ? u.per : n, lbr = Math.ceil(kartuN / u.per);
  const pil = (nama, opsi, val, set) => h('fieldset', { class: 'pil' }, h('legend', {}, nama), opsi.map(([k, l, s]) => h('label', {}, h('input', { type: 'radio', name: nama, checked: k === val, onchange: () => { set(k); cetak(); } }), h('span', {}, h('b', {}, l), s && h('small', {}, s)))));
  const btn = tombol('Cetak / simpan PDF', jalankanCetak, 'utama');
  $('#isi').className = 'pg dua'; $('#isi').replaceChildren(h('div', { class: 'frm' }, ingat(),
    h('section', { class: 'fg' }, h('h3', {}, 'Cetak undangan'),
      pil('Ukuran', Object.entries(UKURAN).map(([k, v]) => [k, v.label]), S.ukuran, v => { S.ukuran = v; }),
      pil('Isi kartu', [[1, 'Satu sisi', 'Semua keterangan di satu halaman'], [2, 'Bolak-balik', 'Depan sampul, belakang keterangan acara']], S.sisi, v => { S.sisi = v; }),
      pil('Nama tamu', [['kosong', 'Dikosongkan', 'Nama ditulis tangan atau ditempel label'], ['daftar', 'Dari daftar tamu', n ? `${n} tamu, tiap kartu langsung bernama` : 'Isi daftar tamu di bawah']], S.tamuMode, v => { S.tamuMode = v; }),
      S.tamuMode === 'daftar' && kotakTamu(() => { const b = $('#hit'); if (b) b.textContent = hitungan(); })),
    h('div', { class: 'aks besar' }, btn, tombol('Unduh gambar', unduhGambar)), h('p', { class: 'ingat', id: 'kecil', hidden: true }, `Tulisannya kecil di ukuran ini. ${S.sisi === 1 ? 'Pilih bolak-balik, ukuran A5, atau pendekkan kalimatnya.' : 'Pilih ukuran A5 atau pendekkan kalimatnya.'}`), h('p', { class: 'ket', id: 'hit' }, hitungan()),
    h('ul', { class: 'tips' }, h('li', {}, 'Di jendela cetak, pilih margin "Tidak ada" dan aktifkan "Grafis latar belakang".'), h('li', {}, 'Mau jadi file? Pilih printer "Simpan sebagai PDF", lalu bawa ke percetakan.'), S.sisi === 2 && h('li', {}, S.ukuran === 'a4-2' ? 'Bolak-balik: pilih balik di sisi pendek.' : 'Bolak-balik: pilih balik di sisi panjang.'))),
    h('aside', { class: 'prv' }, h('div', { class: `prv-k${S.sisi === 2 ? ' dbl' : ''}`, id: 'prv' }, S.sisi === 1 ? kartu(S.d, 'satu', kosongTamu() ? '' : tamu()[0].nama) : [kartu(S.d, 'sampul', kosongTamu() ? '' : tamu()[0].nama), kartu(S.d, 'isi')])));
  muat($('#prv')); document.fonts.ready.then(cekKecil);
  // Ukuran huruf sebenarnya di kertas (mm); di bawah 2,5 mm sulit dibaca
  function cekKecil() { const k = $('#prv .kc:last-child'), t = $('#kecil'); if (!k || !t) return; muat($('#prv')); const mm = parseFloat(getComputedStyle(k.querySelector('.kc-in')).fontSize) / k.clientWidth * (u.w / u.kol); t.hidden = mm >= 2.5; }
  function hitungan() { const m = tamu().length, k = kosongTamu() ? u.per : m, l = Math.ceil(k / u.per); return kosongTamu() ? `1 lembar berisi ${k} kartu. Atur jumlah salinannya di jendela cetak.` : `${m} kartu di ${l} lembar kertas.`; }
}
async function jalankanCetak() {
  const c = $('#cetakan'); c.replaceChildren(...lembar());
  let st = $('#ukr'); if (!st) { st = h('style', { id: 'ukr' }); document.head.append(st); } st.textContent = `@page{size:${UKURAN[S.ukuran].page};margin:0}`;
  c.classList.add('ukur'); await document.fonts.ready; muat(c); c.classList.remove('ukur');
  const judul = document.title; document.title = `Undangan ${berkas()}`; addEventListener('afterprint', () => { document.title = judul; }, { once: true });
  print();
}
let libGambar;
const muatLibGambar = () => libGambar ||= new Promise((ok, no) => { const s = h('script', { src: 'lib/html-to-image.js', onload: ok, onerror: no }); document.head.append(s); });
/** Gambar 1200×630 untuk pratinjau WhatsApp: sampul desain yang dipilih + nama & tanggal. */
async function gambarWa(d) {
  const k = kartu({ ...d, fotoCetak: d.fotoHp[0] || d.fotoCetak }, 'sampul', '', { polos: true }), w = h('div', { class: 'jepret' }), e0 = d.acara[0];
  const og = h('div', { class: `og t-${d.tema}`, style: k.getAttribute('style') }, h('div', { class: 'og-k' }, k),
    h('div', { class: 'og-t' }, h('small', {}, d.judul), h('b', {}, namaAcara(d)), e0?.tgl && h('span', {}, tglPanjang(e0.tgl)), h('em', {}, 'Buka undangan')));
  w.append(og); document.body.append(w);
  try {
    await muatLibGambar(); await document.fonts.ready; muat(w);
    const b = og.querySelector('b'); for (let s = 104; s > 40 && (b.offsetHeight > 270 || b.scrollWidth > b.clientWidth + 1); s -= 4) b.style.fontSize = `${s}px`;
    return await htmlToImage.toJpeg(og, { pixelRatio: 1, quality: .86, width: 1200, height: 630 });
  } catch { libGambar = null; return ''; } finally { w.remove(); }
}
async function unduhGambar(e) {
  const b = e.currentTarget, teks = b.textContent; b.disabled = true; b.textContent = 'Menyiapkan…';
  const w = h('div', { class: 'jepret' });
  try {
    await muatLibGambar();
    document.body.append(w); const n = kosongTamu() ? '' : tamu()[0].nama;
    for (const sisi of S.sisi === 1 ? ['satu'] : ['sampul', 'isi']) {
      const k = kartu(S.d, sisi, n, { polos: !n }); w.replaceChildren(k); await document.fonts.ready; muat(w);
      unduh(await htmlToImage.toPng(k, { pixelRatio: 2.8 }), `undangan-${berkas()}${S.sisi === 1 ? '' : `-${sisi}`}.png`);
    }
    toast('Gambar tersimpan. Bisa dipasang di status WhatsApp.');
  } catch { libGambar = null; toast('Gagal membuat gambar. Coba "Cetak / simpan PDF".'); }
  finally { w.remove(); b.disabled = false; b.textContent = teks; }
}

/* ───── Terbitkan ke link pendek (Apps Script QCode) ───── */
// Minta PIN admin portal sekali; hasilnya token sesi
function mintaPin() {
  return new Promise((ok) => {
    const inp = h('input', { type: 'password', inputmode: 'numeric', autocomplete: 'current-password', required: true }), er = h('p', { class: 'er', role: 'alert' }), b = h('button', { type: 'submit', class: 'bt utama' }, 'Lanjut'); let hasil = '';
    const dlg = h('dialog', { class: 'pin', onclose: () => { dlg.remove(); ok(hasil); } }, h('form', { onsubmit: async (e) => { e.preventDefault(); b.disabled = true; b.textContent = 'Memeriksa…'; er.textContent = ''; try { hasil = (await api('adminLogin', inp.value)).token; token.set(hasil); dlg.close(); } catch (x) { er.textContent = x.message; inp.select(); } finally { b.disabled = false; b.textContent = 'Lanjut'; } } },
      h('h3', {}, 'PIN admin'), h('label', { class: 'fl' }, h('span', {}, 'Sama dengan PIN Mode admin di portal QCode'), inp), er, h('div', { class: 'aks' }, b, tombol('Batal', () => dlg.close()))));
    document.body.append(dlg); dlg.showModal(); inp.focus();
  });
}
// Jalankan perintah admin; bila sesi habis, minta PIN lagi lalu ulangi sekali
async function admin(fn, ...args) {
  for (let i = 0; i < 2; i++) {
    const t = token.get() || await mintaPin(); if (!t) throw new Error('BATAL');
    try { return await api(fn, t, ...args); } catch (e) { if (e.message !== 'SESSION_EXPIRED') throw e; token.set(''); }
  }
  throw new Error('Sesi admin habis. Coba lagi.');
}
const sidik = async (t) => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t)))].slice(0, 12).map(b => b.toString(16).padStart(2, '0')).join('');
async function terbitkan(slug, kabar) {
  const d = S.d, media = {}, antre = [...d.fotoHp.map((f, i) => [`foto-${i + 1}`, f]), ...['a', 'b'].filter(k => d.fotoMuka[k]).map(k => [`mempelai-${k}`, d.fotoMuka[k]]), ...(d.laguHp && d.musik ? [['lagu', d.laguHp]] : [])], ref = {};
  const lama = d.terbit === slug ? d.media : {};   // file yang tidak berubah tidak diunggah ulang
  for (const [i, [nama, isi]] of antre.entries()) { const s = await sidik(isi); if (!lama[s] && !media[s]) kabar(`Mengunggah ${nama === 'lagu' ? 'lagu' : 'foto'} (${i + 1}/${antre.length})…`); media[s] ||= lama[s] || await admin('undUnggah', slug, nama, isi); ref[nama] = media[s]; }
  kabar('Membuat gambar untuk WhatsApp…');
  const og = await gambarWa(d); if (og) { const s = await sidik(og); media[s] = lama[s] || await admin('undUnggah', slug, 'pratinjau-wa', og); ref.og = media[s]; }
  kabar('Menerbitkan…');
  const x = rapikan(d); x.foto = [...d.fotoHp.map((_, i) => ref[`foto-${i + 1}`]), ...x.foto].slice(0, 10);
  ['a', 'b'].forEach(k => { if (ref[`mempelai-${k}`]) x[k].foto = ref[`mempelai-${k}`]; }); if (ref.lagu) x.lagu = ref.lagu; if (ref.og) x.og = ref.og;
  await admin('undTerbit', slug, x, d.id);
  Object.assign(d, { slug, terbit: slug, media }); S.semua[d.id] = d; clearTimeout(tSimpan); tulis();
  // Buka sekali dari sini supaya pratinjau WhatsApp sudah siap saat link dikirim
  if (ref.og && !/\.github\.io$/.test(location.hostname)) { kabar('Menyiapkan pratinjau WhatsApp…'); await Promise.race([Promise.allSettled([fetch(`/u/${slug}`), fetch(`/api/og?u=${slug}&v=${ref.og.slice(6)}`)]), new Promise(r => setTimeout(r, 12e3))]); }
}
function kartuTerbit(selesai) {
  const d = S.d, usul = berkas().replace(/-dan-/g, '-').slice(0, 40), inp = h('input', { type: 'text', maxlength: '60', autocapitalize: 'none', spellcheck: 'false', readOnly: sudahTerbit() }), alamat = h('small'), er = h('p', { class: 'er', role: 'alert' });
  inp.value = d.slug || usul; const lihat = () => { alamat.textContent = alamatPendek(inp.value.trim().toLowerCase() || '…'); }; inp.addEventListener('input', lihat); lihat();
  const btn = tombol(sudahTerbit() ? 'Perbarui undangan' : 'Terbitkan undangan', async () => {
    const slug = inp.value.trim().toLowerCase(), teks = btn.textContent; er.textContent = '';
    if (!slugOk(slug)) { er.textContent = 'Nama pendek: huruf kecil, angka, dan tanda - saja, minimal 2 huruf.'; return; }
    btn.disabled = true;
    try { await terbitkan(slug, t => { btn.textContent = t; }); toast(teks.startsWith('Perbarui') ? 'Undangan diperbarui' : 'Undangan sudah tayang'); if (S.d === d && S.langkah === 'online') kirim(); selesai?.(); }
    catch (e) { if (e.message !== 'BATAL') er.textContent = e.message; btn.disabled = false; btn.textContent = teks; }
  }, 'utama');
  const turun = sudahTerbit() && tombol('Turunkan', async () => {
    if (!turun.dataset.y) { turun.dataset.y = '1'; turun.textContent = 'Pencet lagi, link akan mati'; setTimeout(() => { delete turun.dataset.y; turun.textContent = 'Turunkan'; }, 3500); return; }
    turun.disabled = true; try { await admin('undHapus', d.slug, d.id); Object.assign(d, { terbit: '', media: {} }); simpan(); toast('Undangan diturunkan'); kirim(); } catch (e) { if (e.message !== 'BATAL') er.textContent = e.message; turun.disabled = false; }
  }, 'bahaya');
  return h('section', { class: 'fg' }, h('h3', {}, 'Link pendek'), h('p', {}, sudahTerbit() ? 'Undangan sudah tayang. Semua link di bawah memakai alamat pendek ini.' : `Terbitkan supaya link-nya pendek, gambar di WhatsApp ikut desain ini${belumIkut().length ? `, ${belumIkut().join(', ')} ikut tampil,` : ''} dan buku tamu aktif.`),
    h('label', { class: 'fl' }, h('span', {}, 'Nama pendek'), inp, alamat), er, h('div', { class: 'aks' }, btn, turun));
}
/** Sebelum dibagikan: buat link pendek dulu. buat(teks, tutup) mengembalikan tombol aksi dengan link terbaru. */
function tawarPendek(buat) {
  const tutup = () => dlg.close(), dlg = h('dialog', { class: 'pin', onclose: () => dlg.remove() });
  const jadi = () => dlg.replaceChildren(h('h3', {}, 'Link pendek sudah jadi'), h('p', { class: 'lk' }, linkTamu()), h('div', { class: 'aks' }, buat('', tutup), tombol('Tutup', tutup)));
  dlg.append(kartuTerbit(jadi), h('div', { class: 'aks' }, buat('Pakai link panjang', tutup), tombol('Batal', tutup)));
  document.body.append(dlg); dlg.showModal();
}
/** Tombol yang membagikan link; selama belum terbit, tawarkan link pendek dulu. */
const tblSalin = (teks, isi, kabar, k) => tombol(teks, () => sudahTerbit() ? salin(isi(), kabar) : tawarPendek((t, tutup) => tombol(t || 'Salin', () => { salin(isi(), kabar); tutup(); }, t ? '' : 'utama')), k);
const tblWa = (teks, href) => h('a', { class: 'bt wa', href: href(), target: '_blank', rel: 'noopener noreferrer', onclick: (e) => {
  if (sudahTerbit()) { e.currentTarget.href = href(); e.currentTarget.classList.add('sudah'); return; }
  e.preventDefault(); tawarPendek((t, tutup) => h('a', { class: t ? 'bt' : 'bt wa', href: href(), target: '_blank', rel: 'noopener noreferrer', onclick: tutup }, t || 'Kirim ke WA'));
} }, teks);
function kartuBuku() {
  const d = S.d, list = h('div', { class: 'tm' }), btn = tombol('Lihat ucapan & kehadiran', () => muatBuku());
  const csv = (u) => { const q = (v) => `"${String(v).replace(/^[=+\-@]/, "'$&").replace(/"/g, '""')}"`; unduh(new Blob(['\ufeff' + [['Waktu', 'Nama', 'Kehadiran', 'Jumlah', 'Ucapan'], ...u.map(x => [new Date(x.waktu).toLocaleString('id-ID'), x.nama, x.hadir, x.jumlah, x.ucapan])].map(b => b.map(q).join(';')).join('\r\n')], { type: 'text/csv' }), `buku-tamu-${d.slug}.csv`); };
  const muatBuku = async () => {
    btn.disabled = true; btn.textContent = 'Memuat…';
    try {
      const u = await admin('undKelolaUcapan', d.slug), hadir = u.filter(x => x.hadir === 'Hadir');
      list.replaceChildren(h('div', { class: 'bk' }, h('b', {}, `${hadir.reduce((n, x) => n + x.jumlah, 0)} orang akan hadir dari ${u.length} jawaban`), u.length > 0 && tombol('Unduh Excel', () => csv(u), 'kecil')),
        h('ul', {}, u.map(x => { const b = tombol(x.tampil ? 'Sembunyikan' : 'Tampilkan', async () => { b.disabled = true; try { await admin('undTampilkan', d.slug, x.id, !x.tampil); x.tampil = !x.tampil; b.textContent = x.tampil ? 'Sembunyikan' : 'Tampilkan'; b.closest('li').classList.toggle('sm', !x.tampil); } catch (e) { if (e.message !== 'BATAL') toast(e.message); } b.disabled = false; }, 'kecil');
          return h('li', { class: x.tampil ? '' : 'sm' }, h('span', {}, h('b', {}, x.nama), h('small', {}, `${x.hadir}${x.jumlah ? ` · ${x.jumlah} orang` : ''}${x.ucapan ? ` · ${x.ucapan}` : ''}`)), b); })));
    } catch (e) { if (e.message !== 'BATAL') toast(e.message); }
    btn.disabled = false; btn.textContent = 'Muat ulang';
  };
  return h('section', { class: 'fg' }, h('h3', {}, 'Buku tamu'), h('p', {}, 'Ucapan yang tidak pantas bisa disembunyikan dari undangan.'), btn, list);
}

/* ───── 4. Undangan online ───── */
function kotakTamu(cb) { const t = h('textarea', { rows: '6', placeholder: 'Bapak Ahmad & Keluarga\nIbu Siti, 081234567890\nRekan kantor' }); t.value = S.d.tamu; t.addEventListener('input', () => { S.d.tamu = t.value; simpan(); cb?.(); }); return h('label', { class: 'fl' }, h('span', {}, 'Daftar tamu'), t, h('small', {}, 'Satu baris satu tamu. Tambahkan koma dan nomor WA bila ada.')); }
function kirim() {
  const d = S.d, bingkai = h('iframe', { title: 'Pratinjau undangan online', src: linkCoba(tamu()[0]?.nama || '') });
  const isiTamu = h('div', { class: 'tm' }); let tT;
  const gambar = () => { const l = tamu(); isiTamu.replaceChildren(...(l.length ? [h('div', { class: 'bk' }, h('b', {}, `${l.length} tamu`), tblSalin('Salin semua link', () => l.map(t => `${t.nama}\n${linkTamu(t.nama)}`).join('\n\n'), `${l.length} link tersalin`, 'kecil')),
    h('ul', {}, l.map(t => h('li', {}, h('span', {}, h('b', {}, t.nama), t.no && h('small', {}, `+${t.no}`)), tblWa('Kirim WA', () => `https://wa.me/${t.no}?text=${encodeURIComponent(pesan(t))}`), tblSalin('Salin', () => pesan(t), `Pesan untuk ${t.nama} tersalin`, 'kecil'))))] : [])); };
  const hrefUmum = () => `https://wa.me/?text=${encodeURIComponent(pesan({ nama: 'Bapak/Ibu/Saudara/i', umum: 1 }).replace(/Bapak\/Ibu\/Saudara\/i\s*\n\*Bapak\/Ibu\/Saudara\/i\*/, '*Bapak/Ibu/Saudara/i*'))}`;
  const waUmum = tblWa('Bagikan ke WA', hrefUmum);
  gambar();
  // Kotak pesan: gaya siap pakai, pratinjau seperti di WA, dan ubah sendiri
  const kotakPesan = h('div', { class: 'frm' }), balon = h('div', { class: 'wa-b' }), pertama = () => tamu()[0] || { nama: 'Bapak Ahmad & Keluarga', no: '' };
  const tebal = (t) => t.split(/(\*[^*\n]+\*|https?:\/\/\S+)/).map(x => /^\*.+\*$/.test(x) ? h('b', {}, x.slice(1, -1)) : /^https?:/.test(x) ? h('i', {}, x.length > 64 ? `${x.slice(0, 60)}…` : x) : x);
  const segarPesan = () => { balon.replaceChildren(...tebal(pesan(pertama()))); waUmum.href = hrefUmum(); clearTimeout(tT); tT = setTimeout(gambar, 300); };
  const gambarPesan = () => {
    const ps = h('textarea', { rows: '11', maxlength: '1500' }); ps.value = templat(); ps.addEventListener('input', () => { d.pesan = ps.value.trim() ? ps.value : ''; simpan(); segarPesan(); });
    kotakPesan.replaceChildren(h('div', { class: 'cps', role: 'group', 'aria-label': 'Gaya pesan' }, Object.entries(GAYA_WA).map(([k, l]) => h('button', { type: 'button', 'aria-pressed': String(!d.pesan && gayaWa() === k), onclick: () => { d.gayaWa = k; d.pesan = ''; simpan(); gambarPesan(); } }, l)), d.pesan && h('button', { type: 'button', 'aria-pressed': 'true' }, 'Tulisan sendiri')), balon,
      h('details', {}, h('summary', {}, 'Ubah kata-katanya'), h('label', { class: 'fl' }, h('span', {}, 'Isi pesan'), ps, h('small', {}, 'Terisi otomatis: {nama} {link} {mempelai} {tanggal} {pengundang}. Pencet salah satu gaya di atas untuk mengembalikan.'))));
    segarPesan();
  };
  const lokal = /^(localhost|127\.)/.test(location.hostname) || location.protocol === 'file:';
  gambarPesan();
  $('#isi').className = 'pg dua'; $('#isi').replaceChildren(h('div', { class: 'frm' }, ingat(),
    d.maps && !https(d.maps) && h('p', { class: 'ingat' }, 'Link Google Maps belum benar. Harus diawali https://'),
    kartuTerbit(),
    h('section', { class: 'fg' }, h('h3', {}, 'Kata-kata undangan WA'), h('p', {}, 'Pilih gayanya. Untuk teman, ganti ke Santai dulu sebelum pencet Kirim WA.'), kotakPesan),
    h('section', { class: 'fg' }, h('h3', {}, 'Link umum'), h('p', {}, 'Untuk grup atau status, tanpa nama tamu.'), h('div', { class: 'aks' }, tblSalin('Salin link', () => linkTamu(), 'Link tersalin', 'utama'), waUmum, h('a', { class: 'bt', href: linkTamu(), target: '_blank', rel: 'noopener' }, 'Buka undangan'))),
    h('section', { class: 'fg' }, h('h3', {}, 'Link per tamu'), h('p', {}, 'Nama tamu muncul di halaman depan undangannya.'), kotakTamu(segarPesan), isiTamu),
    sudahTerbit() && d.buku && kartuBuku(),
    h('p', { class: 'ket' }, lokal ? 'Link ini hanya jalan di komputer ini.' : sudahTerbit() ? 'Kalau datanya diubah, pencet Perbarui. Link yang sudah dikirim tetap sama.' : 'Link masih panjang karena undangannya belum diterbitkan.')),
    h('aside', { class: 'prv' }, h('div', { class: 'hp' }, bingkai)));
  // Pratinjau digambar seukuran HP sungguhan lalu dikecilkan, supaya sama dengan yang dilihat tamu
  const pas = () => { const k = bingkai.parentNode; if (k?.clientWidth) { const s = k.clientWidth / 390; Object.assign(bingkai.style, { width: '390px', height: `${k.clientHeight / s}px`, transform: `scale(${s})` }); } };
  new ResizeObserver(pas).observe(bingkai.parentNode); pas();
}
