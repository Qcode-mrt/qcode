// Mesin kantor 3D: pembuat bangunan, karakter, pencari jalan, dan kamera. Semua bentuk dibuat dari kode.
import * as T from './lib/tiga.js';
import { gambarBaju, lemari, lenganPendek, warnaCelana, warnaLengan } from './baju.js';

const SEL = 0.5, acak = (a, b) => a + Math.random() * (b - a), tenang = matchMedia('(prefers-reduced-motion:reduce)').matches;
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
/** Diisi hidup.js: gerakan kerja dan alat yang dipegang. */
export const POSE = {}, ALAT = {};
export const bagian = (isi) => { const b = new Bangunan([0, 0, 1, 1]); isi(b); const g = T.mergeGeometries(b.tumpuk.padat); return new T.Mesh(g, BAHAN); };
const BAHAN = new T.MeshLambertMaterial({ vertexColors: true });
const MAT_BAYANG = new T.MeshBasicMaterial({ color: '#1a0f1f', transparent: true, opacity: .22, depthWrite: false });

export class Karyawan {
  constructor(data, b) {
    Object.assign(this, { data, b, mode: 'duduk', fase: acak(0, 6), jalan: null, saat: 0, kerja: false, nantiSantai: acak(8, 40) });
    this.akar = new T.Group(); this.badan = new T.Group(); this.akar.add(this.badan); this.dandani();
    const by = new T.Mesh(new T.CircleGeometry(.36, 18), MAT_BAYANG); by.rotation.x = -Math.PI / 2; by.position.y = .025; this.akar.add(by);
    this.badan.scale.setScalar(1.12); this.duduk();
  }
  /** Bentuk ulang tubuh sesuai baju yang dipilih. gaya = berputar sebentar saat ganti. */
  dandani(gaya) {
    const r = lemari.rupa(this.data), k = r.kulit || '#c98f65', dulu = this.badan.children.slice(); if (gaya && !tenang) this.ganti = .7;
    this.torso = bagian((p) => gambarBaju(p, r));
    this.kepala = bagian((p) => {
      p.kotak(0, 0, 0, .44, .42, .4, k, { r: .16 }).kotak(-.095, .17, .2, .05, .075, .02, '#2a1a20', { r: .01 }).kotak(.095, .17, .2, .05, .075, .02, '#2a1a20', { r: .01 }).kotak(0, .085, .2, .09, .022, .02, '#8d4a3c');
      const w = r.rambut || '#241a1e';
      if (r.gaya === 'hijab') p.kotak(0, -.02, -.045, .52, .52, .42, w, { r: .2 }).kotak(0, -.17, -.02, .5, .16, .42, w, { r: .08 }).kotak(0, .34, .13, .4, .1, .16, w, { r: .05 });
      else if (r.gaya === 'panjang') p.kotak(0, .24, -.03, .49, .23, .44, w, { r: .1 }).kotak(0, -.1, -.17, .47, .46, .14, w, { r: .07 });
      else if (r.gaya === 'helm') p.kotak(0, .27, 0, .5, .22, .48, w, { r: .11 }).kotak(0, .27, .22, .44, .05, .18, w, { r: .02 });
      else if (r.gaya === 'topi') p.kotak(0, .28, -.01, .48, .17, .45, w, { r: .08 }).kotak(0, .29, .27, .36, .05, .2, w, { r: .02 });
      else if (r.gaya === 'peci') p.kotak(0, .3, -.01, .43, .19, .4, w, { r: .03 }).kotak(0, .1, -.17, .46, .28, .1, r.rambutAsli || '#241a1e', { r: .05 });
      else p.kotak(0, .27, -.02, .48, .19, .44, w, { r: .09 }).kotak(0, .1, -.17, .46, .28, .1, w, { r: .05 });
      if (r.kacamata) p.kotak(-.1, .16, .212, .14, .11, .012, '#2b1a33', { r: .02 }).kotak(.1, .16, .212, .14, .11, .012, '#2b1a33', { r: .02 }).kotak(-.1, .175, .216, .1, .075, .014, '#dfeaf0').kotak(.1, .175, .216, .1, .075, .014, '#dfeaf0').kotak(-.1, .185, .222, .045, .055, .014, '#2a1a20').kotak(.1, .185, .222, .045, .055, .014, '#2a1a20');
      if (r.jenggot) p.kotak(0, .0, .06, .4, .1, .3, r.jenggot, { r: .05 });
    });
    this.kepala.position.y = 1.02;
    const lengan = () => bagian((p) => lenganPendek(r) ? p.kotak(0, -.17, 0, .145, .21, .155, warnaLengan(r), { r: .05 }).kotak(0, -.43, 0, .115, .34, .125, k, { r: .05 }) : p.kotak(0, -.34, 0, .13, .38, .14, warnaLengan(r), { r: .05 }).kotak(0, -.43, 0, .12, .12, .13, k, { r: .05 })), kaki = () => bagian((p) => p.kotak(0, -.4, 0, .17, .42, .19, warnaCelana(r), { r: .05 }).kotak(0, -.5, .04, .18, .12, .28, r.sepatu || '#231a26', { r: .04 }));
    [this.lk, this.ln] = [lengan(), lengan()]; [this.kk, this.kn] = [kaki(), kaki()];
    this.lk.position.set(-.29, .97, 0); this.ln.position.set(.29, .97, 0); this.kk.position.set(-.115, .5, 0); this.kn.position.set(.115, .5, 0);
    if (this.sendi) [this.torso, this.kepala, this.lk, this.ln, this.kk, this.kn].forEach((o, i) => o.rotation.copy(this.sendi[i].rotation));   // lanjutkan pose terakhir
    this.badan.remove(...dulu); dulu.forEach((o) => o.traverse((x) => x.geometry?.dispose())); this.sendi = [this.torso, this.kepala, this.lk, this.ln, this.kk, this.kn]; this.badan.add(...this.sendi);
    const dipegang = this.dipegang; this.dipegang = ''; this.pegang(dipegang || ''); this.payung = null;
  }
  /** Alat kerja di tangan kanan atau di punggung. */
  pegang(n) {
    if (n === (this.dipegang || '')) return; this.alat?.parent?.remove(this.alat); this.alat?.geometry.dispose(); this.alat = null; this.dipegang = n; if (!ALAT[n]) return;
    const [di, gambar, putar = 0] = ALAT[n], m = this.alat = bagian(gambar); if (di === 'tangan') { m.position.set(0, -.46, .03); m.rotation.x = putar; this.ln.add(m); } else this.badan.add(m);
  }
  get kursi() { return this.data.kursi; }
  /** Berdiri diam menghadap kamera selama lemari bajunya dibuka. */
  bergaya(kamera) { this.gaya = !!kamera; if (this.mode === 'pulang') return; if (!kamera) { if (this.mode === 'berdiri') this.tahan = 0; return; } this.mode = 'berdiri'; this.jalan = null; this.sampai = null; this.pulang = false; this.hadap = Math.atan2(kamera.x - this.akar.position.x, kamera.z - this.akar.position.z); this.tahan = 1e9; }
  /* ----- kegiatan harian (hidup.js): jalan ke tempatnya, bekerja, lalu pindah ke titik berikutnya ----- */
  get bebasTugas() { return !this.kerja && !this.izin && !this.gaya && !this.bertamu; }
  aturRutin(r, langsung) { this.rutin = r; this.giliran = r.mulai || 0; if (!this.bebasTugas && !langsung) return; if (r.meja) { if (langsung) { this.akar.visible = true; this.pegang(''); this.pulang = false; this.duduk(); } else this.kembali(1.7); } else this.menuju(langsung); }
  /** Turun dari teras atau keluar rumah sebelum berjalan. */
  keluar() { this.akar.visible = true; if (this.dasar) { const [x, z] = this.dasar; this.akar.position.set(x, this.b.tinggi(x, z), z); this.dasar = null; } }
  menuju(langsung) {
    const r = this.rutin, [x, z, arah, o = {}] = r.tempat[this.giliran % r.tempat.length], p = this.akar.position; if (o.atas === 'kursi') o.atas = [this.kursi.x, this.b.tinggi(this.kursi.x, this.kursi.z), this.kursi.z]; this.pulang = false; this.pegang(r.alat);
    const tiba = () => { this.mode = 'giat'; this.arah = arah; this.pegang(r.alat); if (o.atas) { this.dasar = [x, z]; p.set(...o.atas); } else p.set(x, this.b.tinggi(x, z), z); if (langsung) this.akar.rotation.y = arah; this.akar.visible = !o.sembunyi; this.tahan = acak(9, 19); };
    if (langsung) { this.dasar = null; return tiba(); } if (!this.akar.visible && o.sembunyi && Math.hypot(p.x - x, p.z - z) < .1) return tiba(); this.pergi(x, z, tiba, r.laju || (this.b.diluar?.(x, z) || this.b.diluar?.(p.x, p.z) ? 2.3 : 1.6));
  }
  duduk() { const k = this.kursi; this.mode = 'duduk'; this.jalan = null; this.akar.position.set(k.x, this.b.tinggi(k.x, k.z), k.z); this.akar.rotation.y = k.arah; }
  pergi(x, z, sampai, cepat = 1.5) {
    this.keluar(); const p = this.akar.position; let j = (this.b.rute || this.b.jalur).call(this.b, p.x, p.z, x, z); if (waktuGudang.kali > 1 && j?.length > 70) { j = j.slice(-26); [p.x, p.z] = j[0]; }   // hari dipercepat: jalan jauhnya diringkas
    if (!j) { sampai?.(); return; }
    this.mode = 'jalan'; this.jalan = j; this.ke = 0; this.sampai = sampai; this.laju = cepat;
  }
  kembali(cepat = 1.5) { if (this.gaya) return; if (this.rutin && !this.rutin.meja && !this.kerja && !this.izin) return this.menuju(); this.pegang(''); if (this.mode === 'duduk' || this.pulang) { this.laju = Math.max(this.laju || 0, cepat); return; } this.pulang = true; this.pergi(this.kursi.x, this.kursi.z, () => { this.pulang = false; this.duduk(); }, cepat); }
  /** Pulang lewat pintu, atau datang lagi. langsung = tanpa berjalan. */
  setHadir(v, langsung) {
    if (v === (this.hadir ?? true)) return; this.hadir = v; const [px, pz] = this.pintu;
    if (v) { this.akar.visible = true; if (langsung) return this.duduk(); this.mode = 'berdiri'; this.pulang = false; this.akar.position.set(px, 0, pz); this.kembali(2.4); }
    else { const hilang = () => { if (this.hadir) return; this.akar.visible = false; this.mode = 'pulang'; }; if (langsung) hilang(); else { this.pulang = false; this.pergi(px, pz, hilang, 1.8); } }
  }
  setKerja(v) { if (v) { this.setHadir(true); if (!this.kerja && this.rutin) { this.keluar(); const p = this.akar.position; if (this.b.diluar?.(p.x, p.z)) p.set(this.b.gerbang[0], 0, this.b.gerbang[1]); } } else if (this.kerja) this.sisa = 6; this.kerja = v; if (v && this.mode !== 'duduk' && !this.bertamu) this.kembali(2.6); }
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
      else { const dx = tj[0] - p.x, dz = tj[1] - p.z, d = Math.hypot(dx, dz), v = this.laju * dt * (waktuGudang.kali || 1); if (d <= v) { p.x = tj[0]; p.z = tj[1]; this.ke++; } else { p.x += dx / d * v; p.z += dz / d * v; } if (d > .01) this.akar.rotation.y = lerpSudut(this.akar.rotation.y, Math.atan2(dx, dz), Math.min(1, dt * 12)); }
      p.y = this.b.tinggi(p.x, p.z); const a = Math.sin(t * 5.2 * this.laju / 1.5 * 1.25) * .62; kl = a; kr = -a; ll = -a * .8; lr = a * .8; y = Math.abs(Math.cos(t * 6.5)) * .035;
    } else if (this.mode === 'giat') {
      this.akar.rotation.y = lerpSudut(this.akar.rotation.y, this.arah, Math.min(1, dt * 7)); ({ ll = 0, lr = 0, kl = 0, kr = 0, y = 0, ky = 0, kx = 0, condong = 0 } = POSE[dunia.sorak && this.akar.visible ? 'sorak' : this.rutin.pose](t));
      if (this.rutin.tempat.length > 1 && !tenang && (this.tahan -= dt * (waktuGudang.kali || 1)) < 0) { this.giliran++; this.menuju(); }
    } else if (this.mode === 'duduk') {
      if (this.rutin && !this.rutin.meja && this.bebasTugas && (this.sisa = (this.sisa ?? 0) - dt) < 0) this.menuju();
      y = -.1; kl = kr = -1.5;
      if (this.kerja) { condong = .1; ll = -1.12 + Math.sin(t * 17) * .09; lr = -1.12 + Math.sin(t * 15 + 1.4) * .09; kx = .16 + Math.sin(t * 1.7) * .04; ky = Math.sin(t * .9) * .1; }
      else { ll = lr = -.85; ky = Math.sin(t * .45) * .38; kx = Math.sin(t * .8) * .05; }
      if (dunia.bolehSantai && !this.kerja && !this.izin && !tenang && (this.nantiSantai -= dt) < 0) { this.nantiSantai = acak(25, 70); dunia.ajakSantai(this); }
    } else {
      if (this.hadap != null) this.akar.rotation.y = lerpSudut(this.akar.rotation.y, this.hadap, Math.min(1, dt * 8));
      ky = Math.sin(t * .7) * .25; if (this.bertamu) { lr = -1.1 + Math.sin(t * 6) * .25; }
      if ((this.tahan -= dt) < 0) { this.hadap = null; this.bertamu = false; this.pulang = false; this.kembali(this.kerja ? 2.4 : 1.4); }
    }
    const hujan = this.mode === 'jalan' && !!this.b.rute && dunia.cuaca?.hujan > 0 && !(p.x > 3 && p.x < 19 && p.z > 0 && p.z < 10); if (hujan !== !!this.payung?.visible) { if (!this.payung) { this.payung = bagian(ALAT.payung[1]); this.badan.add(this.payung); } this.payung.visible = hujan; } if (hujan) lr = -1.25;
    if (this.izin) { lr = -2.9 + Math.sin(t * 7) * .22; kx = -.1; }   // angkat tangan minta ACC
    const n = Math.min(1, dt * 14), g = (o, s, v) => { o.rotation[s] += (v - o.rotation[s]) * n; };
    g(this.lk, 'x', ll); g(this.ln, 'x', lr); g(this.kk, 'x', kl); g(this.kn, 'x', kr); g(this.kepala, 'y', ky); g(this.kepala, 'x', kx); g(this.torso, 'x', condong);
    B.position.y += (y + Math.sin(t * 2) * .006 - B.position.y) * n;
    if (this.ganti > 0) { this.ganti = Math.max(0, this.ganti - dt); const u = 1 - this.ganti / .7, l = Math.sin(u * Math.PI); B.rotation.y = (1 - (1 - u) ** 3) * Math.PI * 2; B.position.y += l * .06; B.scale.set(1.12 * (1 - .12 * l), 1.12 * (1 + .14 * l), 1.12 * (1 - .12 * l)); if (!this.ganti) { B.rotation.y = 0; B.scale.setScalar(1.12); } }
  }
  titikLabel(v) { return v.copy(this.akar.position).setY(this.akar.position.y + (this.mode === 'duduk' || (this.mode === 'giat' && this.dasar) ? 1.62 : 1.8)); }
}

/* ═══════ DUNIA ═══════ */
const WAKTU = { siang: ['#dbe8cf', '#ffffff', '#b9a68c', 1.55, '#fff3dc', 2.5], sore: ['#f3c9a0', '#ffe4cc', '#a07a72', 1.45, '#ffb676', 2.3], malam: ['#171233', '#8f8ccb', '#3a2f4d', 1.25, '#a9adff', .55] };
/** Jam di gudang (WIB). paksa = jam yang sedang dicoba lewat tombol waktu. */
export const waktuGudang = { paksa: null, kali: 1, jam() { return this.paksa ?? Number(new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Jakarta', hour: '2-digit', hour12: false }).format(new Date())) % 24; } };
export const suasana = () => { const j = waktuGudang.jam(); return j >= 18 || j < 5 ? 'malam' : j >= 16 || j < 6 ? 'sore' : 'siang'; };

export class Dunia {
  constructor(kanvas, { klik, gambar }) {
    this.k = kanvas; this.gambarUlang = gambar; this.lokasi = {}; this.bolehSantai = true;
    const r = this.r = new T.WebGLRenderer({ canvas: kanvas, antialias: true, powerPreference: 'low-power' }); r.shadowMap.enabled = true; r.shadowMap.type = T.PCFShadowMap; r.shadowMap.autoUpdate = false;
    this.s = new T.Scene(); this.c = new T.PerspectiveCamera(26, 1, 1, 240);
    this.langit = new T.HemisphereLight(); this.matahari = new T.DirectionalLight(); const m = this.matahari; m.castShadow = true; m.shadow.mapSize.set(2048, 2048); m.shadow.bias = -.0006; m.shadow.normalBias = .04; Object.assign(m.shadow.camera, { left: -26, right: 26, top: 26, bottom: -26, near: 1, far: 100 }); this.s.add(this.langit, m, m.target);
    const o = this.o = new T.MapControls(this.c, kanvas); Object.assign(o, { enableDamping: true, dampingFactor: .12, minDistance: 9, maxDistance: 90, minPolarAngle: .45, maxPolarAngle: 1.2, screenSpacePanning: false, zoomToCursor: true });
    o.addEventListener('start', () => { this.terbang = null; });
    // Ketuk (bukan geser) pada karakter
    let tk; kanvas.addEventListener('pointerdown', (e) => { tk = [e.clientX, e.clientY, performance.now()]; });
    kanvas.addEventListener('pointerup', (e) => { if (!tk || Math.hypot(e.clientX - tk[0], e.clientY - tk[1]) > 8 || performance.now() - tk[2] > 500) return; const q = kanvas.getBoundingClientRect(), rc = new T.Raycaster(); rc.setFromCamera(new T.Vector2((e.clientX - q.left) / q.width * 2 - 1, -(e.clientY - q.top) / q.height * 2 + 1), this.c); const kena = this.kini.orang.map((x) => [x, rc.intersectObject(x.badan, true)[0]]).filter((x) => x[1]).sort((a, b) => a[1].distance - b[1].distance)[0]; klik(kena ? kena[0].data.id : null); });
    new ResizeObserver(() => this.ukur()).observe(kanvas.parentNode); this.waktu();
    const hp = matchMedia('(pointer:coarse)').matches; let lalu = 0; const jeda = hp ? 1000 / 31 : 1000 / 61;
    const putar = (t) => { requestAnimationFrame(putar); if (document.hidden || t - lalu < jeda || !this.kini || this.potret) return; const dt = Math.min(.08, (t - lalu) / 1000); lalu = t; this.bingkai(dt, t / 1000); }; requestAnimationFrame(putar);
    setInterval(() => this.waktu(), 6e4);
  }
  waktu(paksa) { const n = paksa || this.tahanWaktu || suasana(); if (n === this.nw) return; this.nw = n; const [lt, a, b, h, m, i] = WAKTU[n]; this.s.background = new T.Color(lt); this.s.fog = new T.Fog(lt, 100, 230); this.langit.color.set(a); this.langit.groundColor.set(b); this.langit.intensity = h; this.matahari.color.set(m); this.matahari.intensity = i; document.documentElement.dataset.waktu = n; this.kini?.b.suasana(n); this.terang(); this.pasangLangit(); this.r.shadowMap.needsUpdate = true; }
  /** Lokasi terbuka punya langit bergradasi dan kabut sendiri: [atas, tengah, kaki langit, awal kabut, akhir kabut]. */
  pasangLangit() {
    let L = this.kini?.langit?.[this.nw]; const lt = WAKTU[this.nw][0]; this.c.far = this.kini?.jauh || 240; this.c.updateProjectionMatrix(); this.o.maxPolarAngle = this.kini?.polar || 1.2; this.o.maxDistance = this.kini?.zum || 90;
    if (!L) { this.s.background = new T.Color(lt); this.s.fog = new T.Fog(lt, 100, 230); return; }
    const cu = this.kini.air && this.cuaca; if (cu?.gelap) { const abu = { siang: ['#8794a0', '#a9b4bb', '#c3cbcf'], sore: ['#6c6a7c', '#a08f8c', '#b9a79c'], malam: ['#0a0d18', '#161b2b', '#222a3c'] }[this.nw], cm = (a, b2) => `#${new T.Color(a).lerp(new T.Color(b2), Math.min(1, cu.gelap)).getHexString()}`; L = [cm(L[0], abu[0]), cm(L[1], abu[1]), cm(L[2], abu[2]), L[3] * (1 - (cu.kabut || 0) * .8), L[4] * (1 - (cu.kabut || 0) * .72)]; }
    const c = document.createElement('canvas'); c.width = 4; c.height = 256; const k = c.getContext('2d'), g = k.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, L[0]); g.addColorStop(.3, L[1]); g.addColorStop(.62, L[2]); k.fillStyle = g; k.fillRect(0, 0, 4, 256); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; this.s.background = t; this.s.fog = new T.Fog(L[2], L[3], L[4]);
  }
  /** Terbang ke satu sudut pandang tertentu. */
  pandang([p, q], langsung) { const b = new T.Vector3(...p), d = new T.Vector3(...q); if (this.c.aspect < 1) b.sub(d).multiplyScalar(1.4).add(d); if (langsung || tenang) { this.c.position.copy(b); this.o.target.copy(d); this.o.update(); this.terbang = null; } else this.terbang = { a: this.c.position.clone(), b, c: this.o.target.clone(), d, t: 0, lama: 2.6 }; }
  /* ---- foto story: loop utama berhenti, kamera dipinjam, lalu dikembalikan ---- */
  mulaiPotret() { this.potret = true; this.terbang = null; return [this.c.position.clone(), this.o.target.clone()]; }
  selesaiPotret(k) { this.balikPotret(k); this.potret = false; this.ukur(); }
  balikPotret([p, q]) { this.c.position.copy(p); this.o.target.copy(q); this.c.lookAt(q); }
  arahPotret({ x, y, z, jarak, dari, sudut }) { if (sudut) return this.balikPotret(sudut.map((v) => new T.Vector3(...v))); const q = this.o.target.set(x, y, z), a = dari ? new T.Vector3(...dari).normalize() : new T.Vector3(.62 * (this.kini.sisi || 1), .42, 1).normalize(); this.c.position.copy(q).addScaledVector(a, jarak); this.c.lookAt(q); }
  putarPotret(a, b, zum) { const v = this.c.position.clone().sub(this.o.target), r = v.length(), th = Math.atan2(v.x, v.z) + a, ph = T.MathUtils.clamp(Math.acos(v.y / r) + b, .3, 1.5), R = T.MathUtils.clamp(r * zum, 4, 260); this.c.position.set(R * Math.sin(ph) * Math.sin(th), R * Math.cos(ph), R * Math.sin(ph) * Math.cos(th)).add(this.o.target); this.c.lookAt(this.o.target); }
  /** Satu jepretan seukuran w x t. n = variasi untuk rol film: 1 lebih dekat, 2 dari sisi lain. */
  jepret(w, t, n = 0) { const simpan = [this.c.position.clone(), this.o.target.clone()]; if (n === 1) this.putarPotret(.35, .08, .62); if (n === 2) this.putarPotret(-.6, -.12, .85); w = Math.round(w); t = Math.round(t); this.r.setPixelRatio(1); this.r.setSize(w, t, false); this.c.aspect = w / t; this.c.updateProjectionMatrix(); this.r.render(this.s, this.c); this.balikPotret(simpan); const k = document.createElement('canvas'); k.width = w; k.height = t; k.getContext('2d').drawImage(this.k, 0, 0); return k; }
  /* ---- cuaca (hanya di lokasi terbuka) ---- */
  aturCuaca(c) { this.cuaca = c; if (this.kini?.jalan) this.kini.jalan.cuaca = c; this.terang(); this.pasangLangit(); }
  terang() { const [, , , h, , i] = WAKTU[this.nw], c = this.kini?.air && this.cuaca || {}, g = c.gelap || 0; this.hNyata = h * (1 - g * .18); this.langit.intensity = this.hNyata; this.matahari.intensity = i * (1 - g * .72); }
  kilat(t) { if (!this.kini?.air || !this.cuaca?.petir || tenang) return; const q = t % 11, k = q < .5 ? Math.max(0, 1 - q / .5) : 0; this.langit.intensity = this.hNyata * (1 + k * .55); }
  ukur() { if (this.potret) return; const p = this.k.parentNode, [w, h] = this.paksa || [p.clientWidth, p.clientHeight]; if (!w || !h) return; this.r.setPixelRatio(this.paksa ? 1 : Math.min(devicePixelRatio, 2)); this.r.setSize(w, h, false); this.c.aspect = w / h; this.c.updateProjectionMatrix(); this.w = w; this.h = h; }
  tambah(id, buat) { this.lokasi[id] = buat; }
  pindah(id) {
    if (this.kini) this.s.remove(this.kini.grup);
    let L = this.lokasi[id]; if (typeof L === 'function') { L = this.lokasi[id] = L(); L.b.selesai(); L.grup = L.b.grup; L.orang = L.tim.map((d) => { const o = new Karyawan(d, L.b); o.pintu = L.pintu || [0, 0]; L.grup.add(o.akar); return o; }); }
    this.kini = L; this.s.add(L.grup); L.b.suasana(this.nw); this.terang(); this.pasangLangit(); const [x, z] = L.tengah; this.matahari.position.set(x + 16 * (L.sisi || 1), 34, z + 6); this.matahari.target.position.set(x, 0, z); const g = L.bayang || 26, sk = this.matahari.shadow.camera; Object.assign(sk, { left: -g, right: g, top: g, bottom: -g }); sk.updateProjectionMatrix(); this.r.shadowMap.needsUpdate = true; this.ukur(); this.utuh(true);
  }
  orang(id) { return this.kini.orang.find((o) => o.data.id === id); }
  /** Kamera terbang ke satu titik di lantai. */
  lihat(x, z, jarak = 22, dari = [-.62, .8, 1]) { this.ke(new T.Vector3(x, this.kini.b.tinggi(x, z) + .8, z), jarak); this.dariSisi(dari, jarak); }
  /** Ganti sudut datangnya kamera, misalnya supaya tidak terhalang atap. */
  dariSisi(dari, jarak) { const f = this.terbang, v = new T.Vector3(...dari).normalize().multiplyScalar(jarak * (this.c.aspect < 1 ? 1.25 : 1)); if (f) f.b = f.d.clone().add(v); }
  /** Seluruh lokasi terlihat; di layar tegak sedikit lebih dekat. */
  utuh(langsung, lama) { if (lama && !tenang) this.dari = [this.c.position.clone(), this.o.target.clone()]; const L = this.kini, a = this.c.aspect || 1, tegak = a < 1, tengah = (tegak && L.hp?.tengah) || L.tengah, lebar = L.lebar * (tegak ? .64 : 1), d = Math.max(lebar / (2 * Math.tan(this.c.fov * Math.PI / 360) * a), L.lebar * .72 / (2 * Math.tan(this.c.fov * Math.PI / 360))); this.ke(new T.Vector3(tengah[0], 0, tengah[1]), Math.min(88, d * ((tegak && L.hp?.jauh) || 1)), langsung || !!lama); if (lama && this.dari) { this.terbang = { a: this.dari[0], b: this.c.position.clone(), c: this.dari[1], d: this.o.target.clone(), t: 0, lama }; this.c.position.copy(this.dari[0]); this.o.target.copy(this.dari[1]); this.dari = null; } }
  dekati(id, sisaBawah = 0, sisaKanan = 0, jarak = 19) { const o = this.orang(id); if (!o) return; const p = o.kerja || o.mode === 'duduk' ? new T.Vector3(o.kursi.x, this.kini.b.tinggi(o.kursi.x, o.kursi.z), o.kursi.z) : o.akar.position.clone(); this.ke(p.setY(p.y + .8), jarak, false, sisaBawah, sisaKanan); if (o.rutin?.dari && !o.kerja) this.dariSisi(o.rutin.dari, jarak); }
  ke(titik, jarak, langsung, sisaBawah = 0, sisaKanan = 0) {
    const arah = langsung || !this.c.position.lengthSq() ? new T.Vector3(.72 * (this.kini.sisi || 1), this.kini.rendah || .86, 1).normalize() : this.c.position.clone().sub(this.o.target).normalize(), t = 2 * jarak * Math.tan(this.c.fov * Math.PI / 360);
    // Geser sasaran supaya karakter tampak di bagian layar yang tidak tertutup panel
    const datar = new T.Vector3(arah.x, 0, arah.z).normalize(), kanan = new T.Vector3(datar.z, 0, -datar.x); titik = titik.clone().addScaledVector(datar, t * sisaBawah / 2 / arah.y).addScaledVector(kanan, t * this.c.aspect * sisaKanan / 2);
    const pos = titik.clone().addScaledVector(arah, jarak); if (langsung || tenang) { this.o.target.copy(titik); this.c.position.copy(pos); this.o.update(); this.terbang = null; } else this.terbang = { a: this.c.position.clone(), b: pos, c: this.o.target.clone(), d: titik, t: 0 };
  }
  ajakSantai(o) { const L = this.kini; if (L.orang.filter((x) => !['duduk', 'pulang', 'giat'].includes(x.mode)).length >= 2) return; const s = L.santai[Math.floor(Math.random() * L.santai.length)]; o.pergi(s[0], s[1], () => { o.mode = 'berdiri'; o.hadap = s[2] ?? 0; o.tahan = acak(5, 12); }, 1.35); }
  bingkai(dt, t) {
    if (this.terbang) { const f = this.terbang; f.t = Math.min(1, f.t + dt / (f.lama || .85)); const e = f.lama ? f.t * f.t * (3 - 2 * f.t) : 1 - (1 - f.t) ** 3; this.c.position.lerpVectors(f.a, f.b, e); this.o.target.lerpVectors(f.c, f.d, e); if (f.t === 1) this.terbang = null; }
    const L = this.kini, q = this.o.target, j = L.jelajah || 24, [x0, x1, z0, z1] = L.batas || [L.tengah[0] - j, L.tengah[0] + j, L.tengah[1] - 24, L.tengah[1] + 24]; q.x = T.MathUtils.clamp(q.x, x0, x1); q.z = T.MathUtils.clamp(q.z, z0, z1);
    L.gerak?.(t, dt); if (this.ikut) this.ikut(dt, t); else this.o.update(); L.air?.langkah(t, this.c, this.cuaca?.hujan || 0); this.kilat(t); for (const o of L.orang) o.langkah(dt, t, this); this.r.render(this.s, this.c); this.sesudah?.(); this.gambarUlang(L.orang, (v) => { v.project(this.c); return [(v.x + 1) / 2 * this.w, (1 - v.y) / 2 * this.h, v.z < 1]; }, this.c.position.distanceTo(this.o.target));
  }
}
export { T };
