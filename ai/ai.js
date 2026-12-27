// Qcode AI: tampilan obrolan + putaran agent. Alat dijalankan di Agent.gs (Apps Script).
import { api, sesi } from './api.js';
import { h, markdown, polos } from './teks.js';

const $ = (s) => document.querySelector(s);
const MAKS_PUTARAN = 8, MAKS_OBROLAN = 30, MAKS_ENTRI = 60, KO = 'qcode-ai-obrolan', KP = 'qcode-ai-pilihan';

/* ===== Ikon ===== */
const IK = {
  riwayat: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5M12 7.5V12l3 2"/>', baru: '<path d="M12 5v14M5 12h14"/>',
  atur: '<path d="M4 7h9M19 7h1M4 17h1M11 17h9"/><circle cx="16" cy="7" r="2.6"/><circle cx="8" cy="17" r="2.6"/>',
  foto: '<path d="m20 11-8.2 8.2a5 5 0 0 1-7-7L13 4a3.3 3.3 0 0 1 4.7 4.7l-8.2 8.2a1.7 1.7 0 0 1-2.4-2.4l7.6-7.6"/>',
  mik: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>', kirim: '<path d="M12 19V5M6 11l6-6 6 6"/>', henti: '<rect x="7" y="7" width="10" height="10" rx="2" fill="currentColor"/>',
  cek: '<path d="m5 12.5 4.5 4.5L19 7.5"/>', silang: '<path d="M6 6l12 12M18 6 6 18"/>', salin: '<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V6a2 2 0 0 1 2-2h8"/>',
  dengar: '<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z"/><path d="M16 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11"/>', buka: '<path d="M8 16 17 7M9 7h8v8"/>', sampah: '<path d="M5 7h14M10 7V4.5h4V7M7 7l1 13h8l1-13"/>',
};
const ikon = (n) => { const t = document.createElement('template'); t.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IK[n]}</svg>`; return t.content.firstChild; };
for (const [id, n] of [['bRiwayat', 'riwayat'], ['bBaru', 'baru'], ['bAtur', 'atur'], ['bFoto', 'foto'], ['bMik', 'mik'], ['bKirim', 'kirim']]) $('#' + id).append(ikon(n));

/* Maskot Q disisipkan sebagai SVG hidup supaya matanya bisa bergerak saat berpikir */
let svgQ = '';
const pasangQ = (akar = document) => akar.querySelectorAll('[data-q]:empty').forEach((el) => { el.innerHTML = svgQ; });   // berkas milik sendiri

/* ===== Penyimpanan di perangkat ===== */
const ls = {
  get: (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
  set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } },
};
const pilihan = { teliti: false, warna: 'jambu', ...ls.get(KP, {}) };
const WARNA = { jambu: 'Jambu', jeruk: 'Jeruk', daun: 'Daun', anggur: 'Anggur' };
const pakaiWarna = () => { document.documentElement.dataset.w = WARNA[pilihan.warna] ? pilihan.warna : 'jambu'; };
pakaiWarna();

const kosong = () => ({ id: Date.now().toString(36), judul: '', waktu: 0, riwayat: [], pesan: [] });
let obrolan = kosong(), berkas = [], jalan = null, status = null;

const tanpaFoto = (k) => ({ role: k.role, parts: k.parts.map((p) => p.inlineData ? { text: '[lampiran sebelumnya sudah tidak ada]' } : p) });
/** Panggilan alat tanpa jawaban di ujung riwayat akan ditolak Gemini: buang. */
const rapikan = (r) => { r = [...r]; while (r.length && r.at(-1).role === 'model' && r.at(-1).parts.some((p) => p.functionCall)) r.pop(); return r; };
const awalGiliran = (k) => k.role === 'user' && k.parts.some((p) => p.text || p.inlineData);
/** Yang dikirim: potongan terakhir yang utuh, foto hanya dari 2 giliran terakhir. */
function untukServer() {
  let r = rapikan(obrolan.riwayat);
  if (r.length > MAKS_ENTRI) { const i = r.findIndex((k, n) => n >= r.length - MAKS_ENTRI && awalGiliran(k)); if (i > 0) r = r.slice(i); }
  const g = r.map((k, i) => awalGiliran(k) ? i : -1).filter((i) => i >= 0), batas = g.at(-2) ?? 0;
  return r.map((k, i) => i < batas ? tanpaFoto(k) : k);
}
function simpan() {
  if (!obrolan.pesan.length) return;
  obrolan.waktu = Date.now();
  const satu = { ...obrolan, riwayat: rapikan(obrolan.riwayat).map(tanpaFoto), pesan: obrolan.pesan.map(({ foto, ...p }) => ({ ...p, foto: foto?.map((f) => ({ nama: f.nama })) })) };
  let semua = [satu, ...ls.get(KO, []).filter((o) => o.id !== obrolan.id)].slice(0, MAKS_OBROLAN);
  while (!ls.set(KO, semua) && semua.length > 1) semua = semua.slice(0, -1);   // penuh → lepas yang terlama
}

/* ===== Layar ===== */
const isi = $('#isi');
const dekatBawah = () => isi.scrollHeight - isi.scrollTop - isi.clientHeight < 160;
const keBawah = (paksa) => { if (paksa || dekatBawah()) requestAnimationFrame(() => { isi.scrollTop = isi.scrollHeight; }); };
const tulisTampil = (ya) => { $('#tulis').hidden = !ya; for (const id of ['bRiwayat', 'bBaru', 'bAtur']) $('#' + id).hidden = !ya; };

function layarPin(pesan = '') {
  tulisTampil(false);
  const inp = h('input', { type: 'password', inputmode: 'numeric', autocomplete: 'current-password', id: 'pin', placeholder: 'PIN admin', 'aria-label': 'PIN admin' });
  const ket = h('p', { class: 'galat', role: 'alert' }, pesan), tb = h('button', { class: 'utama', type: 'submit' }, 'Masuk');
  isi.replaceChildren(h('form', { class: 'tengah', onsubmit: async (e) => {
    e.preventDefault(); if (!inp.value.trim() || tb.disabled) return;
    tb.disabled = true; tb.textContent = 'Memeriksa…'; ket.textContent = '';
    try { await sesi.masuk(inp.value.trim()); await mulai(); }
    catch (er) { ket.textContent = er.message; inp.select(); }
    finally { tb.disabled = false; tb.textContent = 'Masuk'; }
  } }, h('span', { class: 'q besar', 'data-q': true }), h('h1', {}, 'Masuk dulu'), h('p', { class: 'redup' }, 'Pakai PIN admin QCode. Berlaku sampai tab ini ditutup, paling lama 6 jam.'), inp, tb, ket));
  pasangQ(isi); inp.focus();
}

function layarPasang(pesan) {
  tulisTampil(false);
  isi.replaceChildren(h('div', { class: 'tengah lebar' }, h('span', { class: 'q besar', 'data-q': true }), h('h1', {}, 'Tinggal dipasang'), h('p', { class: 'redup' }, pesan),
    h('ol', { class: 'cara' },
      h('li', {}, 'Buka Apps Script QCode, tambah berkas ', h('b', {}, 'Agent'), ', tempel isi Agent.gs. Ganti juga isi ', h('b', {}, 'Api'), ' dengan Api.gs baru.'),
      h('li', {}, 'Buat kunci di ', h('a', { href: 'https://aistudio.google.com/apikey', target: '_blank', rel: 'noopener' }, 'Google AI Studio'), '.'),
      h('li', {}, 'Buka Project Settings, bagian Script Properties. Tambah ', h('code', {}, 'GEMINI_API_KEY'), ' lalu tempel kuncinya di sana.'),
      h('li', {}, 'Pilih fungsi ', h('code', {}, 'aiPasang'), ', tekan Run, lalu izinkan aksesnya.'),
      h('li', {}, 'Deploy, Manage deployments, ikon pensil, New version, Deploy.')),
    h('button', { class: 'utama', type: 'button', onclick: () => mulai().catch(gagalMulai) }, 'Cek lagi')));
  pasangQ(isi);
}
const gagalMulai = (e) => e.kode === 'sesi' ? layarPin(e.message) : e.kode === 'pasang' ? layarPasang(e.message) : layarPin(e.message);

async function mulai() {
  status = await api('aiStatus');
  if (!status.kunci) return layarPasang('Kunci Gemini belum ada di Script Properties.');
  tulisTampil(true); gambar();
}

const CONTOH = [
  ['Pagi ini', 'Cuaca hari ini, jadwal sholat, jadwal kalender, sama tugas saya yang belum selesai'],
  ['Pengingat', 'Ingatkan saya besok jam 8 pagi: '],
  ['Baca foto', 'foto'],
  ['Pesan WA', 'Buatkan pesan WhatsApp yang sopan untuk '],
  ['Berita', 'Cari 5 berita terbaru tentang AI, jelaskan singkat'],
  ['Hitung', 'Kalau gaji 5,2 juta dan mau nabung 15% tiap bulan, setahun jadi berapa?'],
];
function sapaan() {
  const j = Number(new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Jakarta', hour: '2-digit', hour12: false }).format(new Date())) % 24;
  return j < 4 ? 'Masih melek' : j < 11 ? 'Pagi' : j < 15 ? 'Siang' : j < 18 ? 'Sore' : 'Malam';
}
function gambar() {
  if (!obrolan.pesan.length) {
    isi.replaceChildren(h('div', { class: 'awal' }, h('span', { class: 'q besar', 'data-q': true }), h('h1', {}, `${sapaan()}, Qaireen.`), h('p', { class: 'redup' }, 'Mau saya kerjakan apa?'),
      h('div', { class: 'contoh' }, CONTOH.map(([j, t]) => h('button', { type: 'button', onclick: () => {
        if (t === 'foto') return $('#berkas').click();
        if (t.endsWith(' ')) { $('#teks').value = t; tinggi(); $('#teks').focus(); } else kirim(t);
      } }, h('b', {}, j), h('span', {}, t === 'foto' ? 'Foto nota, tulisan, atau barang, lalu tanya isinya' : t.trim()))))));
    pasangQ(isi); return;
  }
  isi.replaceChildren(h('div', { class: 'alur' }, obrolan.pesan.map((p) => p.dari === 'saya' ? balonSaya(p) : balonAI(p).el)));
  keBawah(true);
}
const balonSaya = (p) => h('div', { class: 'saya' }, p.foto?.length ? h('div', { class: 'foto' }, p.foto.map((f) => f.url ? h('img', { src: f.url, alt: f.nama }) : h('span', { class: 'fail' }, f.nama))) : null, p.teks ? h('p', {}, p.teks) : null);

/** Satu jawaban AI: jejak langkah, teks, tombol tautan. */
function balonAI(p) {
  const jejak = h('ul', { class: 'jejak' }), teks = h('div'), kartu = h('div', { class: 'kartu' }), aksi = h('div', { class: 'aksi' });
  const el = h('article', { class: 'ai' }, jejak, teks, kartu, aksi);
  const api_ = {
    el, tunggu: null,
    sibuk(s) { this.tunggu?.remove(); clearTimeout(this.jam); const t = h('span', {}, s); this.tunggu = s ? h('li', { class: 'jalan' }, h('i'), t) : null; if (this.tunggu) { jejak.append(this.tunggu); this.jam = setTimeout(() => { t.textContent = 'Masih dikerjakan, servernya agak lambat…'; }, 12e3); } keBawah(); },
    segar() {
      this.sibuk('');
      jejak.replaceChildren(...p.langkah.map((l) => h('li', { class: l.gagal ? 'gagal' : '' }, ikon(l.gagal ? 'silang' : 'cek'), h('span', {}, l.label, l.gagal ? h('small', {}, l.gagal) : null))));
      teks.replaceChildren(...(p.teks ? [markdown(p.teks)] : []));
      const k = p.langkah.flatMap((l) => l.kartu || []).filter((x) => /^https:\/\//.test(x.url)).slice(0, 10);
      kartu.replaceChildren(...k.map((x) => h('a', { href: x.url, target: '_blank', rel: 'noopener noreferrer', class: x.wa ? 'wa' : '' }, h('span', {}, h('b', {}, x.judul), x.ket ? h('small', {}, x.ket) : null), ikon('buka'))));
      aksi.replaceChildren(...(p.teks && p.selesai ? [
        h('button', { type: 'button', onclick: async (e) => { const b = e.currentTarget; try { await navigator.clipboard.writeText(p.teks); b.lastChild.textContent = 'Tersalin'; } catch { b.lastChild.textContent = 'Gagal menyalin'; } setTimeout(() => { b.lastChild.textContent = 'Salin'; }, 1600); } }, ikon('salin'), h('span', {}, 'Salin')),
        'speechSynthesis' in window ? h('button', { type: 'button', onclick: () => dengarkan(p.teks) }, ikon('dengar'), h('span', {}, 'Dengar')) : null].filter(Boolean) : []));
      keBawah();
    },
    galat(pesan, ulang) { this.sibuk(''); el.append(h('div', { class: 'galatBox', role: 'alert' }, h('span', {}, pesan), h('button', { type: 'button', onclick: (e) => { e.currentTarget.parentNode.remove(); ulang(); } }, 'Coba lagi'))); keBawah(true); },
    /** Kartu persetujuan. Hanya ketukan di sini yang bisa menjalankan tindakan. */
    izin(z) {
      return new Promise((res) => {
        const tutup = (v) => { k.remove(); jalan?.batal.delete(tolak); res(v); }, tolak = () => tutup(false);
        const k = h('div', { class: 'izin', role: 'group', 'aria-label': z.judul }, h('b', {}, z.judul + '?'), h('dl', {}, z.rinci.map(([a, b]) => [h('dt', {}, a), h('dd', {}, b)])),
          h('div', { class: 'dua' }, h('button', { type: 'button', onclick: tolak }, 'Jangan'), h('button', { type: 'button', class: 'utama', onclick: () => tutup(true) }, 'Izinkan')));
        jalan?.batal.add(tolak); el.append(k); keBawah(true);
      });
    },
  };
  api_.segar();
  return api_;
}

/* ===== Putaran agent ===== */
async function kirim(teks) {
  teks = teks.trim();
  if (jalan || (!teks && !berkas.length)) return;
  const foto = berkas; berkas = []; gambarLampiran();
  $('#teks').value = ''; tinggi();
  if (!obrolan.pesan.length) { obrolan.judul = (teks || foto[0].nama).slice(0, 70); isi.replaceChildren(h('div', { class: 'alur' })); }
  obrolan.riwayat = rapikan(obrolan.riwayat);
  obrolan.riwayat.push({ role: 'user', parts: [...foto.map((f) => ({ inlineData: { mimeType: f.mime, data: f.data } })), { text: teks || 'Jelaskan isi lampiran ini.' }] });
  const ps = { dari: 'saya', teks, foto }, pa = { dari: 'ai', teks: '', langkah: [], selesai: false };
  obrolan.pesan.push(ps, pa);
  const b = balonAI(pa);
  isi.querySelector('.alur').append(balonSaya(ps), b.el);
  keBawah(true); simpan();
  await putar(pa, b);
}

async function putar(pa, b) {
  const ini = jalan = { stop: false, batal: new Set() }, ob = obrolan;
  setSibuk(true);
  try {
    for (let i = 0; ; i++) {
      if (i >= MAKS_PUTARAN) { b.galat('Tugasnya panjang sekali. Lanjutkan?', () => putar(pa, b)); break; }
      b.sibuk(i ? 'Menyusun hasil…' : 'Berpikir…');
      const r = await api('aiLangkah', untukServer(), { teliti: pilihan.teliti });
      if (ini.stop) break;
      ob.riwayat.push(r.konten);
      pa.langkah.push(...r.langkah);
      if (r.teks) pa.teks = r.teks;
      if (r.selesai) { pa.selesai = true; b.segar(); break; }
      b.segar();
      const hasil = [...r.hasil];
      for (const z of r.izin) hasil.push(await tindak(z, pa, b, ini));
      // Urutan jawaban mengikuti urutan panggilan
      const urut = r.konten.parts.filter((p) => p.functionCall).map((p) => p.functionCall.id);
      ob.riwayat.push({ role: 'user', parts: hasil.sort((x, y) => urut.indexOf(x.functionResponse.id) - urut.indexOf(y.functionResponse.id)) });
      simpan();
      if (ini.stop) break;
    }
  } catch (e) {
    if (ini.stop) { /* sudah dihentikan pengguna */ }
    else if (e.kode === 'sesi') lembarPin(() => putar(pa, b), () => b.galat(e.message, () => putar(pa, b)));
    else b.galat(e.message, () => putar(pa, b));
  } finally {
    b.sibuk(''); if (jalan === ini) { jalan = null; setSibuk(false); }
    if (ob === obrolan) simpan();
  }
}

async function tindak(z, pa, b, ini) {
  const { id, name } = z.panggilan, jawab = (response) => ({ functionResponse: { ...(id ? { id } : {}), name, response } });
  if (ini.stop || !(await b.izin(z))) { pa.langkah.push({ label: z.judul, gagal: 'Tidak diizinkan' }); b.segar(); return jawab({ gagal: 'Pengguna tidak mengizinkan. Jangan ulangi kecuali diminta.' }); }
  b.sibuk('Mengerjakan…');
  try { const r = await api('aiIzinkan', z.panggilan); pa.langkah.push({ label: r.label, gagal: r.gagal }); b.segar(); return r.bagian; }
  catch (e) {
    // Bisa jadi sudah terlanjur jalan di server, jadi tidak pernah diulang otomatis
    const p = e.kode === 'net' ? 'Sambungan putus; belum pasti berhasil. Cek dulu sebelum mengulang.' : e.message;
    pa.langkah.push({ label: z.judul, gagal: p }); b.segar(); return jawab({ gagal: p });
  }
}
function hentikan() { if (!jalan) return; jalan.stop = true; [...jalan.batal].forEach((f) => f()); jalan = null; setSibuk(false); isi.querySelectorAll('.jalan').forEach((x) => x.remove()); }
function setSibuk(ya) {
  document.body.classList.toggle('mikir', ya);
  const t = $('#bKirim'); t.replaceChildren(ikon(ya ? 'henti' : 'kirim')); t.setAttribute('aria-label', ya ? 'Hentikan' : 'Kirim');
}

/* ===== Lampiran ===== */
const bacaUrl = (b) => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = () => no(new Error('Berkas tidak bisa dibaca.')); r.readAsDataURL(b); });
async function olah(f) {
  if (f.type === 'application/pdf') {
    if (f.size > 5e6) throw new Error('PDF paling besar 5 MB.');
    return { nama: f.name, mime: f.type, data: (await bacaUrl(f)).split(',')[1] };
  }
  const g = await createImageBitmap(f, { imageOrientation: 'from-image' }).catch(() => { throw new Error('Foto ini tidak bisa dibuka.'); });
  const s = Math.min(1, 1600 / Math.max(g.width, g.height)), c = document.createElement('canvas');
  c.width = Math.round(g.width * s); c.height = Math.round(g.height * s);
  const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(g, 0, 0, c.width, c.height); g.close();
  const url = c.toDataURL('image/jpeg', 0.82);
  return { nama: f.name, mime: 'image/jpeg', data: url.split(',')[1], url };
}
function gambarLampiran(pesan = '') {
  const k = $('#lampiran'); k.hidden = !berkas.length && !pesan;
  k.replaceChildren(...berkas.map((f, i) => h('span', { class: 'lamp' }, f.url ? h('img', { src: f.url, alt: f.nama }) : h('span', { class: 'fail' }, f.nama), h('button', { type: 'button', 'aria-label': 'Buang ' + f.nama, onclick: () => { berkas.splice(i, 1); gambarLampiran(); } }, ikon('silang')))), ...(pesan ? [h('span', { class: 'galat', role: 'alert' }, pesan)] : []));
}
$('#bFoto').onclick = () => $('#berkas').click();
$('#berkas').onchange = async (e) => {
  const dipilih = [...e.target.files]; e.target.value = ''; let pesan = '';
  for (const f of dipilih) { if (berkas.length >= 3) { pesan = 'Paling banyak 3 lampiran.'; break; } try { berkas.push(await olah(f)); } catch (er) { pesan = er.message; } }
  gambarLampiran(pesan); $('#teks').focus();
};

/* ===== Suara ===== */
const Rekam = window.SpeechRecognition || window.webkitSpeechRecognition;
if (Rekam) {
  const tb = $('#bMik'); tb.hidden = false; let rek = null;
  tb.onclick = () => {
    if (rek) { rek.stop(); return; }
    rek = new Rekam(); rek.lang = 'id-ID'; rek.interimResults = true;
    const awal = $('#teks').value ? $('#teks').value.trimEnd() + ' ' : '';
    rek.onresult = (e) => { $('#teks').value = awal + [...e.results].map((r) => r[0].transcript).join(''); tinggi(); };
    rek.onerror = (e) => { if (e.error === 'not-allowed') gambarLampiran('Izin mikrofon belum diberikan.'); };
    rek.onend = () => { rek = null; tb.classList.remove('rekam'); };
    try { rek.start(); tb.classList.add('rekam'); } catch { rek = null; }
  };
}
function dengarkan(t) {
  const s = speechSynthesis; if (s.speaking) { s.cancel(); return; }
  // Dipecah per kalimat: sebagian HP berhenti di tengah teks panjang
  for (const k of polos(t).match(/[^.!?\n]+[.!?]*/g) || []) { if (!k.trim()) continue; const u = new SpeechSynthesisUtterance(k); u.lang = 'id-ID'; s.speak(u); }
}

/* ===== Lembar: riwayat, pengaturan, PIN ===== */
const lembar = $('#lembar');
lembar.addEventListener('click', (e) => { if (e.target === lembar) lembar.close(); });
function buka(judul, ...isinya) {
  lembar.replaceChildren(h('div', { class: 'kepala' }, h('h2', { id: 'lembarJudul' }, judul), h('button', { class: 'ik', type: 'button', 'aria-label': 'Tutup', onclick: () => lembar.close() }, ikon('silang'))), ...isinya);
  if (!lembar.open) lembar.showModal();
}
function lembarPin(ok, batal) {
  let beres = false;
  const inp = h('input', { type: 'password', inputmode: 'numeric', autocomplete: 'current-password', placeholder: 'PIN admin', 'aria-label': 'PIN admin' }), g = h('p', { class: 'galat', role: 'alert' });
  buka('Sesi habis', h('form', { class: 'kolom', onsubmit: async (e) => { e.preventDefault(); try { await sesi.masuk(inp.value.trim()); beres = true; lembar.close(); ok(); } catch (er) { g.textContent = er.message; } } },
    h('p', { class: 'redup' }, 'Masukkan PIN lagi untuk melanjutkan tugas ini.'), inp, h('button', { class: 'utama', type: 'submit' }, 'Lanjutkan'), g));
  lembar.addEventListener('close', () => { if (!beres) batal(); }, { once: true }); inp.focus();
}
function lembarRiwayat() {
  const daftar = ls.get(KO, []), ul = h('ul', { class: 'daftar' });
  const waktu = (t) => new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }).format(t);
  ul.append(...daftar.map((o) => h('li', {}, h('button', { type: 'button', class: o.id === obrolan.id ? 'on' : '', onclick: () => { hentikan(); obrolan = ls.get(KO, []).find((x) => x.id === o.id) || kosong(); lembar.close(); gambar(); } }, h('b', {}, o.judul), h('small', {}, waktu(o.waktu))),
    h('button', { type: 'button', class: 'ik', 'aria-label': 'Hapus ' + o.judul, onclick: (e) => { ls.set(KO, ls.get(KO, []).filter((x) => x.id !== o.id)); e.currentTarget.closest('li').remove(); if (o.id === obrolan.id) { hentikan(); obrolan = kosong(); gambar(); } } }, ikon('sampah')))));
  buka('Riwayat', daftar.length ? ul : h('p', { class: 'redup' }, 'Belum ada obrolan.'), h('p', { class: 'redup kecil' }, 'Tersimpan di perangkat ini saja. Foto tidak ikut disimpan.'));
}
function lembarAtur() {
  const kota = h('input', { value: status.kota, id: 'aKota', maxlength: 60 }), pagi = h('input', { type: 'checkbox', id: 'aPagi', class: 'saklar' });
  const jam = h('select', { id: 'aJam', 'aria-label': 'Jam laporan' }, Array.from({ length: 24 }, (_, i) => h('option', { value: i }, `sekitar jam ${String(i).padStart(2, '0')}.00`)));
  pagi.checked = status.pagi; jam.value = status.jam;
  const g = h('p', { class: 'galat', role: 'status' }), tb = h('button', { class: 'utama', type: 'submit' }, 'Simpan');
  const teliti = h('input', { type: 'checkbox', id: 'aTeliti', class: 'saklar', onchange: (e) => { pilihan.teliti = e.target.checked; ls.set(KP, pilihan); } }); teliti.checked = pilihan.teliti;
  const ingat = h('ul', { class: 'daftar' }, status.ingatan.map((c) => h('li', {}, h('span', {}, c.teks), h('button', { type: 'button', class: 'ik', 'aria-label': 'Lupakan', onclick: async (e) => { const li = e.currentTarget.closest('li'); try { status = await api('aiHapusCatatan', c.id); li.remove(); } catch (er) { g.textContent = er.message; } } }, ikon('sampah')))));
  buka('Pengaturan',
    h('div', { class: 'warna', role: 'group', 'aria-label': 'Warna' }, Object.entries(WARNA).map(([k, n]) => h('button', { type: 'button', 'data-w': k, 'aria-pressed': String(pilihan.warna === k), onclick: (e) => { pilihan.warna = k; ls.set(KP, pilihan); pakaiWarna(); e.currentTarget.parentNode.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.w === k))); } }, h('i'), n))),
    h('label', { class: 'baris', for: 'aTeliti' }, h('span', {}, h('b', {}, 'Berpikir lebih lama'), h('small', {}, 'Lebih teliti, tapi lebih lambat')), teliti),
    h('form', { class: 'kolom', onsubmit: async (e) => {
      e.preventDefault(); tb.disabled = true; g.className = 'redup'; g.textContent = 'Menyimpan…';
      try { status = await api('aiAtur', { kota: kota.value, pagi: pagi.checked, jam: Number(jam.value) }); kota.value = status.kota; g.textContent = 'Tersimpan.'; } catch (er) { g.className = 'galat'; g.textContent = er.message; }
      tb.disabled = false;
    } }, h('label', { for: 'aKota' }, 'Kota untuk cuaca dan sholat'), kota,
    h('label', { class: 'baris', for: 'aPagi' }, h('span', {}, h('b', {}, 'Laporan pagi ke email'), h('small', {}, 'Cuaca, sholat, jadwal, tugas, dan berita tiap hari')), pagi), jam, tb, g),
    h('h3', {}, 'Yang saya ingat'), status.ingatan.length ? ingat : h('p', { class: 'redup' }, 'Belum ada. Bilang saja "ingat ya, …" di obrolan.'),
    h('button', { type: 'button', class: 'keluar', onclick: () => { hentikan(); sesi.keluar(); lembar.close(); obrolan = kosong(); layarPin(); } }, 'Kunci Qcode AI'));
}
$('#bRiwayat').onclick = lembarRiwayat;
$('#bAtur').onclick = async () => { lembarAtur(); try { status = await api('aiStatus'); } catch (e) { if (e.kode === 'sesi') lembarPin(lembarAtur, () => {}); } };
$('#bBaru').onclick = () => { hentikan(); obrolan = kosong(); gambar(); $('#teks').focus(); };

/* ===== Kotak tulis ===== */
const kotak = $('#teks');
function tinggi() { kotak.style.height = 'auto'; kotak.style.height = Math.min(kotak.scrollHeight, 160) + 'px'; }
kotak.addEventListener('input', tinggi);
kotak.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing && matchMedia('(pointer:fine)').matches) { e.preventDefault(); $('#tulis').requestSubmit(); } });
$('#tulis').onsubmit = (e) => { e.preventDefault(); jalan ? hentikan() : kirim(kotak.value); };

fetch('q.svg').then((r) => r.text()).then((t) => { svgQ = t; pasangQ(); }).catch(() => {});
if (sesi.ada()) { isi.replaceChildren(h('p', { class: 'tengah redup' }, 'Membuka…')); tulisTampil(false); mulai().catch(gagalMulai); } else layarPin();
