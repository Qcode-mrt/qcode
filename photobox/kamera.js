// Jepret beruntun seperti di box foto: hitung mundur, kilat, lalu lanjut ke foto berikutnya sampai semua terisi.
const tidur = (ms) => new Promise((r) => setTimeout(r, ms));
/** Hasil: daftar kanvas, atau null bila ditutup. rasio = lebar / tinggi tiap foto. */
export async function sesi(h, ik, rasio, { jeda = 3 } = {}) {
  if (!navigator.mediaDevices?.getUserMedia) throw Error('tidak ada kamera');
  let arah = 'user', alir, detik = jeda, tutup = false, ac; const v = h('video', { playsinline: true, muted: true }); v.muted = true;
  const nyala = async () => { alir?.getTracks().forEach((t) => t.stop()); alir = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: arah, width: { ideal: 1920 }, height: { ideal: 1440 } } }); v.srcObject = alir; v.classList.toggle('cermin', arah === 'user'); await v.play().catch(() => {}); }; await nyala();
  try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch { /* tanpa bunyi */ }
  const bunyi = (f, l = .09) => { if (!ac) return; const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = f; g.gain.setValueAtTime(.16, ac.currentTime); g.gain.exponentialRampToValueAtTime(.001, ac.currentTime + l); o.connect(g).connect(ac.destination); o.start(); o.stop(ac.currentTime + l); };
  return new Promise((selesai) => {
    const angka = h('b', { class: 'km-n', role: 'status' }), kilat = h('i', { class: 'km-k' }), jejak = h('ol', { class: 'km-l' }, rasio.map((_, i) => h('li', {}, i + 1))), bingkai = h('div', { class: 'km-b' }, v, angka, kilat), mulai = h('button', { type: 'button', class: 'km-m' }, 'Mulai'), ket = h('p', {}, `${rasio.length} foto berturut-turut. Siapkan gayamu!`);
    const pilih = h('div', { class: 'pil', role: 'group', 'aria-label': 'Hitung mundur' }, [3, 5, 10].map((n) => h('button', { type: 'button', 'aria-pressed': String(n === detik), onclick: (e) => { detik = n; [...e.currentTarget.parentNode.children].forEach((b) => b.setAttribute('aria-pressed', String(b === e.currentTarget))); } }, `${n} detik`)));
    const d = h('dialog', { class: 'km', 'aria-label': 'Photobox' }), akhir = (x) => { if (tutup) return; tutup = true; alir.getTracks().forEach((t) => t.stop()); ac?.close(); d.close(); d.remove(); selesai(x); }, atur = (r) => { bingkai.style.aspectRatio = String(r); bingkai.style.setProperty('--r', r); }; atur(rasio[0]);
    mulai.onclick = async () => {
      d.classList.add('jalan'); ac?.resume(); const hasil = [];
      for (let i = 0; i < rasio.length; i++) {
        atur(rasio[i]); ket.textContent = `Foto ${i + 1} dari ${rasio.length}`; jejak.children[i].className = 'kini'; for (let n = detik; n > 0; n--) { angka.textContent = n; angka.className = 'km-n'; void angka.offsetWidth; angka.className = 'km-n detak'; bunyi(n === 1 ? 880 : 620); await tidur(1000); if (tutup) return; } angka.textContent = '';
        const W = v.videoWidth, H = v.videoHeight, r = rasio[i], w = Math.min(W, H * r), t = w / r, c = Object.assign(document.createElement('canvas'), { width: Math.round(w), height: Math.round(t) }), g = c.getContext('2d'); if (arah === 'user') { g.translate(c.width, 0); g.scale(-1, 1); } g.drawImage(v, (W - w) / 2, (H - t) / 2, w, t, 0, 0, c.width, c.height); hasil.push(c);
        kilat.className = 'km-k'; void kilat.offsetWidth; kilat.className = 'km-k nyala'; bunyi(1500, .05); jejak.children[i].className = 'jadi'; jejak.children[i].replaceChildren(Object.assign(c.cloneNode(), { className: '' })); jejak.children[i].firstChild.getContext('2d').drawImage(c, 0, 0); await tidur(900); if (tutup) return;
      } akhir(hasil);
    };
    d.append(h('div', { class: 'km-a' }, h('button', { type: 'button', class: 'bl', 'aria-label': 'Tutup kamera', onclick: () => akhir(null) }, ik('tutup')), ket, h('button', { type: 'button', class: 'bl', 'aria-label': 'Ganti kamera depan atau belakang', onclick: async () => { arah = arah === 'user' ? 'environment' : 'user'; await nyala().catch(() => { arah = arah === 'user' ? 'environment' : 'user'; return nyala(); }); } }, ik('putar'))), h('div', { class: 'km-t' }, bingkai), jejak, h('div', { class: 'km-w' }, pilih, mulai));
    d.addEventListener('cancel', (e) => { e.preventDefault(); akhir(null); }); document.body.append(d); d.showModal(); mulai.focus();
  });
}
