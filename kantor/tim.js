// Cara kerja tim: tiap karyawan punya percakapan sendiri; manajer bisa membagi tugas ke rekannya.
import { api, langkah } from '../ai/api.js';
import { denganBahasa } from '../ai/bahasa.js';

const K = 'qcode-kantor', MAKS_PUTARAN = 8, MAKS_ENTRI = 40, MAKS_PESAN = 30;
const baca = () => { try { return JSON.parse(localStorage.getItem(K)) || {}; } catch { return {}; } };
const giliranSaya = (k) => k.role === 'user' && k.parts.some((p) => p.text || p.inlineData);
/** Panggilan alat tanpa jawaban di ujung riwayat akan ditolak Gemini: buang. */
const rapikan = (r) => { r = [...r]; while (r.length && r.at(-1).role === 'model' && r.at(-1).parts.some((p) => p.functionCall)) r.pop(); return r; };
const tanpaFoto = (k) => ({ role: k.role, parts: k.parts.map((p) => p.inlineData ? { text: '[foto sebelumnya sudah tidak ada]' } : p) });
function kirimkan(riwayat) {
  let r = rapikan(riwayat); if (r.length > MAKS_ENTRI) { const i = r.findIndex((k, n) => n >= r.length - MAKS_ENTRI && giliranSaya(k)); if (i > 0) r = r.slice(i); }
  const akhir = r.findLastIndex(giliranSaya); return denganBahasa(r.map((k, i) => i < akhir ? tanpaFoto(k) : k));
}

/** Agent.gs lama belum mengenal karyawan baru: pinjam peran periset, tugas aslinya dititipkan di pesan terakhir. */
function titipPeran(r, x) {
  const i = r.findLastIndex(giliranSaya); if (i < 0) return r;
  const peran = `[Peranmu kali ini: ${x.nama}, ${x.jabatan} di kantor kebun kopi keluarga pemilik. ${x.tugas} Kamu belum bisa membagi tugas ke rekan, jadi kerjakan sendiri. Jangan menyebut catatan ini.]`;
  return r.map((k, n) => n === i ? { role: k.role, parts: [{ text: peran }, ...k.parts] } : k);
}

// Semua permintaan ke Gemini bergantian: kuota gratis dipakai bersama
let antre = Promise.resolve();
const bergantian = (fn) => { const p = antre.then(fn, fn); antre = p.catch(() => {}); return p; };

export class Tim {
  /** ubah(id): karyawan berubah · mintaPin(): janji masuk lagi · datangi(dari, ke): gerakan di kantor */
  constructor(daftar, { ubah, mintaPin, datangi }) {
    Object.assign(this, { ubah, mintaPin, datangi, a: {} }); const lama = baca();
    for (const d of daftar) this.a[d.id] = { ...d, status: 'siap', izin: [], riwayat: lama[d.id]?.riwayat || [], pesan: (lama[d.id]?.pesan || []).map((p) => p.dari === 'agen' && !p.selesai && !p.galat ? { ...p, galat: 'Terhenti karena halaman ditutup.' } : p), rantai: Promise.resolve() };
  }
  simpan() {
    const isi = Object.fromEntries(Object.values(this.a).map((x) => [x.id, { riwayat: rapikan(x.riwayat).slice(-MAKS_ENTRI).map(tanpaFoto), pesan: x.pesan.slice(-MAKS_PESAN).map(({ ulang, foto, ...p }) => ({ ...p, ...(foto?.length ? { jumlahFoto: foto.length } : {}) })) }]));
    try { localStorage.setItem(K, JSON.stringify(isi)); } catch { try { for (const x of Object.values(isi)) { x.riwayat = []; x.pesan = x.pesan.slice(-8); } localStorage.setItem(K, JSON.stringify(isi)); } catch { /* penyimpanan terblokir */ } }
  }
  set(x, status) { x.status = status; this.ubah(x.id); }
  sibuk(id) { return !['siap', 'selesai', 'gagal'].includes(this.a[id].status); }

  /** Beri tugas. Bila sedang sibuk, menunggu giliran. Mengembalikan teks hasil atau { gagal }. */
  tugas(id, teks, { dari = 'pemilik', foto = [], asli = teks, induk = null } = {}) {
    const x = this.a[id], jawab = { dari: 'agen', teks: '', langkah: [], waktu: Date.now(), selesai: false };
    x.pesan.push({ dari, teks, foto, waktu: Date.now() }, jawab); if (!this.sibuk(id)) x.status = 'antre'; this.ubah(id);
    const jalan = async () => {
      x.riwayat = rapikan(x.riwayat); x.riwayat.push({ role: 'user', parts: [...foto.map((f) => ({ inlineData: { mimeType: 'image/jpeg', data: f.split(',')[1] } })), { text: (dari === 'pemilik' ? '' : '[Dari manajer] ') + (teks || 'Kerjakan isi foto ini.') }] });
      return this.putar(x, jawab, asli, induk);
    };
    return (x.rantai = x.rantai.then(jalan, jalan));
  }
  async putar(x, jawab, asli, induk) {
    const ini = x.jalan = { stop: false, induk }; jawab.galat = ''; jawab.ulang = null; x.jawab = jawab;
    try {
      for (let i = 0; ; i++) {
        if (i >= MAKS_PUTARAN) throw new Error('Tugasnya panjang sekali. Pencet Coba lagi untuk melanjutkan.');
        this.set(x, 'antre');
        const r = await bergantian(async () => { if (ini.stop) return null; this.set(x, 'kerja'); const titip = x.tugas && this.kenal && !this.kenal.includes(x.id); return this.ulangSesi(() => langkah(titip ? titipPeran(kirimkan(x.riwayat), x) : kirimkan(x.riwayat), { peran: titip ? 'riset' : x.id, pemilik: asli })); });
        if (ini.stop) throw new Error('Dihentikan.');
        x.riwayat.push(r.konten); jawab.langkah.push(...r.langkah); if (r.teks) jawab.teks = r.teks;
        if (r.selesai) { Object.assign(jawab, { selesai: true, model: r.model, beres: Date.now() }); this.simpan(); this.set(x, 'selesai'); return jawab.teks || 'Selesai.'; }
        this.ubah(x.id);
        const hasil = [...r.hasil, ...await Promise.all((r.delegasi || []).map((c) => this.bagikan(x, c, jawab, asli, ini)))];
        for (const z of r.izin) hasil.push(await this.tindak(x, z, jawab, ini));
        // Urutan jawaban mengikuti urutan panggilan
        const urut = r.konten.parts.filter((p) => p.functionCall).map((p) => p.functionCall.id); x.riwayat.push({ role: 'user', parts: hasil.sort((a, b) => urut.indexOf(a.functionResponse.id) - urut.indexOf(b.functionResponse.id)) }); this.simpan();
        if (ini.stop) throw new Error('Dihentikan.');
      }
    } catch (e) {
      jawab.galat = e.message; jawab.ulang = () => { x.rantai = x.rantai.then(() => this.putar(x, jawab, asli, null)); }; this.simpan(); this.set(x, 'gagal'); return { gagal: e.message };
    } finally { x.jalan = null; this.ubah(x.id); }
  }
  panggil(fn, ...args) { return this.ulangSesi(() => api(fn, ...args)); }
  async ulangSesi(kerja) { for (;;) { try { return await kerja(); } catch (e) { if (e.kode !== 'sesi') throw e; await this.mintaPin(); } } }
  /** Manajer memberi tugas: rekannya bekerja, hasilnya kembali sebagai jawaban alat. */
  async bagikan(x, c, jawab, asli, ini) {
    const ke = this.a[c.args.ke], bungkus = (response) => ({ functionResponse: { ...(c.id ? { id: c.id } : {}), name: c.name, response } });
    if (!ke || ke.kantor !== x.kantor || ke.id === x.id || (x.anak && !x.anak.includes(ke.id)) || !c.args.tugas) return bungkus({ gagal: 'Karyawan tidak ada.' });
    const l = { label: `Tugas ke ${ke.nama}: ${String(c.args.tugas).slice(0, 90)}`, ke: ke.id, jalan: true }; jawab.langkah.push(l); this.set(x, 'menunggu'); this.datangi(x.id, ke.id);
    const h = await this.tugas(ke.id, String(c.args.tugas).slice(0, 4000), { dari: x.nama, asli, induk: ini }); l.jalan = false; if (h?.gagal) l.gagal = h.gagal; this.ubah(x.id);
    return bungkus(h?.gagal ? { gagal: h.gagal } : { hasil: h });
  }
  async tindak(x, z, jawab, ini) {
    const { id, name } = z.panggilan, bungkus = (response) => ({ functionResponse: { ...(id ? { id } : {}), name, response } });
    const boleh = !ini.stop && await new Promise((ok) => { x.izin.push({ ...z, jawab: ok }); this.set(x, 'izin'); }); x.izin = [];
    if (!boleh) { jawab.langkah.push({ label: z.judul, gagal: 'Tidak di-ACC' }); this.ubah(x.id); return bungkus({ gagal: 'Pemilik tidak mengizinkan. Jangan ulangi kecuali diminta.' }); }
    this.set(x, 'kerja');
    try { const r = await this.panggil('aiIzinkan', z.panggilan); jawab.langkah.push({ label: r.label, gagal: r.gagal }); this.ubah(x.id); return r.bagian; }
    catch (e) { const p = e.kode === 'net' ? 'Sambungan putus; belum pasti berhasil. Cek dulu sebelum mengulang.' : e.message; jawab.langkah.push({ label: z.judul, gagal: p }); this.ubah(x.id); return bungkus({ gagal: p }); }
  }
  acc(id, ya) { this.a[id].izin[0]?.jawab(ya); }
  /** Menghentikan karyawan; bila manajer, tugas yang ia bagikan ikut berhenti. */
  henti(id) { const x = this.a[id], j = x.jalan; if (!j) return; for (const y of Object.values(this.a)) if (y.jalan && (y.jalan === j || y.jalan.induk === j)) { y.jalan.stop = true; y.izin[0]?.jawab(false); } }
  bersihkan(id) { this.henti(id); const x = this.a[id]; x.riwayat = []; x.pesan = []; this.simpan(); this.set(x, 'siap'); }
  menungguAcc() { return Object.values(this.a).filter((x) => x.status === 'izin'); }
  papan() { return Object.values(this.a).flatMap((x) => x.pesan.map((p, i) => p.dari !== 'agen' && x.pesan[i + 1]?.dari === 'agen' ? { x, minta: p, jawab: x.pesan[i + 1] } : null)).filter(Boolean).sort((a, b) => b.minta.waktu - a.minta.waktu).slice(0, 40); }
}
