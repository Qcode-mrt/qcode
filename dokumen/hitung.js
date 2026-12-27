// Hitungan uang, tanggal, nomor dokumen, dan angka jadi kata.
export const angka = (v) => { const n = Number(String(v ?? '').replace(/\./g, '').replace(',', '.').replace(/[^\d.-]/g, '')); return Number.isFinite(n) ? n : 0; };
export const ribu = (n) => Math.round(n).toLocaleString('id-ID');
export const rp = (n) => `Rp ${ribu(n)}`;
const SAT = ['', 'satu', 'dua', 'tiga', 'empat', 'lima', 'enam', 'tujuh', 'delapan', 'sembilan', 'sepuluh', 'sebelas'];
function kata(n) {
  if (n < 12) return SAT[n];
  if (n < 20) return `${SAT[n - 10]} belas`;
  if (n < 100) return `${SAT[Math.floor(n / 10)]} puluh ${kata(n % 10)}`;
  if (n < 200) return `seratus ${kata(n - 100)}`;
  if (n < 1000) return `${SAT[Math.floor(n / 100)]} ratus ${kata(n % 100)}`;
  if (n < 2000) return `seribu ${kata(n - 1000)}`;
  for (const [b, s] of [[1e12, 'triliun'], [1e9, 'miliar'], [1e6, 'juta'], [1e3, 'ribu']]) if (n >= b) return `${kata(Math.floor(n / b))} ${s} ${kata(n % b)}`;
  return '';
}
export const terbilang = (n) => { n = Math.round(Math.abs(n)); if (!n || n >= 1e15) return ''; const t = `${kata(n)} rupiah`.replace(/\s+/g, ' ').trim(); return t[0].toUpperCase() + t.slice(1); };
export function total(d, items) {
  const sub = items.reduce((n, i) => n + Math.round(angka(i.qty) * angka(i.harga)), 0), diskon = Math.round(sub * Math.min(100, angka(d.diskon)) / 100), ongkir = angka(d.ongkir);
  const pajak = Math.round((sub - diskon) * angka(d.ppn) / 100), semua = sub - diskon + pajak + ongkir, dp = Math.min(semua, angka(d.dp));
  return { sub, diskon, pajak, ongkir, semua, dp, sisa: semua - dp };
}
export const hariIni = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Jakarta' }).format(new Date());
export const tambahHari = (iso, n) => { const d = new Date(`${iso}T00:00:00Z`); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
export const tgl = (iso) => /^\d{4}-\d\d-\d\d$/.test(iso || '') ? new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${iso}T00:00:00Z`)) : '';
const ROMAWI = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];
export const nomor = (jenis, n, iso) => `${String(n).padStart(3, '0')}/${{ surat: 'SK', nota: 'NT', invoice: 'INV', kuitansi: 'KW' }[jenis]}/${ROMAWI[Number(iso.slice(5, 7)) - 1]}/${iso.slice(0, 4)}`;
