// Daftar bab dan isinya. Ayat dari quran-json (teks Utsmani, terjemah Kemenag). Jangan mengetik ulang ayat.
const ambil = {}, muat = (u) => ambil[u] ||= fetch(u).then((r) => { if (!r.ok) throw Error(u); return r.json(); }).catch((e) => { delete ambil[u]; throw e; });
const YS = '../percetakan/yasin.json', AM = 'amma.json', PL = 'pilihan.json';
const AMMA = { 78: ["An-Naba'", 'النبأ'], 79: ["An-Nazi'at", 'النازعات'], 80: ["'Abasa", 'عبس'], 81: ['At-Takwir', 'التكوير'], 82: ['Al-Infitar', 'الانفطار'], 83: ['Al-Mutaffifin', 'المطففين'], 84: ['Al-Insyiqaq', 'الانشقاق'], 85: ['Al-Buruj', 'البروج'], 86: ['At-Tariq', 'الطارق'], 87: ["Al-A'la", 'الأعلى'], 88: ['Al-Gasyiyah', 'الغاشية'], 89: ['Al-Fajr', 'الفجر'], 90: ['Al-Balad', 'البلد'], 91: ['Asy-Syams', 'الشمس'], 92: ['Al-Lail', 'الليل'], 93: ['Ad-Duha', 'الضحى'], 94: ['Asy-Syarh', 'الشرح'], 95: ['At-Tin', 'التين'], 96: ["Al-'Alaq", 'العلق'], 97: ['Al-Qadr', 'القدر'], 98: ['Al-Bayyinah', 'البينة'], 99: ['Az-Zalzalah', 'الزلزلة'], 100: ["Al-'Adiyat", 'العاديات'], 101: ["Al-Qari'ah", 'القارعة'], 102: ['At-Takasur', 'التكاثر'], 103: ["Al-'Asr", 'العصر'], 104: ['Al-Humazah', 'الهمزة'], 105: ['Al-Fil', 'الفيل'], 106: ['Quraisy', 'قريش'], 107: ["Al-Ma'un", 'الماعون'], 108: ['Al-Kausar', 'الكوثر'], 109: ['Al-Kafirun', 'الكافرون'], 110: ['An-Nasr', 'النصر'], 111: ['Al-Lahab', 'المسد'], 112: ['Al-Ikhlas', 'الإخلاص'], 113: ['Al-Falaq', 'الفلق'], 114: ['An-Nas', 'الناس'] };
const ys = (n, a, k, x = {}) => ({ n, a, ayat: async () => (await muat(YS))[k], ...x }), pl = (n, a, k, x = {}) => ({ n, a, ayat: async () => (await muat(PL))[k].ayat, ...x });
/** Urutan membaca. Setelah bab selesai, halaman berikutnya masuk ke bab sesudahnya. */
export const BAB = {
  fatihah: ys('Al-Fatihah', 'الفاتحة', 'fatihah', { j: 'Surat Al-Fatihah', s: 'Dibaca sebagai pembuka' }), yasin: ys('Surat Yasin', 'يس', 'yasin', { bas: 1, s: '83 ayat', ke: 83 }), tahlil: { n: 'Tahlil', a: 'التهليل', susun: 'Tahlil', s: 'Urut dari pengantar sampai selawat' }, doa: { n: 'Doa Arwah', a: 'الدعاء', susun: 'Doa Arwah', s: 'Doa penutup tahlil' },
  kursi: ys('Ayat Kursi', 'البقرة', 'kursi', { s: 'Al-Baqarah 255' }), baqarah: ys('Al-Baqarah 284–286', 'البقرة', 'baqarah284'), imran: pl('Ali Imran 26–27', 'آل عمران', 'imran'), taubah: pl('At-Taubah 128–129', 'التوبة', 'taubah'), hasyr: pl('Al-Hasyr 22–24', 'الحشر', 'hasyr'),
  rahman: pl('Ar-Rahman', 'الرحمن', '55', { bas: 1, ke: 78 }), waqiah: pl("Al-Waqi'ah", 'الواقعة', '56', { bas: 1, ke: 96 }), mulk: pl('Al-Mulk', 'الملك', '67', { bas: 1, ke: 30 }),
  ...Object.fromEntries(Object.entries(AMMA).reverse().map(([k, [n, a]]) => [`s${k}`, { n, a, bas: 1, ayat: async () => (await muat(AM))[k].ayat }])),
};
export const KELOMPOK = [['Untuk Yasinan', ['fatihah', 'yasin', 'tahlil', 'doa']], ['Ayat pilihan', ['kursi', 'baqarah', 'imran', 'taubah', 'hasyr']], ['Surah pilihan', ['rahman', 'waqiah', 'mulk']], ['Surah pendek', Object.keys(BAB).filter((k) => /^s\d/.test(k))]];
export const URUT = Object.keys(BAB);
const BAS = 'بِسۡمِ ٱللَّهِ ٱلرَّحۡمَٰنِ ٱلرَّحِيمِ';
const aman = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]), angkaArab = (n) => String(n).replace(/\d/g, (c) => '٠١٢٣٤٥٦٧٨٩'[c]), rapi = (s) => s.trim().replace(/^([A-Z])([A-Z])/, (_, a, b) => a + b.toLowerCase());
const judul = (b) => `<div class="jd"><span class="ar" lang="ar">${b.a}</span><b>${b.j || b.n}</b></div>`;
/** Satu potong bacaan. Tanpa latin dan arti, ayat disambung seperti mushaf. */
const potong = (id, [no, ar, ti, la], o) => `<div class="ay" data-i="${id}"><p class="ar" lang="ar">${ar}${no ? ` <b class="no">${angkaArab(no)}</b>` : ''}</p>${o.latin && la ? `<p class="la">${aman(rapi(la))}</p>` : ''}${o.arti && ti ? `<p class="ti">${no ? `${no}. ` : ''}${aman(ti)}</p>` : ''}</div>`;
const surat = (ayat, o, aw = '') => o.latin || o.arti ? ayat.map((a) => potong(`${aw}${a[0]}`, a, o)).join('') : `<p class="ar pj" lang="ar">${ayat.map((a) => `<span class="ay" data-i="${aw}${a[0]}">${a[1]} <b class="no">${angkaArab(a[0])}</b> </span>`).join('')}</p>`;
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
export async function isiBab(id, o) { const b = BAB[id]; return judul(b) + (b.susun ? await susunan(b.susun, o) : (b.bas ? basmalah() : '') + surat(await b.ayat(), o)); }
