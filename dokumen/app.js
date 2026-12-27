// Pembuat nota, kop surat, invoice, dan kuitansi. Semua data tinggal di peramban ini (localStorage).
import { JENIS, TEMA, WARNA, tema } from './data.js';
import { angka, ribu, nomor, hariIni, tambahHari, total, rp } from './hitung.js';
import { susun, warnaDari, h } from './lembar.js';
import { gambar, pdf, word, cetak } from './ekspor.js';

const KUNCI = 'qcode-dokumen', $ = (s) => document.querySelector(s), app = $('#app'), ukur = $('#ukur');
const kosongBaris = () => ({ nama: '', qty: '1', satuan: '', harga: '' });
const dokBaru = (jenis, urut = 1) => { const t = hariIni(), d = { urut, nomor: nomor(jenis, urut, t), tanggal: t }; if (jenis === 'nota' || jenis === 'invoice') d.items = [kosongBaris()]; if (jenis === 'invoice') d.tempo = tambahHari(t, 14); return d; };
const baru = () => ({ id: Math.random().toString(36).slice(2, 9), tema: 'lengkung', warna: null, jenis: 'surat', usaha: {}, dok: Object.fromEntries(Object.keys(JENIS).map((k) => [k, dokBaru(k)])) });
let G; try { G = JSON.parse(localStorage.getItem(KUNCI)); if (!Array.isArray(G.daftar) || !G.daftar.length) G = null; } catch { G = null; }
if (!G) G = { aktif: 0, daftar: [baru()] };
G.daftar = G.daftar.map((x) => { const b = baru(); return { ...b, ...x, jenis: JENIS[x.jenis] ? x.jenis : 'surat', usaha: { ...x.usaha }, dok: { ...b.dok, ...x.dok } }; });
let S = G.daftar[G.aktif] || G.daftar[0], layar = 'galeri', tab = 'usaha';
const simpan = () => { try { localStorage.setItem(KUNCI, JSON.stringify(G)); } catch { kabar('Penyimpanan peramban penuh. Hapus usaha yang tidak dipakai atau kecilkan logonya.'); } };
let tk; const kabar = (t) => { const e = $('#kabar'); e.textContent = t; e.classList.add('ada'); clearTimeout(tk); tk = setTimeout(() => e.classList.remove('ada'), 3600); };
const IKON = { kembali: 'M15 5l-7 7 7 7', wa: 'M4 20l1.300-4A8 8 0 1 1 8.500 19zM9 9.500c.3 2.800 2.700 5 5.500 5.500', pdf: 'M12 4v11m-4.500-4L12 15.500 16.500 11M5 20h14', cetak: 'M7 9V4h10v5M7 17H4.500V9h15v8H17M7 14h10v6H7z', gambar: 'M4 5h16v14H4zM4 16l5-5 4 4 3-3 4 4', word: 'M6 3h8l4 4v14H6zM14 3v4h4M9 12l1.300 5L12 13l1.700 4L15 12', tambah: 'M12 5v14M5 12h14', hapus: 'M6 6l12 12M18 6L6 18', lihat: 'M2.500 12S6 5.500 12 5.500 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12zM12 9.500a2.500 2.500 0 1 0 0 5 2.500 2.500 0 0 0 0-5z' };
const ik = (n) => h('i', { class: 'ik', html: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.900" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${IKON[n]}"/></svg>` });

/* ---------- lembar yang mengikuti lebar tempatnya ---------- */
const amati = new ResizeObserver((es) => es.forEach((e) => { const x = e.target.firstChild; if (x) x.style.transform = `scale(${e.contentRect.width / x.offsetWidth})`; }));
const bingkai = (hal) => { const e = h('div', { class: 'bk', style: `aspect-ratio:${parseFloat(hal.style.width)}/${parseFloat(hal.style.height)}` }, hal); amati.observe(e); return e; };

/* ---------- bagian atas ---------- */
const pilihJenis = () => h('div', { class: 'jenis', role: 'group', 'aria-label': 'Jenis dokumen' }, Object.entries(JENIS).map(([k, j]) => h('button', { type: 'button', 'aria-pressed': String(S.jenis === k), onclick: () => { S.jenis = k; if (tab === 'desain') tab = 'isi'; simpan(); gambarUlang(); } }, j.nama)));
const pilihUsaha = () => h('label', { class: 'pu' }, h('span', { class: 'sr' }, 'Usaha'), h('select', { onchange: (e) => { if (e.target.value === '+') { G.daftar.push({ ...baru(), jenis: S.jenis }); G.aktif = G.daftar.length - 1; S = G.daftar[G.aktif]; layar = 'galeri'; tab = 'usaha'; } else { G.aktif = Number(e.target.value); S = G.daftar[G.aktif]; } simpan(); gambarUlang(); } }, G.daftar.map((x, i) => h('option', { value: i, selected: i === G.aktif }, x.usaha.nama || `Usaha ${i + 1} (belum diisi)`)), h('option', { value: '+' }, '+ Usaha baru')));
const atas = () => h('header', { class: 'atas' }, layar === 'galeri' ? h('a', { class: 'bl', href: '/', 'aria-label': 'Kembali ke portal' }, ik('kembali')) : h('button', { type: 'button', class: 'bl', 'aria-label': 'Kembali ke pilihan desain', onclick: () => { layar = 'galeri'; gambarUlang(); scrollTo(0, 0); } }, ik('kembali')), h('h1', {}, layar === 'galeri' ? 'Nota & Kop Surat' : JENIS[S.jenis].nama), pilihUsaha());

/* ---------- galeri desain ---------- */
function galeri() {
  const kartu = TEMA.map((t) => { const X = { ...S, tema: t.id, warna: null, dok: { ...S.dok, [S.jenis]: { ...S.dok[S.jenis], items: null, isi: '', kepada: '', dari: '', jumlah: '', untuk: '' } } }; return h('li', {}, h('button', { type: 'button', class: `kt${S.tema === t.id && S.usaha.nama ? ' on' : ''}`, onclick: () => { if (S.tema !== t.id) S.warna = null; S.tema = t.id; layar = 'edit'; tab = S.usaha.nama ? 'isi' : 'usaha'; simpan(); gambarUlang(); scrollTo(0, 0); } }, bingkai(susun(X, 'pamer', ukur)[0]), h('strong', {}, t.nama), h('span', {}, t.cocok))); });
  return h('main', { class: 'gal' }, h('div', { class: 'gal-a' }, pilihJenis(), h('p', {}, S.usaha.nama ? `Desain di bawah sudah memakai data ${S.usaha.nama}.` : 'Pilih satu desain, lalu ganti isinya dengan data usaha Anda.')), h('ul', { class: `kts kts-${S.jenis}` }, kartu));
}

/* ---------- formulir ---------- */
const kol = (label, isi, lebar) => h('label', { class: `kl${lebar ? ' lebar' : ''}` }, h('span', {}, label), isi);
const teks = (o, k, attr = {}) => { const a = attr.baris ? 'textarea' : 'input', e = h(a, { rows: attr.baris, placeholder: attr.ph, type: a === 'input' ? attr.type || 'text' : null, inputmode: attr.mode, maxlength: attr.max || (attr.baris ? 6000 : 160), autocomplete: 'off', oninput: () => { if (attr.uang) { const n = angka(e.value); e.value = e.value.trim() ? ribu(n) : ''; } o[k] = e.value; berubah(); } }); e.value = o[k] ?? ''; return e; };
async function unggahLogo(e) {
  const f = e.target.files[0]; e.target.value = ''; if (!f) return;
  try { const u = URL.createObjectURL(f), g = new Image(); g.src = u; await g.decode(); const k = Math.min(1, 480 / Math.max(g.width || 480, g.height || 480)), c = document.createElement('canvas'); c.width = Math.max(1, Math.round((g.width || 480) * k)); c.height = Math.max(1, Math.round((g.height || 480) * k)); c.getContext('2d').drawImage(g, 0, 0, c.width, c.height); URL.revokeObjectURL(u); S.usaha.logo = c.toDataURL('image/png'); simpan(); gambarUlang(); } catch { kabar('Logo tidak bisa dibaca. Pakai gambar PNG atau JPG.'); }
}
function formUsaha() { const u = S.usaha; return [
  h('div', { class: 'lg lebar' }, h('div', { class: 'lg-g' }, u.logo ? h('img', { src: u.logo, alt: 'Logo usaha' }) : h('span', {}, 'Logo')), h('div', {}, h('label', { class: 'tb2' }, u.logo ? 'Ganti logo' : 'Unggah logo', h('input', { type: 'file', accept: 'image/*', class: 'sr', onchange: unggahLogo })), u.logo ? h('button', { type: 'button', class: 'tb3', onclick: () => { delete u.logo; simpan(); gambarUlang(); } }, 'Hapus') : h('small', {}, 'Kalau belum punya, dibuatkan dari huruf depan nama usaha.'))),
  kol('Nama usaha', teks(u, 'nama', { max: 60, ph: 'CV Maju Bersama' }), 1), kol('Bidang usaha', teks(u, 'bidang', { max: 80, ph: 'Kontraktor dan pengadaan barang' }), 1), kol('Alamat', teks(u, 'alamat', { max: 140, ph: 'Jalan, nomor, kota' }), 1),
  kol('Telepon / WA', teks(u, 'telp', { max: 40, mode: 'tel' })), kol('Email', teks(u, 'email', { max: 60, mode: 'email' })), kol('Website / Instagram', teks(u, 'web', { max: 60 }), 1),
  kol('Penanda tangan', teks(u, 'ttdNama', { max: 50 })), kol('Jabatan', teks(u, 'ttdJabatan', { max: 50 })), kol('Rekening (tampil di invoice)', teks(u, 'bank', { baris: 2, max: 160, ph: 'Nama bank dan nomor rekening\na.n. pemilik rekening' }), 1),
  G.daftar.length > 1 && h('button', { type: 'button', class: 'tb3 lebar', onclick: (e) => { const b = e.currentTarget; if (!b.dataset.y) { b.dataset.y = 1; b.textContent = 'Tekan sekali lagi untuk menghapus usaha ini'; return; } G.daftar.splice(G.aktif, 1); G.aktif = 0; S = G.daftar[0]; layar = 'galeri'; simpan(); gambarUlang(); } }, 'Hapus usaha ini')]; }
function formBarang(d) {
  const isi = h('div', { class: 'brs lebar' }), lukis = (fokus) => { isi.replaceChildren(h('b', {}, 'Barang atau jasa'), ...d.items.map((x, i) => h('fieldset', {}, h('legend', { class: 'sr' }, `Baris ${i + 1}`), h('span', { class: 'no', 'aria-hidden': 'true' }, i + 1), beri(teks(x, 'nama', { max: 120, ph: 'Nama barang atau jasa' }), 'nm', 'Nama'), beri(teks(x, 'qty', { max: 8, mode: 'decimal', ph: '1' }), 'qt', 'Banyak'), beri(teks(x, 'satuan', { max: 12, ph: 'pcs' }), 'st', 'Satuan'), beri(teks(x, 'harga', { max: 18, mode: 'numeric', ph: 'Harga', uang: 1 }), 'hg', 'Harga'), h('button', { type: 'button', class: 'hp', 'aria-label': `Hapus baris ${i + 1}`, onclick: () => { d.items.splice(i, 1); if (!d.items.length) d.items.push(kosongBaris()); lukis(); berubah(); } }, ik('hapus')))), h('button', { type: 'button', class: 'tb2', onclick: () => { d.items.push(kosongBaris()); lukis(1); berubah(); } }, ik('tambah'), 'Tambah baris')); if (fokus) isi.querySelector('fieldset:last-of-type .nm').focus(); };
  const beri = (e, k, l) => { e.className = k; e.setAttribute('aria-label', l); return e; }; lukis(); return isi;
}
const persen = (d, k, l) => kol(l, teks(d, k, { max: 5, mode: 'decimal', ph: '0' })), uang = (d, k, l) => kol(l, teks(d, k, { max: 18, mode: 'numeric', ph: '0', uang: 1 }));
const centang = (d) => h('label', { class: 'ct lebar' }, h('input', { type: 'checkbox', checked: !!d.lunas, onchange: (e) => { d.lunas = e.target.checked; berubah(); } }), 'Beri cap LUNAS');
function formIsi() { const j = S.jenis, d = S.dok[j], no = [kol('Nomor', teks(d, 'nomor', { max: 40 })), kol('Tanggal', teks(d, 'tanggal', { type: 'date' }))];
  const F = { surat: () => [...no, kol('Kota (di depan tanggal)', teks(d, 'kota', { max: 40, ph: 'Tangerang' })), kol('Lampiran', teks(d, 'lampiran', { max: 40 })), kol('Perihal', teks(d, 'perihal', { max: 120 }), 1), kol('Kepada', teks(d, 'kepada', { baris: 3, max: 300, ph: 'Bapak/Ibu Pimpinan\nNama perusahaan\ndi Tempat' }), 1), kol('Isi surat (beri baris kosong di antara paragraf)', teks(d, 'isi', { baris: 10, max: 12000, ph: 'Kosongkan kalau hanya perlu kop suratnya.' }), 1)],
    nota: () => [...no, kol('Kepada', teks(d, 'kepada', { max: 60, ph: 'Nama pembeli' }), 1), formBarang(d), persen(d, 'diskon', 'Diskon (%)'), uang(d, 'dp', 'Sudah dibayar (Rp)'), kol('Catatan bawah', teks(d, 'catatan', { max: 160, ph: 'Barang yang sudah dibeli tidak dapat ditukar atau dikembalikan.' }), 1), centang(d)],
    invoice: () => [...no, kol('Jatuh tempo', teks(d, 'tempo', { type: 'date' })), kol('Ditagihkan kepada', teks(d, 'kepada', { max: 60, ph: 'Nama pelanggan' })), kol('Alamat pelanggan', teks(d, 'alamatKe', { max: 140 }), 1), formBarang(d), persen(d, 'diskon', 'Diskon (%)'), persen(d, 'ppn', 'PPN (%)'), uang(d, 'ongkir', 'Ongkos kirim (Rp)'), uang(d, 'dp', 'Sudah dibayar (Rp)'), kol('Catatan', teks(d, 'catatan', { baris: 2, max: 240 }), 1), centang(d)],
    kuitansi: () => [...no, kol('Sudah terima dari', teks(d, 'dari', { max: 70 }), 1), uang(d, 'jumlah', 'Jumlah uang (Rp)'), kol('Kota (di depan tanggal)', teks(d, 'kota', { max: 40 })), kol('Untuk pembayaran', teks(d, 'untuk', { max: 130 }), 1), centang(d)] };
  return [...F[j](), h('button', { type: 'button', class: 'tb2 lebar', onclick: () => { S.dok[j] = { ...dokBaru(j, (d.urut || 1) + 1), kota: d.kota, catatan: d.catatan, ppn: d.ppn }; simpan(); gambarUlang(); kabar(`${JENIS[j].nama} baru siap diisi, nomornya sudah lanjut.`); } }, ik('tambah'), `${JENIS[j].nama} berikutnya`)]; }
function formDesain() { const w = warnaDari(S), daftar = [tema(S.tema).c, ...WARNA].filter((x, i, l) => l.findIndex((y) => y.join() === x.join()) === i), atur = (x) => { S.warna = x; berubah(); gambarPanel(); };
  return [h('fieldset', { class: 'wr lebar' }, h('legend', {}, 'Warna'), daftar.map((x) => h('button', { type: 'button', 'aria-label': `Warna ${x.join(' dan ')}`, 'aria-pressed': String(x.join() === w.join()), style: `--p:${x[0]};--q:${x[1]}`, onclick: () => atur(x) }))), ...['Warna utama', 'Warna kedua'].map((l, i) => { const e = h('input', { type: 'color', value: w[i], oninput: () => { const x = [...warnaDari(S)]; x[i] = e.value; S.warna = x; berubah(); } }); return kol(l, e); }),
    h('div', { class: 'ds lebar' }, h('b', {}, 'Desain'), h('ul', {}, TEMA.map((t) => h('li', {}, h('button', { type: 'button', 'aria-pressed': String(S.tema === t.id), onclick: () => { S.tema = t.id; S.warna = null; berubah(); gambarPanel(); } }, bingkai(susun({ ...S, tema: t.id, warna: null }, 'pamer', ukur)[0]), t.nama)))))]; }

/* ---------- layar edit ---------- */
let jeda; const berubah = () => { clearTimeout(jeda); jeda = setTimeout(() => { simpan(); gambarHasil(); }, 140); };
function gambarHasil() { const w = $('#hasil'); if (!w) return; const hal = susun(S, 'sunting', ukur), samar = hal.some((x) => x.querySelector('.gh')); w.replaceChildren(...hal.map(bingkai)); $('#samar').hidden = !samar; }
function gambarPanel() { const p = $('#panel'); if (!p) return; p.replaceChildren(...{ usaha: formUsaha, isi: formIsi, desain: formDesain }[tab]().filter(Boolean)); document.querySelectorAll('.tab button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.t === tab))); }
const namaBerkas = () => `${JENIS[S.jenis].nama} ${S.usaha.nama || ''} ${S.dok[S.jenis].nomor || ''}`.replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
const unduh = (b, n) => { const u = URL.createObjectURL(b), a = h('a', { href: u, download: n }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 3e4); };
async function kerja(tombol, fn) { if (document.body.dataset.sibuk) return; if (!S.usaha.nama) { tab = 'usaha'; gambarUlang(); scrollTo(0, 0); kabar('Isi dulu nama usahanya, supaya kopnya tidak kosong.'); return; } document.body.dataset.sibuk = 1; tombol.classList.add('jalan'); try { await fn(); } catch (e) { if (e?.name !== 'AbortError') { console.error(e); kabar('Gagal membuat berkas. Coba sekali lagi, atau pakai tombol Cetak.'); } } finally { delete document.body.dataset.sibuk; tombol.classList.remove('jalan'); } }
const jadi = () => susun(S, 'jadi', ukur);
const AKSI = {
  bagi: async () => { const b = await pdf(S, jadi()), f = new File([b], `${namaBerkas()}.pdf`, { type: 'application/pdf' }); if (navigator.canShare?.({ files: [f] })) { try { await navigator.share({ files: [f], title: namaBerkas() }); return; } catch (e) { if (e.name === 'AbortError') return; } } unduh(b, f.name); kabar('PDF sudah diunduh. Lampirkan berkasnya di WhatsApp.'); },
  pdf: async () => { unduh(await pdf(S, jadi()), `${namaBerkas()}.pdf`); kabar('PDF sudah diunduh.'); },
  gambar: async () => { const r = await gambar(S, jadi()); r.forEach((b, i) => unduh(b, `${namaBerkas()}${r.length > 1 ? ` ${i + 1}` : ''}.jpg`)); kabar('Gambar sudah diunduh.'); },
  word: async () => {
    const d = S.dok.surat, K = susun({ ...S, dok: { ...S.dok, surat: {} } }, 'jadi', ukur)[0]; ukur.replaceChildren(K); const p = K.getBoundingClientRect(), i = K.querySelector('.isi').getBoundingClientRect(), tepi = { atas: i.top - p.top + 28, bawah: p.bottom - i.bottom, kiri: i.left - p.left, kanan: p.right - i.right }; ukur.replaceChildren(); K.querySelector('.isi').replaceChildren();
    const { tgl } = await import('./hitung.js'), t = [], tg = [d.kota, tgl(d.tanggal)].filter(Boolean).join(', '); if (d.isi || d.kepada) { t.push({ t: `Nomor\t: ${d.nomor || ''}\t${tg}`, rapat: 1 }); if (d.lampiran) t.push({ t: `Lampiran\t: ${d.lampiran}`, rapat: 1 }); if (d.perihal) t.push({ t: `Perihal\t: ${d.perihal}`, rapat: 1 }); t.push({ t: '' }); if (d.kepada) t.push({ t: `Kepada Yth.\n${d.kepada}` }); String(d.isi || '').split(/\n\s*\n/).filter((x) => x.trim()).forEach((x) => t.push({ t: x.trim() })); if (d.isi) t.push({ ttd: 1, t: `Hormat kami,\n\n\n\n${S.usaha.ttdNama || ''}\n${S.usaha.ttdJabatan || ''}` }); }
    unduh(await word(S, K, tepi, t), `${namaBerkas()}.docx`); kabar('Berkas Word sudah diunduh. Kopnya ada di latar, tinggal ketik suratnya.'); },
  cetak: async () => cetak(S, jadi()), hemat: async () => cetak(S, jadi(), true),
};
function edit() {
  const J = JENIS[S.jenis], t = (k, ikon, label, utama) => h('button', { type: 'button', class: utama ? 'ut' : 'tb2', 'data-a': k, onclick: (e) => kerja(e.currentTarget, AKSI[k]) }, ik(ikon), label);
  const m = h('main', { class: 'ed' }, h('section', { class: 'fm' }, pilihJenis(), h('div', { class: 'tab', role: 'group', 'aria-label': 'Bagian isian' }, [['usaha', 'Data usaha'], ['isi', `Isi ${J.nama.toLowerCase()}`], ['desain', 'Desain & warna']].map(([k, l]) => h('button', { type: 'button', 'data-t': k, onclick: () => { tab = k; gambarPanel(); } }, l))), h('div', { id: 'panel' })),
    h('section', { class: 'hs' }, h('div', { class: 'ak' }, t('bagi', 'wa', 'Kirim PDF ke WA', 1), t('pdf', 'pdf', 'Unduh PDF'), S.jenis === 'surat' && t('word', 'word', 'Unduh Word'), t('gambar', 'gambar', 'Unduh gambar'), t('cetak', 'cetak', `Cetak ${J.kertas}`), J.isi && t('hemat', 'cetak', `Cetak A4 isi ${J.isi}`)), h('p', { id: 'samar', hidden: true }, S.jenis === 'surat' ? 'Tulisan samar hanya contoh dan tidak ikut tercetak. Kalau isinya kosong, hasilnya kop surat saja.' : 'Tulisan samar hanya contoh dan tidak ikut tercetak. Kolom yang kosong jadi garis untuk ditulis tangan.'), h('div', { id: 'hasil', class: `hsl hsl-${S.jenis}` })),
    h('button', { type: 'button', class: 'ut ap', onclick: (e) => { const l = m.classList.toggle('lihat'); e.currentTarget.replaceChildren(ik(l ? 'kembali' : 'lihat'), l ? 'Kembali mengisi' : 'Lihat hasil & kirim'); scrollTo(0, 0); } }, ik('lihat'), 'Lihat hasil & kirim'));
  return m;
}
function gambarUlang() { amati.disconnect(); app.replaceChildren(atas(), layar === 'galeri' ? galeri() : edit()); if (layar === 'edit') { gambarPanel(); gambarHasil(); } }
// huruf harus siap dulu, karena pindah halaman dihitung dari ukuran tulisan
await Promise.all(['400 14px Albert', '600 14px Albert', '800 14px Albert', '500 14px Zilla', '700 14px Zilla', '400 14px LoraQ', '600 14px LoraQ', '500 14px Barlow', '700 14px Barlow'].map((f) => document.fonts.load(f))).catch(() => {});
gambarUlang();
