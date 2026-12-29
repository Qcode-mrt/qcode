// Merekam video langsung di perangkat: tiap bingkai digambar, dikodekan H.264, lalu digabung dengan musik jadi MP4.
const FPS = 30;
export const bisaCepat = () => 'VideoEncoder' in window && 'VideoFrame' in window;
const batal = (s) => { if (s?.aborted) throw new DOMException('Dibatalkan', 'AbortError'); };

/** gambar(ctx, t) memakai bidang 1080 x 1920; lebar = lebar jadi dalam piksel. */
export async function rekam({ gambar, lama, lebar, musik, lapor, tanda }) {
  const kv = document.createElement('canvas'); kv.width = lebar; kv.height = Math.round(lebar * 16 / 9); const k = kv.getContext('2d', { alpha: false }), lukis = (t) => { k.setTransform(1, 0, 0, 1, 0, 0); k.scale(lebar / 1080, lebar / 1080); gambar(k, t); };
  const suara = musik ? await fetch(musik).then((r) => { if (!r.ok) throw new Error('Musik gagal dimuat. Periksa internet.'); return r.blob(); }) : null, laju = lebar > 800 ? 7e6 : 3.2e6; batal(tanda);
  let kunci; try { kunci = await navigator.wakeLock?.request('screen'); } catch { /* layar boleh padam */ }
  try {
    if (bisaCepat()) { const M = await import('./lib/mediabunny.js'); if (await M.canEncodeVideo('avc', { width: kv.width, height: kv.height, bitrate: laju })) return await cepat(M, { kv, lukis, lama, suara, laju, lapor, tanda }); }
    return await langsung({ kv, lukis, lama, suara, laju, lapor, tanda });
  } finally { kunci?.release().catch(() => {}); }
}

async function cepat(M, { kv, lukis, lama, suara, laju, lapor, tanda }) {
  const out = new M.Output({ format: new M.Mp4OutputFormat({ fastStart: 'in-memory' }), target: new M.BufferTarget() }), v = new M.CanvasSource(kv, { codec: 'avc', bitrate: laju, keyFrameInterval: 2 }), N = Math.round(lama * FPS); out.addVideoTrack(v, { frameRate: FPS });
  // Musik sudah berupa AAC: paketnya disalin apa adanya, jadi tidak perlu dikodekan ulang di HP
  let a, trek; if (suara) { trek = await new M.Input({ source: new M.BlobSource(suara), formats: [M.MP4] }).getPrimaryAudioTrack(); a = new M.EncodedAudioPacketSource('aac'); out.addAudioTrack(a); }
  try {
    await out.start();
    if (a) { const decoderConfig = await trek.getDecoderConfig(); let awal = true; for await (const p of new M.EncodedPacketSink(trek).packets()) { if (p.timestamp >= lama) break; if (p.timestamp < 0) continue; await a.add(p, awal ? { decoderConfig } : undefined); awal = false; } a.close(); }
    let jeda = performance.now();
    for (let i = 0; i < N; i++) { batal(tanda); lukis(i / FPS); await v.add(i / FPS, 1 / FPS); if (performance.now() - jeda > 60) { lapor(i / N); await new Promise((r) => setTimeout(r)); jeda = performance.now(); } }
    v.close(); lapor(.99); await out.finalize(); return new Blob([out.target.buffer], { type: 'video/mp4' });
  } catch (e) { await out.cancel().catch(() => {}); throw e; }
}

/** Cadangan untuk browser tanpa WebCodecs: direkam sepanjang durasi video. */
async function langsung({ kv, lukis, lama, suara, laju, lapor, tanda }) {
  if (!('MediaRecorder' in window) || !kv.captureStream) throw new Error('Browser ini belum bisa membuat video. Buka dengan Chrome terbaru.');
  const s = kv.captureStream(FPS); let ac, sumber; lukis(0);
  if (suara) { ac = new AudioContext(); await ac.resume(); sumber = ac.createBufferSource(); sumber.buffer = await ac.decodeAudioData(await suara.arrayBuffer()); const t = ac.createMediaStreamDestination(); sumber.connect(t); s.addTrack(t.stream.getAudioTracks()[0]); }
  const jenis = ['video/mp4;codecs=avc1.42E01E,mp4a.40.2', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm'].find((x) => MediaRecorder.isTypeSupported(x)), r = new MediaRecorder(s, { mimeType: jenis, videoBitsPerSecond: laju }), isi = []; r.ondataavailable = (e) => { if (e.data.size) isi.push(e.data); };
  const usai = new Promise((ok, no) => { r.onstop = ok; r.onerror = (e) => no(e.error || new Error('Perekaman gagal')); });
  try { r.start(500); sumber?.start(); const t0 = performance.now(); await new Promise((ok, no) => { const f = () => { if (tanda?.aborted) return no(new DOMException('Dibatalkan', 'AbortError')); const t = (performance.now() - t0) / 1000; if (t >= lama) return ok(); lukis(t); lapor(t / lama); requestAnimationFrame(f); }; f(); }); r.stop(); await usai; } finally { if (r.state !== 'inactive') r.stop(); s.getTracks().forEach((x) => x.stop()); ac?.close(); }
  return new Blob(isi, { type: (jenis || 'video/webm').split(';')[0] });
}
