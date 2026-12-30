// Membuat MP4 di perangkat: tiap bingkai digambar, dikodekan H.264, suaranya dicampur lalu dikodekan AAC.
import { lukis, total, RASIO, awal } from './adegan.js';
const FPS = 30, batal = (s) => { if (s?.aborted) throw new DOMException('Dibatalkan', 'AbortError'); };

/** Campur lagu latar dan suara asli klip menjadi satu AudioBuffer, atau null bila hening. */
async function campurSuara(P, sumber, T) {
  const lagu = await sumber.lagu(), klip = P.adegan.map((a, i) => ({ a, i })).filter(({ a }) => a.suara && a.jenis === 'video'); if (!lagu && !klip.length) return null;
  const c = new OfflineAudioContext(2, Math.ceil(T * 48000), 48000), baca = async (b) => c.decodeAudioData(await b.arrayBuffer()), G = c.createGain(); G.connect(c.destination);
  if (lagu) { let b; try { b = await baca(lagu); } catch { throw new Error('Lagunya tidak bisa dibaca. Pakai MP3 atau M4A.'); } const s = c.createBufferSource(); s.buffer = b; s.loop = true; const v = c.createGain(), k = (P.volume ?? 80) / 100; v.gain.setValueAtTime(0, 0); v.gain.linearRampToValueAtTime(k, .15); for (const { a, i } of klip) { const t = awal(P, i); v.gain.setTargetAtTime(k * .25, t, .12); v.gain.setTargetAtTime(k, t + a.lama - .15, .12); } const f = c.createGain(); f.gain.setValueAtTime(1, Math.max(0, T - 1.4)); f.gain.linearRampToValueAtTime(0, T); s.connect(v).connect(f).connect(G); s.start(0, P.lagu ? P.mulaiLagu || 0 : 0); }
  for (const { a, i } of klip) { try { const s = c.createBufferSource(); s.buffer = await baca(await sumber.blob(a.media)); s.playbackRate.value = a.laju || 1; const v = c.createGain(), t = awal(P, i); v.gain.setValueAtTime(0, t); v.gain.linearRampToValueAtTime(1, t + .08); v.gain.setValueAtTime(1, t + a.lama - .15); v.gain.linearRampToValueAtTime(0, t + a.lama); s.connect(v).connect(G); s.start(t, a.mulai || 0, a.lama * (a.laju || 1)); } catch { /* klip ini memang tidak bersuara */ } }
  return c.startRendering();
}
/** Bingkai video diambil satu per satu lewat elemen video; dipakai bila formatnya tidak bisa didekode langsung. */
async function* lewatElemen(blob, waktu) { const v = document.createElement('video'), u = URL.createObjectURL(blob); v.muted = v.playsInline = true; v.preload = 'auto'; v.src = u; try { await new Promise((ok, no) => { v.onloadeddata = ok; v.onerror = () => no(new Error('Salah satu video tidak bisa dibaca di HP ini.')); }); for (const t of waktu) { const x = Math.min(t, Math.max(0, v.duration - .05)); if (Math.abs(v.currentTime - x) > .004) await new Promise((ok) => { v.onseeked = ok; v.currentTime = x; setTimeout(ok, 1500); }); yield { canvas: v }; } } finally { v.removeAttribute('src'); URL.revokeObjectURL(u); } }

export async function bikin(P, sumber, { lebar, lapor, tanda }) {
  const [W, H] = RASIO[P.rasio], k = lebar / Math.min(W, H), kv = document.createElement('canvas'); kv.width = Math.round(W * k / 2) * 2; kv.height = Math.round(H * k / 2) * 2; const g = kv.getContext('2d', { alpha: false }), T = total(P), N = Math.round(T * FPS), laju = (lebar > 800 ? 9e6 : 4.2e6) * Math.sqrt(kv.width * kv.height / (lebar * lebar * 16 / 9)), logo = await sumber.logo(); g.imageSmoothingQuality = 'high';
  let kunci; try { kunci = await navigator.wakeLock?.request('screen'); } catch { /* layar boleh padam */ }
  try {
    lapor(0, 'Menyiapkan suara…'); const suara = await campurSuara(P, sumber, T); batal(tanda);
    if ('VideoEncoder' in window) { const M = await import('./lib/inti.js'); if (await M.canEncodeVideo('avc', { width: kv.width, height: kv.height, bitrate: laju })) return await cepat(M); }
    return await langsung(suara);
    async function cepat(M) {
      const out = new M.Output({ format: new M.Mp4OutputFormat({ fastStart: 'in-memory' }), target: new M.BufferTarget() }), v = new M.CanvasSource(kv, { codec: 'avc', bitrate: laju, keyFrameInterval: 2 }); out.addVideoTrack(v, { frameRate: FPS }); let s;
      if (suara) { if (!await M.canEncodeAudio('aac', { numberOfChannels: 2, sampleRate: 48000, bitrate: 128000 })) (await import('./lib/aac.js')).registerAacEncoder(); s = new M.AudioBufferSource({ codec: 'aac', bitrate: 128000 }); out.addAudioTrack(s); }
      const media = [], alir = []; const siap = async (i) => { const a = P.adegan[i]; if (!a || alir[i] !== undefined) return; alir[i] = null; if (!a.media) return; if (a.jenis !== 'video') { media[i] = await sumber.gambar(a.media); return; } const blob = await sumber.blob(a.media), t0 = awal(P, i), waktu = []; for (let f = Math.ceil(t0 * FPS - 1e-6); f < Math.ceil((t0 + a.lama) * FPS - 1e-6); f++) waktu.push(Math.max(0, (a.mulai || 0) + (f / FPS - t0) * (a.laju || 1)));
        try { const inp = new M.Input({ source: new M.BlobSource(blob), formats: [M.MP4, M.QTFF, M.WEBM, M.MATROSKA] }), trek = await inp.getPrimaryVideoTrack(); if (!trek || !await trek.canDecode()) throw new Error('dekode'); const akhir = await trek.computeDuration(); alir[i] = new M.CanvasSink(trek, { width: Math.min(trek.displayWidth, Math.round(kv.width)), poolSize: 2 }).canvasesAtTimestamps(waktu.map((x) => Math.min(x, akhir - .04))); } catch { alir[i] = lewatElemen(blob, waktu); } };
      try {
        await out.start(); if (s) { await s.add(suara); s.close(); } let i = 0, sela = performance.now(); await siap(0);
        for (let f = 0; f < N; f++) { batal(tanda); const t = f / FPS; while (i < P.adegan.length && t >= awal(P, i + 1) - 1e-6) { i++; await siap(i); } if (alir[i]) { const r = await alir[i].next(); if (!r.done && r.value) media[i] = r.value.canvas; } if (i > 1) { alir[i - 2]?.return?.(); alir[i - 2] = null; media[i - 2] = null; }
          g.setTransform(k, 0, 0, k, 0, 0); lukis(g, P, t, (n) => media[n], logo, k); await v.add(t, 1 / FPS); if (performance.now() - sela > 60) { lapor(f / N, 'Menggambar video…'); await new Promise((r) => setTimeout(r)); sela = performance.now(); } }
        v.close(); lapor(.99, 'Merapikan…'); await out.finalize(); return new Blob([out.target.buffer], { type: 'video/mp4' });
      } catch (e) { await out.cancel().catch(() => {}); throw e; }
    }
    /** Cadangan tanpa WebCodecs: direkam langsung sepanjang durasi video. */
    async function langsung() {
      if (!('MediaRecorder' in window) || !kv.captureStream) throw new Error('Browser ini belum bisa membuat video. Buka dengan Chrome terbaru.');
      const st = kv.captureStream(FPS), ac = suara && new AudioContext(), pm = sumber.pemutar(); let src; if (ac) { await ac.resume(); src = ac.createBufferSource(); src.buffer = suara; const d = ac.createMediaStreamDestination(); src.connect(d); st.addTrack(d.stream.getAudioTracks()[0]); } const jenis = ['video/mp4;codecs=avc1.42E01E,mp4a.40.2', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm'].find((x) => MediaRecorder.isTypeSupported(x)), r = new MediaRecorder(st, { mimeType: jenis, videoBitsPerSecond: laju }), isi = []; r.ondataavailable = (e) => { if (e.data.size) isi.push(e.data); }; const usai = new Promise((ok) => { r.onstop = ok; });
      try { await pm.muat(); r.start(500); src?.start(); const t0 = performance.now(); await new Promise((ok, no) => { const f = () => { if (tanda?.aborted) return no(new DOMException('Dibatalkan', 'AbortError')); const t = (performance.now() - t0) / 1000; if (t >= T) return ok(); pm.samakan(t, true, false); g.setTransform(k, 0, 0, k, 0, 0); lukis(g, P, t, pm.media, logo, k); lapor(t / T, 'Merekam video…'); requestAnimationFrame(f); }; f(); }); r.stop(); await usai; } finally { if (r.state !== 'inactive') r.stop(); st.getTracks().forEach((x) => x.stop()); ac?.close(); pm.tutup(); }
      return new Blob(isi, { type: (jenis || 'video/webm').split(';')[0] });
    }
  } finally { kunci?.release().catch(() => {}); }
}
