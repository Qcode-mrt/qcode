// Hitung harga cetak lalu jadikan pesanan: DP, sisa bayar, tanggal ambil. Semua tersimpan di browser ini.
import { $, angka, baca, cadangan, h, hariIni, isian, kabar, lembar, ribu, ringkasan, rp, tgl, tulis, tutup, unduh, wa } from '../umum/umum.js';
import { hitung, JUMLAH, KERTAS, M, muatKertas, UMUM } from './harga.js';

const KH = 'qcode-harga', KP = 'qcode.pesanan', STATUS = { antre: ['Antre', '#8a5a00'], kerja: ['Dikerjakan', '#00729a'], siap: ['Siap diambil', '#c4005f'], selesai: ['Selesai', '#1f7a46'] }, URUT = Object.keys(STATUS);
const sah = (p) => p && typeof p.nama === 'string' && typeof p.barang === 'string' && Number.isFinite(p.total) && Array.isArray(p.bayar) && STATUS[p.status];
let H = baca(KH, {}), P = baca(KP, []); if (!Array.isArray(P)) P = []; P = P.filter(sah); if (!H || typeof H !== 'object') H = {}; if (!M[H.mode]) H.mode = 'lembar';
let tab = 'hitung', saring = 'jalan', cari = '';
const simpanP = () => { tulis(KP, P); gambar(); };
const dibayar = (p) => p.bayar.reduce((a, b) => a + b.n, 0), sisa = (p) => Math.max(0, p.total - dibayar(p));

/* ---------- hitung ---------- */
const punya = (k, d) => H[H.mode]?.[k] ?? d, catat = (k, v) => { (H[H.mode] ||= {})[k] = v; tulis(KH, H); };
function nilai(jumlah) {
  const v = {}; for (const [k, , d] of [...M[H.mode].isian, ...UMUM]) v[k] = angka(punya(k, d)); v.jumlah = jumlah ?? angka(punya('jumlah', JUMLAH[H.mode]));
  if (H.mode === 'lembar') { const m = potongan(); v.muat = punya('caraMuat', 'ukuran') === 'sendiri' ? angka(punya('muat', 10)) : m.n; } return v;
}
const potongan = () => muatKertas(angka(punya('p', '9')) * 10, angka(punya('l', '5,5')) * 10, KERTAS[punya('jkertas')] ? punya('jkertas') : 'a3p');
function gambarPotong(m) {
  const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), k = (x, y, w, t, f) => { const r = document.createElementNS(s.namespaceURI, 'rect'); for (const [a, b] of Object.entries({ x, y, width: w, height: t, fill: f, stroke: '#1c1c1e', 'stroke-width': m.W / 220 })) r.setAttribute(a, b); s.append(r); };
  s.setAttribute('viewBox', `-2 -2 ${m.W + 4} ${m.H + 4}`); s.setAttribute('aria-hidden', 'true'); k(0, 0, m.W, m.H, '#f4f5f1'); const w = ['#00a3d9', '#d6006c', '#ffd400'];
  if (m.n <= 400) for (let b = 0; b < m.baris; b++) for (let c = 0; c < m.kolom; c++) k(m.tepi + c * (m.a + m.sela), m.tepi + b * (m.b + m.sela), m.a, m.b, w[(b + c) % 3]); return s;
}
function halHitung() {
  const struk = h('section', { class: 'struk', 'aria-label': 'Hasil hitungan', 'aria-live': 'polite' }), pot = h('div', { class: 'pot' });
  const angkaIsi = (k, label, d, ket) => isian(label, { inputmode: 'decimal', nilai: punya(k, d), oninput: (e) => { catat(k, e.target.value); lukis(); } }, ket), pilihIsi = (k, label, daftar, d) => isian(label, { daftar, nilai: punya(k, d), onchange: (e) => { catat(k, e.target.value); gambar(); } });
  const lukis = () => {
    const v = nilai(), sendiri = punya('caraMuat', 'ukuran') === 'sendiri'; if (H.mode === 'lembar' && !sendiri) { const m = potongan(); pot.replaceChildren(...(m.n ? [gambarPotong(m), h('div', {}, h('b', {}, `${m.n} potong per lembar`), h('span', { class: 'nt' }, `${m.kolom} ke samping, ${m.baris} ke bawah. Tepi 5 mm, jarak potong 2 mm.`))] : [h('p', {}, 'Ukurannya tidak muat di kertas itu. Pilih kertas yang lebih besar.')])); }
    if (H.mode === 'lembar' && !v.muat) { ringkasan('Ukuran belum muat', struk); return struk.replaceChildren(h('p', {}, 'Isi ukuran yang muat di kertasnya dulu.')); }
    const r = hitung(H.mode, v), n0 = r.j, tingkat = [...new Set([...(H.mode === 'meter' ? [1, 2, 5, 10] : [12, 50, 100, 500]), n0])].sort((a, b) => a - b);
    ringkasan(`${rp(r.satuan)} per buah`, struk);
    const barang = H.mode === 'lembar' && !sendiri ? `${M.lembar.nama} ${punya('p', '9')} × ${punya('l', '5,5')} cm` : H.mode === 'meter' ? `Spanduk ${punya('panjang', 3)} × ${punya('lebar', 1)} meter` : M[H.mode].nama;
    struk.replaceChildren(h('p', {}, 'Harga jual per buah'), h('p', { class: 'hg' }, rp(r.satuan)), h('dl', {}, r.rinci.map(([a, b]) => h('div', {}, h('dt', {}, a), h('dd', {}, rp(b)))), h('div', { class: 'jm' }, h('dt', {}, 'Modal'), h('dd', {}, rp(r.modal)))), h('dl', {}, h('div', { class: 'jm' }, h('dt', {}, `Total ${ribu(r.j)} buah`), h('dd', {}, rp(r.total))), h('div', {}, h('dt', {}, 'Untung'), h('dd', {}, rp(r.untung))), h('div', {}, h('dt', {}, 'Bahan'), h('dd', {}, r.ket))),
      h('h3', {}, 'Kalau pesan segini'), h('table', {}, h('thead', {}, h('tr', {}, ['Jumlah', 'Per buah', 'Total'].map((x) => h('th', {}, x)))), h('tbody', {}, tingkat.map((n) => { const z = hitung(H.mode, { ...v, jumlah: n }); return h('tr', { class: n === n0 ? 'ini' : null }, h('td', {}, ribu(n)), h('td', {}, rp(z.satuan)), h('td', {}, rp(z.total))); }))),
      h('div', { class: 'tb' }, h('button', { type: 'button', class: 'ut', onclick: () => formPesanan(null, { barang, jumlah: r.j, total: r.total, modal: r.modal }) }, 'Jadikan pesanan'), h('button', { type: 'button', onclick: () => wa(`*Penawaran*\n${barang}\nJumlah: ${ribu(r.j)}\nHarga: ${rp(r.satuan)} per buah\nTotal: ${rp(r.total)}\n\nDikerjakan setelah DP 50% (${rp(r.total / 2)}).`) }, 'Kirim ke WA')));
  };
  const mode = isian('Yang dicetak', { daftar: Object.entries(M).map(([k, v]) => [k, v.nama]), nilai: H.mode, onchange: (e) => { H.mode = e.target.value; tulis(KH, H); gambar(); } }); mode.classList.add('pj');
  const ukuran = H.mode !== 'lembar' ? [] : [pilihIsi('caraMuat', 'Isi per lembar', [['ukuran', 'Hitung dari ukuran'], ['sendiri', 'Isi sendiri']], 'ukuran'), ...(punya('caraMuat', 'ukuran') === 'sendiri' ? [angkaIsi('muat', 'Jadi berapa per lembar', 10)] : [pilihIsi('jkertas', 'Kertas', Object.entries(KERTAS).map(([k, v]) => [k, v[0]]), 'a3p'), angkaIsi('p', 'Panjang jadi (cm)', '9'), angkaIsi('l', 'Lebar jadi (cm)', '5,5'), pot])];
  const el = h('div', { class: 'kl' }, h('section', { class: 'fm' }, mode, angkaIsi('jumlah', 'Jumlah pesanan', JUMLAH[H.mode]), ...ukuran, h('h2', {}, 'Harga di tempatmu'), M[H.mode].isian.map(([k, l, d]) => angkaIsi(k, l, d)), UMUM.map(([k, l, d]) => angkaIsi(k, l, d)), h('p', { class: 'nt pj' }, 'Angka awalnya cuma contoh. Ganti dengan harga kertas dan ongkos cetak di tempatmu, nanti tersimpan sendiri.')), struk);
  lukis(); return el;
}

/* ---------- pesanan ---------- */
function formPesanan(p, awal = {}) {
  const a = p || awal, nama = isian('Nama pemesan', { nilai: a.nama, maxlength: 60 }), no = isian('Nomor WA', { nilai: a.wa, inputmode: 'tel', placeholder: '08…' }), barang = isian('Pesanannya', { nilai: a.barang, maxlength: 120, placeholder: 'Contoh: Undangan hitam emas' }), jml = isian('Jumlah', { nilai: a.jumlah ? ribu(a.jumlah) : '', inputmode: 'numeric' }), total = isian('Total harga', { nilai: a.total ? ribu(a.total) : '', inputmode: 'numeric' }), dp = isian('DP dibayar', { inputmode: 'numeric', placeholder: '0' }), ambil = isian('Diambil tanggal', { nilai: a.ambil }), ket = isian('Catatan', { baris: true, nilai: a.ket, maxlength: 300 }); ambil.isi.type = 'date';
  const jadi = () => {
    if (!nama.isi.value.trim()) { nama.isi.focus(); return kabar('Nama pemesannya belum diisi.'); } if (!barang.isi.value.trim()) { barang.isi.focus(); return kabar('Pesanannya belum diisi.'); } const t = angka(total.isi.value); if (!t) { total.isi.focus(); return kabar('Total harganya belum diisi.'); }
    const d = p ? 0 : angka(dp.isi.value), b = { ...(p || { id: crypto.randomUUID(), no: Math.max(0, ...P.map((x) => x.no || 0)) + 1, dibuat: hariIni(), status: 'antre', bayar: d ? [{ t: hariIni(), n: d }] : [], modal: awal.modal || 0 }), nama: nama.isi.value.trim(), wa: no.isi.value.trim(), barang: barang.isi.value.trim(), jumlah: angka(jml.isi.value), total: t, ambil: ambil.isi.value, ket: ket.isi.value.trim() };
    P = p ? P.map((x) => (x === p ? b : x)) : [...P, b]; tutup(); tab = 'pesanan'; saring = 'jalan'; simpanP(); kabar(p ? 'Tersimpan.' : `Pesanan nomor ${b.no} dicatat.`);
  };
  lembar(p ? `Pesanan nomor ${p.no}` : 'Pesanan baru', nama, no, barang, h('div', { class: 'dua' }, jml, total), h('div', { class: 'dua' }, p ? null : dp, ambil), ket, h('div', { class: 'tb' }, p ? h('button', { type: 'button', class: 'hps', onclick: () => { const lama = P; P = P.filter((x) => x !== p); tutup(); simpanP(); kabar('Pesanan dihapus.', () => { P = lama; simpanP(); }); } }, 'Hapus') : null, h('button', { type: 'button', onclick: tutup }, 'Batal'), h('button', { type: 'button', class: 'ut', onclick: jadi }, 'Simpan'))); nama.isi.focus();
}
function formBayar(p) {
  const n = isian('Uang diterima', { nilai: ribu(sisa(p)), inputmode: 'numeric' }, `Sisa ${rp(sisa(p))}`);
  lembar(`Bayar, ${p.nama}`, n, p.bayar.length ? h('p', {}, `Sudah masuk: ${p.bayar.map((b) => `${tgl(b.t)} ${rp(b.n)}`).join(', ')}`) : null, h('div', { class: 'tb' }, h('button', { type: 'button', onclick: tutup }, 'Batal'), h('button', { type: 'button', class: 'ut', onclick: () => { const u = angka(n.isi.value); if (!u) return n.isi.focus(); if (u > sisa(p)) return kabar('Uangnya lebih dari sisa tagihan. Isi sesuai sisanya.'); const lama = p.bayar; p.bayar = [...lama, { t: hariIni(), n: u }]; tutup(); simpanP(); kabar(sisa(p) ? `Masih sisa ${rp(sisa(p))}.` : 'Lunas.', () => { p.bayar = lama; simpanP(); }); } }, 'Simpan'))); n.isi.select();
}
const teksWa = (p) => `Halo ${p.nama}, pesanan *${p.barang}*${p.jumlah ? ` (${ribu(p.jumlah)} buah)` : ''} ${{ antre: 'sudah kami catat', kerja: 'sedang dikerjakan', siap: 'sudah siap diambil', selesai: 'sudah selesai' }[p.status]}.\n\nTotal: ${rp(p.total)}\nSudah dibayar: ${rp(dibayar(p))}\n${sisa(p) ? `Sisa: ${rp(sisa(p))}` : 'Lunas'}${p.ambil && p.status !== 'selesai' ? `\nDiambil: ${tgl(p.ambil, { weekday: 'long', day: 'numeric', month: 'long' })}` : ''}\n\nTerima kasih.`;
function kartu(p) {
  const s = sisa(p), i = URUT.indexOf(p.status), telat = p.ambil && p.ambil < hariIni() && p.status !== 'selesai', lanjut = ['Mulai kerjakan', 'Sudah jadi', 'Sudah diambil'][i];
  return h('article', { class: 'ko', style: `--w:${STATUS[p.status][1]}` }, h('header', {}, h('h3', {}, p.nama), h('span', {}, STATUS[p.status][0])), h('p', {}, `${p.barang}${p.jumlah ? `, ${ribu(p.jumlah)} buah` : ''}`), p.ambil ? h('p', { class: telat ? 'lw' : null }, telat ? `Harusnya diambil ${tgl(p.ambil)}` : `Diambil ${tgl(p.ambil)}`) : null, p.ket ? h('p', {}, p.ket) : null, h('div', { class: 'by' }, h('i', { style: `width:${Math.min(100, dibayar(p) / p.total * 100)}%` })), h('p', { class: 'ss' }, s ? `Sisa ${rp(s)} dari ${rp(p.total)}` : `Lunas ${rp(p.total)}`),
    h('div', { class: 'tb' }, lanjut ? h('button', { type: 'button', class: 'ut', onclick: () => { const lama = p.status; p.status = URUT[i + 1]; simpanP(); kabar(p.status === 'selesai' && sisa(p) ? `Selesai, tapi masih sisa ${rp(sisa(p))}.` : `Jadi ${STATUS[p.status][0].toLowerCase()}.`, () => { p.status = lama; simpanP(); }); } }, lanjut) : null, s ? h('button', { type: 'button', onclick: () => formBayar(p) }, 'Bayar') : null, h('button', { type: 'button', onclick: () => wa(teksWa(p), p.wa || '') }, 'WA'), h('button', { type: 'button', onclick: () => formPesanan(p) }, 'Ubah')));
}
function halPesanan() {
  if (!P.length) return h('section', { class: 'ksg' }, h('h2', {}, 'Belum ada pesanan'), h('p', {}, 'Hitung harganya dulu lalu pilih Jadikan pesanan, atau catat langsung.'), h('button', { type: 'button', class: 'tmb ut', onclick: () => formPesanan() }, 'Catat pesanan'));
  const bulan = hariIni().slice(0, 7), ini = P.filter((p) => (p.dibuat || '').startsWith(bulan)), cocok = (p) => (saring === 'jalan' ? p.status !== 'selesai' : saring === 'utang' ? sisa(p) > 0 : saring === 'semua' || p.status === saring) && (!cari || `${p.nama} ${p.barang} ${p.no}`.toLowerCase().includes(cari)), L = P.filter(cocok).sort((a, b) => (a.ambil || '9').localeCompare(b.ambil || '9') || b.no - a.no);
  const ls = h('div', { class: 'ps' }, L.length ? L.map(kartu) : h('p', {}, 'Tidak ada yang cocok.'));
  return h('div', {}, h('div', { class: 'ang' }, [['Masuk bulan ini', rp(P.flatMap((p) => p.bayar).filter((b) => b.t.startsWith(bulan)).reduce((a, b) => a + b.n, 0))], ['Nilai pesanan bulan ini', rp(ini.reduce((a, p) => a + p.total, 0))], ['Belum dibayar', rp(P.reduce((a, p) => a + sisa(p), 0))]].map(([a, b]) => h('div', {}, h('small', {}, a), h('b', {}, b)))),
    h('div', { class: 'tb', style: 'margin-bottom:14px' }, h('button', { type: 'button', class: 'ut', onclick: () => formPesanan() }, 'Catat pesanan'), h('button', { type: 'button', onclick: excel }, 'Unduh untuk Excel'), P.length > 5 ? h('input', { type: 'search', 'aria-label': 'Cari pesanan', placeholder: 'Cari nama atau pesanan', value: cari, style: 'flex:1 1 200px', onchange: (e) => { cari = e.target.value.trim().toLowerCase(); gambar(); } }) : null),
    h('div', { class: 'sr', role: 'group', 'aria-label': 'Saring' }, [['jalan', 'Berjalan'], ['antre', 'Antre'], ['kerja', 'Dikerjakan'], ['siap', 'Siap diambil'], ['utang', 'Belum lunas'], ['selesai', 'Selesai'], ['semua', 'Semua']].map(([k, n]) => h('button', { type: 'button', 'aria-pressed': String(saring === k), onclick: () => { saring = k; gambar(); } }, n))), ls);
}
/** CSV titik koma supaya langsung rapi di Excel Indonesia. Awalan =, +, -, @ diberi kutip agar tidak dibaca sebagai rumus. */
function excel() { const sel = (x) => { let t = String(x ?? ''); if (/^[=+\-@\t]/.test(t)) t = `'${t}`; return `"${t.replace(/"/g, '""')}"`; }; unduh(`pesanan-${hariIni()}.csv`, `\ufeff${[['No', 'Tanggal', 'Nama', 'WA', 'Pesanan', 'Jumlah', 'Total', 'Dibayar', 'Sisa', 'Modal', 'Diambil', 'Status', 'Catatan'], ...P.map((p) => [p.no, p.dibuat, p.nama, p.wa ? ` ${p.wa}` : '', p.barang, p.jumlah, p.total, dibayar(p), sisa(p), Math.round(p.modal || 0), p.ambil, STATUS[p.status][0], p.ket])].map((r) => r.map(sel).join(';')).join('\r\n')}`, 'text/csv'); }

/* ---------- halaman ---------- */
function gambar() {
  if (tab !== 'hitung') ringkasan('');
  const n = P.filter((p) => p.status !== 'selesai').length; $('#atas').setAttribute('role', 'tablist'); $('#atas').replaceChildren(...[['hitung', 'Hitung harga'], ['pesanan', 'Pesanan']].map(([k, t]) => h('button', { type: 'button', role: 'tab', 'aria-selected': String(tab === k), onclick: () => { tab = k; gambar(); scrollTo(0, 0); } }, t, k === 'pesanan' && n ? h('b', {}, String(n)) : null)));
  const f = document.activeElement?.closest?.('label')?.querySelector('span')?.textContent; $('#app').replaceChildren(tab === 'hitung' ? halHitung() : halPesanan()); if (f) [...document.querySelectorAll('#app label')].find((l) => l.querySelector('span').textContent === f)?.isi?.focus();
}
$('#cad').onclick = () => cadangan('pesanan-cetak', () => ({ jenis: 'qcode-pesanan', harga: H, pesanan: P }), (d) => { if (d?.jenis !== 'qcode-pesanan' || !Array.isArray(d.pesanan)) return false; const ada = new Set(P.map((p) => p.id)); P = [...P, ...d.pesanan.filter((p) => sah(p) && !ada.has(p.id))]; if (d.harga && M[d.harga.mode]) { H = d.harga; tulis(KH, H); } simpanP(); });
if (location.hash === '#pesanan') tab = 'pesanan'; gambar();
