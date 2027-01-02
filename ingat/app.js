// Masa Berlaku: kapan dokumen, servis, dan garansi habis. Semua tersimpan di browser ini, tidak dikirim ke mana pun.
import { h } from '../ai/teks.js';

const KUNCI = 'qcode.ingat', $ = (q) => document.querySelector(q), HARI = 864e5;
const KEL = { kendaraan: 'Kendaraan', rumah: 'Rumah', pribadi: 'Pribadi', kerja: 'Tempat kerja' };
// [nama, kelompok, berulang tiap berapa bulan]. Jangkanya perkiraan umum dan bisa diubah.
const CONTOH = [
  ['Pajak STNK motor', 'kendaraan', 12], ['Pajak STNK mobil', 'kendaraan', 12], ['Ganti plat 5 tahunan', 'kendaraan', 60], ['SIM', 'kendaraan', 60], ['Ganti oli', 'kendaraan', 2], ['Servis berkala', 'kendaraan', 6],
  ['Servis AC', 'rumah', 3], ['Kontrakan', 'rumah', 12], ['Garansi barang', 'rumah', 0], ['Pajak rumah (PBB)', 'rumah', 12],
  ['Paspor', 'pribadi', 120], ['Kontrak kerja', 'pribadi', 12], ['Periksa gigi', 'pribadi', 6], ['Domain atau langganan', 'pribadi', 12],
  ['Isi ulang APAR', 'kerja', 12], ['Tera ulang timbangan', 'kerja', 12], ['Uji berkala forklift', 'kerja', 12], ['SIO operator forklift', 'kerja', 60], ['Medical check up', 'kerja', 12], ['Kontrak vendor', 'kerja', 12],
];
const INGATKAN = [[30, '30 hari sebelumnya'], [7, '7 hari sebelumnya'], [1, 'Sehari sebelumnya']];

/* ---------- data ---------- */
let data = []; try { const d = JSON.parse(localStorage.getItem(KUNCI)); if (Array.isArray(d)) data = d.filter(sah); } catch { /* kosong atau diblokir */ }
function sah(x) { return x && typeof x.nama === 'string' && /^\d{4}-\d\d-\d\d$/.test(x.tgl) && KEL[x.kel]; }
function simpan() { try { localStorage.setItem(KUNCI, JSON.stringify(data)); } catch { kabar('Penyimpanan browser penuh atau diblokir. Data belum tersimpan.'); } gambar(); }
const tanggal = (s) => { const [a, b, c] = s.split('-').map(Number); return new Date(a, b - 1, c); };
const teksTgl = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
/** Tambah bulan tanpa meloncat: 31 Januari + 1 bulan = 28/29 Februari. */
function tambahBulan(d, n) { const x = new Date(d.getFullYear(), d.getMonth() + n, 1); x.setDate(Math.min(d.getDate(), new Date(x.getFullYear(), x.getMonth() + 1, 0).getDate())); return x; }
const hariIni = () => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), d.getDate()); };
const sisa = (x) => Math.round((tanggal(x.tgl) - hariIni()) / HARI);
const indah = (s) => tanggal(s).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
const keadaan = (n) => (n < 0 ? 'lewat' : n <= 30 ? 'dekat' : 'aman');
function lama(n) { const a = Math.abs(n); return a < 60 ? [a, 'hari'] : a < 730 ? [Math.floor(a / 30.44), 'bulan'] : [Math.floor(a / 365.25), 'tahun']; }

/* ---------- tampilan ---------- */
let saring = 'semua', jam; const kabar = (t) => { const k = $('#kabar'); k.textContent = t; k.classList.add('ada'); clearTimeout(jam); jam = setTimeout(() => k.classList.remove('ada'), 3200); };
function cincin(x, n) {
  const total = x.bln ? x.bln * 30.44 : 365, p = Math.max(0, Math.min(1, n / total)), K = 2 * Math.PI * 40, [a, s] = lama(n), d = h('div', { class: 'cc' });
  d.innerHTML = `<svg viewBox="0 0 100 100" aria-hidden="true"><circle class="a" cx="50" cy="50" r="40"/><circle class="b" cx="50" cy="50" r="40" stroke-dasharray="${K}" stroke-dashoffset="${n < 0 ? 0 : K * (1 - Math.max(p, .03))}"/></svg>`;   // angka saja, bukan isian pemakai
  d.append(h('span', {}, h('b', {}, n === 0 ? '0' : String(a)), h('small', {}, n < 0 ? s : `${s} lagi`))); return d;
}
function kartu(x) {
  const n = sisa(x), k = keadaan(n);
  return h('article', { class: `kt ${k}` }, cincin(x, n), h('h3', {}, x.nama), h('div', {}, h('p', { class: 'ks' }, n < 0 ? 'Sudah lewat ' : n === 0 ? 'Habis hari ini' : '', n === 0 ? '' : indah(x.tgl)), x.ket ? h('p', {}, x.ket) : ''),
    h('div', { class: 'ak' }, x.bln ? h('button', { type: 'button', class: k === 'aman' ? '' : 'ut', onclick: () => perpanjang(x) }, 'Sudah diurus') : '', h('button', { type: 'button', onclick: () => unduhKalender([x]) }, 'Ke kalender'), h('button', { type: 'button', 'aria-label': `Ubah ${x.nama}`, onclick: () => form(x) }, 'Ubah')));
}
const pilihan = () => h('div', { class: 'ct' }, Object.entries(KEL).map(([k, nama]) => [h('h3', {}, nama), h('div', { class: 'pl' }, CONTOH.filter((c) => c[1] === k).map((c) => h('button', { type: 'button', onclick: () => form(null, c) }, c[0])))]));
function gambar() {
  const urut = [...data].sort((a, b) => a.tgl.localeCompare(b.tgl)), lewat = urut.filter((x) => sisa(x) < 0).length, dekat = urut.filter((x) => keadaan(sisa(x)) === 'dekat').length;
  $('#ringkas').textContent = !data.length ? 'Belum ada yang dicatat.' : lewat || dekat ? [lewat && `${lewat} sudah lewat`, dekat && `${dekat} habis dalam 30 hari`].filter(Boolean).join(', ') : `Semua aman. Yang terdekat ${urut[0].nama}, ${indah(urut[0].tgl)}.`;
  const S = $('#saring'); S.hidden = data.length < 2; S.replaceChildren(...[['semua', 'Semua'], ...Object.entries(KEL).filter(([k]) => data.some((x) => x.kel === k))].map(([k, n]) => h('button', { type: 'button', class: 'cip', 'aria-pressed': String(saring === k), onclick: () => { saring = k; gambar(); } }, n)));
  if (saring !== 'semua' && !data.some((x) => x.kel === saring)) { saring = 'semua'; return gambar(); }
  const t = urut.filter((x) => saring === 'semua' || x.kel === saring), blok = (judul, k) => { const L = t.filter((x) => keadaan(sisa(x)) === k); return L.length ? [h('h2', {}, judul), h('div', { class: 'gr' }, L.map(kartu))] : []; };
  $('#isi').replaceChildren(...(data.length ? [...blok('Sudah lewat', 'lewat'), ...blok('Sebentar lagi', 'dekat'), ...blok('Masih aman', 'aman')] : [h('section', { class: 'ksg' }, h('h2', {}, 'Mau mengingat apa?'), h('p', {}, 'Pilih salah satu, lalu isi tanggalnya.'), pilihan())]));
}

/* ---------- isi dan ubah ---------- */
const dlg = $('#lembar'); dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
function buka(...isi) { dlg.replaceChildren(h('div', { class: 'lb' }, ...isi)); if (!dlg.open) dlg.showModal(); dlg.scrollTop = 0; }
function pilih() { buka(h('h2', { id: 'jdl' }, 'Mau mengingat apa?'), pilihan(), h('div', { class: 'bw' }, h('button', { type: 'button', onclick: () => dlg.close() }, 'Batal'), h('button', { type: 'button', class: 'ut', onclick: () => form() }, 'Tulis sendiri'))); }
function form(x, c) {
  const nama = h('input', { type: 'text', maxlength: 60, placeholder: 'Contoh: Pajak motor Vario', autocomplete: 'off' }), kel = h('select', {}, Object.entries(KEL).map(([k, n]) => h('option', { value: k }, n))), tgl = h('input', { type: 'date', min: '2000-01-01', max: '2099-12-31' });
  const bln = h('select', {}, [[0, 'Tidak berulang'], [1, 'Tiap bulan'], [2, 'Tiap 2 bulan'], [3, 'Tiap 3 bulan'], [6, 'Tiap 6 bulan'], [12, 'Tiap tahun'], [24, 'Tiap 2 tahun'], [60, 'Tiap 5 tahun'], [120, 'Tiap 10 tahun']].map(([v, n]) => h('option', { value: v }, n))), ket = h('textarea', { maxlength: 200, placeholder: 'Contoh: bawa KTP dan BPKB' });
  nama.value = x?.nama || c?.[0] || ''; kel.value = x?.kel || c?.[1] || 'pribadi'; tgl.value = x?.tgl || ''; bln.value = String(x?.bln ?? c?.[2] ?? 12); ket.value = x?.ket || '';
  const jadi = () => {
    if (!nama.value.trim()) { nama.focus(); return kabar('Namanya belum diisi.'); } if (!tgl.value || !tgl.checkValidity()) { tgl.focus(); return kabar('Tanggal habisnya belum diisi.'); }
    const b = { id: x?.id || crypto.randomUUID(), nama: nama.value.trim(), kel: kel.value, tgl: tgl.value, bln: Number(bln.value), ket: ket.value.trim() }; data = x ? data.map((y) => (y === x ? b : y)) : [...data, b]; dlg.close(); simpan(); kabar('Tersimpan.');
  };
  buka(h('h2', { id: 'jdl' }, x ? 'Ubah' : 'Tambah'), h('label', {}, 'Nama', nama), h('label', {}, 'Habis atau jatuh tempo tanggal', tgl), h('div', { class: 'dua' }, h('label', {}, 'Berulang', bln), h('label', {}, 'Kelompok', kel)), h('label', {}, 'Keterangan', ket), c ? h('small', {}, 'Jangka berulangnya perkiraan umum. Ikuti yang tertulis di dokumennya.') : '',
    h('div', { class: 'bw' }, x ? h('button', { type: 'button', class: 'hp', onclick: () => { const lama_ = data; data = data.filter((y) => y !== x); dlg.close(); simpan(); batalkan('Dihapus.', lama_); } }, 'Hapus') : '', h('button', { type: 'button', onclick: () => dlg.close() }, 'Batal'), h('button', { type: 'button', class: 'ut', onclick: jadi }, 'Simpan')));
  (x || c ? tgl : nama).focus();
}
function batalkan(teks, lama_) { const k = $('#kabar'); kabar(teks); const b = h('button', { type: 'button', style: 'margin-left:12px;background:none;border:0;color:#f3c15f;font-weight:700;pointer-events:auto;min-height:32px', onclick: () => { data = lama_; simpan(); kabar('Dikembalikan.'); } }, 'Batalkan'); k.append(b); clearTimeout(jam); jam = setTimeout(() => k.classList.remove('ada'), 6000); }
/** Sudah diurus: majukan ke jatuh tempo berikutnya. Dokumen dihitung dari tanggal lama; kalau sudah terlalu lewat, dimajukan sampai melewati hari ini. */
function perpanjang(x) {
  const dasar = tanggal(x.tgl); let n = 1, t = tambahBulan(dasar, x.bln); while (t <= hariIni()) t = tambahBulan(dasar, x.bln * ++n); const lama_ = data.map((y) => ({ ...y }));
  const tgl = h('input', { type: 'date' }); tgl.value = teksTgl(t);
  buka(h('h2', { id: 'jdl' }, x.nama), h('label', {}, 'Habis lagi tanggal', tgl, h('small', {}, 'Cocokkan dengan dokumen yang baru.')), h('div', { class: 'bw' }, h('button', { type: 'button', onclick: () => dlg.close() }, 'Batal'), h('button', { type: 'button', class: 'ut', onclick: () => { if (!tgl.value) return tgl.focus(); x.tgl = tgl.value; dlg.close(); simpan(); batalkan(`Berikutnya ${indah(x.tgl)}.`, lama_); } }, 'Simpan')));
}

/* ---------- kalender HP dan cadangan ---------- */
const unduh = (nama, isi, jenis) => { const a = h('a', { download: nama, href: URL.createObjectURL(new Blob([isi], { type: jenis })) }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); };
const amanIcs = (s) => s.replace(/\\/g, '\\\\').replace(/\r?\n/g, '\\n').replace(/([,;])/g, '\\$1');
/** Berkas .ics berisi acara seharian dengan alarm 30, 7, dan 1 hari sebelumnya. */
function unduhKalender(L) {
  const cap = new Date().toISOString().replace(/[-:]|\.\d+/g, ''), polos = (d) => teksTgl(d).replace(/-/g, '');
  const isi = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//QCode//Masa Berlaku//ID', ...L.flatMap((x) => { const d = tanggal(x.tgl), b = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1); return ['BEGIN:VEVENT', `UID:${x.id}@qcode`, `DTSTAMP:${cap}`, `DTSTART;VALUE=DATE:${polos(d)}`, `DTEND;VALUE=DATE:${polos(b)}`, `SUMMARY:${amanIcs(`${x.nama} habis`)}`, ...(x.ket ? [`DESCRIPTION:${amanIcs(x.ket)}`] : []), ...INGATKAN.flatMap(([n]) => ['BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${amanIcs(`${x.nama} habis ${n} hari lagi`)}`, `TRIGGER:-P${n}DT0H0M0S`, 'END:VALARM']), 'END:VEVENT']; }), 'END:VCALENDAR', ''];
  unduh(L.length === 1 ? `${L[0].nama.replace(/[^\p{L}\d ]+/gu, '').trim() || 'pengingat'}.ics` : 'masa-berlaku.ics', isi.join('\r\n'), 'text/calendar'); kabar('Buka file yang terunduh, lalu simpan ke kalender.');
}
$('#lain').onclick = () => {
  const f = h('input', { type: 'file', accept: '.json,application/json', hidden: true, onchange: async () => { try { const d = JSON.parse(await f.files[0].text()), L = d.filter(sah), ada = new Set(data.map((x) => x.id)); if (!L.length) throw 0; data = [...data, ...L.filter((x) => !ada.has(x.id)).map((x) => ({ id: String(x.id || crypto.randomUUID()), nama: x.nama.slice(0, 60), kel: x.kel, tgl: x.tgl, bln: Number(x.bln) || 0, ket: String(x.ket || '').slice(0, 200) }))]; dlg.close(); simpan(); kabar('Cadangan dimasukkan.'); } catch { kabar('File itu bukan cadangan Masa Berlaku.'); } } });
  buka(h('h2', { id: 'jdl' }, 'Cadangan'), h('p', {}, 'Daftar ini hanya tersimpan di browser ini. Simpan cadangannya untuk dipindah ke HP atau laptop lain.'), f, h('div', { class: 'pl' }, h('button', { type: 'button', disabled: !data.length, onclick: () => unduh('masa-berlaku.json', JSON.stringify(data, null, 1), 'application/json') }, 'Simpan cadangan'), h('button', { type: 'button', onclick: () => f.click() }, 'Masukkan cadangan'), h('button', { type: 'button', disabled: !data.length, onclick: () => unduhKalender(data) }, 'Semua ke kalender HP')), h('div', { class: 'bw' }, h('button', { type: 'button', onclick: () => dlg.close() }, 'Tutup')));
};
$('#tambah').onclick = pilih; addEventListener('storage', (e) => { if (e.key === KUNCI) { try { data = JSON.parse(e.newValue || '[]').filter(sah); gambar(); } catch { /* abaikan */ } } });
gambar();
