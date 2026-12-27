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

const KT = 'qcode-ai-sesi';
const baca = () => { try { return sessionStorage.getItem(KT) || ''; } catch { return ''; } };
const simpan = (v) => { try { v ? sessionStorage.setItem(KT, v) : sessionStorage.removeItem(KT); } catch { /* penyimpanan terblokir */ } };

export const sesi = {
  ada: () => !!baca(),
  masuk: async (pin) => simpan((await kirim('adminLogin', [pin])).token),
  keluar: () => { const t = baca(); simpan(''); if (t) kirim('adminLogout', [t]).catch(() => {}); },
};
/** Semua panggilan AI membawa token sesi; sesi kedaluwarsa langsung dibuang. */
export const api = (fn, ...args) => kirim(fn, [baca(), ...args]).catch((e) => { if (e.kode === 'sesi') simpan(''); throw e; });
