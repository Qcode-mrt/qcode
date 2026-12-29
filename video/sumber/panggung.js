// Panggung: kantor 3D yang sama dengan aplikasi, tokohnya diberi wajah hidup, semua gerak dihitung dari waktu.
import * as T from './tiga.js';
import { Karyawan } from './dunia.js';
import { kantorQcode } from './denah.js';
export const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), P = (t, a, d) => cl((t - a) / d), mix = (a, b, k) => a + (b - a) * k, io = (x) => (x = cl(x)) < .5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2, expo = (x) => x <= 0 ? 0 : x >= 1 ? 1 : 1 - 2 ** (-10 * x);
export const pegas = (x, k = 1) => x <= 0 ? 0 : 1 - Math.exp(-7 * x / k) * Math.cos(13 * x / k);
export const W = 1080, H = 1920;
const muatGambar = (u) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = u; });
export async function panggung() {
  const logo = await muatGambar('../ai/q.svg'); const L = kantorQcode(logo); L.b.selesai();
  const kanvas = document.createElement('canvas'), r = new T.WebGLRenderer({ canvas: kanvas, antialias: true, preserveDrawingBuffer: true }); r.setPixelRatio(1); r.setSize(W, H, false); r.shadowMap.enabled = true; r.shadowMap.type = T.PCFShadowMap; r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1.08;
  const s = new T.Scene(), c = new T.PerspectiveCamera(30, W / H, .3, 260), langit = new T.HemisphereLight(), sun = new T.DirectionalLight(), kunci = new T.PointLight('#ffe2b8', 0, 16, 1.4), tepi = new T.PointLight('#8f7bff', 0, 14, 1.4); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -.0005; sun.shadow.normalBias = .03; sun.shadow.radius = 3;
  s.add(langit, sun, sun.target, kunci, tepi, L.b.grup); L.b.malam.visible = true;
  const sor = L.b.sorotan.map((l) => [l, l.intensity]);
  const Mx = (w, o = {}) => new T.MeshLambertMaterial({ color: w, ...o }), HTM = Mx('#23141d'), PTH = new T.MeshBasicMaterial({ color: '#fff' }), bola = new T.SphereGeometry(1, 20, 14);
  const orang = {}; for (const d of L.tim) {
    const o = new Karyawan(d, L.b); L.b.grup.add(o.akar); orang[d.id] = o; const atas = o.atas = new T.Group(); atas.position.y = .5; o.badan.add(atas); for (const x of [o.torso, o.kepala, o.lk, o.ln]) { x.position.y -= .5; atas.add(x); } o.badan.traverse((x) => { x.castShadow = x.receiveShadow = true; });
    const f = new T.Group(); o.kepala.add(f); const kc = d.rupa.kacamata, z = kc ? .228 : .203, w = d.rupa.gaya === 'hijab' ? '#4a2c22' : d.rupa.gaya === 'topi' ? '#2a1a16' : d.rupa.rambut;
    o.mata = [-1, 1].map((k) => { const g = new T.Group(); g.position.set(k * .1, .215, z); const h = new T.Mesh(bola, HTM), p = new T.Mesh(bola, PTH), p2 = new T.Mesh(bola, PTH); h.scale.set(.045, .068, .014); p.scale.set(.016, .02, .006); p.position.set(.014, .026, .012); p2.scale.set(.008, .01, .005); p2.position.set(-.014, -.024, .012); g.add(h, p, p2); f.add(g); return g; });
    o.alis = [-1, 1].map((k) => { const g = new T.Mesh(new T.RoundedBoxGeometry(.095, .024, .02, 2, .009), Mx('#6a3f2b')); g.position.set(k * .1, .33, .214); f.add(g); return g; });
    o.pipi = [-1, 1].map((k) => { const g = new T.Mesh(bola, Mx('#ff7f73', { transparent: true, opacity: .42 })); g.scale.set(.036, .024, .006); g.position.set(k * .155, .115, .199); f.add(g); return g; });
    o.senyum = new T.Mesh(new T.TorusGeometry(.042, .009, 8, 16, Math.PI), HTM); o.senyum.rotation.z = Math.PI; o.senyum.position.set(0, .115, .201); o.mulut = new T.Mesh(bola, Mx('#5d1420')); o.mulut.position.set(0, .088, .198); o.lidah = new T.Mesh(bola, Mx('#ff7d86')); o.lidah.position.set(0, .07, .206); f.add(o.senyum, o.mulut, o.lidah);
  }
  /** Pasang pose satu tokoh. Sudut dalam radian; nilai kosong kembali ke netral. */
  const pose = (id, q) => {
    const o = orang[id], k = o.kursi, v = { x: k.x, z: k.z, y: 0, ry: k.arah, duduk: 0, ll: 0, lr: 0, lz: 0, rz: 0, kl: 0, kr: 0, hx: 0, hy: 0, hz: 0, cx: 0, cz: 0, ge: 0, mata: 1, mulut: 0, alis: 0, marah: 0, kira: 0, ...q };
    o.akar.position.set(v.x, 0, v.z); o.akar.rotation.y = v.ry; o.badan.position.y = v.y + (v.duduk ? -.1 : 0); const g = 1 + v.ge; o.badan.scale.set(1.12 / Math.sqrt(g), 1.12 * g, 1.12 / Math.sqrt(g)); o.atas.rotation.set(v.cx, v.cy || 0, v.cz);
    o.lk.rotation.set(v.ll, 0, -Math.abs(v.lz)); o.ln.rotation.set(v.lr, 0, Math.abs(v.rz)); o.kk.rotation.x = v.duduk ? -1.5 : v.kl; o.kn.rotation.x = v.duduk ? -1.5 : v.kr; o.kepala.rotation.set(v.hx, v.hy, v.hz);
    o.mata.forEach((m) => { m.scale.set(v.mata > 1 ? 1 + (v.mata - 1) * .6 : 1, Math.max(.13, v.mata), 1); m.children[1].visible = m.children[2].visible = v.mata > .4; m.position.x = Math.sign(m.position.x) * .1 + v.kira; }); o.alis.forEach((a, i) => { a.position.y = .325 + v.alis * .05; a.rotation.z = (i ? 1 : -1) * v.marah * .4; });
    const u = v.mulut; o.senyum.visible = u < .12; o.mulut.visible = o.lidah.visible = u >= .12; o.mulut.scale.set(.04 + .022 * u, .012 + .05 * u, .012); o.lidah.scale.set(.028 + .01 * u, .006 + .02 * u, .01); o.lidah.position.y = .088 - .03 * u;
    return o;
  };
  const M1 = new T.Color('#0d0a24'), M2 = new T.Color('#ffd9b0'), LM = new T.Color('#7f82d8'), LP = new T.Color('#fff4e4'), BM = new T.Color('#2b2147'), BP = new T.Color('#c9a27c'), SM = new T.Color('#8d9cff'), SP = new T.Color('#ffcf96'); s.background = new T.Color();
  /* langit: dua kubah bergradasi (malam, pagi), bintang, dan bulan */
  const kubah = (st) => { const cv = Object.assign(document.createElement('canvas'), { width: 4, height: 512 }), x = cv.getContext('2d'), gr = x.createLinearGradient(0, 0, 0, 512); st.forEach(([a, w]) => gr.addColorStop(a, w)); x.fillStyle = gr; x.fillRect(0, 0, 4, 512); const tx = new T.CanvasTexture(cv); tx.colorSpace = T.SRGBColorSpace; const m = new T.Mesh(new T.SphereGeometry(230, 32, 24), new T.MeshBasicMaterial({ map: tx, side: 1, fog: false, transparent: true, depthWrite: false, toneMapped: false })); s.add(m); return m; };
  const LM1 = kubah([[0, '#0b0726'], [.36, '#1d1250'], [.455, '#5a2a86'], [.5, '#c2558f'], [.52, '#2a1b45'], [1, '#2a1b45']]), LP1 = kubah([[0, '#4fb3e8'], [.36, '#9fdcf0'], [.455, '#ffe6b0'], [.5, '#ffc58a'], [1, '#ffd9b0']]); LM1.renderOrder = -5; LP1.renderOrder = -4;
  const bt = new Float32Array(520 * 3); for (let i = 0; i < 520; i++) { const a = i * 2.39996, y = .06 + .94 * ((i * .618) % 1), q = Math.sqrt(1 - y * y); bt.set([Math.cos(a) * q * 200, y * 200, Math.sin(a) * q * 200], i * 3); } const bg = new T.BufferGeometry(); bg.setAttribute('position', new T.BufferAttribute(bt, 3)); const bm = new T.PointsMaterial({ color: '#fff6dc', size: 5, sizeAttenuation: false, fog: false, transparent: true, toneMapped: false, depthWrite: false }); const bintang = new T.Points(bg, bm); bintang.renderOrder = -3; s.add(bintang);
  s.fog = new T.Fog('#000', 60, 190);
  /** nyala: lampu kantor 0-1; pagi: 0 malam, 1 pagi. */
  const cahaya = (nyala, pagi, kn = 0, tp = 0) => { s.background.lerpColors(M1, M2, pagi); s.fog.color.copy(s.background); LP1.material.opacity = pagi; LP1.visible = pagi > 0; bm.opacity = 1 - pagi; langit.color.lerpColors(LM, LP, Math.max(pagi, nyala * .45)); langit.groundColor.lerpColors(BM, BP, Math.max(pagi, nyala * .5)); langit.intensity = mix(mix(.7, 1.0, nyala), 1.5, pagi); sun.color.lerpColors(SM, SP, pagi); sun.intensity = mix(.75, 3.1, pagi); L.b.genang.opacity = .55 * nyala * (1 - .85 * pagi); sor.forEach(([l, i]) => { l.visible = true; l.intensity = i * .8 * nyala * (1 - pagi); }); kunci.intensity = kn; tepi.intensity = tp; };
  const kamera = (px, py, pz, tx, ty, tz, fov = 30, luas = 8, miring = 0) => { c.fov = fov; c.position.set(px, py, pz); c.up.set(Math.sin(miring), Math.cos(miring), 0); c.lookAt(tx, ty, tz); c.updateProjectionMatrix(); c.updateMatrixWorld(); sun.target.position.set(tx, 0, tz); sun.position.set(tx + 15, 26, tz + 15); Object.assign(sun.shadow.camera, { left: -luas, right: luas, top: luas, bottom: -luas, near: 1, far: 80 }); sun.shadow.camera.updateProjectionMatrix(); };
  const v3 = new T.Vector3(), layar = (x, y, z) => { v3.set(x, y, z).project(c); return [(v3.x + 1) / 2 * W, (1 - v3.y) / 2 * H, v3.z < 1]; }, kepala = (id, naik = .55) => { orang[id].akar.updateWorldMatrix(true, true); orang[id].kepala.localToWorld(v3.set(0, naik, 0)); return layar(v3.x, v3.y, v3.z); };
  const tekstur = async (u) => { const t = new T.Texture(await muatGambar(u)); t.colorSpace = T.SRGBColorSpace; t.needsUpdate = true; return t; };
  return { s, c, r, kanvas, orang, pose, cahaya, kamera, layar, kepala, tekstur, kunci, tepi, logo, muatGambar, ukuran: (w, h) => { if (kanvas.width !== w) r.setSize(w, h, false); }, gambar: () => r.render(s, c) };
}
