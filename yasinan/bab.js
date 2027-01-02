import { WUDHU, PRAY, langkahSholat } from './ibadah.js';
import { ZIKIR, HARIAN, SHOLAWAT, AKIKAH } from './isi.js';
import { gambar } from './gambar.js';
import { kartus, penutup } from './sampul.js';
// Daftar bab dan isinya. Ayat dari quran-json (teks Utsmani, terjemah Kemenag). Jangan mengetik ulang ayat.
const ambil = {}, muat = (u) => ambil[u] ||= fetch(u).then((r) => { if (!r.ok) throw Error(u); return r.json(); }).catch((e) => { delete ambil[u]; throw e; });
const YS = '../percetakan/yasin.json', AM = 'amma.json', AY = 'ayat.json', PL = 'pilihan.json';
const AMMA = { 78: ["An-Naba'", 'النبأ'], 79: ["An-Nazi'at", 'النازعات'], 80: ["'Abasa", 'عبس'], 81: ['At-Takwir', 'التكوير'], 82: ['Al-Infitar', 'الانفطار'], 83: ['Al-Mutaffifin', 'المطففين'], 84: ['Al-Insyiqaq', 'الانشقاق'], 85: ['Al-Buruj', 'البروج'], 86: ['At-Tariq', 'الطارق'], 87: ["Al-A'la", 'الأعلى'], 88: ['Al-Gasyiyah', 'الغاشية'], 89: ['Al-Fajr', 'الفجر'], 90: ['Al-Balad', 'البلد'], 91: ['Asy-Syams', 'الشمس'], 92: ['Al-Lail', 'الليل'], 93: ['Ad-Duha', 'الضحى'], 94: ['Asy-Syarh', 'الشرح'], 95: ['At-Tin', 'التين'], 96: ["Al-'Alaq", 'العلق'], 97: ['Al-Qadr', 'القدر'], 98: ['Al-Bayyinah', 'البينة'], 99: ['Az-Zalzalah', 'الزلزلة'], 100: ["Al-'Adiyat", 'العاديات'], 101: ["Al-Qari'ah", 'القارعة'], 102: ['At-Takasur', 'التكاثر'], 103: ["Al-'Asr", 'العصر'], 104: ['Al-Humazah', 'الهمزة'], 105: ['Al-Fil', 'الفيل'], 106: ['Quraisy', 'قريش'], 107: ["Al-Ma'un", 'الماعون'], 108: ['Al-Kausar', 'الكوثر'], 109: ['Al-Kafirun', 'الكافرون'], 110: ['An-Nasr', 'النصر'], 111: ['Al-Lahab', 'المسد'], 112: ['Al-Ikhlas', 'الإخلاص'], 113: ['Al-Falaq', 'الفلق'], 114: ['An-Nas', 'الناس'] };
const ys = (n, a, k, x = {}) => ({ n, a, ayat: async () => (await muat(YS))[k], ...x }), pl = (n, a, k, x = {}) => ({ n, a, ayat: async () => (await muat(PL))[k].ayat, ...x });
/** Urutan membaca. Setelah bab selesai, halaman berikutnya masuk ke bab sesudahnya. */
const ws = (p) => ({ n: `Sholat ${PRAY[p].l}`, a: `صَلَاةُ ${PRAY[p].ar}`, s: `${PRAY[p].r} rakaat`, isi: (o) => langkah(langkahSholat(PRAY[p]), 'sholat', o) }), sw = (n, a, k, s) => ({ n, a, s, isi: (o) => bacaan(SHOLAWAT[k], o, k) }), ak = (n, a, k, s) => ({ n, a, s, isi: (o) => bacaan(AKIKAH[k](o), o, `a${k}`) });
export const BAB = {
  fatihah: ys('Al-Fatihah', 'الفاتحة', 'fatihah', { j: 'Surat Al-Fatihah', s: 'Dibaca sebagai pembuka' }), yasin: ys('Surat Yasin', 'يس', 'yasin', { bas: 1, s: '83 ayat', ke: 83 }), tahlil: { n: 'Tahlil', a: 'التهليل', susun: 'Tahlil', s: 'Urut dari pengantar sampai selawat' }, doa: { n: 'Doa Arwah', a: 'الدعاء', susun: 'Doa Arwah', s: 'Doa penutup tahlil' },
  kursi: ys('Ayat Kursi', 'البقرة', 'kursi', { s: 'Al-Baqarah 255' }), baqarah: ys('Al-Baqarah 284–286', 'البقرة', 'baqarah284'), imran: pl('Ali Imran 26–27', 'آل عمران', 'imran'), taubah: pl('At-Taubah 128–129', 'التوبة', 'taubah'), hasyr: pl('Al-Hasyr 22–24', 'الحشر', 'hasyr'),
  rahman: pl('Ar-Rahman', 'الرحمن', '55', { bas: 1, ke: 78 }), waqiah: pl("Al-Waqi'ah", 'الواقعة', '56', { bas: 1, ke: 96 }), mulk: pl('Al-Mulk', 'الملك', '67', { bas: 1, ke: 30 }),
  ...Object.fromEntries(Object.entries(AMMA).reverse().map(([k, [n, a]]) => [`s${k}`, { n, a, bas: 1, ayat: async () => (await muat(AM))[k].ayat }])),
};
export const URUT_YASIN = Object.keys(BAB);
Object.assign(BAB, {
  wudhu: { n: 'Tata cara wudhu', a: 'الْوُضُوْءُ', s: 'Langkah bergambar dan doanya', isi: (o) => langkah(WUDHU, 'wudhu', o) + '<p class="ct cw">Urutannya harus tertib. Doa tiap anggota wudhu populer di Indonesia, tetapi sebagian ulama menilai riwayatnya lemah. Boleh dibaca sebagai doa kebaikan, tidak wajib.</p>' }, subuh: ws('subuh'), dzuhur: ws('dzuhur'), ashar: ws('ashar'), maghrib: ws('maghrib'), isya: ws('isya'),
  zikir: { n: 'Zikir setelah sholat', a: 'الْأَذْكَارُ', s: 'Lengkap dengan hitungannya', isi: (o) => bacaan(ZIKIR, o, 'z') }, harian: { n: 'Doa sehari-hari', a: 'الْأَدْعِيَةُ', s: 'Dari bangun sampai tidur', isi: (o) => bacaan(HARIAN, o, 'h') },
  swpendek: sw('Sholawat pendek', 'الصَّلَوَاتُ', 'pendek', "Jibril, Ibrahimiyah, Asyghil, Thibbil Qulub"), swnariyah: sw('Sholawat Nariyah', 'النَّارِيَّةُ', 'nariyah'), swmunjiyat: sw('Sholawat Munjiyat', 'الْمُنْجِيَةُ', 'munjiyat'), swfatih: sw('Sholawat Fatih', 'الْفَاتِحُ', 'fatih'),
  swqiyam: sw('Marhabanan', 'مَحَلُّ الْقِيَامِ', 'qiyam', 'Ya Nabi salam alaika'), swrabbi: sw('Ya Rabbi shalli', 'يَا رَبِّ صَلِّ', 'rabbi', "Dari Maulid ad-Diba'i"), swbadru: sw("Thala'al badru", 'طَلَعَ الْبَدْرُ', 'badru'), swburdah: sw('Qasidah Burdah', 'الْبُرْدَةُ', 'burdah', 'Maulaya shalli wa sallim'), switiraf: sw("Syair I'tiraf", 'الْاِعْتِرَافُ', 'itiraf', 'Ilahi lastu lil firdausi'),
  akacara: ak('Tata acara akikah', 'الْعَقِيْقَةُ', 'acara'), aksembelih: ak('Doa menyembelih', 'الذَّبْحُ', 'sembelih'), akayat: ak('Ayat untuk anak', 'الْآيَاتُ', 'ayat'), akmarhaban: ak('Marhabanan', 'مَحَلُّ الْقِيَامِ', 'marhaban', 'Saat rambut bayi dicukur'), aksholawat: ak('Sholawat', 'الصَّلَوَاتُ', 'sholawat'), akdoa: ak('Doa akikah', 'الدُّعَاءُ', 'doa'), akselamat: ak('Ucapan selamat', 'التَّهْنِئَةُ', 'selamat', 'Dari tamu dan jawabannya'),
});
const kel = (L) => L.flatMap(([, k]) => k), B = (n, j, k, warna, L) => ({ n, j, k, warna, kel: L, urut: kel(L) });
/** Empat buku di rak. urut = urutan membaca sampai habis. */
export const BUKU = {
  yasin: B('Yasin', 'Surat Yasin', 'Tahlil, Doa, dan Surah Pendek', 'zamrud', [['Untuk Yasinan', ['fatihah', 'yasin', 'tahlil', 'doa']], ['Ayat pilihan', ['kursi', 'baqarah', 'imran', 'taubah', 'hasyr']], ['Surah pilihan', ['rahman', 'waqiah', 'mulk']], ['Surah pendek', URUT_YASIN.filter((k) => /^s\d/.test(k))]]),
  sholat: B('Sholat', 'Wudhu dan Sholat', 'Langkah Bergambar dan Doanya', 'ungu', [['Bersuci', ['wudhu']], ['Sholat lima waktu', ['subuh', 'dzuhur', 'ashar', 'maghrib', 'isya']], ['Zikir dan doa', ['zikir', 'harian']]]),
  sholawat: B('Sholawat', 'Sholawat Nabi', 'Untuk Majelis dan Keluarga', 'marun', [['Sholawat', ['swpendek', 'swnariyah', 'swmunjiyat', 'swfatih']], ['Dilantunkan bersama', ['swqiyam', 'swrabbi', 'swbadru', 'swburdah', 'switiraf']]]),
  akikah: B('Akikah', 'Syukuran Akikah', 'Tata Acara, Sholawat, dan Doa', 'mawar', [['Urut acara', ['akacara', 'aksembelih', 'akayat', 'akmarhaban', 'aksholawat', 'akdoa', 'akselamat']]]),
};
const BAS = 'بِسۡمِ ٱللَّهِ ٱلرَّحۡمَٰنِ ٱلرَّحِيمِ';
const aman = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]), angkaArab = (n) => String(n).replace(/\d/g, (c) => '٠١٢٣٤٥٦٧٨٩'[c]), rapi = (s) => s.trim().replace(/^([A-Z])([A-Z])/, (_, a, b) => a + b.toLowerCase());
const judul = (b) => `<div class="jd">${kartus}<span class="ar" lang="ar">${b.a}</span><b>${b.j || b.n}</b></div>`;
/** Satu potong bacaan. Tanpa latin dan arti, ayat disambung seperti mushaf. */
const potong = (id, [no, ar, ti, la], o) => `<div class="ay" data-i="${id}"><p class="ar" lang="ar">${ar}${no ? ` <b class="no">${angkaArab(no)}</b>` : ''}</p>${o.latin && la ? `<p class="la">${aman(rapi(la))}</p>` : ''}${o.arti && ti ? `<p class="ti">${no ? `${no}. ` : ''}${aman(ti)}</p>` : ''}</div>`;
const surat = (ayat, o, aw = '') => o.latin || o.arti || o.paksa ? ayat.map((a, i) => potong(`${aw}${a[0] || i}`, a, o)).join('') : `<p class="ar pj" lang="ar">${ayat.map((a) => `<span class="ay" data-i="${aw}${a[0]}">${a[1]} <b class="no">${angkaArab(a[0])}</b> </span>`).join('')}</p>`;
const basmalah = () => `<p class="ar bs" lang="ar">${BAS}</p>`;
const hitung = (k, n) => `<button type="button" class="ht" data-h="${k}" data-m="${n}"><i>0</i><span>Ketuk tiap selesai (${n}×)</span></button>`;
async function susunan(nama, o) {
  const [T, Y] = await Promise.all([muat('tahlil.json'), muat(YS)]); let masuk = false, r = ''; const w = o.jk === 'wanita';
  for (const [i, x] of T.entries()) {
    if (x.j) { masuk = x.j === nama; continue; } if (!masuk) continue; let k = (w && x.kw) || x.k; if (x.aw && o.almarhum && nama === 'Tahlil') k = `Untuk ${o.almarhum}`; else if (x.aw && o.almarhum) k = `Doa untuk ${o.almarhum}`;
    r += `<section>${k ? `<span class="kt" data-i="k${i}">${aman(k)}${x.n ? `, ${x.n} kali` : ''}</span>` : ''}${x.bas ? basmalah() : ''}${x.ref ? surat(Y[x.ref], o, `${i}-`) : potong(`x${i}`, [0, (w && x.aw) || x.a, x.t, (w && x.lw) || x.l], o)}${x.n ? hitung(`${nama}${i}`, x.n) : ''}</section>`;
  }
  return r;
}
const lencana = (s) => `<span class="lc ${s.w === 'Sunnah' ? 'sn' : ''}">${s.w}</span>${s.n ? `<span class="lc hl">${s.n.replace('×', ' kali')}</span>` : ''}`;
/** Langkah bergambar: gambar, nama langkah, petunjuk, lalu bacaannya. */
function langkah(L, jenis, o) {
  return L.map((s, i) => `<section class="lk"><div class="lh" data-i="l${i}">${gambar(jenis, s.f)}<h3><i>${i + 1}</i>${aman(s.t)}</h3><div class="ls">${lencana(s)}</div></div><p class="ct">${aman(s.d)}</p>${[...(s.ar ? [s] : []), ...(s.reads || [])].map((r, j) => (r.l ? `<span class="kt">${aman(r.l)}</span>` : '') + potong(`l${i}-${j}`, [0, r.ar, r.id, r.lt], o)).join('')}</section>`).join('');
}
const larik = (id, [a, b, l, t], o) => `<div class="ay bt" data-i="${id}"><p class="ar" lang="ar"><span>${a}</span> <span>${b}</span></p>${o.latin ? `<p class="la">${aman(l)}</p>` : ''}${o.arti ? `<p class="ti">${aman(t)}</p>` : ''}</div>`;
async function bacaan(L, o, aw) {
  const [Y, A] = await Promise.all([muat(YS), muat(AY)]);
  return L.map((x, i) => `<section>${x.teks ? `<h3 class="jt" data-i="${aw}${i}">${aman(x.k)}</h3>` : `<span class="kt" data-i="${aw}${i}">${aman(x.k)}${x.n ? `, ${x.n} kali` : ''}</span>`}${x.d ? `<p class="ct">${aman(x.d)}</p>` : ''}${x.daftar ? `<ol class="dt">${x.daftar.map((d) => `<li>${aman(d)}</li>`).join('')}</ol>` : ''}${x.ref ? surat((Y[x.ref] || A[x.ref]).map((a) => [0, ...a.slice(1)]), { ...o, latin: o.latin, paksa: 1 }, `${aw}${i}-`) : ''}${x.a ? potong(`${aw}${i}-0`, [0, x.a, x.t, x.l], o) : ''}${x.bait ? x.bait.map((b, j) => larik(`${aw}${i}-${j}`, b, o)).join('') : ''}${x.n ? hitung(`${aw}${i}`, x.n) : ''}</section>`).join('');
}
export async function isiBab(id, o) { const b = BAB[id]; return judul(b) + (b.isi ? await b.isi(o) : b.susun ? await susunan(b.susun, o) : (b.bas ? basmalah() : '') + surat(await b.ayat(), o)) + penutup; }
