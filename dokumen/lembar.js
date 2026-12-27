// Menyusun data jadi lembar dokumen (elemen HTML seukuran kertas), termasuk pindah halaman otomatis.
import { JENIS, CONTOH, CONTOH_ISI, tema } from './data.js';
import { angka, ribu, rp, terbilang, total, tgl, nomor, hariIni, tambahHari } from './hitung.js';
import { hias, lambang } from './hias.js';

export const h = (tag, attr = {}, ...anak) => { const e = document.createElement(tag); for (const [k, v] of Object.entries(attr)) { if (v == null || v === false) continue; if (k.startsWith('on')) e[k.toLowerCase()] = v; else if (k === 'html') e.innerHTML = v; else e.setAttribute(k, v === true ? '' : v); } e.append(...anak.flat(3).filter((x) => x != null && x !== false)); return e; };
const HEX = /^#[0-9a-f]{6}$/i;
const terang = (hex) => { const [r, g, b] = [1, 3, 5].map((i) => { const v = parseInt(hex.slice(i, i + 2), 16) / 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }); return .2126 * r + .7152 * g + .0722 * b; };
export const warnaDari = (S) => { const t = tema(S.tema), w = Array.isArray(S.warna) && S.warna.every((x) => HEX.test(x)) ? S.warna : t.c; return w; };
const inisial = (n) => n.replace(/\b(PT|CV|UD|TB|Toko|Yayasan|Bengkel)\b\.?/gi, '').trim().split(/\s+/).slice(0, 2).map((x) => x[0] || '').join('').toUpperCase() || 'Q';

/* mode: 'pamer' contoh tampil penuh (galeri) · 'sunting' contoh tampil samar · 'jadi' hanya isi asli (cetak/unduh) */
export function susun(S, mode, ukur) {
  const J = JENIS[S.jenis], T = tema(S.tema), [a, b] = warnaDari(S), [cu, ci] = CONTOH[T.id], u = S.usaha, d = S.dok[S.jenis], ck = CONTOH_ISI[S.jenis], pendek = S.jenis === 'kuitansi', iso = d.tanggal || (mode === 'jadi' ? '' : hariIni());
  const pilih = (v, c, ubah = (x) => x) => { v = String(v ?? '').trim(); if (v) return ubah(v); if (mode === 'jadi' || !c) return null; return mode === 'pamer' ? ubah(c) : h('span', { class: 'gh' }, ubah(c)); };
  const U = (k) => pilih(u[k], cu[k]), D = (k) => pilih(d[k], ck[k]), titik = (v, kelas = '') => v ?? h('span', { class: `titik ${kelas}` });
  const items = d.items?.filter((i) => i.nama || angka(i.harga)) || [], pakaiContoh = !items.length && mode !== 'jadi', baris = pakaiContoh ? ci : items, samar = pakaiContoh && mode === 'sunting';

  /* ---------- bagian kepala dan kaki ---------- */
  const nama = u.nama || (mode === 'jadi' ? '' : cu.nama), adaKaki = T.kontak === 'kaki' && !pendek;
  const logo = () => u.logo ? h('img', { class: 'logo', src: u.logo, alt: '' }) : nama ? h('i', { class: `logo buatan${u.nama ? '' : samarKelas()}`, html: lambang(T.logo, inisial(nama).replace(/[^\p{L}\p{N}]/gu, ''), T.kop === 'blok' ? '#ffffff' : T.kop === 'samping' ? b : a, T.kop === 'blok' ? a : b, T.kop === 'blok' || T.kop === 'samping' ? a : tintaDi(a)) }) : null;
  const samarKelas = () => mode === 'sunting' ? ' gh' : '';
  const kontak = () => ['alamat', 'telp', 'email', 'web'].map((k) => { const v = U(k); return v && h('span', { class: `k-${k}` }, v); });
  const kepala = () => { const el = h('header', { class: `kop kop-${pendek && T.kop === 'tengah' ? 'kiri' : T.kop}` }, logo(), h('div', { class: 'kop-t' }, h('strong', {}, U('nama')), h('em', {}, U('bidang')), adaKaki ? null : h('p', { class: 'kontak' }, kontak()))); return el; };
  const kaki = () => adaKaki ? h('footer', { class: 'kaki kontak' }, kontak()) : null;
  const ttd = (label, kosong) => h('div', { class: 'ttd' }, h('span', {}, label), h('i', { class: 'ruang' }), kosong ? h('b', {}, '(', h('span', { class: 'titik' }), ')') : [h('b', {}, titik(U('ttdNama'))), h('small', {}, U('ttdJabatan'))]);

  /* ---------- isi ---------- */
  const meta = (...r) => h('dl', { class: 'meta' }, r.filter(Boolean).map(([k, v]) => h('div', {}, h('dt', {}, k), h('dd', {}, titik(v)))));
  const noDok = pilih(d.nomor, iso && nomor(S.jenis, 1, iso)), tanggal = pilih(tgl(d.tanggal), iso && tgl(iso));
  const kepadaBlok = (label) => h('div', { class: 'ke' }, h('small', {}, label), h('b', {}, titik(D('kepada'), 'lebar')), S.jenis === 'invoice' && h('span', { class: 'baris' }, D('alamatKe')));
  const judul = { surat: () => null, nota: () => h('section', { class: 'judul' }, h('h2', {}, 'Nota'), meta(['No.', noDok], ['Tanggal', tanggal])), invoice: () => h('section', { class: 'judul' }, h('h2', {}, 'Invoice'), meta(['No.', noDok], ['Tanggal', tanggal], (d.tempo || mode !== 'jadi') && ['Jatuh tempo', pilih(tgl(d.tempo), iso && tgl(tambahHari(iso, 14)))])), kuitansi: () => null }[S.jenis];
  const pembuka = { surat: () => h('div', { class: 'awal' }, h('div', { class: 'awal-b' }, noDok || d.lampiran || d.perihal || mode !== 'jadi' ? meta(...[['Nomor', noDok], ['Lampiran', D('lampiran')], ['Perihal', D('perihal')]].filter(([, v]) => v)) : h('span'), h('span', { class: 'tg' }, d.kota ? `${d.kota}, ` : '', tanggal)), D('kepada') && h('p', { class: 'baris ke-s' }, 'Kepada Yth.\n', D('kepada'))), nota: () => kepadaBlok('Kepada Yth.'), invoice: () => kepadaBlok('Ditagihkan kepada'), kuitansi: () => null }[S.jenis];

  // potongan yang boleh pindah halaman: baris tabel, atau paragraf surat
  const kolom = S.jenis === 'nota' ? ['No', 'Nama barang', 'Banyak', 'Harga', 'Jumlah'] : ['No', 'Keterangan', 'Jumlah', 'Harga satuan', 'Total'];
  const barisT = (i, n) => h('tr', { class: samar ? 'gh' : null }, h('td', {}, n + 1), h('td', {}, i.nama), h('td', {}, angka(i.qty) ? `${String(i.qty).replace('.', ',')} ${i.satuan || ''}` : ''), h('td', {}, angka(i.harga) ? ribu(angka(i.harga)) : ''), h('td', {}, angka(i.harga) ? ribu(Math.round(angka(i.qty) * angka(i.harga))) : ''));
  const kosongT = () => h('tr', { class: 'kosong' }, h('td', {}, '\u00a0'), h('td'), h('td'), h('td'), h('td'));
  const minimal = S.jenis === 'nota' ? 10 : baris.length ? 0 : 9;
  const t = total(d, baris), adaAngka = baris.some((i) => angka(i.harga));
  const jumlahan = () => { const r = [[t.diskon || t.pajak || t.ongkir ? 'Subtotal' : null, t.sub], [t.diskon ? `Diskon ${d.diskon}%` : null, -t.diskon], [t.pajak ? `PPN ${d.ppn}%` : null, t.pajak], [t.ongkir ? 'Ongkos kirim' : null, t.ongkir]].filter(([k]) => k); const n = (v) => adaAngka ? (v < 0 ? `- ${rp(-v)}` : rp(v)) : h('span', { class: 'titik' });
    return h('div', { class: `jml${samar ? ' gh' : ''}${adaAngka ? '' : ' tulis'}` }, r.map(([k, v]) => h('p', {}, h('span', {}, k), h('span', {}, n(v)))), h('p', { class: 'tot' }, h('span', {}, 'Total'), h('span', {}, n(t.semua))), t.dp ? [h('p', {}, h('span', {}, 'Sudah dibayar'), h('span', {}, `- ${rp(t.dp)}`)), h('p', { class: 'sisa' }, h('span', {}, 'Sisa'), h('span', {}, rp(t.sisa)))] : null); };
  const cap = () => d.lunas ? h('b', { class: 'cap' }, 'LUNAS') : null;
  const penutup = {
    surat: () => d.isi || mode !== 'jadi' ? h('div', { class: 'akhir' }, h('i'), ttd('Hormat kami,')) : h('i'),
    nota: () => h('div', { class: 'tutup' }, h('div', { class: 'bawah' }, h('p', { class: 'cat baris' }, d.catatan || 'Barang yang sudah dibeli tidak dapat ditukar atau dikembalikan.'), jumlahan()), h('div', { class: 'duattd' }, ttd('Tanda terima,', true), cap() || h('i'), ttd('Hormat kami,'))),
    invoice: () => h('div', { class: 'tutup' }, h('div', { class: 'bawah' }, h('div', { class: 'kiri' }, adaAngka && h('p', { class: `terb${samar ? ' gh' : ''}` }, h('small', {}, 'Terbilang'), terbilang(t.dp ? t.sisa : t.semua)), U('bank') && h('p', { class: 'bank baris' }, h('small', {}, 'Pembayaran ke'), U('bank')), d.catatan && h('p', { class: 'cat baris' }, h('small', {}, 'Catatan'), d.catatan)), jumlahan()), h('div', { class: 'duattd' }, h('i'), cap() || h('i'), ttd('Hormat kami,'))),
  }[S.jenis];
  const uangK = angka(d.jumlah) || (mode === 'jadi' ? 0 : ck.jumlah), ghK = !angka(d.jumlah) && mode === 'sunting' ? 'gh' : null;
  const isiKuitansi = () => h('div', { class: 'kw' }, h('div', { class: 'kw-a' }, h('h2', {}, 'Kuitansi'), h('span', {}, 'No. ', titik(noDok))), h('dl', {}, [['Sudah terima dari', D('dari')], ['Uang sejumlah', uangK ? h('span', { class: `sejumlah ${ghK || ''}` }, terbilang(uangK)) : null], ['Untuk pembayaran', D('untuk')]].map(([k, v]) => h('div', {}, h('dt', {}, k), h('dd', {}, titik(v, 'lebar'))))), h('div', { class: 'kw-b' }, h('b', { class: `uang ${ghK || ''}` }, uangK ? rp(uangK) : ['Rp ', h('span', { class: 'titik' })]), cap() || h('i'), ttd([d.kota ? `${d.kota}, ` : '', titik(tanggal)])));

  /* ---------- halaman ---------- */
  const semuaUnit = S.jenis === 'surat' ? String(d.isi || (mode === 'jadi' ? '' : ck.isi)).trim().split(/\n\s*\n/).filter(Boolean) : baris;
  function halaman(unit, dari, akhir, ke) {
    const badan = h('div', { class: 'isi' });
    if (pendek) badan.append(isiKuitansi());
    else {
      if (ke === 0) badan.append(...[pembuka()].filter(Boolean));
      if (S.jenis === 'surat') badan.append(h('div', { class: `teks${!d.isi && mode === 'sunting' ? ' gh' : ''}` }, unit.map((x) => h('p', { class: 'baris' }, x))));
      else { const tb = unit.map((x, i) => barisT(x, dari + i)); if (akhir) while (tb.length + (ke ? dari : 0) < minimal) tb.push(kosongT()); if (tb.length) badan.append(h('table', { class: `tb tb-${T.tabel}` }, h('thead', {}, h('tr', {}, kolom.map((k) => h('th', {}, k)))), h('tbody', {}, tb))); }
      if (akhir) badan.append(penutup()); else badan.append(h('p', { class: 'lanjut' }, 'Bersambung ke halaman berikutnya'));
    }
    const [at, kn, bw, kr] = T.pad, s = J.s, k = pendek ? .62 : 1;
    return h('article', { class: `hal t-${T.id} kk-${T.kaki || 'kanan'} j-${S.jenis} f-${T.font}`, style: `width:${J.w}px;height:${J.h}px;--a:${a};--b:${b};--tinta:${tintaDi(a)};--s:${s};--at:${at * s * k}px;--kn:${kn * s}px;--bw:${bw * s * (pendek ? .58 : 1)}px;--kr:${kr * s}px` }, h('div', { class: 'hias', html: hias(T.id, J.w, J.h, s * (pendek && T.kop !== 'samping' ? .8 : 1), a, b) }), h('div', { class: 'badan' }, kepala(), ke === 0 ? judul() : null, badan), kaki());
  }
  const muat = (hal) => { ukur.replaceChildren(hal); const e = hal.querySelector('.isi'); return e.scrollHeight <= e.clientHeight + 1; };
  const hasil = []; let sisa = [...semuaUnit], n = 0;
  for (let ke = 0; ke < 40; ke++) {
    let hal = halaman(sisa, n, true, ke); if (pendek || muat(hal)) { hasil.push(hal); break; }
    let isi = Math.max(1, sisa.length - 1); while (isi > 1 && !muat(hal = halaman(sisa.slice(0, isi), n, false, ke))) isi--;
    if (isi === 1 && !muat(hal = halaman(sisa.slice(0, 1), n, false, ke)) && S.jenis === 'surat' && sisa[0].includes(' ')) {   // satu paragraf lebih panjang dari halaman: potong di antara kata
      const kata = sisa[0].split(' '); let lo = 1, hi = kata.length - 1; while (lo < hi) { const m = Math.ceil((lo + hi) / 2); if (muat(halaman([kata.slice(0, m).join(' ')], n, false, ke))) lo = m; else hi = m - 1; }
      sisa = [kata.slice(0, lo).join(' '), kata.slice(lo).join(' '), ...sisa.slice(1)]; hal = halaman(sisa.slice(0, 1), n, false, ke);
    }
    hasil.push(hal); sisa = sisa.slice(isi); n += isi;
    if (!sisa.length && S.jenis === 'surat' && isi === semuaUnit.length) { /* tinggal tanda tangan */ }
  }
  ukur.replaceChildren(); if (hasil.length > 1) hasil.forEach((x, i) => x.append(h('span', { class: 'no-hal' }, `${i + 1} / ${hasil.length}`)));
  return hasil;
}
export const tintaDi = (hex) => terang(hex) > .4 ? '#1c1c1e' : '#ffffff';
