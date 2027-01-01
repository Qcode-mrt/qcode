// Naik motor ayah: kamera ikut dari kebun turun ke desa, bisa direkam jadi video tegak. Suara mesin dan hujan dibuat langsung.
import { T } from './dunia.js';
import { pemutarMusik } from './musik.js';
import { hasilVideo, pilihMusik } from './rekam.js';
const SUDUT = { belakang: 'Dari belakang', stang: 'Dari stang', depan: 'Dari depan', drone: 'Dari atas' };
/* ---------- suara buatan: mesin satu silinder dan derai hujan ---------- */
export function buatSuara() {
  const A = new (window.AudioContext || window.webkitAudioContext)(), out = A.createGain(), dst = A.createMediaStreamDestination?.(); out.gain.value = .5; out.connect(A.destination); if (dst) out.connect(dst);
  const n = A.createBuffer(1, A.sampleRate * 2, A.sampleRate), d = n.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; const derau = (tipe, f, q) => { const s = A.createBufferSource(), k = A.createBiquadFilter(), g = A.createGain(); s.buffer = n; s.loop = true; k.type = tipe; k.frequency.value = f; k.Q.value = q; g.gain.value = 0; s.connect(k).connect(g).connect(out); s.start(); return g; };
  const air = derau('bandpass', 2600, .4), angin = derau('lowpass', 420, .2), osc = A.createOscillator(), osc2 = A.createOscillator(), bentuk = A.createWaveShaper(), lp = A.createBiquadFilter(), mesin = A.createGain(); osc.type = 'sawtooth'; osc2.type = 'square'; bentuk.curve = Float32Array.from({ length: 257 }, (_, i) => Math.tanh((i / 128 - 1) * 3)); lp.type = 'lowpass'; lp.frequency.value = 520; mesin.gain.value = 0; const c2 = A.createGain(); c2.gain.value = .4; osc.connect(bentuk); osc2.connect(c2).connect(bentuk); bentuk.connect(lp).connect(mesin).connect(out); osc.start(); osc2.start();
  const ke = (p, v, t = .15) => p.setTargetAtTime(v, A.currentTime, t);
  return { alir: dst?.stream, hidup: () => A.resume(), tutup: () => A.close(), diam: (y) => ke(out.gain, y ? 0 : .5, .05), hujan: (h) => { ke(air.gain, h * .11, .5); }, jalan: (laju, on) => { ke(osc.frequency, 34 + laju * 4.4); ke(osc2.frequency, 17 + laju * 2.2); ke(mesin.gain, on ? .1 + laju * .006 : 0); ke(angin.gain, on ? laju * .012 : 0); } };
}
/** @param {{h,dunia,jalan,ikon,nama:string,logo,cuaca:()=>object,selesai:()=>void}} o */
export function naikMotor({ h, dunia, jalan, ikon, nama, logo, cuaca, jeda, selesai }) {
  const c = dunia.c, awal = [c.position.clone(), dunia.o.target.clone(), c.fov, c.near], S = { sudut: 'belakang', diam: false }, pos = new T.Vector3(), lihat = new T.Vector3(), mau = new T.Vector3(), tuju = new T.Vector3(), sisi = new T.Vector3(), a = new T.Vector3(), geser = new T.Vector3(), bidik = new T.Vector3(); let baru = true, tanah = 0, suara, rekam = null;
  let musik; try { suara = buatSuara(); suara.hidup(); musik = pemutarMusik(); } catch { /* tanpa suara */ }
  const bar = h('i'), jam = h('span', { class: 'nk-r', hidden: true }, 'Merekam'), tbRek = h('button', { type: 'button', class: 'utama' }, 'Rekam dari awal'), tbDiam = h('button', { type: 'button', 'aria-pressed': 'false', onclick: () => { S.diam = !S.diam; suara?.diam(S.diam); tbDiam.textContent = S.diam ? 'Nyalakan suara' : 'Matikan suara'; } }, 'Matikan suara');
  const pil = h('div', { class: 'pt-p', role: 'group', 'aria-label': 'Sudut kamera' }, Object.entries(SUDUT).map(([k, n]) => h('button', { type: 'button', 'aria-pressed': String(k === S.sudut), onclick: (e) => { S.sudut = k; baru = k === 'stang' || k === 'depan'; [...e.currentTarget.parentNode.children].forEach((b) => b.setAttribute('aria-pressed', String(b === e.currentTarget))); } }, n)));
  const M = musik ? pilihMusik(h, musik, 'tanpa', () => {}, (k) => { if (k !== 'tanpa') jeda?.(); }) : null;
  const U = h('div', { id: 'naik', role: 'region', 'aria-label': 'Naik motor' }, h('div', { class: 'nk-b' }, bar), M && M.baris, pil, h('div', { class: 'pt-t' }, tbRek, tbDiam, h('button', { type: 'button', onclick: () => akhir() }, 'Turun')), jam); document.body.classList.add('naik'); document.body.append(U);
  c.fov = 52; c.near = .15; c.updateProjectionMatrix(); dunia.terbang = null; dunia.o.enabled = false; const berangkat = () => { baru = true; jalan.mulai(sampai); }; berangkat();
  dunia.ikut = (dt) => {
    // Arah dihaluskan dulu, jadi kamera berbelok lembut tanpa tertinggal walau motornya kencang.
    const p = jalan.badan.position, s = S.sudut, tegak = innerHeight > innerWidth || rekam ? 1.25 : 1; if (baru) { a.copy(jalan.arah); tanah = p.y; } a.lerp(jalan.arah, 1 - Math.exp(-dt * (s === 'stang' ? 6 : 3))).normalize(); tanah += (p.y - tanah) * (1 - Math.exp(-dt * 7)); sisi.set(a.z, 0, -a.x);
    const [maju, samping, naik, lMaju, lNaik] = { stang: [.16, 0, 1.98, 9, 1.1], depan: [5 * tegak, 1.7, 1.9, 0, 1.2], drone: [-13, 0, 10, 8, -1], belakang: [-5.2 * tegak, .9, 2.9, 5, 1] }[s];
    mau.set(maju, samping, naik); tuju.set(lMaju, lNaik, 0); const k = baru ? 1 : 1 - Math.exp(-dt * 3.2); geser.lerp(mau, k); lihat.lerp(tuju, k); baru = false;
    const hidung = jalan.tinggi(p.x + a.x * lMaju, p.z + a.z * lMaju); pos.set(p.x, tanah + geser.z, p.z).addScaledVector(a, geser.x).addScaledVector(sisi, geser.y); pos.y = Math.max(pos.y, jalan.tinggi(pos.x, pos.z) + 1.3); if (s === 'stang') jalan.badan.localToWorld(pos.set(0, 1.5, .2)); c.position.copy(pos); bidik.set(p.x, tanah + lihat.y, p.z).addScaledVector(a, lihat.x); if (s === 'stang') bidik.y = hidung * .6 + tanah * .4 + .6; c.lookAt(bidik); dunia.o.target.copy(p);
    bar.style.transform = `scaleX(${jalan.rem})`; suara?.jalan(jalan.laju, jalan.aktif); suara?.hujan(cuaca()?.hujan || 0);
  };
  /* ---------- merekam 720 x 1280 ---------- */
  async function mulaiRekam() {
    if (!('MediaRecorder' in window) || !HTMLCanvasElement.prototype.captureStream) { tbRek.textContent = 'Browser ini belum bisa merekam'; tbRek.disabled = true; return; }
    const kv = h('canvas', { width: 720, height: 1280 }), g = kv.getContext('2d'); dunia.paksa = [720, 1280]; dunia.ukur(); U.classList.add('rek'); jam.hidden = false; tbRek.textContent = 'Selesai merekam'; await document.fonts.load('600 40px Fredoka').catch(() => {});
    const st = kv.captureStream(30); const campur = musik && suara?.alir ? musik.konteks.createMediaStreamDestination() : null; if (campur) { for (const x of [suara.alir, musik.alir]) musik.konteks.createMediaStreamSource(x).connect(campur); st.addTrack(campur.stream.getAudioTracks()[0]); musik.ulang(); } else if (suara?.alir) st.addTrack(suara.alir.getAudioTracks()[0]); const jenis = ['video/mp4;codecs=avc1.42E01E,mp4a.40.2', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm'].find((x) => MediaRecorder.isTypeSupported(x)), r = new MediaRecorder(st, { mimeType: jenis, videoBitsPerSecond: 7e6 }), isi = []; r.ondataavailable = (e) => e.data.size && isi.push(e.data);
    const t0 = performance.now(), gambar = () => { const t = (performance.now() - t0) / 1000, a = Math.min(1, t / .8) * (t < 4.5 ? 1 : Math.max(0, 1 - (t - 4.5) / .8)); g.drawImage(dunia.k, 0, 0, 720, 1280); const q = g.createLinearGradient(0, 900, 0, 1280); q.addColorStop(0, '#0000'); q.addColorStop(1, '#0007'); g.fillStyle = q; g.fillRect(0, 900, 720, 380); g.textAlign = 'left'; g.fillStyle = '#fff'; if (a > 0) { g.globalAlpha = a; g.font = '600 64px Fredoka,sans-serif'; g.fillText(nama, 48, 1130 + (1 - a) * 24, 624); g.font = '600 32px Fredoka,sans-serif'; g.fillText('Kebun Kopi ke Desa Pulau Beringin', 50, 1182 + (1 - a) * 24, 560); g.globalAlpha = 1; } g.drawImage(logo, 624, 1186, 56, 56); };
    dunia.sesudah = gambar; berangkat(); r.start(500); rekam = { r, isi, jenis, berhenti: () => new Promise((ok) => { r.onstop = ok; r.stop(); }) };
  }
  async function beresRekam() {
    if (!rekam) return; const q = rekam; rekam = null; await q.berhenti(); dunia.sesudah = null; dunia.paksa = null; dunia.ukur(); U.classList.remove('rek'); jam.hidden = true; tbRek.textContent = 'Rekam lagi'; hasilVideo(h, q.isi, q.jenis, nama);
  }
  tbRek.onclick = () => rekam ? beresRekam() : mulaiRekam();
  function sampai() { if (rekam) setTimeout(beresRekam, 1200); else setTimeout(() => { if (U.isConnected && !rekam && jalan.sampai) berangkat(); }, 3500); }
  function akhir() { rekam && beresRekam(); jalan.berhenti(); dunia.ikut = null; suara?.tutup(); musik?.tutup(); c.fov = awal[2]; c.near = awal[3]; c.updateProjectionMatrix(); c.position.copy(awal[0]); dunia.o.target.copy(awal[1]); dunia.o.enabled = true; U.remove(); document.body.classList.remove('naik'); selesai(); }
  return akhir;
}
