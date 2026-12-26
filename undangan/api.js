// Sambungan ke Apps Script QCode: proyek & URL yang sama dengan portal.
const API_URL = 'https://script.google.com/macros/s/AKfycbzOa-GOX9Hg96Awgyqt1IEf98ZDdtlhqXi0CHmT7BTyJANBWvsabUDcIsqGT9T56gE3/exec';

export const api = async (fn, ...args) => {
  let r;
  // text/plain: Apps Script tidak bisa menjawab preflight CORS
  try { r = await fetch(API_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ fn, args }) }); }
  catch { throw new Error('Tidak bisa terhubung ke server. Cek internetnya.'); }
  let j; try { j = await r.json(); } catch { throw new Error('Server sedang bermasalah. Coba lagi sebentar.'); }
  if (!j.ok) throw new Error(j.error === 'Fungsi tidak diizinkan.' ? 'Apps Script belum diperbarui. Pasang Undangan.gs dan Api.gs, lalu Deploy versi baru.' : j.error || 'Terjadi kesalahan di server.');
  return j.data;
};

// Sesi admin: PIN cukup sekali, berlaku sampai tab ditutup (maks. 6 jam di server)
const KT = 'qcode-undangan-admin';
export const token = { get: () => { try { return sessionStorage.getItem(KT) || ''; } catch { return ''; } }, set: (v) => { try { v ? sessionStorage.setItem(KT, v) : sessionStorage.removeItem(KT); } catch { /* storage terblokir */ } } };
