// Sambungan server Vercel ke Apps Script QCode (hanya fungsi baca milik tamu, tanpa rahasia).
const API_URL = 'https://script.google.com/macros/s/AKfycbzOa-GOX9Hg96Awgyqt1IEf98ZDdtlhqXi0CHmT7BTyJANBWvsabUDcIsqGT9T56gE3/exec';

export const slugOk = (s) => /^[a-z0-9-]{2,60}$/.test(s || '');
export async function gas(fn, args, ms) {
  const r = await fetch(process.env.GAS_URL || API_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ fn, args }), signal: AbortSignal.timeout(ms) });
  const j = await r.json();
  if (!j.ok) throw new Error(j.error || 'gagal');
  return j.data;
}
export const idGambar = (d) => /^drive:([\w-]{20,80})$/.exec(d?.og || '')?.[1] || '';
