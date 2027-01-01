// Sambungan ke Apps Script QCode: proyek & URL yang sama dengan portal.
const API_URL = 'https://script.google.com/macros/s/AKfycbzOa-GOX9Hg96Awgyqt1IEf98ZDdtlhqXi0CHmT7BTyJANBWvsabUDcIsqGT9T56gE3/exec';

export class Galat extends Error { constructor(kode, pesan) { super(pesan); this.kode = kode; } }
const KODE = {
  SESSION_EXPIRED: ['sesi', 'Sesi habis. Masukkan PIN lagi.'],
  KUNCI_KOSONG: ['pasang', 'Kunci Gemini belum dipasang.'],
  KUNCI_SALAH: ['pasang', 'Kunci Gemini ditolak. Buat kunci baru lalu pasang ulang.'],
  'Fungsi tidak diizinkan.': ['pasang', 'Apps Script belum diperbarui.'],
};

const kirim = async (fn, args) => {
  let r, j;
  // text/plain: Apps Script tidak bisa menjawab preflight CORS
  try { r = await fetch(API_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ fn, args }), signal: AbortSignal.timeout?.(90e3) }); }
  catch (e) { if (e.name === 'TimeoutError') throw new Galat('net', 'Servernya terlalu lama menjawab. Coba lagi.'); throw new Galat('net', 'Tidak bisa terhubung ke server. Cek internetnya.'); }
  try { j = await r.json(); } catch { throw new Galat('net', 'Server sedang bermasalah. Coba lagi sebentar.'); }
  if (!j.ok) throw new Galat(...(KODE[j.error] || ['umum', j.error || 'Terjadi kesalahan di server.']));
  return j.data;
};

/* Catatan dan penyamaan antar perangkat cukup memakai sesi login portal; sesi PIN admin jadi cadangan. */
const kunciPortal = () => [[localStorage, 'qcode.session'], [sessionStorage, 'qcode.session'], [sessionStorage, 'tonclau.admin'], [sessionStorage, 'qcode-ai-sesi']].map(([g, k]) => { try { const v = g.getItem(k); if (!v) return ''; try { const j = JSON.parse(v); return typeof j === 'string' ? j : v; } catch { return v; } } catch { return ''; } }).filter((v, i, a) => v && a.indexOf(v) === i);
let basi = new Set();
export const adaSesi = () => kunciPortal().some((k) => !basi.has(k));
/** Panggil server dengan sesi mana pun yang masih berlaku. */
export async function apiSesi(fn, ...args) {
  let galat = new Galat('sesi', 'Masuk dulu ke portal QCode.'); for (const k of kunciPortal()) { if (basi.has(k)) continue; try { return await kirim(fn, [k, ...args]); } catch (e) { if (e.kode !== 'sesi') throw e; basi.add(k); galat = e; } } throw galat;
}

const KT = 'qcode-ai-sesi';
const baca = () => { try { return sessionStorage.getItem(KT) || ''; } catch { return ''; } };
const simpan = (v) => { try { v ? sessionStorage.setItem(KT, v) : sessionStorage.removeItem(KT); } catch { /* penyimpanan terblokir */ } };

export const sesi = {
  ada: () => !!baca(),
  masuk: async (pin) => simpan((await kirim('adminLogin', [pin])).token),
  keluar: () => { const t = baca(); simpan(''); if (t) kirim('adminLogout', [t]).catch(() => {}); },
};
let kenalGiliran = false;   // server terbaru bisa mencegah satu giliran diproses dua kali
/** Semua panggilan AI membawa token sesi; sesi kedaluwarsa langsung dibuang. */
export const api = (fn, ...args) => kirim(fn, [baca(), ...args]).then((r) => { if (fn === 'aiStatus' && r?.tim) kenalGiliran = !!r.cadangan; return r; }).catch((e) => { if (e.kode === 'sesi') simpan(''); throw e; });

/* ===== Satu langkah AI dengan jalur cadangan ===== */
const JEDA = 9e3, JEDA_TELITI = 25e3;
// Server lama belum mengenal nomor giliran, jadi perintah yang menulis data tidak dikirim dua kali
const MENULIS = /ingat|catat|tugas|simpan|selesai|hapus|tandai|todo/i;
const teksTerakhir = (r) => { const k = r.findLast((x) => x.role === 'user' && x.parts.some((p) => p.text)); return k ? k.parts.filter((p) => p.text && !p.text.startsWith('[Petunjuk bahasa')).map((p) => p.text).join(' ') : ''; };
/** Bila model pertama tidak menjawab dalam beberapa detik, giliran yang sama dikirim ke model lain. Yang duluan menang. */
export function langkah(riwayat, opsi = {}, saatCadangan) {
  return new Promise((terima, tolak) => {
    const giliran = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`; let sisa = 0, beres = false, galat = null, jam;
    const tutup = (f, v) => { if (beres) return; beres = true; clearTimeout(jam); f(v); };
    const jalan = (x) => { sisa++; api('aiLangkah', riwayat, { ...opsi, giliran, ...x }).then((r) => tutup(terima, r), (e) => {
      if (e.message !== 'SUDAH_DIPROSES') galat ||= e;
      if (e.kode === 'sesi' || e.kode === 'pasang') return tutup(tolak, e);
      if (!--sisa) tutup(tolak, galat || e);
    }); };
    jalan();
    if (kenalGiliran || !MENULIS.test(teksTerakhir(riwayat))) jam = setTimeout(() => { if (beres) return; saatCadangan?.(); jalan(kenalGiliran ? { cadangan: true } : { teliti: !opsi.teliti }); }, opsi.teliti ? JEDA_TELITI : JEDA);
  });
}
