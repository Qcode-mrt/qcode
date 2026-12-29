// Kamera di dalam halaman dengan garis pemandu wajah dan hitung mundur, supaya fotonya langsung pas untuk pas foto.
const tidur = (ms) => new Promise((r) => setTimeout(r, ms));
/** Buka kamera. Hasil: Blob foto, null bila ditutup, atau galat bila kamera tidak bisa dipakai. */
export async function bukaKamera(h, ik) {
  if (!navigator.mediaDevices?.getUserMedia) throw Error('tidak ada kamera');
  let arah = 'user', alir; const nyala = async () => { alir?.getTracks().forEach((t) => t.stop()); alir = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: arah, width: { ideal: 1920 }, height: { ideal: 1440 } } }); v.srcObject = alir; v.classList.toggle('cermin', arah === 'user'); await v.play().catch(() => {}); };
  const v = h('video', { playsinline: true, muted: true }), angka = h('b', { class: 'km-n', role: 'status' }), jepret = h('button', { type: 'button', class: 'km-j', 'aria-label': 'Ambil foto' }), d = h('dialog', { class: 'km', 'aria-label': 'Kamera pas foto' });
  v.muted = true; await nyala();
  return new Promise((selesai) => {
    let sibuk = false; const tutup = (hasil) => { alir.getTracks().forEach((t) => t.stop()); d.close(); d.remove(); selesai(hasil); };
    jepret.onclick = async () => {
      if (sibuk) return; sibuk = true; for (const n of [3, 2, 1]) { angka.textContent = n; await tidur(750); if (!d.isConnected) return; } angka.textContent = '';
      let b = null; try { if ('ImageCapture' in window) b = await Promise.race([new ImageCapture(alir.getVideoTracks()[0]).takePhoto(), tidur(3500)]); } catch { /* pakai bingkai video */ }
      if (!b?.size) { const c = document.createElement('canvas'); c.width = v.videoWidth; c.height = v.videoHeight; c.getContext('2d').drawImage(v, 0, 0); b = await new Promise((r) => c.toBlob(r, 'image/jpeg', .95)); } tutup(b);
    };
    d.append(v, h('div', { class: 'km-g', html: '<svg viewBox="0 0 300 400" aria-hidden="true"><path fill="#0009" fill-rule="evenodd" d="M-3000-3000h6300v6400h-6300zM150 62c-52 0-82 42-82 98 0 48 22 84 48 102 2 22-10 32-34 42C40 320 20 344 16 400h268c-4-56-24-80-66-96-24-10-36-20-34-42 26-18 48-54 48-102 0-56-30-98-82-98z"/><path fill="none" stroke="#fff" stroke-width="2.500" stroke-dasharray="7 7" d="M150 62c-52 0-82 42-82 98 0 48 22 84 48 102 2 22-10 32-34 42C40 320 20 344 16 400M150 62c52 0 82 42 82 98 0 48-22 84-48 102-2 22 10 32 34 42 42 16 62 40 66 96"/><path stroke="#ffffff80" stroke-width="1.500" d="M92 164h116"/></svg>' }), angka,
      h('p', {}, 'Paskan wajah di garis, mata di garis tengah.'), h('div', { class: 'km-t' }, h('button', { type: 'button', class: 'bl', 'aria-label': 'Tutup kamera', onclick: () => tutup(null) }, ik('tutup')), jepret, h('button', { type: 'button', class: 'bl', 'aria-label': 'Ganti kamera depan atau belakang', onclick: async () => { arah = arah === 'user' ? 'environment' : 'user'; await nyala().catch(() => { arah = arah === 'user' ? 'environment' : 'user'; return nyala(); }); } }, ik('putar'))));
    d.addEventListener('cancel', (e) => { e.preventDefault(); tutup(null); }); document.body.append(d); d.showModal(); jepret.focus();
  });
}
