// Nama karyawan, nama tempat, dan baju disamakan antara HP dan laptop. Yang terakhir diubah yang dipakai.
import { adaSesi, apiSesi } from '../ai/api.js';
const RUANG = { nama: 'qcode-kantor-nama', tempat: 'qcode-kantor-tempat', baju: 'qcode-kantor-baju' }, KM = 'qcode-kantor-sama';
const baca = (k) => { try { return JSON.parse(localStorage.getItem(k)) || {}; } catch { return {}; } }, tulis = (k, o) => { try { localStorage.setItem(k, JSON.stringify(o)); } catch { /* penyimpanan terblokir */ } };
const hp = navigator.userAgentData?.mobile ?? /Android|iPhone|iPad/i.test(navigator.userAgent);
const datar = () => { const o = {}; for (const [r, k] of Object.entries(RUANG)) for (const [id, v] of Object.entries(baca(k))) o[`${r}/${id}`] = JSON.stringify(v); return o; };
/** Bandingkan isi sekarang dengan catatan terakhir. Isi lama yang belum pernah disamakan: punya HP didahulukan. */
function periksa() {
  const M = baca(KM), kini = datar(), pertama = !M.siap; let ada = false;
  for (const [k, v] of Object.entries(kini)) if (M[k]?.[0] !== v) { M[k] = [v, pertama ? (hp ? 2 : 1) : Date.now(), 1]; ada = true; }
  for (const k of Object.keys(M)) if (k !== 'siap' && M[k][0] !== null && !(k in kini)) { M[k] = [null, Date.now(), 1]; ada = true; }
  if (ada || pertama) { M.siap = 1; tulis(KM, M); } return M;
}
/** Titip nama lama dari server AI sebagai yang paling tua, supaya tidak menimpa nama yang lebih baru. */
export function titipNama(daftar) { const o = baca(RUANG.nama), M = periksa(); for (const [id, n] of Object.entries(daftar)) { if (id in o || M[`nama/${id}`]) continue; o[id] = n; M[`nama/${id}`] = [JSON.stringify(n), 1, 1]; } tulis(RUANG.nama, o); tulis(KM, M); }
/** @param {(ruang: Set<string>) => void} berubah dipanggil bila ada yang datang dari perangkat lain */
export function samakan(berubah) {
  let jalan = false, lagi = false, mati = false, lalu = 0;
  async function sinkron() {
    if (mati || !adaSesi()) return; if (jalan) { lagi = true; return; } jalan = true; lalu = Date.now();
    try {
      const M = periksa(), ubah = {}; for (const [k, v] of Object.entries(M)) if (v[2]) ubah[k] = [v[0] === null ? null : JSON.parse(v[0]), v[1]];
      const S = await apiSesi('samaSinkron', ubah), N = periksa(), kena = new Set();
      for (const [k, [v, t]] of Object.entries(S)) {
        const [r, ...x] = k.split('/'), id = x.join('/'); if (!RUANG[r]) continue; const s = v === null ? null : JSON.stringify(v), punya = N[k]; if (punya && punya[1] > t) continue;
        if ((punya?.[0] ?? null) !== s) { const o = baca(RUANG[r]); if (v === null) delete o[id]; else o[id] = v; tulis(RUANG[r], o); kena.add(r); } N[k] = [s, t];
      }
      tulis(KM, N); if (kena.size) berubah(kena);
    } catch (e) { if (e.kode === 'pasang') mati = true; } finally { jalan = false; if (lagi) { lagi = false; sinkron(); } }
  }
  setInterval(() => { if (document.hidden) return; if (Object.values(periksa()).some((v) => v[2]) && Date.now() - lalu > 2500 || Date.now() - lalu > 30000) sinkron(); }, 1500);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) sinkron(); }); addEventListener('pagehide', periksa); sinkron(); return sinkron;
}
