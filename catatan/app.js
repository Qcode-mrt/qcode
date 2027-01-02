// Catatan QCode: ketik, bicara, foto, dan rekam rapat. Rekapnya dibuat di latar oleh simpan.js.
import { h } from '../ai/teks.js';
import { C, baru, belumTerkirim, bukaBerkas, diproses, galatCat, hapus, mintaProses, muat, saatBerubah, simpan, sidik, simpanBerkas, sinkron, status, teksPenuh } from './simpan.js';
import { bisaRekam, Dikte, dikte, perekam } from './rekam.js';
import { baris, butir, cariBagian, gambarNotulen, gantiNama, keDetik, mulaiBagian, TEMA_NAMA } from './notulen.js';

const $ = (q) => document.querySelector(q), JENIS = { catatan: 'Catatan', rapat: 'Rapat', aplikasi: 'Pesanan aplikasi', ide: 'Ide' }, KA = 'qcode-catatan-ai';
const aiPilih = { get: () => { try { return localStorage.getItem(KA); } catch { return '0'; } }, set: (v) => { try { localStorage.setItem(KA, v ? '1' : '0'); } catch { /* penyimpanan terblokir */ } } };
const GBR = { tulis: 'M4 20h4L19 9l-4-4L4 16zM13 7l4 4', bicara: 'M12 3a3 3 0 0 1 3 3v5a3 3 0 0 1-6 0V6a3 3 0 0 1 3-3zM5 11a7 7 0 0 0 14 0M12 18v3', foto: 'M4 8h3l2-3h6l2 3h3v11H4zM12 10a3.500 3.500 0 1 0 0 7 3.500 3.500 0 0 0 0-7z', rekam: 'M4 11v2M8 7v10M12 4v16M16 8v8M20 11v2', cari: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM16 16l4 4', kembali: 'M14 6l-6 6 6 6', buang: 'M5 7h14M10 4h4M7 7l1 13h8l1-13', galeri: 'M4 5h16v14H4zM4 16l5-5 4 4 3-3 4 4' };
const ik = (n) => { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), p = document.createElementNS(s.namespaceURI, 'path'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('class', 'i'); s.setAttribute('aria-hidden', 'true'); p.setAttribute('d', GBR[n]); s.append(p); return s; };
let jamKabar; const kabar = (t) => { const k = $('#kabar'); k.textContent = t; k.classList.add('ada'); clearTimeout(jamKabar); jamKabar = setTimeout(() => k.classList.remove('ada'), 3200); };
const waktu = (t) => { const d = new Date(t), kini = new Date(), jam = d.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }); return d.toDateString() === kini.toDateString() ? `Hari ini ${jam}` : d.toLocaleDateString('id-ID', { weekday: 'short', day: 'numeric', month: 'short', ...(d.getFullYear() !== kini.getFullYear() && { year: 'numeric' }) }); };
const menit = (d) => { d = Math.max(0, Math.floor(d)); const j = Math.floor(d / 3600), m = Math.floor(d / 60) % 60, s = String(d % 60).padStart(2, '0'); return j ? `${j}:${String(m).padStart(2, '0')}:${s}` : `${m}:${s}`; };
const judul = (c) => c.judul.trim() || c.isi.trim().split('\n')[0].slice(0, 70) || (c.jenis === 'rapat' ? 'Rapat' : c.foto.length ? 'Foto' : c.rekam.length ? 'Rekaman' : 'Catatan baru');
const kosong = (c) => !c.judul.trim() && !c.isi.trim() && !c.foto.length && !c.rekam.length;

/* ---------- daftar ---------- */
let cari = '', saring = 'semua', buka = null;   // buka: catatan yang sedang dilihat
const urutan = () => [...C.values()].filter((c) => !c.hapus && (!kosong(c) || c === buka || c === R?.c)).sort((a, b) => b.dibuat - a.dibuat);
const STATUS = { ok: 'Tersimpan di HP dan laptop', cek: 'Menyambungkan…', luring: 'Belum ada internet. Tersimpan di perangkat ini dulu.', pasang: 'Tersimpan di perangkat ini saja. Apps Script belum diperbarui.', galat: 'Server sedang bermasalah. Tersimpan di perangkat ini dulu.' };
function rangkaDaftar() {
  $('#daftar').replaceChildren(h('header', { class: 'kp' }, h('div', { class: 'at' }, h('a', { href: '/' }, '← Portal')), h('h1', {}, 'Catatan'), h('label', { class: 'cari' }, ik('cari'), h('input', { type: 'search', placeholder: 'Cari catatan', 'aria-label': 'Cari catatan', oninput: (e) => { cari = e.target.value.toLowerCase(); gambarDaftar(); } })), h('p', { class: 'st' })),
    h('div', { class: 'tanya', hidden: true }), h('div', { class: 'saring', role: 'group', 'aria-label': 'Saring' }, [['semua', 'Semua'], ['tugas', 'Tugas'], ['rapat', 'Rapat'], ['aplikasi', 'Pesanan aplikasi'], ['ide', 'Ide']].map(([k, n]) => h('button', { type: 'button', class: 'cip', 'data-s': k, onclick: () => { saring = k; gambarDaftar(); } }, n))), h('div', { class: 'ls' }));
  const t = $('.tanya'); t.append(h('b', {}, 'Rekap otomatis pakai AI?'), h('p', {}, 'Isi catatan, foto, dan rekaman dikirim ke Gemini gratis untuk dibuatkan rekap. Google bisa memakai isinya, jadi matikan untuk urusan kantor yang rahasia. Bisa diubah di tiap catatan.'), h('div', { class: 'tb' }, h('button', { type: 'button', class: 't u', onclick: () => { aiPilih.set(1); gambarDaftar(); } }, 'Nyalakan'), h('button', { type: 'button', class: 't', onclick: () => { aiPilih.set(0); gambarDaftar(); } }, 'Jangan dulu')));
}
function gambarDaftar() {
  $('.st').replaceChildren(...(status.server === 'masuk' ? [h('a', { href: '/' }, 'Masuk ke portal'), ' supaya catatan juga muncul di perangkat lain.'] : [STATUS[status.server]])); $('.tanya').hidden = aiPilih.get() !== null;
  for (const b of document.querySelectorAll('.saring .cip')) b.setAttribute('aria-pressed', String(b.dataset.s === saring));
  const ls = $('.ls'), semua = urutan().filter((c) => !cari || [c.judul, teksPenuh(c), JSON.stringify(c.rekap || '')].join(' ').toLowerCase().includes(cari));
  if (saring === 'tugas') {
    const T = semua.flatMap((c) => (c.rekap?.tugas || []).map((t) => ({ c, t }))).filter((x) => !x.t.ok);
    return ls.replaceChildren(...(T.length ? T.map(({ c, t }) => h('div', { class: 'tg' }, h('input', { type: 'checkbox', 'aria-label': `Selesai: ${t.teks}`, onchange: () => { t.ok = 1; simpan(c); setTimeout(gambarDaftar, 350); if (buka === c) gambarRekap(); } }), h('div', {}, t.teks, (t.siapa || t.kapan) && h('small', {}, [t.siapa, t.kapan].filter(Boolean).join(', ')), h('button', { type: 'button', onclick: () => pergi(c.id) }, judul(c))))) : [h('div', { class: 'kosong' }, h('b', {}, 'Tidak ada tugas'), 'Tugas dari hasil rekap muncul di sini.')]));
  }
  const D = semua.filter((c) => saring === 'semua' || c.jenis === saring);
  ls.replaceChildren(...(D.length ? D.map((c) => {
    const k = status.kerja.get(c.id) || (diproses(c.id) ? 'Menunggu dibuatkan rekap' : ''), g = c.foto[0] && h('img', { alt: '', loading: 'lazy' }); if (g) bukaBerkas(c.foto[0]).then((u) => { g.src = u; }, () => g.remove());
    return h('button', { type: 'button', class: 'kt', 'aria-current': buka === c ? 'true' : null, onclick: () => pergi(c.id) }, h('b', {}, judul(c)), g, h('p', {}, c.rekap?.ringkas || (c.judul.trim() ? c.isi : c.isi.split('\n').slice(1).join(' ')) || ''), h('small', {}, h('span', { class: `jn ${c.jenis}` }, JENIS[c.jenis] || 'Catatan'), ` · ${waktu(c.dibuat)}`, c.rekam.length ? ` · ${menit(c.rekam.reduce((a, r) => a + r.detik, 0))}` : '', k ? ` · ${k}` : '', !k && belumTerkirim(c.id) && status.server === 'ok' ? ' · menyimpan' : ''));
  }) : [h('div', { class: 'kosong' }, h('b', {}, cari ? 'Tidak ketemu' : 'Belum ada catatan'), cari ? 'Coba kata lain.' : 'Pilih salah satu tombol di bawah untuk mulai.')]));
}

/* ---------- catatan terbuka ---------- */
let dariDaftar = false;
const pergi = (id) => { if (location.hash === `#${id}`) bukaCatatan(); else if (buka) history.replaceState(null, '', `#${id}`), bukaCatatan(); else { dariDaftar = true; location.hash = id; } };
const keluar = () => { if (dariDaftar) history.back(); else { history.replaceState(null, '', location.pathname); bukaCatatan(); } dariDaftar = false; };
const tinggi = (t) => { const g = $('#isi').scrollTop, y = scrollY; t.style.height = 'auto'; t.style.height = `${t.scrollHeight + 2}px`; $('#isi').scrollTop = g; if (scrollY !== y) scrollTo(0, y); };
let tunda, ditulis = null; const simpanNanti = (c) => { ditulis = c; clearTimeout(tunda); tunda = setTimeout(tuntas, 500); }, tuntas = () => { clearTimeout(tunda); if (ditulis) { simpan(ditulis); ditulis = null; gambarDaftar(); } };
/** Saat catatan ditinggalkan: yang kosong dibuang, yang berubah direkap. */
function tinggalkan(c) {
  dengar?.stop(); tuntas(); if (R?.c === c) return; if (kosong(c)) { c.dibuat === c.diubah ? C.delete(c.id) : hapus(c); return; }
  if (c.ai && !c.rekap?.tangan && c.dasar !== sidik(c) && !c.rekam.length && (c.isi.trim().length >= 120 || c.foto.length)) mintaRekap(c);
}
function mintaRekap(c) { simpan(c); mintaProses(c, 'rekap'); gambarProses(); }
function bukaCatatan() {
  const id = location.hash.slice(1), c = C.get(id) || null; if (c && c === buka) return; if (buka && buka !== c) { const l = buka; buka = null; tinggalkan(l); } if (id && !c) history.replaceState(null, '', location.pathname); buka = c; document.body.classList.toggle('buka', !!c); gambarCatatan(); gambarDaftar(); if (c) scrollTo(0, 0);
}
function gambarCatatan() {
  const c = buka, w = $('#isi'); if (!c) return w.replaceChildren(h('div', { class: 'kosong', style: 'padding:90px 30px' }, h('b', {}, 'Pilih catatan'), 'Isinya tampil di sini.'));
  const jd = h('textarea', { class: 'jd', rows: '1', placeholder: 'Judul', 'aria-label': 'Judul', maxlength: '200', oninput: (e) => { c.judul = e.target.value.replace(/\n/g, ' '); tinggi(e.target); simpanNanti(c); } }); jd.value = c.judul;
  const tx = h('textarea', { class: 'tx', 'aria-label': 'Isi catatan', placeholder: c.jenis === 'aplikasi' ? 'Siapa yang pesan, dipakai untuk apa, fitur yang diminta, kapan harus jadi…' : 'Tulis di sini…', oninput: (e) => { c.isi = e.target.value; tinggi(e.target); simpanNanti(c); } }); tx.value = c.isi;
  w.replaceChildren(h('article', { class: 'nt' }, h('div', { class: 'at' }, h('button', { type: 'button', class: 'ib kembali', 'aria-label': 'Kembali ke daftar', onclick: keluar }, ik('kembali')), h('button', { type: 'button', class: 'ib', 'aria-label': 'Hapus catatan', onclick: () => tanyaHapus(c) }, ik('buang'))), jd, h('p', { class: 'tgl' }, new Date(c.dibuat).toLocaleString('id-ID', { dateStyle: 'full', timeStyle: 'short' })),
    h('div', { class: 'pj', role: 'group', 'aria-label': 'Jenis' }, Object.entries(JENIS).map(([k, n]) => h('button', { type: 'button', class: 'cip', 'aria-pressed': String(c.jenis === k), onclick: () => { c.jenis = k; simpan(c); gambarCatatan(); gambarDaftar(); } }, n))),
    h('div', { id: 'pss' }), h('div', { id: 'rkp' }), tx, h('div', { class: 'sdt', hidden: true }),
    h('div', { class: 'alat' }, h('button', { type: 'button', class: 't', id: 'tDikte', onclick: () => bicara(c) }, ik('bicara'), h('span', {}, 'Bicara')), h('button', { type: 'button', class: 't', onclick: () => kamera(c) }, ik('foto'), 'Foto'), h('button', { type: 'button', class: 't', onclick: () => galeri(c) }, ik('galeri'), 'Galeri'), h('button', { type: 'button', class: 't', id: 'tRekam', onclick: () => tanyaRekam(c) }, ik('rekam'), 'Rekam')),
    h('div', { id: 'fts' }), h('div', { id: 'rcs' }),
    h('label', { class: 'sk' }, h('span', {}, 'Rekap AI', h('small', {}, 'Matikan kalau isinya rahasia. Catatan ini tidak akan dikirim ke Gemini.')), h('input', { type: 'checkbox', class: 'sw', role: 'switch', checked: c.ai, onchange: (e) => { c.ai = e.target.checked; simpan(c); gambarProses(); } }))));
  tinggi(jd); tinggi(tx); gambarFoto(); gambarRekaman(); gambarRekap(); gambarProses();
}
function gambarProses() {
  const c = buka, w = $('#pss'); if (!w || !c) return; const k = status.kerja.get(c.id), g = galatCat(c.id), a = diproses(c.id), ada = teksPenuh(c).length > 15 || c.foto.length || c.rekam.length; $('#tRekam').hidden = R?.c === c || !bisaRekam();
  const tb = (n) => h('button', { type: 'button', class: 't u', onclick: () => mintaRekap(c) }, n), sini = R?.c === c;
  const nunggu = { masuk: 'Masuk ke portal dulu supaya rekapnya bisa dibuat.', luring: 'Rekapnya dibuat begitu ada internet.', pasang: 'Rekap menunggu Apps Script diperbarui.' }[status.server];
  w.replaceChildren(...[k ? h('div', { class: 'ps', role: 'status' }, k) : a && !sini ? h('div', { class: nunggu ? 'ps g' : 'ps', role: 'status' }, nunggu || 'Menunggu giliran…') : g ? h('div', { class: 'ps g', role: 'alert' }, g) : null, !k && !a && !sini && c.ai && ada && (!c.rekap || c.dasar !== sidik(c)) ? h('div', { class: 'tb', style: 'margin-bottom:14px' }, tb(c.rekap ? 'Perbarui rekap' : 'Buat rekap')) : null, !k && !a && !sini && !c.rekap && c.jenis === 'rapat' ? h('div', { class: 'tb', style: 'margin-bottom:14px' }, h('button', { type: 'button', class: 't', onclick: () => ubahNotulen(c) }, 'Isi notulen sendiri')) : null].filter(Boolean));
}
function gambarRekap() {
  const c = buka, w = $('#rkp'), r = c?.rekap; if (!w) return; if (!r) return w.replaceChildren();
  const daftar = (n, d) => d?.length ? [h('h3', {}, n), h('ul', {}, d.map((x) => h('li', {}, x)))] : null, a = r.aplikasi, isi = (n, v) => v && h('div', {}, h('dt', {}, n), h('dd', {}, v));
  w.replaceChildren(h('section', { class: 'rk', 'aria-label': 'Rekap' }, h('h2', {}, 'Rekap'), r.ringkas && h('p', {}, r.ringkas),
    a && [h('h3', {}, 'Aplikasi yang diminta'), h('dl', {}, isi('Pemesan', [a.pemesan, a.kontak].filter(Boolean).join(', ')), isi('Tujuan', a.tujuan), isi('Pemakai', a.pengguna?.join(', ')), isi('Selesai kapan', a.tenggat), isi('Anggaran', a.anggaran)), daftar('Fitur', a.fitur), daftar('Halaman', a.layar), daftar('Data yang dicatat', a.data), daftar('Masih perlu ditanyakan', a.tanyakan)],
    r.keputusan?.length ? [h('h3', {}, 'Yang diputuskan'), h('ol', { class: 'kp1' }, r.keputusan.map(butir).map((x) => h('li', {}, h('div', {}, h('b', {}, x.teks), pic(x), dengarDi(c, x)))))] : null, daftar('Poin penting', r.poin),
    r.tugas?.length ? [h('h3', {}, 'Tugas'), r.tugas.map((t) => h('label', {}, h('input', { type: 'checkbox', checked: !!t.ok, onchange: (e) => { t.ok = e.target.checked ? 1 : 0; simpan(c); } }), h('span', {}, t.teks, pic(t), dengarDi(c, t))))] : null,
    h('div', { class: 'tb' }, h('button', { type: 'button', class: 't u', onclick: () => pilihKirim(c) }, 'Kirim'), h('button', { type: 'button', class: 't', onclick: () => lihatGambar(c) }, 'Jadi gambar'), h('button', { type: 'button', class: 't', onclick: () => ubahNotulen(c) }, 'Ubah'))));
}
const pic = (x) => (x.siapa || x.kapan) && h('span', { class: 'pic' }, x.siapa && h('i', {}, x.siapa), x.kapan && h('i', { class: 'kp2' }, x.kapan));
/** Tombol bukti: putar rekaman tepat di saat kalimat itu diucapkan. */
const dengarDi = (c, x) => { const d = keDetik(x.jam); return d != null && c.rekam.length > 0 && h('button', { type: 'button', class: 'dg', onclick: (e) => { e.preventDefault(); putarDari(c, d); } }, `Dengar di ${menit(d)}`); };
/** Notulen ditulis atau dibetulkan sendiri, tanpa AI. */
function ubahNotulen(c) {
  const r = c.rekap || {}, keBaris = (D) => (D || []).map(butir).map((x) => [x.teks, x.siapa, x.kapan].map((v) => v || '').join(' | ').replace(/( \| )+$/, '')).join('\n'), kolom = (n, v, t) => { const e = h('textarea', { rows: t, 'aria-label': n, maxlength: '8000' }); e.value = v; return e; };
  const rg = kolom('Ringkasan', r.ringkas || '', 2), kp = kolom('Yang diputuskan', keBaris(r.keputusan), 4), tg = kolom('Tugas', keBaris(r.tugas), 4), pn = kolom('Poin penting', (r.poin || []).join('\n'), 3), dari = (e, lama) => e.value.split('\n').map((s) => s.split('|').map((v) => v.trim())).filter(([t]) => t).map(([teks, siapa = '', kapan = '']) => { const l = (lama || []).map(butir).find((x) => x.teks === teks) || {}; return { ...(l.jam && { jam: l.jam }), ...(l.ok && { ok: 1 }), teks, siapa, kapan }; });
  lembar(h('h2', {}, 'Notulen'), h('p', {}, 'Satu baris satu isi. Siapa dan kapan dipisah garis, contoh: Kirim laporan stok | Rina | Jumat'), h('div', { class: 'un' }, [['Ringkasan', rg], ['Yang diputuskan', kp], ['Tugas', tg], ['Poin penting', pn]].map(([n, e]) => h('label', {}, n, e))), h('div', { class: 'tb' }, h('button', { type: 'button', class: 't u', onclick: () => { c.rekap = { ...r, tangan: 1, ringkas: rg.value.trim(), keputusan: dari(kp, r.keputusan), tugas: dari(tg, r.tugas), poin: pn.value.split('\n').map((s) => s.trim()).filter(Boolean) }; c.dasar = sidik(c); simpan(c); tutup(); gambarRekap(); gambarProses(); gambarDaftar(); } }, 'Simpan'), h('button', { type: 'button', class: 't', onclick: tutup }, 'Batal')));
}
const unduh = (b, n) => { const a = h('a', { href: URL.createObjectURL(b), download: n }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 60000); };
/** Satu halaman bergambar: keputusan, siapa, dan kapan. */
async function lihatGambar(c) {
  const r = c.rekap, K = 'qcode-notulen-tema'; let tema = 'spidol', G; try { tema = localStorage.getItem(K) || tema; } catch { /* penyimpanan terblokir */ } await Promise.all(['QCaveat', 'QKaushan', '700 20px QBarlow', '800 20px QBrico'].map((f) => document.fonts.load(/px/.test(f) ? f : `20px ${f}`))).catch(() => {});
  const isi = { judul: judul(c), tanggal: new Date(c.dibuat).toLocaleDateString('id-ID', { dateStyle: 'full' }), ringkas: r.keputusan?.length || r.tugas?.length ? '' : r.ringkas, keputusan: (r.keputusan || []).map(butir), tugas: r.tugas || [], poin: r.poin || [] }, w = h('div', { class: 'nb' }), cip = h('div', { class: 'pj', style: 'margin:0 0 10px;padding:0' });
  const lukis = () => { G = gambarNotulen(isi, tema); w.innerHTML = G.s; for (const b of cip.children) b.setAttribute('aria-pressed', String(b.dataset.k === tema)); }; cip.append(...TEMA_NAMA.map(([k, n]) => h('button', { type: 'button', class: 'cip', 'data-k': k, onclick: () => { tema = k; try { localStorage.setItem(K, k); } catch { /* lewati */ } lukis(); } }, n)));
  const jadi = (apa) => async (e) => { const b = e.currentTarget; b.disabled = true; try { const { gambar } = await import('../kreasi/ekspor.js'), x = await gambar(G.s, G.mm), f = new File([x], `Notulen ${judul(c).replace(/[^\p{L}\p{N} ]+/gu, ' ').replace(/\s+/g, ' ').trim().slice(0, 50)}.jpg`, { type: 'image/jpeg' }); if (apa === 'kirim' && navigator.canShare?.({ files: [f] })) await navigator.share({ files: [f] }); else { unduh(x, f.name); kabar('Gambarnya sudah diunduh'); } } catch (x) { if (x.name !== 'AbortError') { console.error(x); kabar('Gambarnya gagal dibuat'); } } finally { b.disabled = false; } };
  lukis(); lembar(cip, w, h('div', { class: 'tb' }, h('button', { type: 'button', class: 't u', onclick: jadi('kirim') }, 'Kirim'), h('button', { type: 'button', class: 't', onclick: jadi('unduh') }, 'Unduh'), h('button', { type: 'button', class: 't', onclick: tutup }, 'Tutup')));
}
function pilihKirim(c) {
  const p = (n, k, f) => h('button', { type: 'button', class: 't', onclick: () => { tutup(); f(); } }, h('span', {}, n, h('small', {}, k)));
  lembar(h('h2', {}, 'Kirim hasilnya'), h('div', { class: 'pl' }, p('Teks', 'Ke WhatsApp atau aplikasi lain', () => bagikan(c)), p('Gambar satu halaman', 'Enak dibaca di grup', () => lihatGambar(c)), p('Email', 'Tinggal isi alamatnya', () => { const t = teksRekap(c).replace(/\*/g, ''); h('a', { href: `mailto:?subject=${encodeURIComponent(`Hasil ${c.jenis === 'rapat' ? 'rapat' : 'catatan'}: ${judul(c)}`)}&body=${encodeURIComponent(`Bapak/Ibu,\n\nBerikut hasilnya. Kalau ada yang kurang pas, tolong balas email ini.\n\n${t}\n\nTerima kasih.`.replace(/\n/g, '\r\n'))}` }).click(); }), p('Salin teksnya', 'Tempel di mana saja', () => navigator.clipboard.writeText(teksRekap(c)).then(() => kabar('Sudah disalin'), () => kabar('Belum bisa disalin')))));
}
function teksRekap(c) {
  const r = c.rekap, a = r.aplikasi, d = (n, x) => x?.length ? `\n*${n}*\n${x.map((y) => `- ${y}`).join('\n')}` : '', s = (n, v) => v ? `\n${n}: ${v}` : '', u = (n, x) => x?.length ? `\n*${n}*\n${x.map(butir).map((y, i) => `${i + 1}. ${y.teks}${y.siapa || y.kapan ? ` (${[y.siapa, y.kapan].filter(Boolean).join(', ')})` : ''}`).join('\n')}` : '';
  return [`*${judul(c)}*`, new Date(c.dibuat).toLocaleDateString('id-ID', { dateStyle: 'full' }), r.ringkas && `\n${r.ringkas}`, a && `${s('Pemesan', a.pemesan)}${s('Tujuan', a.tujuan)}${s('Pemakai', a.pengguna?.join(', '))}${s('Selesai kapan', a.tenggat)}${s('Anggaran', a.anggaran)}${d('Fitur', a.fitur)}${d('Halaman', a.layar)}${d('Data yang dicatat', a.data)}${d('Masih perlu ditanyakan', a.tanyakan)}`, u('Yang diputuskan', r.keputusan), u('Tugas', r.tugas), d('Poin penting', r.poin)].filter(Boolean).join('\n');
}
async function bagikan(c) { const text = teksRekap(c); if (navigator.share) { try { return await navigator.share({ title: judul(c), text }); } catch (e) { if (e.name === 'AbortError') return; } } window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank', 'noopener'); }
function gambarFoto() {
  const c = buka, w = $('#fts'); if (!w) return; if (!c.foto.length) return w.replaceChildren();
  w.replaceChildren(h('div', { class: 'fts' }, c.foto.map((f, i) => { const b = h('button', { type: 'button', class: 'ft', 'aria-label': `Foto ${i + 1}`, onclick: () => lihatFoto(c, f) }, 'Memuat…'); bukaBerkas(f).then((u) => b.replaceChildren(h('img', { src: u, alt: '' })), (e) => { b.textContent = e.message; }); return b; })));
}
let pemutar = [];   // satu fungsi putar(detik) untuk tiap bagian rekaman
/** d: detik sejak awal rapat. Mulai sedikit lebih awal supaya kalimatnya utuh. */
function putarDari(c, d) { const [i, s] = cariBagian(c, d); pemutar[i]?.(Math.max(0, s - 1)); }
const WP = ['#1d6b4b', '#a52d1f', '#6b3fa0', '#8a5a00', '#0b5f78', '#9c2a63'];
function gambarRekaman() {
  const c = buka, w = $('#rcs'); if (!w) return; pemutar = []; if (!c.rekam.length) return w.replaceChildren(); const orang = [], warna = (n) => { if (!orang.includes(n)) orang.push(n); return WP[orang.indexOf(n) % WP.length]; };
  w.replaceChildren(h('h2', { class: 'sb' }, 'Rekaman'), ...c.rekam.map((r, i) => {
    const au = h('audio', { controls: true, preload: 'none' }), m = h('button', { type: 'button', class: 't', onclick: () => putar() }, 'Putar'), L = r.teks && r.teks !== '[hening]' ? baris(r) : [], berjam = L.some((b) => b.jam != null), awal = mulaiBagian(c, i); let siap;
    const putar = pemutar[i] = async (d) => { for (const a of w.querySelectorAll('audio')) if (a !== au) a.pause(); m.disabled = true; try { siap ||= bukaBerkas(r).then((u) => { au.src = u; m.replaceWith(au); }); await siap; if (d != null) { if (au.readyState < 1) await new Promise((ok) => { au.addEventListener('loadedmetadata', ok, { once: true }); au.addEventListener('error', ok, { once: true }); au.load(); }); au.currentTime = d; } au.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); await au.play(); } catch (e) { m.disabled = false; if (!au.src) siap = null; if (!['AbortError', 'NotAllowedError'].includes(e.name)) kabar(e.message); } };
    const el = L.map((b) => h('div', { class: 'br1' }, b.jam != null && h('button', { type: 'button', class: 'jm', 'aria-label': `Putar dari ${menit(awal + b.jam)}`, onclick: () => putar(Math.max(0, b.jam - 1)) }, menit(awal + b.jam)), h('p', {}, b.siapa && h('button', { type: 'button', class: 'sp', style: `color:${warna(b.siapa)}`, 'aria-label': `Ganti nama ${b.siapa}`, onclick: () => tanyaNama(c, b.siapa) }, b.siapa), b.teks)));
    if (berjam) au.ontimeupdate = () => { let k = -1; L.forEach((b, n) => { if (b.jam != null && b.jam <= au.currentTime + .3) k = n; }); el.forEach((e, n) => e.classList.toggle('kini', n === k)); };
    return h('div', { class: 'rc1' }, h('b', {}, c.rekam.length > 1 ? `Bagian ${i + 1}` : 'Rekaman', h('span', { style: 'font-weight:400;color:var(--redup)' }, ` · ${menit(r.detik)}`)), h('div', {}, m), r.teks ? h('details', { open: c.rekam.length === 1 || berjam }, h('summary', {}, 'Teksnya'), L.length ? [berjam && i === 0 && h('p', { class: 'pt' }, 'Ketuk waktunya untuk mendengar. Ketuk nama untuk menggantinya.'), el] : h('p', {}, 'Tidak ada suara orang bicara.')) : null);
  }));
}
function tanyaNama(c, lama) { const i = h('input', { type: 'text', maxlength: '30', value: /^Pembicara \d+$/.test(lama) ? '' : lama, placeholder: 'Nama orangnya', 'aria-label': 'Nama' }), simpanNama = () => { const n = i.value.replace(/[:.,?!|[\]]/g, ' ').replace(/\s+/g, ' ').trim(); tutup(); if (!n || n === lama) return; const pas = c.dasar === sidik(c); gantiNama(c, lama, n); if (pas) c.dasar = sidik(c); simpan(c); gambarRekap(); gambarRekaman(); gambarProses(); }; i.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); simpanNama(); } }); lembar(h('h2', {}, `${lama} itu siapa?`), h('p', {}, 'Namanya ikut berubah di teks dan di rekap.'), h('div', { class: 'un' }, i), h('div', { class: 'tb' }, h('button', { type: 'button', class: 't u', onclick: simpanNama }, 'Simpan'), h('button', { type: 'button', class: 't', onclick: tutup }, 'Batal'))); i.focus(); }

/* ---------- lembar pilihan ---------- */
const lembar = (...isi) => { const d = $('#lembar'); d.replaceChildren(...isi.flat().filter(Boolean)); if (!d.open) d.showModal(); return d; }, tutup = () => $('#lembar').close();
$('#lembar').addEventListener('click', (e) => { if (e.target === e.currentTarget) tutup(); });
const tanyaHapus = (c) => { if (R?.c === c) return kabar('Selesaikan rekamannya dulu'); lembar(h('h2', {}, 'Hapus catatan ini?'), h('p', {}, 'Catatan, foto, dan rekamannya juga hilang di perangkat lain.'), h('div', { class: 'tb' }, h('button', { type: 'button', class: 't h', onclick: () => { tutup(); dengar?.stop(); clearTimeout(tunda); ditulis = null; buka = null; hapus(c); history.replaceState(null, '', location.pathname); bukaCatatan(); } }, 'Hapus'), h('button', { type: 'button', class: 't', onclick: tutup }, 'Batal'))); };
const lihatFoto = async (c, f) => { let u; try { u = await bukaBerkas(f); } catch (e) { return kabar(e.message); } lembar(h('img', { src: u, alt: 'Foto catatan' }), h('div', { class: 'tb' }, h('button', { type: 'button', class: 't u', onclick: tutup }, 'Tutup'), h('button', { type: 'button', class: 't h', onclick: () => { c.foto = c.foto.filter((x) => x !== f); simpan(c); tutup(); gambarFoto(); gambarProses(); } }, 'Hapus foto'))); };

/* ---------- foto ---------- */
async function tambahFoto(c, sumber) {
  const l = sumber.videoWidth || sumber.width, t = sumber.videoHeight || sumber.height, s = Math.min(1, 1800 / Math.max(l, t)), k = document.createElement('canvas'); k.width = Math.round(l * s); k.height = Math.round(t * s); k.getContext('2d').drawImage(sumber, 0, 0, k.width, k.height);
  const b = await new Promise((r) => k.toBlob(r, 'image/jpeg', .84)); c.foto.push({ id: await simpanBerkas(b), waktu: Date.now() }); await simpan(c); if (buka === c) { gambarFoto(); gambarProses(); }
}
function galeri(c) { const i = h('input', { type: 'file', accept: 'image/*', multiple: true }); i.onchange = async () => { for (const f of i.files) try { await tambahFoto(c, await createImageBitmap(f)); } catch { kabar('Ada foto yang tidak bisa dibuka'); } }; i.click(); }
async function kamera(c) {
  const d = $('#kamera'); let st; try { st = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment', width: { ideal: 1920 }, height: { ideal: 1080 } } }); } catch { kabar('Kamera belum diizinkan. Pilih dari galeri.'); return galeri(c); }
  const v = h('video', { autoplay: true, playsinline: true }), n = h('span', {}, 'Selesai'); let jml = 0; v.muted = true; v.srcObject = st;
  d.replaceChildren(v, h('div', { class: 'kb' }, h('button', { type: 'button', onclick: () => { d.close(); galeri(c); } }, 'Galeri'), h('button', { type: 'button', class: 'jp', 'aria-label': 'Jepret', onclick: async () => { if (!v.videoWidth) return; jml++; n.textContent = `Selesai (${jml})`; v.style.opacity = .3; setTimeout(() => { v.style.opacity = 1; }, 110); await tambahFoto(c, v); } }), h('button', { type: 'button', onclick: () => d.close() }, n)));
  d.onclose = () => { st.getTracks().forEach((t) => t.stop()); d.replaceChildren(); }; d.showModal(); v.play().catch(() => {});
}

/* ---------- bicara jadi teks ---------- */
let dengar = null;
function bicara(c) {
  if (dengar) return dengar.stop(); if (R) return kabar('Sedang merekam. Ucapannya ditulis otomatis.'); if (!Dikte) return bisaRekam() ? tanyaRekam(c) : kabar('Browser ini belum bisa menulis dari suara');
  const t = $('#tDikte'), s = $('.sdt'), tx = $('.tx'); t.classList.add('hid'); t.querySelector('span').textContent = 'Berhenti'; s.hidden = false; s.textContent = 'Silakan bicara…';
  const beres = () => { dengar = null; if (!t.isConnected) return; t.classList.remove('hid'); t.querySelector('span').textContent = 'Bicara'; s.hidden = true; };
  dengar = dikte({ teks(x, jadi) { if (!jadi) { s.textContent = x || 'Silakan bicara…'; return; } s.textContent = 'Silakan bicara…'; x = x[0].toUpperCase() + x.slice(1); c.isi = `${c.isi.trimEnd()}${c.isi.trim() ? '\n' : ''}${x}${/[.?!]$/.test(x) ? '' : '.'}`; simpanNanti(c); if (buka === c) { tx.value = c.isi; tinggi(tx); } }, selesai: beres, galat(k) { beres(); kabar(k === 'not-allowed' ? 'Mikrofon belum diizinkan di browser' : 'Suaranya belum bisa ditulis. Coba tombol Rekam.'); } });
}

/* ---------- rekam rapat ---------- */
let R = null;   // rekaman yang sedang jalan: { c, p, mati }
function tanyaRekam(c) {
  if (R) return pergi(R.c.id); const ai = aiPilih.get() !== '0', p = (v, n, k) => h('button', { type: 'button', class: v === ai ? 't u' : 't', onclick: () => { tutup(); rekam(c, v); } }, h('span', {}, n, h('small', {}, k)));
  lembar(h('h2', {}, 'Rekam rapat'), h('p', {}, 'Bilang dulu ke peserta kalau mau direkam. Biarkan layar menyala selama merekam.'), h('div', { class: 'pl' }, p(true, 'Rekam dan buatkan rekap', 'Suaranya dikirim ke Gemini gratis'), p(false, 'Rekam saja', 'Untuk rapat rahasia. Disimpan di Drive kamu, tidak dikirim ke AI')));
}
async function rekam(c, ai) {
  dengar?.stop(); c ||= baru({ jenis: 'rapat' }); c.ai = ai; let p;
  try { p = await perekam({ saatPutus: () => { kabar('Mikrofonnya terputus. Rekaman disimpan.'); selesai(); }, async saatPotong(b, detik) { c.rekam.push({ id: await simpanBerkas(b), detik, waktu: Date.now() }); await simpan(c); if (buka === c) gambarRekaman(); if (R && !R.mati) mintaProses(c, 'salin'); } }); }
  catch (e) { return kabar(e.name === 'NotAllowedError' ? 'Mikrofon belum diizinkan di browser' : 'Mikrofon tidak bisa dipakai'); }
  if (c.jenis === 'catatan') c.jenis = 'rapat'; R = { c, p }; await simpan(c); gambarBar(); buka === c ? gambarCatatan() : pergi(c.id);
}
function gambarBar() {
  const w = $('#bar'); try { parent.document.documentElement.classList.toggle('merekam', !!R); } catch { /* dibuka sendiri */ } if (!R) return w.replaceChildren(); const b = h('b', {}, '0:00'), i = h('i'), jd = h('button', { type: 'button', onclick: () => { R.p.tahan(!R.p.jeda()); jd.textContent = R.p.jeda() ? 'Lanjut' : 'Jeda'; } }, 'Jeda');
  w.replaceChildren(h('div', { class: 'pr', role: 'group', 'aria-label': 'Sedang merekam' }, b, h('span', { class: 'kr' }, i), jd, h('button', { type: 'button', class: 'sl', onclick: selesai }, 'Selesai')));
  const putar = () => { if (!R || !b.isConnected) return; b.textContent = menit(R.p.detik()); i.style.transform = `scaleX(${R.p.keras()})`; setTimeout(putar, 120); }; putar();
}
async function selesai() { if (!R || R.mati) return; R.mati = true; const { c, p } = R; tuntas(); await p.stop(); R = null; gambarBar(); if (!c.rekam.length && kosong(c)) { hapus(c); kabar('Rekamannya terlalu pendek'); return keluar(); } c.ai && c.rekam.length ? mintaRekap(c) : simpan(c); if (buka === c) gambarCatatan(); gambarDaftar(); }
addEventListener('beforeunload', (e) => { tuntas(); if (R) e.preventDefault(); }); document.addEventListener('visibilitychange', () => { if (document.hidden) tuntas(); });

/* ---------- mulai ---------- */
const catatBaru = async (x) => { if (buka) { const l = buka; buka = null; tinggalkan(l); } const c = baru({ ai: aiPilih.get() === '1', ...x }); C.set(c.id, c); pergi(c.id); await new Promise((r) => setTimeout(r)); if (buka !== c) bukaCatatan(); return c; };
const AKSI = { tulis: async () => { await catatBaru(); $('.tx').focus(); }, bicara: async () => bicara(await catatBaru()), foto: async () => kamera(await catatBaru()), rekam: () => tanyaRekam() };
$('#dok').append(...[['tulis', 'Tulis'], ['bicara', 'Bicara'], ['foto', 'Foto'], ['rekam', 'Rekam']].map(([k, n]) => h('button', { type: 'button', class: k === 'rekam' ? 'rc' : null, hidden: k === 'rekam' && !bisaRekam(), onclick: AKSI[k] }, ik(k), n)));
saatBerubah((id) => { gambarDaftar(); if (!buka) return; if (!C.has(buka.id) && !kosong(buka)) { buka = null; history.replaceState(null, '', location.pathname); return bukaCatatan(); } gambarProses(); if (id && id !== buka.id) return;
  const a = document.activeElement, jd = $('.jd'), tx = $('.tx'); if (a !== jd && jd.value !== buka.judul) { jd.value = buka.judul; tinggi(jd); } if (a !== tx && !dengar && tx.value !== buka.isi) { tx.value = buka.isi; tinggi(tx); } const s = JSON.stringify([buka.id, buka.rekap, buka.jenis, buka.foto.length, buka.rekam.map((r) => r.teks)]); if (s !== terakhir) { terakhir = s; gambarRekap(); gambarFoto(); gambarRekaman(); } });
let terakhir = ''; rangkaDaftar(); addEventListener('hashchange', bukaCatatan);
await muat().catch(() => kabar('Penyimpanan browser terblokir. Catatan tidak bisa disimpan.')); const awal = location.hash.slice(1); if (AKSI[awal]) { history.replaceState(null, '', location.pathname); bukaCatatan(); if (awal === 'rekam') tanyaRekam(); else if (awal === 'tulis') AKSI.tulis(); } else bukaCatatan(); sinkron();
