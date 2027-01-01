// Kantor AI: menyambungkan dunia 3D dengan tim karyawan.
import { api, sesi } from '../ai/api.js';
import { jari } from '../ai/bio.js';
import { h, markdown } from '../ai/teks.js';
import { Dunia, T, suasana, waktuGudang } from './dunia.js';
import { kantorQcode, gudangGdsp } from './denah.js';
import { kebunKopi, timKebun, MUSIM, musimBulan } from './kebun.js';
import { Tim } from './tim.js';
import { gambarLemari } from './baju.js';
import { bukaPotret } from './potret.js';
import { naikMotor } from './naik.js';
import { bukaRekam } from './rekam.js';
import { SUDUT } from './sudut.js';
import { samakan, titipNama } from './sama.js';
import { daftarGdsp, hidupkanGdsp, kegiatanGdsp, peragakanGdsp } from './gdsp.js';
import { buatUnggun, jadwalHari, jamHalus, kegiatanKini, pasangRute } from './hidup.js';
import { hitungTahun, jagaTahunBaru, musimPesta, pesta } from './pesta.js';
import { buatPemutar, daerah, kocok, laguSaya } from '../ai/lagu.js';

const $ = (s) => document.querySelector(s), lebar = matchMedia('(min-width:900px)');
const IK = { api: '<path d="M12 3v5M12 16v5M3 12h5M16 12h5M5.600 5.600l3.500 3.500M14.900 14.900l3.500 3.500M18.400 5.600l-3.500 3.500M9.100 14.900l-3.500 3.500"/>', jeda: '<path d="M8 5v14M16 5v14" stroke-width="3.5"/>', putar: '<path d="M7 4.5v15l12-7.5z" fill="currentColor"/>', maju: '<path d="M5 5v14l10-7zM19 5v14" fill="currentColor"/>', mundur: '<path d="M19 5v14L9 12zM5 5v14" fill="currentColor"/>', daftar: '<path d="M4 6h12M4 12h9M4 18h7M18 18V9l3 1.5"/><circle cx="16" cy="18" r="2"/>', silang: '<path d="M6 6l12 12M18 6L6 18"/>', lagu: '<path d="M9 18V6l11-2v12"/><circle cx="6.500" cy="18" r="2.500"/><circle cx="17.500" cy="16" r="2.500"/>', awan: '<path d="M7 18h10a4 4 0 0 0 .6-7.960A6 6 0 0 0 6.200 11.500 3.300 3.300 0 0 0 7 18z"/>', motor: '<circle cx="5.500" cy="16" r="3.200"/><circle cx="18.500" cy="16" r="3.200"/><path d="M5.500 16l4-5h5.500l3.500 5M13 7h3l2.500 9M8 11h4"/>', film: '<rect x="3" y="6.500" width="12" height="11" rx="2.500"/><path d="m15 10.500 6-3v9l-6-3"/>', balik: '<path d="M15 5l-7 7 7 7"/>', papan: '<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M8 9.5l1.5 1.5L12 8.5M8 15.5l1.5 1.5 2.5-2.5M14.5 10H17M14.5 16H17"/>', waktu: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>', utuh: '<path d="M4 9V5a1 1 0 0 1 1-1h4M15 4h4a1 1 0 0 1 1 1v4M20 15v4a1 1 0 0 1-1 1h-4M9 20H5a1 1 0 0 1-1-1v-4"/>', tutup: '<path d="M6 6l12 12M18 6 6 18"/>', kirim: '<path d="M12 19V5M6 11l6-6 6 6"/>', henti: '<rect x="7" y="7" width="10" height="10" rx="2" fill="currentColor"/>', foto: '<rect x="3.5" y="6" width="17" height="13" rx="3"/><circle cx="12" cy="12.5" r="3.3"/><path d="M8.5 6l1.3-2h4.4l1.3 2"/>', pena: '<path d="M4 20l1-4L16.5 4.5a2.1 2.1 0 0 1 3 3L8 19l-4 1ZM14.5 6.5l3 3"/>', cek: '<path d="m5 12.5 4.5 4.5L19 7.5"/>', buka: '<path d="M8 16 17 7M9 7h8v8"/>', baju: '<path d="M8.500 4 3.500 7l2 4 2-1v10h9V10l2 1 2-4-5-3a3.500 3.500 0 0 1-7 0Z"/>', sampah: '<path d="M5 7h14M10 7V4.5h4V7M7 7l1 13h8l1-13"/>', salin: '<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V6a2 2 0 0 1 2-2h8"/>', jari: '<path d="M12 11v3a8 8 0 0 1-1 4M8.5 19a11 11 0 0 0 .5-4v-3a3 3 0 0 1 6 0v2M15 18v2M5.5 16V12a6.5 6.5 0 0 1 11-4.7M18.5 11v3.5"/>' };
const ikon = (n) => { const t = document.createElement('template'); t.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IK[n]}</svg>`; return t.content.firstChild; };
$('.atas a').append(ikon('balik')); $('#bPapan').append(ikon('papan')); $('#bUtuh').append(ikon('utuh')); $('#bVideo').prepend(ikon('film')); $('#bFoto').prepend(ikon('foto')); $('#bNama').append(ikon('pena'));
const NAMA_STATUS = { siap: 'Siap', antre: 'Antre', kerja: 'Bekerja', menunggu: 'Menunggu tim', izin: 'Butuh ACC', selesai: 'Selesai', gagal: 'Terhenti' };
const LOKASI = ['qcode', 'gdsp', 'kebun', 'desa'], KL = 'qcode-kantor-lokasi';
let lokasi = 'qcode', tim, dunia, terbuka = null, siapServer = false, pesanServer = '';
try { const l = localStorage.getItem(KL); if (LOKASI.includes(l)) lokasi = l; } catch { /* penyimpanan terblokir */ }

let denah = {}, semua = [];

function pindah(k, awal) {
  if (k === lokasi && !awal) return; lokasi = k; try { localStorage.setItem(KL, k); } catch { /* abaikan */ }
  document.querySelectorAll('.lokasi button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.l === k)));
  // Desa satu dunia dengan Kebun Kopi: kameranya terbang, bukan ganti tempat
  if (dunia) { const rumah = k === 'desa' ? 'kebun' : k, baru = dunia.kini !== dunia.lokasi[rumah]; if (baru) dunia.pindah(rumah); if (k === 'desa') dunia.pandang(denah.desa.pandang, baru); else if (!baru) dunia.utuh(false, 2.6); }
  if (terbuka && tim.a[terbuka.id]?.kantor !== k) tutupPanel(); if (hariCepat && hariCepat.gdsp !== (k === 'gdsp')) selesaiHari(); gambarBarisan(k); $('#barisan').scrollLeft = 0; aturShift(true); pasangAlam(); if (dunia) { const L = timHidup(); if (L.some((d) => !giatLama[d.id])) aturHidup(true); L.forEach((d) => tulisGiat(d.id)); }
}
/* Nama tempat (Motor Legend Ayah, Rumah Giling, dan lainnya) bisa diganti sendiri; disamakan antar perangkat lewat sama.js */
const KTP = 'qcode-kantor-tempat', bacaTempat = () => { try { return JSON.parse(localStorage.getItem(KTP)) || {}; } catch { return {}; } }, tempat = (n) => bacaTempat()[n] || n;
$('#bNama').onclick = () => {
  lepasGaya(); terbuka = { tempat: true }; const l = [...new Set([...(denah[lokasi].ruang || [])].sort((a, b) => !!b[4] - !!a[4]).map((r) => r[0]))]; badan = h('div', { class: 'badan' }, h('div', { class: 'tpt' }, h('p', {}, 'Ketik nama yang kamu mau. Kosongkan untuk kembali ke nama awal.'), l.map((n) => h('label', {}, n, h('input', { value: bacaTempat()[n] || '', placeholder: n, maxlength: '28', autocomplete: 'off', oninput: (e) => { const o = bacaTempat(), v = e.target.value.replace(/\s+/g, ' ').trim(); if (v && v !== n) o[n] = v; else delete o[n]; try { localStorage.setItem(KTP, JSON.stringify(o)); } catch { /* penyimpanan terblokir */ } gambarBarisan(lokasi); aturShift(true); timHidup().forEach((d) => tulisGiat(d.id)); } })))));
  panel.replaceChildren(kepala('Nama tempat', 'Langsung berubah di peta', '#a4502c'), badan); tampilPanel();
};
/* ═══════ Cuaca asli Pulau Beringin dan musim kopi ═══════ */
const CUACA = { cerah: ['Cerah', {}], awan: ['Berawan', { gelap: .55 }], kabut: ['Berkabut', { gelap: .7, kabut: 1 }], gerimis: ['Gerimis', { gelap: .7, kabut: .35, hujan: .7 }], hujan: ['Hujan', { gelap: 1, kabut: .6, hujan: 1.6 }], petir: ['Hujan petir', { gelap: 1.2, kabut: .7, hujan: 2, petir: true }] };
const CU = { asli: null, suhu: null, coba: '', musim: '' }, dariKode = (k) => k >= 95 ? 'petir' : k >= 61 && k <= 82 && k !== 66 && k !== 80 && k !== 61 ? 'hujan' : k >= 51 && k <= 82 ? 'gerimis' : k === 45 || k === 48 ? 'kabut' : k >= 2 ? 'awan' : 'cerah', bulanIni = () => Number(new Intl.DateTimeFormat('en', { timeZone: 'Asia/Jakarta', month: 'numeric' }).format(new Date()));
const cuacaKini = () => CUACA[CU.coba || CU.asli || 'cerah'][1], chip = h('div', { id: 'chip', hidden: true }), bCuaca = h('button', { type: 'button', onclick: panelCuaca }, ikon('awan'), h('span', {}, 'Cuaca')); chip.append(bCuaca, h('button', { type: 'button', class: 'mtr', onclick: mulaiNaik }, ikon('motor'), h('span', {}, 'Naik motor')), h('button', { type: 'button', class: 'lgu', onclick: () => panelLagu() }, ikon('lagu'), 'Setel lagu')); $('#panggung').append(chip);
let musimPasang = '';
function pasangAlam() { const kebun = lokasi === 'kebun' || lokasi === 'desa'; aturChip(); if (!kebun || !dunia) return; dunia.aturCuaca(cuacaKini()); const m = CU.musim || musimBulan(bulanIni()); if (denah.kebun.buah && m !== musimPasang) { denah.kebun.buah.atur(m); musimPasang = m; } const nama = CUACA[CU.coba || CU.asli || 'cerah'][0], suhu = !CU.coba && CU.suhu != null; bCuaca.lastChild.replaceChildren(...(suhu ? [`${CU.suhu}°`, h('i', {}, ` ${nama}`)] : [nama]));}
async function ambilCuaca() { try { const r = await fetch('https://api.open-meteo.com/v1/forecast?latitude=-4.502&longitude=103.637&current=temperature_2m,weather_code&timezone=Asia%2FJakarta'), d = (await r.json()).current; CU.suhu = Math.round(d.temperature_2m); CU.asli = dariKode(d.weather_code); pasangAlam(); if (terbuka?.cuaca) panelCuaca(); } catch { /* tanpa internet: tetap cerah */ } }
function panelCuaca() {
  lepasGaya(); terbuka = { cuaca: true }; const pil = (k, daftar, otomatis) => h('div', { class: 'pt-p', role: 'group' }, [['', otomatis], ...Object.entries(daftar).map(([a, [n]]) => [a, n])].map(([v, n]) => h('button', { type: 'button', 'aria-pressed': String(CU[k] === v), onclick: () => { CU[k] = v; pasangAlam(); panelCuaca(); } }, n))), m = CU.musim || musimBulan(bulanIni());
  badan = h('div', { class: 'badan' }, h('div', { class: 'cm' }, h('p', {}, CU.asli ? `Sekarang di Pulau Beringin ${CUACA[CU.asli][0].toLowerCase()}, ${CU.suhu}°C.` : 'Cuaca aslinya belum terbaca. Cek internetnya.'), h('b', {}, 'Cuaca'), pil('coba', CUACA, 'Asli sekarang'), h('b', {}, 'Musim kopi'), h('p', {}, `${MUSIM[m][0]}. ${MUSIM[m][1]}.`), pil('musim', MUSIM, 'Sesuai bulan')));
  panel.replaceChildren(kepala('Cuaca dan musim', 'Kebunnya ikut berubah', '#2f6b3a'), badan); tampilPanel();
}
/* ═══════ Lagu Sumatera Selatan: diputar lewat pemutar resmi YouTube ═══════ */
const pemutar = buatPemutar(h, ikon, $('#pemutar'), (bunyi) => { const m = denah?.kebun?.musik; if (m) { m.bunyi = bunyi; m.kamera = dunia?.c; } document.body.classList.toggle('bunyi', bunyi); aturChip(); if (terbuka?.lagu) tandaiLagu(); });
chip.append($('#pemutar')); $('#pemutar .pm-t').onclick = () => panelLagu(); $('#pemutar .pm-b').append(h('button', { type: 'button', class: 'gl', onclick: () => panelLagu() }, ikon('lagu'), 'Ganti lagu'));   // yang diputar menempel di tempat tombol Setel lagu
/* Malam tahun baru: pestanya otomatis; tombolnya cuma ada sehari sebelum dan sesudah pergantian tahun */
const jedaLagu = () => { if (pemutar.lagu()?.jalan) pemutar.kendali('jeda'); }, bPesta = h('button', { type: 'button', class: 'pst', hidden: true, 'aria-label': 'Coba pesta kembang api', title: 'Coba pesta kembang api', onclick: () => pesta(-4, hitungTahun().y, jedaLagu) }, ikon('api')); chip.append(bPesta);
function aturChip() { const kebun = lokasi === 'kebun' || lokasi === 'desa', main = !$('#pemutar').hidden; chip.hidden = !dunia || (!kebun && !main && !musimPesta() && lokasi !== 'gdsp'); bPesta.hidden = !musimPesta(); chip.classList.toggle('luar', !kebun); chip.classList.toggle('gudang', lokasi === 'gdsp'); chip.classList.toggle('main', main); }
let rakLagu = 'Serunting Jaya', cariLagu = '';
const kendaliLagu = h('div', { class: 'lg-k' }), tandaiLagu = () => { const l = pemutar.lagu(), tb = (n, label, a) => h('button', { type: 'button', class: 'ik', 'aria-label': label, onclick: () => pemutar.kendali(a) }, ikon(n)); kendaliLagu.hidden = !l; if (l) kendaliLagu.replaceChildren(h('div', {}, h('b', {}, l.judul), h('small', {}, `${l.band}, ${l.ke} dari ${l.dari}`)), tb('mundur', 'Lagu sebelumnya', 'mundur'), l.jalan ? tb('jeda', 'Jeda', 'jeda') : tb('putar', 'Putar', 'lanjut'), tb('maju', 'Lagu berikutnya', 'maju'), tb('silang', 'Matikan lagu', 'tutup')); const id = pemutar.kini(); badan?.querySelectorAll('.lg-d button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.id === id))); };
/** Tombol "Setel lagu" dan Panggung Lagu membuka panel ini. */
function panelLagu() {
  lepasGaya(); terbuka = { lagu: true }; const sendiri = laguSaya(), rak = [...daerah, ...(sendiri.length ? [['Lagu saya', sendiri]] : [])], semuaLagu = rak.flatMap((r) => r[1]), daftar = h('ol', { class: 'lg-d' });
  const isi = () => { const q = cariLagu.trim().toLowerCase(), L = q ? semuaLagu.filter((l) => `${l.judul} ${l.band}`.toLowerCase().includes(q)) : (rak.find((r) => r[0] === rakLagu) || rak[0])[1]; pil.hidden = !!q; daftar.replaceChildren(...L.map((l, i) => h('li', {}, h('button', { type: 'button', 'data-id': l.id, onclick: () => pemutar.setel(L, i) }, ikon('lagu'), h('span', {}, l.judul, q ? h('small', {}, l.band) : null))))); if (!L.length) daftar.append(h('li', { class: 'redup' }, 'Belum ada. Kirim link YouTube-nya ke Qcode AI, nanti muncul di rak Lagu saya.')); tandaiLagu(); };
  const pil = h('div', { class: 'pt-p', role: 'group', 'aria-label': 'Pilih penyanyi atau daerah' }, rak.map(([n, L]) => h('button', { type: 'button', 'aria-pressed': String(n === rakLagu), onclick: (e) => { rakLagu = n; [...pil.children].forEach((b) => b.setAttribute('aria-pressed', String(b === e.currentTarget))); isi(); } }, `${n} (${L.length})`)));
  const cari = h('input', { type: 'search', placeholder: 'Cari judul lagu', 'aria-label': 'Cari judul lagu', value: cariLagu, oninput: (e) => { cariLagu = e.target.value; isi(); } });
  badan = h('div', { class: 'badan' }, h('div', { class: 'cm lg-p' }, kendaliLagu, h('button', { type: 'button', class: 'lg-a', onclick: () => pemutar.setel(kocok(semuaLagu)) }, ikon('putar'), `Acak semua ${semuaLagu.length} lagu`), cari, pil, daftar));
  panel.replaceChildren(kepala('Lagu Sumatera Selatan', 'Pencet judulnya, langsung disetel', '#c2255c'), badan); isi(); tampilPanel();
}
let turun = null;
function mulaiNaik() { if (!dunia || turun) return; tutupPanel(); turun = naikMotor({ h, dunia, ikon, logo, jalan: denah.kebun.jalan, nama: tempat('Motor Legend Ayah'), cuaca: cuacaKini, jeda: jedaLagu, selesai: () => { turun = null; if (lokasi === 'desa') dunia.pandang(denah.desa.pandang, true); } }); }
const LATAR = { qcode: ['Kantor QCode', ''], gdsp: ['Gudang GDSP', 'Gudang spare part'], kebun: ['Kebun Kopi', 'Pulau Beringin, Sumatera Selatan'], desa: ['Desa Pulau Beringin', 'Sumatera Selatan'] };
$('#bFoto').onclick = () => {
  if (!dunia) return; tutupPanel(); const jam = new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Jakarta' }).format(new Date()), [n, k] = LATAR[lokasi], desa = lokasi === 'desa';
  const t = [...(denah[lokasi].ruang || [])].filter((r) => !r[4]?.ke).sort((a, b) => !!b[4] - !!a[4]).map((r) => ({ nama: tempat(r[0]), pandang: r[4]?.jarak ? { ...r[4], jarak: r[4].jarak * 1.5 } : { x: r[1], y: desa ? r[2] - 8 : Math.max(0, r[2] - 2), z: r[3], jarak: desa ? 72 : 24 } }));
  if (lokasi === 'kebun' || desa) t.unshift(...SUDUT.map((s) => ({ nama: s.nama, pandang: { sudut: s.sudut } })));
  bukaPotret({ h, dunia, ikon, logo, tempat: t, judul: tempat(n), ket: k || jam }).catch((e) => console.error(e));
};
$('#bVideo').onclick = (e) => {
  if (!dunia || e.ctrlKey || e.metaKey) return; e.preventDefault(); if (turun) return; if (hariCepat) selesaiHari(); tutupPanel(); const [n, k] = LATAR[lokasi], kebun = lokasi === 'kebun' || lokasi === 'desa';
  turun = bukaRekam({ h, dunia, ikon, logo, judul: tempat(n), ket: k || 'Kantor AI', sudut: kebun ? SUDUT : [], yt: { jalan: () => !!pemutar.lagu()?.jalan, jeda: jedaLagu, lanjut: () => pemutar.kendali('lanjut') }, selesai: () => { turun = null; } });
};
function gambarBarisan(k) {
  $('#label').replaceChildren(...(denah[k].ruang || []).map((r) => r.el = r[4] ? h('button', { type: 'button', class: 'rg', title: `Lihat ${tempat(r[0])} dari dekat`, onclick: () => { tutupPanel(); if (r[4].ke) return pindah(r[4].ke); if (r[4].lagu) { const { x, y, z, jarak, dari } = r[4], a = new T.Vector3(...dari).normalize().multiplyScalar(jarak); panelLagu(); return dunia?.pandang([[x + a.x, y + a.y, z + a.z], [x, y, z]]); } dunia?.ke(new T.Vector3(r[4].x, r[4].y, r[4].z), r[4].jarak * (dunia.c.aspect < 1 ? 1.6 : 1)); } }, tempat(r[0])) : h('b', { class: 'rg' }, tempat(r[0]))), ...denah[k].tim.map((d) => h('button', { type: 'button', class: 'lb', 'data-id': d.id, tabindex: '-1', onclick: () => bukaOrang(d.id) }, h('i'), h('span', {}, d.nama, h('small')))));
  $('#barisan').replaceChildren(...denah[k].tim.map((d) => h('button', { type: 'button', 'data-id': d.id, style: `--w:${d.warna}`, onclick: () => bukaOrang(d.id) }, h('i', {}, huruf(d.nama)), h('span', {}, d.nama), h('small', {}, d.jabatan))));
  if (terbuka) document.querySelectorAll(`[data-id="${terbuka.id}"]`).forEach((e) => e.classList.add('pilih')); denah[k].tim.forEach((d) => berubah(d.id));
}
const huruf = (n) => /shift (\d)/i.exec(n)?.[1] || n.replace(/^(Pak|Bu) /, '')[0];

/* Shift: admin yang sedang tidak bertugas pulang; tetap bisa dipanggil lewat barisan di bawah */
const JAM_SHIFT = { 1: [7, 15], 2: [15, 23], 3: [23, 7] };
const jadwal = (d) => d.jam || JAM_SHIFT[d.shift];
const bertugas = (d) => { const w = jadwal(d); if (!w) return true; const [a, b] = w, j = waktuGudang.jam(); return a < b ? j >= a && j < b : j >= a || j < b; };
function aturShift(langsung) {
  for (const d of denah[lokasi].tim) { if (!jadwal(d) || d.id === NONSHIFT) continue; const ada = bertugas(d), x = tim.a[d.id], o = dunia?.orang(d.id), e = $(`#barisan [data-id="${d.id}"]`), [a, b] = jadwal(d).map((n) => String(n).padStart(2, '0'));
    if (e) { e.toggleAttribute('data-pulang', !ada); e.lastChild.textContent = d.shift ? `Jam ${a}–${b}` : ada ? d.jabatan : `Masuk jam ${a}`; } if (o && (ada || ['siap', 'selesai', 'gagal'].includes(x.status))) o.setHadir(ada, langsung); }
}
setInterval(() => aturShift(false), 3e4);
/* ═══════ Kegiatan harian tim kebun: Subuh, bagi tugas, kerja, makan, pulang, tidur (isi jadwalnya di hidup.js) ═══════ */
const NONSHIFT = 'admin_non'; let isiGdsp = null, unggun = null, hariCepat = null, giatLama = {}; const tim7 = () => lokasi === 'kebun' || lokasi === 'desa';
const musimKini = () => CU.musim || musimBulan(bulanIni()), jamKebun = () => hariCepat ? hariCepat.jam : jamHalus(), jamTulis = (j) => `${String(Math.floor(j)).padStart(2, '0')}.${String(Math.floor(j % 1 * 60)).padStart(2, '0')}`;
/** Yang punya jadwal hidup di lokasi ini. Di GDSP baru Admin Non-Shift. */
const timHidup = () => tim7() ? timKebun : lokasi === 'gdsp' ? denah.gdsp.tim.filter((d) => d.id === NONSHIFT) : [];
function aturHidup(langsung) {
  if (!dunia || !timHidup().length) return; const jam = jamKebun(), hujan = (cuacaKini().hujan || 0) >= 1;
  for (const d of timHidup()) { const r = d.id === NONSHIFT ? kegiatanGdsp(jam) : kegiatanKini(d.id, jam, musimKini(), hujan), o = dunia.orang(d.id); if (!r || !o || (giatLama[d.id]?.id === r.id && !langsung)) continue; giatLama[d.id] = r; o.aturRutin(r, langsung); if (d.id === NONSHIFT) { isiGdsp.atur(r, langsung); if (hariCepat && r.tempat) dunia.lihat(...r.tempat[0].slice(0, 2), r.k === 'timbang' ? 30 : 24, r.dari); else if (hariCepat) dunia.lihat(d.kursi.x, d.kursi.z, 20); } tulisGiat(d.id); }
  const pestaKini = Object.values(giatLama).some((r) => /tahunbaru|sorak/.test(r.id)); if (unggun) unggun.visible = pestaKini; dunia.sorak = pestaKini && !!document.querySelector('#pesta .ps-t h2');
}
/** Kegiatan yang sedang dikerjakan tampil di barisan bawah, di label nama saat didekati, dan di kepala panel. */
function tulisGiat(id) {
  const r = giatLama[id]; if (!r || !timHidup().some((d) => d.id === id)) return; if (id === NONSHIFT) $(`#barisan [data-id="${id}"]`)?.toggleAttribute('data-pulang', !!r.tidakAda); const b = $(`#barisan [data-id="${id}"] small`), l = $(`#label [data-id="${id}"] small`); if (b) b.textContent = r.pendek; if (l) l.textContent = r.nama;
  if (terbuka?.id === id) { const k = panel.querySelector('.kepala p'); if (k) k.textContent = `${tim.a[id].jabatan} · ${r.nama}`; panel.querySelectorAll('.hr-j li').forEach((e, i) => e.toggleAttribute('data-kini', i === r.i)); }
}
const daftarHari = (id) => { const J = id === NONSHIFT ? daftarGdsp() : jadwalHari(id, musimKini()), i = giatLama[id]?.i; return J.length ? h('details', { class: 'hr-j' }, h('summary', {}, 'Kegiatan hari ini'), h('ol', {}, J.map((x, n) => h('li', n === i ? { 'data-kini': '' } : {}, h('time', {}, jamTulis(x.jam)), h('span', {}, x.nama))))) : null; };
/* Lihat sehari: pukul 04.20 sampai 22.00 diputar dalam dua menit */
function mulaiHari() {
  if (hariCepat) return selesaiHari(); tutupPanel(); const G = lokasi === 'gdsp', akhir = G ? 16.2 : 22; hariCepat = { jam: G ? 6.9 : 4.3, t: performance.now(), gdsp: G }; peragakanGdsp(G); waktuGudang.kali = G ? 5 : 4; document.body.classList.add('sehari');
  const detak = () => { if (!hariCepat) return; const k = performance.now(), dt = Math.min(200, k - hariCepat.t); hariCepat.t = k; hariCepat.jam += dt / (G ? 18000 : 7000); const j = hariCepat.jam; if (j >= akhir) return selesaiHari(); const f = suasana(); const gantiJam = Math.floor(waktuGudang.paksa) !== Math.floor(j); waktuGudang.paksa = j; if (f !== suasana()) dunia.waktu(); if (gantiJam) aturShift(false); bHari.lastChild.textContent = `${jamTulis(j)} · Berhenti`; aturHidup(false); hariCepat.raf = requestAnimationFrame(detak); };
  waktuGudang.paksa = hariCepat.jam; dunia.waktu(); aturShift(true); giatLama = {}; aturHidup(true); detak();
}
function selesaiHari() { cancelAnimationFrame(hariCepat?.raf); hariCepat = null; peragakanGdsp(false); waktuGudang.kali = 1; waktuGudang.paksa = null; bWaktu.lastChild.textContent = 'Otomatis'; document.body.classList.remove('sehari'); bHari.lastChild.textContent = 'Lihat sehari'; dunia.waktu(); aturShift(true); giatLama = {}; aturHidup(true); if (lokasi === 'gdsp') dunia.utuh(false, 1.6); }
const bHari = h('button', { type: 'button', class: 'hri', title: 'Lihat kegiatan sehari, dari Subuh sampai malam', onclick: mulaiHari }, ikon('waktu'), h('span', {}, 'Lihat sehari')); chip.append(bHari);
setInterval(() => aturHidup(false), 1000);
document.querySelectorAll('.lokasi button').forEach((b) => { b.onclick = () => pindah(b.dataset.l); });
/* Tombol waktu: mencoba suasana lain, lalu kembali mengikuti jam sebenarnya */
const FASE = [['siang', 'Siang', 10], ['sore', 'Sore', 17], ['malam', 'Malam', 21]], bWaktu = $('#bWaktu');
bWaktu.append(ikon('waktu'), h('span', {}, 'Otomatis'));
bWaktu.onclick = () => {
  const coba = suasana(), i = FASE.findIndex((f) => f[0] === coba); waktuGudang.paksa = null; const asli = suasana(), f = FASE[(i + 1) % 3];
  if (f[0] !== asli) waktuGudang.paksa = f[2]; bWaktu.lastChild.textContent = f[0] === asli ? 'Otomatis' : f[1]; dunia?.waktu(); aturShift(false);
};
$('#bUtuh').onclick = () => { tutupPanel(); if (lokasi === 'desa') dunia?.pandang(denah.desa.pandang); else dunia?.utuh(); };

/* ═══════ Status di kantor ═══════ */
const redaSelesai = {};
function berubah(id) {
  if (!tim) return; const x = tim.a[id], o = dunia?.kini?.orang.find((q) => q.data.id === id);
  if (o) { const dulu = o.kerja, kerja = ['kerja', 'antre'].includes(x.status); o.setKerja(kerja); if (kerja && !dulu && terbuka?.id === id && o.rutin && !o.rutin.meja) dunia.dekati(id, lebar.matches ? 0 : .5, lebar.matches ? .32 : 0); o.izin = x.status === 'izin'; if (o.izin) o.kembali(2.4); }
  document.querySelectorAll(`[data-id="${id}"]`).forEach((e) => { e.dataset.s = x.status; e.setAttribute('aria-label', `${x.nama}, ${x.jabatan}, ${NAMA_STATUS[x.status]}`); });
  clearTimeout(redaSelesai[id]); if (x.status === 'selesai') redaSelesai[id] = setTimeout(() => { if (x.status === 'selesai') tim.set(x, 'siap'); }, terbuka?.id === id ? 2500 : 20000);
  const acc = tim.menungguAcc(), b = $('#bAcc'); b.hidden = !acc.length || (terbuka && acc.length === 1 && acc[0].id === terbuka.id); if (acc.length) { b.replaceChildren(h('b', {}, '!'), acc.length === 1 ? `${acc[0].nama} butuh ACC` : `${acc.length} butuh ACC`); b.onclick = () => { const y = acc.find((q) => q.kantor === lokasi) || acc[0]; pindah(y.kantor); bukaOrang(y.id); }; }
  document.querySelectorAll('.lokasi button').forEach((t) => t.classList.toggle('acc', acc.some((q) => q.kantor === t.dataset.l && q.kantor !== lokasi)));
  if (terbuka?.id === id) gambarPercakapan(); if (terbuka?.papan) isiPapan();
}
const v3 = new T.Vector3();
function gambarLabel(orang, proyeksi, jarak) {
  for (const r of denah[lokasi].ruang || []) { if (!r.el) continue; const [x, y, d] = proyeksi(v3.set(r[1], r[2], r[3])); r.el.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-50%)`; r.el.hidden = !d || jarak < 24; }
  const jauh = jarak > 62; for (const o of orang) { const e = o.lb ||= $(`#label [data-id="${o.data.id}"]`); if (!e?.isConnected) { o.lb = null; continue; } const [x, y, d] = proyeksi(o.titikLabel(v3)); e.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-100%)`; e.hidden = !d || !o.akar.visible || (tim7() && (lokasi === 'desa') !== o.akar.position.y < -14); e.classList.toggle('rinci', jarak < 27); e.classList.toggle('jauh', jauh); }
}

/* ═══════ Panel ═══════ */
const panel = $('#panel'); let badan, tulis, foto = [];
function kepala(judul, ket, warna, ...tombol) { return h('div', { class: 'kepala', style: `--w:${warna}` }, h('div', {}, judul.nodeType ? judul : h('h2', {}, judul), h('p', {}, ket)), ...tombol, h('button', { class: 'ik', type: 'button', 'aria-label': 'Tutup', onclick: tutupPanel }, ikon('tutup'))); }
/* Nama karyawan bisa diganti. Selalu tersimpan di perangkat ini; bila server mendukung, ikut di semua perangkat. */
const KN = 'qcode-kantor-nama', bacaNama = () => { try { return JSON.parse(localStorage.getItem(KN)) || {}; } catch { return {}; } }, tulisNama = (o) => { try { localStorage.setItem(KN, JSON.stringify(o)); } catch { /* penyimpanan terblokir */ } };
let namaDasar = {}, serverNama = false;
function pakaiNama() { const u = bacaNama(); for (const d of semua) d.nama = tim.a[d.id].nama = u[d.id] || namaDasar[d.id]; if (tim) { gambarBarisan(lokasi); aturShift(true); timHidup().forEach((d) => tulisGiat(d.id)); } }
/* Otak karyawannya (Agent.gs) ikut diberi tahu nama barunya; daftar lengkapnya tetap disimpan di sini dan disamakan lewat sama.js */
let namaTerkirim = '';
async function kirimNama() { const u = bacaNama(), s = JSON.stringify(u); if (!serverNama || s === '{}' || s === namaTerkirim) return; await api('aiAtur', { nama: u }); namaTerkirim = s; }
function judulNama(x) {
  const wadah = h('h2', { class: 'nama' }), lihat = () => wadah.replaceChildren(h('button', { type: 'button', 'aria-label': `Ganti nama ${x.nama}`, title: 'Ganti nama', onclick: ubahNama }, h('span', {}, x.nama), ikon('pena')));
  const selesai = async (baru) => {
    baru = baru.replace(/[<>[\]{}]/g, '').replace(/\s+/g, ' ').trim().slice(0, 24); if (baru !== x.nama) { const u = bacaNama(); u[x.id] = baru; tulisNama(u); pakaiNama(); if (serverNama) { try { await kirimNama(); pakaiNama(); } catch { /* dikirim lagi saat masuk berikutnya */ } } }
    lihat(); const t = panel.querySelector('.tulis textarea'); if (t && terbuka?.id === x.id) t.placeholder = `Tugas untuk ${x.nama}…`;
  };
  function ubahNama() {
    const i = h('input', { value: x.nama, maxlength: '24', 'aria-label': 'Nama karyawan', autocomplete: 'off', placeholder: 'Nama bawaan' }); let beres = false; const akhiri = (v) => { if (beres) return; beres = true; selesai(v); };
    i.onkeydown = (e) => { if (e.key === 'Escape') { e.stopPropagation(); akhiri(x.nama); } }; i.onblur = () => akhiri(i.value);
    wadah.replaceChildren(h('form', { onsubmit: (e) => { e.preventDefault(); akhiri(i.value); } }, i, h('button', { class: 'ik', type: 'submit', 'aria-label': 'Simpan nama', onpointerdown: (e) => e.preventDefault() }, ikon('cek')))); i.focus(); i.select();
  }
  lihat(); return wadah;
}
function tampilPanel() { panel.hidden = false; document.body.classList.add('ada-panel'); }
const lepasGaya = () => { if (terbuka?.baju) dunia?.orang(terbuka.id)?.bergaya(null); };
function tutupPanel() { lepasGaya(); terbuka = null; foto = []; panel.hidden = true; document.body.classList.remove('ada-panel'); document.querySelectorAll('.pilih').forEach((e) => e.classList.remove('pilih')); if (tim) berubah(denah[lokasi].tim[0].id); }
function bukaOrang(id) {
  const x = tim.a[id]; if (x.kantor !== lokasi) pindah(x.kantor); lepasGaya(); terbuka = { id }; foto = []; document.querySelectorAll('.pilih').forEach((e) => e.classList.remove('pilih')); document.querySelectorAll(`[data-id="${id}"]`).forEach((e) => e.classList.add('pilih'));
  badan = h('div', { class: 'badan' }); const teks = h('textarea', { rows: '1', placeholder: `Tugas untuk ${x.nama}…`, 'aria-label': `Tugas untuk ${x.nama}` }), lamp = h('div', { class: 'lamp', hidden: true }), berkas = h('input', { type: 'file', accept: 'image/*', hidden: true, onchange: async (e) => { const f = e.target.files[0]; e.target.value = ''; if (!f) return; try { foto = [await kecilkan(f)]; } catch (er) { lamp.hidden = false; lamp.replaceChildren(er.message); return; } gambarLamp(); } });
  const gambarLamp = () => { lamp.hidden = !foto.length; lamp.replaceChildren(...foto.map((u) => h('span', {}, h('img', { src: u, alt: 'Foto terlampir' }), h('button', { type: 'button', 'aria-label': 'Buang foto', onclick: () => { foto = []; gambarLamp(); } }, ikon('tutup'))))); };
  const tinggi = () => { teks.style.height = 'auto'; teks.style.height = `${Math.min(teks.scrollHeight, 130)}px`; }, kirim = h('button', { class: 'kirim', type: 'submit' });
  const suruh = (t) => { t = t.trim(); if (!t && !foto.length) return; if (!siapServer) return layarMasuk(); const f = foto; foto = []; gambarLamp(); teks.value = ''; tinggi(); tim.tugas(id, t, { foto: f }); badan.scrollTop = badan.scrollHeight; };
  teks.oninput = tinggi; teks.onkeydown = (e) => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing && matchMedia('(pointer:fine)').matches) { e.preventDefault(); suruh(teks.value); } };
  tulis = { kirim, contoh: (t) => { teks.value = t; tinggi(); teks.focus(); } };
  panel.replaceChildren(kepala(judulNama(x), giatLama[id] && (x.kantor === 'kebun' || id === NONSHIFT) ? `${x.jabatan} · ${giatLama[id].nama}` : x.jabatan, x.warna, h('button', { class: 'ik bBaju', type: 'button', 'aria-label': 'Ganti baju', 'aria-pressed': 'false', title: 'Ganti baju', onclick: () => { terbuka.baju = !terbuka.baju; panel.querySelector('.bBaju').setAttribute('aria-pressed', String(terbuka.baju)); panel.querySelector('.tulis').hidden = terbuka.baju; gambarPercakapan(true); if (terbuka.baju) { badan.scrollTop = 0; dunia?.dekati(id, lebar.matches ? 0 : .5, lebar.matches ? .32 : 0, 9); } dunia?.orang(id)?.bergaya(terbuka.baju && dunia.c.position); } }, ikon('baju')), h('button', { class: 'ik', type: 'button', 'aria-label': 'Hapus percakapan', onclick: (e) => { const b = e.currentTarget; if (b.dataset.y) { tim.bersihkan(id); delete b.dataset.y; b.replaceChildren(ikon('sampah')); return; } b.dataset.y = '1'; b.textContent = 'Hapus?'; setTimeout(() => { if (b.dataset.y) { delete b.dataset.y; b.replaceChildren(ikon('sampah')); } }, 2600); } }, ikon('sampah'))), badan,
    h('form', { class: 'tulis', onsubmit: (e) => { e.preventDefault(); if (tim.a[id].jalan && !teks.value.trim() && !foto.length) tim.henti(id); else suruh(teks.value); } }, lamp, h('div', {}, h('button', { class: 'ik', type: 'button', 'aria-label': 'Lampirkan foto', onclick: () => berkas.click() }, ikon('foto')), teks, kirim), berkas));
  teks.addEventListener('input', tombolKirim); tampilPanel(); gambarPercakapan(true); requestAnimationFrame(() => dunia?.dekati(id, lebar.matches ? 0 : .5, lebar.matches ? .32 : 0)); berubah(id);
  function tombolKirim() { const hentikan = !!tim.a[id].jalan && !teks.value.trim(); if (kirim.dataset.h !== String(hentikan)) { kirim.dataset.h = String(hentikan); kirim.replaceChildren(ikon(hentikan ? 'henti' : 'kirim')); kirim.setAttribute('aria-label', hentikan ? 'Hentikan' : 'Kirim'); } } tulis.segar = tombolKirim; tombolKirim();
}
const LINK_UNDANGAN = (d) => `../undangan/#isi=${LZString.compressToEncodedURIComponent(JSON.stringify(d)).replaceAll('+', '_').replaceAll('$', '')}`;
function gambarPercakapan(paksa) {
  const x = tim.a[terbuka.id], bawah = paksa || badan.scrollHeight - badan.scrollTop - badan.clientHeight < 120; tulis.segar?.();
  if (terbuka.baju) { if (!badan.querySelector('.lemari')) badan.replaceChildren(gambarLemari(h, denah[x.kantor].tim.find((d) => d.id === x.id), () => dunia?.orang(x.id)?.dandani(true))); return; }
  if (!x.pesan.length) { badan.replaceChildren(h('div', { class: 'awal' }, h('p', {}, x.bisa), daftarHari(x.id), h('b', {}, 'Contoh tugas'), x.contoh.map((t) => h('button', { type: 'button', onclick: () => tulis.contoh(t) }, t)))); return; }
  badan.replaceChildren(...x.pesan.map((p, i) => p.dari !== 'agen'
    ? h('div', { class: 'saya' + (p.dari === 'pemilik' ? '' : ' dalam') }, p.dari !== 'pemilik' && h('small', {}, `Dari ${p.dari}`), p.foto?.map((u) => h('img', { src: u, alt: 'Foto dari Anda' })), !p.foto?.length && p.jumlahFoto && h('small', {}, 'Dengan foto'), p.teks && h('p', {}, p.teks))
    : h('article', { class: 'ai' }, p.langkah.length > 0 && h('ul', { class: 'jejak' }, p.langkah.map((l) => h('li', { class: l.gagal ? 'gagal' : l.jalan ? 'jalan' : '' }, l.jalan ? h('i') : ikon(l.gagal ? 'tutup' : 'cek'), l.ke ? h('button', { type: 'button', onclick: () => bukaOrang(l.ke) }, l.label) : h('span', {}, l.label), l.gagal && h('small', {}, l.gagal)))),
      p.teks && markdown(p.teks), kartu(p), i === x.pesan.length - 1 && x.izin[0] && kartuAcc(x), p.galat && h('div', { class: 'galat', role: 'alert' }, h('span', {}, p.galat), p.ulang && h('button', { type: 'button', onclick: () => p.ulang() }, 'Coba lagi')),
      !p.selesai && !p.galat && !(i === x.pesan.length - 1 && x.izin[0]) && h('p', { class: 'sedang' }, h('i'), p === x.jawab && x.jalan ? { antre: 'Menunggu giliran…', menunggu: 'Menunggu hasil tim…' }[x.status] || 'Sedang dikerjakan…' : 'Menunggu tugas sebelumnya…'),
      p.selesai && p.teks && h('button', { type: 'button', class: 'salin', onclick: async (e) => { const s = e.currentTarget.lastChild; try { await navigator.clipboard.writeText(p.teks); s.textContent = 'Tersalin'; } catch { s.textContent = 'Tidak bisa menyalin'; } setTimeout(() => { s.textContent = 'Salin'; }, 1600); } }, ikon('salin'), h('span', {}, 'Salin')))));
  if (bawah) badan.scrollTop = badan.scrollHeight;
}
function kartu(p) { const k = p.langkah.flatMap((l) => l.kartu || []).filter((c) => c.undangan || /^https:\/\//.test(c.url)).slice(0, 8); return k.length > 0 && h('div', { class: 'kartu' }, k.map((c) => h('a', { href: c.undangan ? LINK_UNDANGAN(c.undangan) : c.url, target: '_blank', rel: 'noopener noreferrer', class: c.wa || c.undangan ? 'utama2' : '' }, h('span', {}, h('b', {}, c.judul), c.ket && h('small', {}, c.ket)), ikon('buka')))); }
/** Hanya ketukan di sini yang menjalankan tindakan. */
const kartuAcc = (x) => { const z = x.izin[0]; return h('div', { class: 'acc', role: 'group', 'aria-label': z.judul }, h('b', {}, `${z.judul}?`), h('dl', {}, z.rinci.map(([a, b]) => [h('dt', {}, a), h('dd', {}, b)])), h('div', {}, h('button', { type: 'button', onclick: () => tim.acc(x.id, false) }, 'Tolak'), h('button', { type: 'button', class: 'utama', onclick: () => tim.acc(x.id, true) }, 'ACC'))); };
async function kecilkan(f) {
  const g = await createImageBitmap(f, { imageOrientation: 'from-image' }).catch(() => { throw new Error('Foto ini tidak bisa dibuka.'); }), s = Math.min(1, 1600 / Math.max(g.width, g.height)), c = document.createElement('canvas'); c.width = Math.round(g.width * s); c.height = Math.round(g.height * s);
  const k = c.getContext('2d'); k.fillStyle = '#fff'; k.fillRect(0, 0, c.width, c.height); k.drawImage(g, 0, 0, c.width, c.height); g.close(); return c.toDataURL('image/jpeg', .82);
}

/* ═══════ Papan kerja ═══════ */
$('#bPapan').onclick = () => { lepasGaya(); terbuka = { papan: true }; badan = h('div', { class: 'badan' }); panel.replaceChildren(kepala('Papan kerja', 'Semua tugas, yang terbaru di atas', '#4a1d5e'), badan); tampilPanel(); isiPapan(); };
function isiPapan() {
  const t = tim.papan(), jam = new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
  const st = (q) => q.jawab.selesai ? ['Selesai', 'ok'] : q.jawab.galat ? ['Terhenti', 'no'] : q.x.izin[0] && q.jawab === q.x.jawab ? ['Butuh ACC', 'acc'] : ['Berjalan', 'jalan'];
  badan.replaceChildren(t.length ? h('ul', { class: 'papan' }, t.map((q) => { const [n, c] = st(q); return h('li', {}, h('button', { type: 'button', style: `--w:${q.x.warna}`, onclick: () => { pindah(q.x.kantor); bukaOrang(q.x.id); } }, h('i', {}, huruf(q.x.nama)), h('span', {}, h('b', {}, q.minta.teks || 'Foto'), h('small', {}, `${q.x.nama} · ${jam.format(q.minta.waktu)}${q.minta.dari === 'pemilik' ? '' : ` · dari ${q.minta.dari}`}`)), h('em', { class: c }, n))); })) : h('div', { class: 'awal' }, h('p', {}, 'Belum ada tugas. Ketuk salah satu karyawan, atau beri perintah ke manajernya supaya dibagikan ke tim.')));
}

/* ═══════ Masuk ═══════ */
let janjiMasuk = null;
function layarMasuk(pesan = '') {
  if (janjiMasuk) { $('#masuk').hidden = false; return janjiMasuk.p; }   // tadi ditutup lewat "Lihat-lihat dulu"
  let ok; const p = new Promise((r) => { ok = r; }); janjiMasuk = { p }; const L = $('#masuk'); L.hidden = false;
  const inp = h('input', { type: 'password', inputmode: 'numeric', autocomplete: 'current-password', placeholder: 'PIN admin', 'aria-label': 'PIN admin' }), g = h('p', { class: 'merah', role: 'alert' }), tb = h('button', { class: 'utama', type: 'submit' }, 'Masuk kantor');
  const beres = async () => { await cekServer(); L.hidden = true; L.replaceChildren(); janjiMasuk = null; ok(); };
  const form = h('form', { onsubmit: async (e) => { e.preventDefault(); if (!inp.value.trim() || tb.disabled) return; tb.disabled = true; g.textContent = ''; try { await sesi.masuk(inp.value.trim()); await beres(); } catch (er) { g.textContent = er.message; inp.select(); } tb.disabled = false; } }, h('h2', {}, 'Kantornya masih terkunci'), h('p', {}, pesan || 'Pakai PIN admin QCode untuk menyuruh karyawan.'), inp, tb, g, h('button', { type: 'button', class: 'polos', onclick: () => { if (Object.keys(tim.a).some((i) => tim.a[i].jalan)) { for (const i in tim.a) tim.henti(i); } L.hidden = true; } }, 'Lihat-lihat dulu'));
  L.replaceChildren(form);
  jari.bisa().then((ya) => { if (!ya || !jari.aktif() || !form.isConnected) { if (matchMedia('(pointer:fine)').matches) inp.focus(); return; }
    tb.after(h('button', { type: 'button', class: 'jari', onclick: async (e) => { const b = e.currentTarget; b.disabled = true; g.textContent = ''; try { const pin = await jari.buka(); await sesi.masuk(pin); await beres(); } catch (er) { if (/PIN salah/.test(er.message)) { await jari.matikan(); g.textContent = 'PIN sudah diganti. Masukkan PIN baru.'; } else g.textContent = jari.pesan(er); } b.disabled = false; } }, ikon('jari'), 'Pakai sidik jari')); });
  return p;
}
async function cekServer() {
  let s; try { s = await api('aiStatus'); } catch (e) { if (e.kode !== 'pasang') throw e; s = { kunci: false }; }
  if (s.nama) { titipNama(Object.fromEntries(Object.entries(s.nama).filter(([k, n]) => namaDasar[k] && n !== namaDasar[k]))); serverNama = !!s.ubahNama; await kirimNama().catch(() => {}); pakaiNama(); }
  siapServer = true; tim.kenal = Array.isArray(s.tim) ? s.tim : null; pesanServer = !s.kunci ? 'Kunci Gemini belum terpasang di Apps Script.' : !s.tim ? 'Karyawannya belum bisa bekerja. Ganti dulu isi Agent.gs di Apps Script dengan yang baru, lalu Deploy versi baru.' : '';
  document.querySelector('.kabar')?.remove(); if (pesanServer) $('#panggung').append(h('div', { class: 'kabar', role: 'alert' }, pesanServer));
}

/* ═══════ Mulai ═══════ */
const logo = new Image(); logo.src = '../ai/q.svg';
await Promise.allSettled([document.fonts.load('600 40px Fredoka'), logo.decode()]);
denah = { qcode: kantorQcode(logo), gdsp: gudangGdsp(), kebun: { tim: timKebun } }; isiGdsp = hidupkanGdsp(denah.gdsp.b); denah.gdsp.b.grup.add(isiGdsp.grup); denah.gdsp.gerak = (t, dt) => isiGdsp.langkah(t, dt, dunia, waktuGudang.kali);
for (const [k, d] of Object.entries(denah)) d.tim.forEach((x) => { x.kantor = k; });
semua = Object.values(denah).flatMap((d) => d.tim); denah.desa = { tim: timKebun }; const bangunKebun = () => { Object.assign(denah.kebun, kebunKopi(logo)); pasangRute(denah.kebun.b); denah.kebun.b.grup.add(unggun = buatUnggun()); Object.assign(denah.desa, denah.kebun.desa); return denah.kebun; };
tim = new Tim(semua, { ubah: berubah, mintaPin: () => layarMasuk('Sesi habis. Masukkan PIN lagi, pekerjaannya dilanjutkan.'), datangi: (a, b) => { const o = dunia?.orang(a), r = dunia?.orang(b); if (o && r) o.datangi(r); } });
try {
  dunia = new Dunia($('#kanvas'), { klik: (id) => id ? bukaOrang(id) : null, gambar: gambarLabel });
  for (const [k, d] of Object.entries(denah)) if (k !== 'desa') dunia.tambah(k, () => k === 'kebun' ? bangunKebun() : d); $('#muat').remove();
} catch (e) { console.error(e); $('#muat').textContent = 'HP atau browser ini tidak bisa menampilkan 3D. Karyawannya tetap bisa dipakai dari daftar di bawah.'; }
namaDasar = Object.fromEntries(semua.map((d) => [d.id, d.nama])); pindah(lokasi, true); pakaiNama();
/* Diubah di HP, laptop ikut. Begitu juga sebaliknya. */
samakan((ruang) => {
  if (ruang.has('nama')) { pakaiNama(); kirimNama().catch(() => {}); if (terbuka?.id) { const s = panel.querySelector('.nama button span'); if (s) s.textContent = tim.a[terbuka.id].nama; } } else if (ruang.has('tempat')) pakaiNama();
  if (ruang.has('baju')) for (const L of Object.values(dunia?.lokasi || {})) L.orang?.forEach((o) => o.dandani());
});
 ambilCuaca(); setInterval(ambilCuaca, 12e5);
if (sesi.ada()) cekServer().catch((e) => layarMasuk(e.kode === 'sesi' ? '' : e.message)); else layarMasuk();
addEventListener('keydown', (e) => { if (e.key !== 'Escape') return; if (turun && !document.querySelector('dialog[open]')) turun(); else if (!panel.hidden) tutupPanel(); });
jagaTahunBaru(jedaLagu);
