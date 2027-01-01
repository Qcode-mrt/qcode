// Perekam rapat: dipotong tiap 3 menit supaya aman dan teksnya bisa muncul selagi rapat berjalan.
const POTONG = 180e3; export const bisaRekam = () => !!(navigator.mediaDevices?.getUserMedia && window.MediaRecorder);
const JENIS = ['audio/webm;codecs=opus', 'audio/mp4', 'audio/webm'];
export async function perekam({ saatPotong, saatPutus }) {
  const st = await navigator.mediaDevices.getUserMedia({ audio: { channelCount: 1, echoCancellation: false, noiseSuppression: true, autoGainControl: true } }), mimeType = JENIS.find((j) => MediaRecorder.isTypeSupported(j)), A = new (window.AudioContext || window.webkitAudioContext)(), an = A.createAnalyser(), d = new Uint8Array(64); an.fftSize = 128; A.createMediaStreamSource(st).connect(an); A.resume();
  let r = null, kunci = null, total = 0, mulai = 0, jeda = false, jam, selesai = false; const rantai = [];
  const layar = async () => { try { kunci = await navigator.wakeLock?.request('screen'); } catch { /* tidak didukung */ } }, saatLihat = () => { if (!document.hidden && !selesai) layar(); }; layar(); document.addEventListener('visibilitychange', saatLihat);
  function satu() { const isi = [], m = new MediaRecorder(st, { mimeType, audioBitsPerSecond: 32000 }); let d0 = performance.now(), hitung = 0; m.ondataavailable = (e) => e.data.size && isi.push(e.data); m.onpause = () => { hitung += performance.now() - d0; }; m.onresume = () => { d0 = performance.now(); }; const beres = new Promise((ok) => { m.onstop = async () => { if (m.terakhir !== 'jeda') hitung += performance.now() - d0; if (isi.length && hitung > 700) await saatPotong(new Blob(isi, { type: mimeType.split(';')[0] }), Math.round(hitung / 1000)); ok(); }; }); rantai.push(beres); m.start(5000); return m; }
  const atur = () => { clearInterval(jam); jam = setInterval(() => { if (jeda || performance.now() - r.sejak < POTONG) return; const lama = r; r = satu(); r.sejak = performance.now(); lama.stop(); }, 1000); };
  r = satu(); r.sejak = mulai = performance.now(); atur(); st.getAudioTracks()[0].onended = () => { if (!selesai) saatPutus?.(); };
  return { detik: () => (total + (jeda ? 0 : performance.now() - mulai)) / 1000, jeda: () => jeda, keras() { an.getByteFrequencyData(d); let s = 0; for (const v of d) s += v; return jeda ? 0 : Math.min(1, s / d.length / 110); },
    tahan(v) { if (v === jeda) return; jeda = v; if (v) { total += performance.now() - mulai; r.terakhir = 'jeda'; r.pause(); } else { mulai = performance.now(); r.terakhir = ''; r.resume(); } },
    async stop() { selesai = true; clearInterval(jam); document.removeEventListener('visibilitychange', saatLihat); if (r.state !== 'inactive') r.stop(); await Promise.all(rantai); st.getTracks().forEach((t) => t.stop()); A.close().catch(() => {}); kunci?.release().catch(() => {}); } };
}
/** Rekaman dikecilkan jadi MP3 16 kHz mono, sekitar 240 KB per menit. */
export async function keMp3(blob) {
  const { Mp3Encoder } = await import('./lib/lame.js'), b = await new OfflineAudioContext(1, 1, 16000).decodeAudioData(await blob.arrayBuffer()), x = b.getChannelData(0), e = new Mp3Encoder(1, 16000, 32), isi = [], N = 1152, s = new Int16Array(N);
  for (let i = 0, k = 0; i < x.length; i += N, k++) { const n = Math.min(N, x.length - i); for (let j = 0; j < n; j++) s[j] = Math.max(-1, Math.min(1, x[i + j])) * 32767; const m = e.encodeBuffer(n === N ? s : s.slice(0, n)); if (m.length) isi.push(new Uint8Array(m)); if (k % 400 === 399) await new Promise((r) => setTimeout(r)); } const z = e.flush(); if (z.length) isi.push(new Uint8Array(z)); return new Blob(isi, { type: 'audio/mpeg' });
}
/** Bicara jadi teks langsung, kalau browsernya bisa. */
export const Dikte = window.SpeechRecognition || window.webkitSpeechRecognition;
export function dikte({ teks, selesai, galat }) {
  let hidup = true, r; const mulai = () => { r = new Dikte(); r.lang = 'id-ID'; r.interimResults = true; r.continuous = false; let akhir = ''; r.onresult = (e) => { let s = ''; for (const x of e.results) s += x[0].transcript; akhir = s; teks(s, false); }; r.onerror = (e) => { if (!['no-speech', 'aborted', 'network'].includes(e.error) || (e.error === 'network' && !navigator.onLine)) { hidup = false; galat(e.error); } }; r.onend = () => { if (akhir.trim()) teks(akhir.trim(), true); akhir = ''; if (hidup) setTimeout(() => hidup && mulai(), 120); else selesai(); }; try { r.start(); } catch { hidup = false; selesai(); } }; mulai(); return { stop() { hidup = false; try { r.stop(); } catch { selesai(); } } };
}
