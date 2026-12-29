// Salinan mesin kantor untuk film kartun (wajah digambar ulang di panggung.js): pembuat bangunan, karakter, pencari jalan, dan kamera. Semua bentuk dibuat dari kode.
import * as T from './tiga.js';

const SEL = 0.5, acak = (a, b) => a + Math.random() * (b - a), tenang = false;
const lerpSudut = (a, b, k) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * k;

/* ═══════ PEMBUAT BANGUNAN ═══════ */
export class Bangunan {
  constructor([x0, z0, x1, z1]) {
    Object.assign(this, { x0, z0, nx: Math.ceil((x1 - x0) / SEL), nz: Math.ceil((z1 - z0) / SEL) });
    this.halang = new Uint8Array(this.nx * this.nz); this.tumpuk = { padat: [], kaca: [], nyala: [], siang: [] }; this.lampu2 = []; this.cahaya = []; this.grup = new T.Group(); this.tinggi = () => 0;
  }
  /** Gambar satu blok di tempat lain: isi() memakai koordinat blok, lalu digeser (dan diputar kelipatan 90°). */
  blok(x, z, putar, isi) { this.luar = new T.Matrix4().makeRotationY(putar).setPosition(x, 0, z); this.siku = Math.abs(Math.sin(putar)) > .7; isi(); this.luar = null; this.siku = false; return this; }
  /** Tambah bentuk. y = dasar benda. halang: true menutup lantainya untuk pejalan. */
  bentuk(g, x, y, z, warna, { ry = 0, rx = 0, rz = 0, jenis = 'padat' } = {}) {
    g = g.index ? g.toNonIndexed() : g; g.deleteAttribute('uv');
    g.applyMatrix4(new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz)), new T.Vector3(1, 1, 1))); if (this.luar) g.applyMatrix4(this.luar);
    const c = new T.Color(warna), n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) c.toArray(a, i * 3);
    g.setAttribute('color', new T.Float32BufferAttribute(a, 3)); this.tumpuk[jenis === 'padat' && this.alih || jenis].push(g); return this;
  }
  kotak(x, y, z, w, h, d, warna, o = {}) {
    const r = o.r ?? 0; this.bentuk(r ? new T.RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2.01, h / 2.01, d / 2.01)) : new T.BoxGeometry(w, h, d), x, y + h / 2, z, warna, o);
    if (o.halang) { const b = Math.abs(Math.sin(o.ry || 0)) > .7; this.tutup(x, z, b ? d : w, b ? w : d); } return this;
  }
  tabung(x, y, z, r, h, warna, o = {}) { this.bentuk(new T.CylinderGeometry(o.atas ?? r, r, h, o.sisi || 14), x, y + h / 2, z, warna, o); if (o.halang) this.tutup(x, z, r * 2, r * 2); return this; }
  bola(x, y, z, r, warna, o = {}) { return this.bentuk(o.kasar ? new T.IcosahedronGeometry(r, 1) : new T.SphereGeometry(r, 14, 10), x, y, z, warna, o); }
  tutup(x, z, w, d, nilai = 1) {
    if (this.luar) { const v = new T.Vector3(x, 0, z).applyMatrix4(this.luar); x = v.x; z = v.z; if (this.siku) [w, d] = [d, w]; }
    const m = nilai ? .12 : -.05;
    for (let i = Math.floor((x - w / 2 - m - this.x0) / SEL); i <= Math.floor((x + w / 2 + m - this.x0 - 1e-6) / SEL); i++) for (let j = Math.floor((z - d / 2 - m - this.z0) / SEL); j <= Math.floor((z + d / 2 + m - this.z0 - 1e-6) / SEL); j++) if (i >= 0 && j >= 0 && i < this.nx && j < this.nz) this.halang[j * this.nx + i] = nilai;
  }
  /** Dinding lurus dengan celah pintu [posisi, lebar] di sepanjang sumbunya. */
  dinding(x1, z1, x2, z2, h, warna, { pintu = [], tebal = .16, topi = '#5b3a24', y = 0, jenis } = {}) {
    const datar = z1 === z2, a = datar ? x1 : z1, b = datar ? x2 : z2, titik = [a]; pintu.sort((p, q) => p[0] - q[0]).forEach(([p, l]) => titik.push(p - l / 2, p + l / 2)); titik.push(b);
    for (let i = 0; i < titik.length; i += 2) { const L = titik[i + 1] - titik[i], c = (titik[i] + titik[i + 1]) / 2; if (L < .05) continue;
      const p = datar ? [c, z1] : [x1, c], u = datar ? [L, tebal] : [tebal, L];
      this.kotak(p[0], y, p[1], u[0], h, u[1], warna, { halang: true, jenis }); if (topi) this.kotak(p[0], y + h, p[1], u[0] + .04, .07, u[1] + .06, topi); }
    return this;
  }
  /** Tulisan atau gambar di permukaan datar. rebah = di lantai. */
  tulisan(teks, x, y, z, lebar, { warna = '#35153f', latar = '', ry = 0, rebah = false, rasio = 5, gambar, nyala = false, alfa = 1 } = {}) {
    const c = document.createElement('canvas'); c.width = 512; c.height = Math.round(512 / rasio); const k = c.getContext('2d');
    if (latar) { k.fillStyle = latar; k.beginPath(); k.roundRect(0, 0, c.width, c.height, 18); k.fill(); }
    if (gambar) { const s = c.height * .92; k.drawImage(gambar, (c.width - s) / 2, c.height * .04, s, s); }
    else { let f = c.height * .74; do { k.font = `600 ${f}px Fredoka, sans-serif`; f -= 2; } while (k.measureText(teks).width > c.width * .92); k.fillStyle = warna; k.textAlign = 'center'; k.textBaseline = 'middle'; k.fillText(teks, c.width / 2, c.height * .54); }
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4;
    const M = nyala ? T.MeshBasicMaterial : T.MeshLambertMaterial, m = new T.Mesh(new T.PlaneGeometry(lebar, lebar / rasio), new M({ map: t, transparent: true, opacity: alfa, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }));
    m.position.set(x, y, z); if (rebah) m.rotation.set(-Math.PI / 2, 0, ry); else m.rotation.y = ry; m.receiveShadow = true; if (this.luar) m.applyMatrix4(this.luar); this.grup.add(m); return this;
  }
  /** Semua yang digambar di dalam isi() hanya tampak pada jam kerja siang. */
  hanyaSiang(isi) { this.alih = 'siang'; isi(); this.alih = null; return this; }
  /** Genangan cahaya di lantai yang menyala saat malam. y = tinggi lantainya. */
  lampu(x, y, z, r = 3, warna = '#ffd08a') { const v = new T.Vector3(x, y + .07, z); if (this.luar) v.applyMatrix4(this.luar); this.lampu2.push([v, r, warna]); return this; }
  /** Cahaya sungguhan untuk ruang besar; pakai seperlunya karena berat di HP. */
  sorot(x, y, z, jauh = 14, kuat = 60, warna = '#ffdca6') { this.cahaya.push([x, y, z, jauh, kuat, warna]); return this; }
  pasangMalam() {
    this.malam = new T.Group(); this.malam.visible = false; this.grup.add(this.malam); if (this.lampu2.length) {
      const c = document.createElement('canvas'); c.width = c.height = 64; const k = c.getContext('2d'), g = k.createRadialGradient(32, 32, 0, 32, 32, 32); [[0, 1], [.35, .55], [.7, .16], [1, 0]].forEach(([p, a]) => g.addColorStop(p, `rgba(255,255,255,${a})`)); k.fillStyle = g; k.fillRect(0, 0, 64, 64);
      const bidang = this.lampu2.map(([v, r, w]) => { const q = new T.PlaneGeometry(r * 2, r * 2); q.applyMatrix4(new T.Matrix4().makeRotationX(-Math.PI / 2).setPosition(v)); const u = new T.Color(w), a = new Float32Array(12); for (let i = 0; i < 4; i++) u.toArray(a, i * 3); q.setAttribute('color', new T.Float32BufferAttribute(a, 3)); return q; });
      this.genang = new T.MeshBasicMaterial({ map: new T.CanvasTexture(c), vertexColors: true, transparent: true, depthWrite: false, blending: 2 /* AdditiveBlending */ }); this.malam.add(new T.Mesh(T.mergeGeometries(bidang), this.genang));
    }
    this.sorotan = this.cahaya.map(([x, y, z, jauh, kuat, w]) => { const l = new T.PointLight(w, kuat, jauh, 1.6); l.position.set(x, y, z); this.malam.add(l); return l; });
  }
  suasana(n) { if (!this.malam) return; this.malam.visible = n !== 'siang'; if (this.genang) this.genang.opacity = n === 'malam' ? .62 : .22; for (const l of this.sorotan) l.visible = n === 'malam'; if (this.benda) this.benda.visible = n === 'siang'; }
  selesai() {
    const buat = (daftar, mat, bayang) => { if (!daftar.length) return; const m = new T.Mesh(T.mergeGeometries(daftar), mat); daftar.forEach((g) => g.dispose()); m.castShadow = bayang; m.receiveShadow = bayang; this.grup.add(m); return m; };
    this.benda = buat(this.tumpuk.siang, new T.MeshLambertMaterial({ vertexColors: true }), true); this.pasangMalam();
    buat(this.tumpuk.padat, new T.MeshLambertMaterial({ vertexColors: true }), true);
    buat(this.tumpuk.kaca, new T.MeshLambertMaterial({ vertexColors: true, transparent: true, opacity: .32, depthWrite: false }), false);
    buat(this.tumpuk.nyala, new T.MeshBasicMaterial({ vertexColors: true }), false); this.tumpuk = null; return this;
  }

  /* ----- pencari jalan (A*) ----- */
  sel(x, z) { return [T.MathUtils.clamp(Math.floor((x - this.x0) / SEL), 0, this.nx - 1), T.MathUtils.clamp(Math.floor((z - this.z0) / SEL), 0, this.nz - 1)]; }
  bebas(x, z) {
    const [ci, cj] = this.sel(x, z); let hasil = null, jarak = 1e9;
    for (let r = 0; r < 9 && !hasil; r++) for (let i = ci - r; i <= ci + r; i++) for (let j = cj - r; j <= cj + r; j++) { if (i < 0 || j < 0 || i >= this.nx || j >= this.nz || this.halang[j * this.nx + i]) continue; const d = (i - ci) ** 2 + (j - cj) ** 2; if (d < jarak) { jarak = d; hasil = [i, j]; } }
    return hasil;
  }
  jalur(ax, az, bx, bz) {
    const A = this.bebas(ax, az), B = this.bebas(bx, bz); if (!A || !B) return null;
    const N = this.nx, awal = A[1] * N + A[0], akhir = B[1] * N + B[0], g = new Map([[awal, 0]]), dari = new Map(), buka = [[0, awal]], tutup = new Set();
    const h = (k) => Math.hypot((k % N) - B[0], Math.floor(k / N) - B[1]);
    while (buka.length) {
      let m = 0; for (let i = 1; i < buka.length; i++) if (buka[i][0] < buka[m][0]) m = i;
      const [[, k]] = buka.splice(m, 1); if (k === akhir) { const p = []; for (let c = k; c != null; c = dari.get(c)) p.push([this.x0 + ((c % N) + .5) * SEL, this.z0 + (Math.floor(c / N) + .5) * SEL]); return p.reverse(); }
      if (tutup.has(k)) continue; tutup.add(k); const i = k % N, j = Math.floor(k / N);
      for (let di = -1; di <= 1; di++) for (let dj = -1; dj <= 1; dj++) {
        if (!di && !dj) continue; const x = i + di, y = j + dj; if (x < 0 || y < 0 || x >= N || y >= this.nz || this.halang[y * N + x]) continue;
        if (di && dj && (this.halang[j * N + x] || this.halang[y * N + i])) continue;   // jangan memotong sudut
        const q = y * N + x, biaya = g.get(k) + Math.hypot(di, dj); if (biaya < (g.get(q) ?? 1e9)) { g.set(q, biaya); dari.set(q, k); buka.push([biaya + h(q), q]); }
      }
    }
    return null;
  }
}

/* ═══════ KARAKTER ═══════ */
const bagian = (isi) => { const b = new Bangunan([0, 0, 1, 1]); isi(b); const g = T.mergeGeometries(b.tumpuk.padat); return new T.Mesh(g, BAHAN); };
const BAHAN = new T.MeshLambertMaterial({ vertexColors: true });
const MAT_BAYANG = new T.MeshBasicMaterial({ color: '#1a0f1f', transparent: true, opacity: .22, depthWrite: false });

export class Karyawan {
  constructor(data, b) {
    Object.assign(this, { data, b, mode: 'duduk', fase: acak(0, 6), jalan: null, saat: 0, kerja: false, nantiSantai: acak(8, 40) });
    const r = data.rupa, k = r.kulit || '#c98f65'; this.akar = new T.Group(); this.badan = new T.Group(); this.akar.add(this.badan);
    this.torso = bagian((p) => { p.kotak(0, .5, 0, .46, .52, .3, r.baju, { r: .12 }); if (r.rompi) p.kotak(0, .52, .012, .48, .4, .3, r.rompi, { r: .1 }).kotak(0, .66, .165, .42, .05, .01, '#f4f0c8'); if (r.dasi) p.kotak(0, .62, .152, .07, .26, .02, r.dasi); if (r.kartu) p.kotak(.1, .7, .155, .1, .13, .02, '#fff'); });
    this.kepala = bagian((p) => {
      p.kotak(0, 0, 0, .44, .42, .4, k, { r: .16 });
      const w = r.rambut || '#241a1e';
      if (r.gaya === 'hijab') p.kotak(0, -.02, -.045, .52, .52, .42, w, { r: .2 }).kotak(0, -.17, -.02, .5, .16, .42, w, { r: .08 }).kotak(0, .34, .13, .4, .1, .16, w, { r: .05 });
      else if (r.gaya === 'panjang') p.kotak(0, .24, -.03, .49, .23, .44, w, { r: .1 }).kotak(0, -.1, -.17, .47, .46, .14, w, { r: .07 });
      else if (r.gaya === 'helm') p.kotak(0, .27, 0, .5, .22, .48, w, { r: .11 }).kotak(0, .27, .22, .44, .05, .18, w, { r: .02 });
      else if (r.gaya === 'topi') p.kotak(0, .28, -.01, .48, .17, .45, w, { r: .08 }).kotak(0, .29, .27, .36, .05, .2, w, { r: .02 });
      else p.kotak(0, .27, -.02, .48, .19, .44, w, { r: .09 }).kotak(0, .1, -.17, .46, .28, .1, w, { r: .05 });
      if (r.kacamata) for (const q of [-.1, .1]) p.kotak(q, .125, .205, .185, .18, .014, '#2b1a33', { r: .02 }).kotak(q, .142, .212, .15, .146, .014, '#eef4f6', { r: .02 });
      if (r.jenggot) p.kotak(0, .0, .06, .4, .1, .3, r.jenggot, { r: .05 });
    });
    this.kepala.position.y = 1.02;
    const lengan = () => bagian((p) => p.kotak(0, -.34, 0, .13, .38, .14, r.baju, { r: .05 }).kotak(0, -.43, 0, .12, .12, .13, k, { r: .05 })), kaki = () => bagian((p) => p.kotak(0, -.4, 0, .17, .42, .19, r.celana || '#3b3045', { r: .05 }).kotak(0, -.5, .04, .18, .12, .28, r.sepatu || '#231a26', { r: .04 }));
    [this.lk, this.ln] = [lengan(), lengan()]; [this.kk, this.kn] = [kaki(), kaki()];
    this.lk.position.set(-.29, .97, 0); this.ln.position.set(.29, .97, 0); this.kk.position.set(-.115, .5, 0); this.kn.position.set(.115, .5, 0);
    this.badan.add(this.torso, this.kepala, this.lk, this.ln, this.kk, this.kn);
    const by = new T.Mesh(new T.CircleGeometry(.36, 18), MAT_BAYANG); by.rotation.x = -Math.PI / 2; by.position.y = .025; this.akar.add(by);
    this.badan.scale.setScalar(1.12); this.duduk();
  }
  get kursi() { return this.data.kursi; }
  duduk() { const k = this.kursi; this.mode = 'duduk'; this.jalan = null; this.akar.position.set(k.x, this.b.tinggi(k.x, k.z), k.z); this.akar.rotation.y = k.arah; }
  pergi(x, z, sampai, cepat = 1.5) {
    const p = this.akar.position, j = this.b.jalur(p.x, p.z, x, z); if (!j) { sampai?.(); return; }
    this.mode = 'jalan'; this.jalan = j; this.ke = 0; this.sampai = sampai; this.laju = cepat;
  }
  kembali(cepat = 1.5) { if (this.mode === 'duduk' || this.pulang) { this.laju = Math.max(this.laju || 0, cepat); return; } this.pulang = true; this.pergi(this.kursi.x, this.kursi.z, () => { this.pulang = false; this.duduk(); }, cepat); }
  /** Pulang lewat pintu, atau datang lagi. langsung = tanpa berjalan. */
  setHadir(v, langsung) {
    if (v === (this.hadir ?? true)) return; this.hadir = v; const [px, pz] = this.pintu;
    if (v) { this.akar.visible = true; if (langsung) return this.duduk(); this.mode = 'berdiri'; this.pulang = false; this.akar.position.set(px, 0, pz); this.kembali(2.4); }
    else { const hilang = () => { if (this.hadir) return; this.akar.visible = false; this.mode = 'pulang'; }; if (langsung) hilang(); else { this.pulang = false; this.pergi(px, pz, hilang, 1.8); } }
  }
  setKerja(v) { if (v) this.setHadir(true); this.kerja = v; if (v && this.mode !== 'duduk' && !this.bertamu) this.kembali(2.6); }
  /** Mendatangi meja rekan untuk memberi tugas, lalu pulang. */
  datangi(rekan) {
    if (tenang) return; const k = rekan.kursi, sx = k.x + Math.sin(k.arah) * 1.9, sz = k.z + Math.cos(k.arah) * 1.9; this.bertamu = true; this.pulang = false;
    this.pergi(sx, sz, () => { this.mode = 'berdiri'; this.hadap = Math.atan2(k.x - this.akar.position.x, k.z - this.akar.position.z); this.tahan = 2.2; }, 2.4);
  }
  langkah(dt, w, dunia) {
    if (this.mode === 'pulang') return;
    this.saat += dt; const t = this.saat + this.fase, p = this.akar.position, B = this.badan;
    let ll = 0, lr = 0, kl = 0, kr = 0, y = 0, ky = 0, kx = 0, condong = 0;
    if (this.mode === 'jalan') {
      const tj = this.jalan[this.ke]; if (!tj) { const s = this.sampai; this.mode = 'berdiri'; this.sampai = null; s?.(); }
      else { const dx = tj[0] - p.x, dz = tj[1] - p.z, d = Math.hypot(dx, dz), v = this.laju * dt; if (d <= v) { p.x = tj[0]; p.z = tj[1]; this.ke++; } else { p.x += dx / d * v; p.z += dz / d * v; } if (d > .01) this.akar.rotation.y = lerpSudut(this.akar.rotation.y, Math.atan2(dx, dz), Math.min(1, dt * 12)); }
      p.y = this.b.tinggi(p.x, p.z); const a = Math.sin(t * 5.2 * this.laju / 1.5 * 1.25) * .62; kl = a; kr = -a; ll = -a * .8; lr = a * .8; y = Math.abs(Math.cos(t * 6.5)) * .035;
    } else if (this.mode === 'duduk') {
      y = -.1; kl = kr = -1.5;
      if (this.kerja) { condong = .1; ll = -1.12 + Math.sin(t * 17) * .09; lr = -1.12 + Math.sin(t * 15 + 1.4) * .09; kx = .16 + Math.sin(t * 1.7) * .04; ky = Math.sin(t * .9) * .1; }
      else { ll = lr = -.85; ky = Math.sin(t * .45) * .38; kx = Math.sin(t * .8) * .05; }
      if (dunia.bolehSantai && !this.kerja && !this.izin && !tenang && (this.nantiSantai -= dt) < 0) { this.nantiSantai = acak(25, 70); dunia.ajakSantai(this); }
    } else {
      if (this.hadap != null) this.akar.rotation.y = lerpSudut(this.akar.rotation.y, this.hadap, Math.min(1, dt * 8));
      ky = Math.sin(t * .7) * .25; if (this.bertamu) { lr = -1.1 + Math.sin(t * 6) * .25; }
      if ((this.tahan -= dt) < 0) { this.hadap = null; this.bertamu = false; this.pulang = false; this.kembali(this.kerja ? 2.4 : 1.4); }
    }
    if (this.izin) { lr = -2.9 + Math.sin(t * 7) * .22; kx = -.1; }   // angkat tangan minta ACC
    const n = Math.min(1, dt * 14), g = (o, s, v) => { o.rotation[s] += (v - o.rotation[s]) * n; };
    g(this.lk, 'x', ll); g(this.ln, 'x', lr); g(this.kk, 'x', kl); g(this.kn, 'x', kr); g(this.kepala, 'y', ky); g(this.kepala, 'x', kx); g(this.torso, 'x', condong);
    B.position.y += (y + Math.sin(t * 2) * .006 - B.position.y) * n;
  }
  titikLabel(v) { return v.copy(this.akar.position).setY(this.akar.position.y + (this.mode === 'duduk' ? 1.62 : 1.8)); }
}

