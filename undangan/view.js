// Tampilan undangan: kartu cetak + undangan online. Semua teks dipasang lewat textContent (aman dari HTML titipan).
import { JENIS, tglPanjang, tglBagian, jam, waktu, https, fotoUrl, laguUrl, igNama, noWa, namaAcara } from './data.js';
import { api } from './api.js';
import { ornament, themeVars, themeOf, paletteOf } from './ornamen.js';
import { bingkai, medali, pemandangan } from './pemandangan.js';

import { h } from './dom.js';
import { amplop, bukaSampul, capSegel, cincin, garisHias, gayaPembuka, gulirSendiri, hujan, kado, kataan, pasangGerak, terbangkan, tinta } from './gerak.js';
export { h };
const frag = (html) => { const t = document.createElement('template'); t.innerHTML = html; return t.content; };   // hanya untuk SVG milik kita
const pakai = (el, d) => { for (const [k, v] of Object.entries(themeVars(d))) el.style.setProperty(k, v); return el; };
const hias = (d, kecil) => ornament(d, kecil).map(frag);
const BISMILLAH = 'بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِيْمِ';
const salam = (d, i) => d.nuansa === 'islami' ? ["Assalamu'alaikum Wr. Wb.", "Wassalamu'alaikum Wr. Wb."][i] : '';

/* ═══════ KARTU CETAK ═══════ */
export const qr = (text) => {
  try { const q = qrcode(0, 'M'); q.addData(text); q.make(); const n = q.getModuleCount(); let p = '';
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (q.isDark(y, x)) p += `M${x} ${y}h1v1h-1z`;
    return frag(`<svg class="qr" viewBox="-2 -2 ${n + 4} ${n + 4}" shape-rendering="crispEdges" aria-hidden="true"><rect x="-2" y="-2" width="${n + 4}" height="${n + 4}" fill="#fff"/><path d="${p}" fill="#111"/></svg>`);
  } catch { return null; }   // teks terlalu panjang untuk QR
};
const nama = (d, cls = 'k-nama') => JENIS[d.jenis].dua && d.b.panggil
  ? h('div', { class: `${cls} dua` }, h('span', {}, d.a.panggil), h('i', {}, '&'), h('span', {}, d.b.panggil)) : h('div', { class: cls }, h('span', {}, d.a.panggil || d.a.nama));
// Lambang inisial untuk tema mewah
const mono = (d, selalu) => { if (!selalu && !themeOf(d.tema).mono) return null; const i = (o) => (o.panggil || o.nama || '').trim()[0]?.toUpperCase(); return h('div', { class: 'k-mono', 'aria-hidden': 'true' }, [i(d.a), JENIS[d.jenis].dua && i(d.b)].filter(Boolean).map(x => h('span', {}, x))); };
const orang = (o) => o.nama || o.ortu ? h('div', { class: 'k-org' }, o.nama && h('b', {}, o.nama), o.ortu && h('small', {}, o.ortu)) : null;
const garis = () => h('div', { class: 'k-grs', 'aria-hidden': 'true' }, h('i'));
const yth = (d, tamu) => h('div', { class: 'k-yth' }, h('small', {}, d.jenis === 'ultah' ? 'Untuk:' : 'Kepada Yth. Bapak/Ibu/Saudara/i'), h('b', {}, tamu || '\u00a0'), !tamu && h('u'));
const acara = (d) => h('div', { class: `k-acr n${d.acara.length}` }, d.acara.map((e, i) => {
  const sama = i > 0 && e.tempat === d.acara[0].tempat && e.alamat === d.acara[0].alamat;
  return h('div', {}, h('b', {}, e.nama), h('span', {}, tglPanjang(e.tgl)), h('span', {}, jam(e, d.zona)), !sama && !(d.acara.length > 1 && d.acara.every(x => x.tempat === e.tempat && x.alamat === e.alamat)) && [h('strong', {}, e.tempat), h('small', {}, e.alamat)]);
}), d.acara.length > 1 && d.acara.every(x => x.tempat === d.acara[0].tempat && x.alamat === d.acara[0].alamat) && h('div', { class: 'k-tmp' }, h('strong', {}, d.acara[0].tempat), h('small', {}, d.acara[0].alamat)));
const maps = (d) => { const u = https(d.maps), q = u && qr(u); return q ? h('div', { class: 'k-qr' }, q, h('small', {}, 'Peta lokasi')) : null; };

const kaki = (d) => h('div', { class: 'k-kaki' }, maps(d), d.keluarga && h('div', { class: 'k-klg' }, h('small', {}, 'Kami yang mengundang'), h('b', {}, d.keluarga)));

// sisi: 'satu' (semua di satu halaman) · 'sampul' · 'isi'
export const kartu = (d, sisi = 'satu', tamu = '', { polos = false } = {}) => {
  const [t, b, m] = hias(d, sisi !== 'sampul'), e0 = d.acara[0], foto = d.fotoCetak && /^data:image\//.test(d.fotoCetak) ? h('div', { class: 'k-foto' }, h('img', { src: d.fotoCetak, alt: '' })) : null;
  const bis = d.nuansa === 'islami' && h('div', { class: 'k-ar', lang: 'ar', dir: 'rtl' }, BISMILLAH);
  const isi = {
    satu: () => [bis, h('div', { class: 'k-jdl' }, d.judul), !JENIS[d.jenis].dua && foto, d.pembuka && h('p', {}, d.pembuka), nama(d), h('div', { class: 'k-org2' }, orang(d.a), JENIS[d.jenis].dua && orang(d.b)), garis(), acara(d), kaki(d), !polos && yth(d, tamu)],
    sampul: () => [!foto && mono(d), h('div', { class: 'k-jdl' }, d.judul), foto, nama(d, 'k-nama besar'), e0 && h('div', { class: 'k-tgl' }, tglPanjang(e0.tgl)), !polos && yth(d, tamu)],
    isi: () => [bis, h('p', {}, h('em', {}, salam(d, 0)), ' ', d.pembuka), h('div', { class: 'k-org2 lega' }, orang(d.a), JENIS[d.jenis].dua && d.b.nama && h('i', { class: 'k-dan' }, '&'), JENIS[d.jenis].dua && orang(d.b)), garis(), acara(d), d.penutup && h('p', { class: 'kcl' }, d.penutup), d.turut && h('p', { class: 'kcl' }, h('b', {}, 'Turut mengundang: '), d.turut), kaki(d)],
  }[sisi]();
  return pakai(h('article', { class: `kc kc-${sisi} t-${themeOf(d.tema).id}` }, t, sisi === 'sampul' && m, b, h('div', { class: 'kc-in' }, h('div', { class: 'kc-isi' }, isi))), d);
};
// Kecilkan huruf sedikit demi sedikit sampai isi muat (dipanggil setelah kartu ada di halaman)
export const muat = (root) => root.querySelectorAll('.kc').forEach(k => {
  const box = k.querySelector('.kc-in'), isi = k.querySelector('.kc-isi'); let s = 1; k.style.setProperty('--s', s);
  const cs = getComputedStyle(box), ruang = () => box.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
  if (!box.clientHeight) return;
  while (s > .5 && (isi.offsetHeight > ruang() + 1 || isi.scrollWidth > isi.clientWidth + 1)) { s -= .025; k.style.setProperty('--s', s.toFixed(3)); }
});

/* ═══════ UNDANGAN ONLINE ═══════ */
/** Layar pendek: kecilkan isi, lalu geser ornamen ke tepi, supaya tulisan tidak menabrak hiasan. */
function muatLayar(el) {
  const ci = el.querySelector('.ol-ci'), cs = getComputedStyle(el), W = el.clientWidth, H = el.clientHeight, sisi = (v) => parseFloat(cs.getPropertyValue(v)) * W / 100 || 0;
  ci.style.zoom = ''; ci.style.top = ''; el.style.setProperty('--geser', '0px');
  const at = sisi('--pt') + W * .02, bw = sisi('--pb') + W * .02, tinggi = () => ci.getBoundingClientRect().height / skala(el), maks = W * .09; let s = 1;
  while (s > .62 && tinggi() + at + bw > H + maks * 2) { s -= .03; ci.style.zoom = s; }
  const g = Math.min(maks, Math.max(0, (tinggi() + at + bw - H) / 2)); el.style.setProperty('--geser', `${g}px`);
  // Tengah-tengah, kecuali kalau itu menabrak hiasan atas atau bawah
  const awal = (H - tinggi()) / 2, a = at - g, b = H - (bw - g) - tinggi(), t = Math.max(Math.min(awal, Math.max(a, b)), Math.min(a, b)); ci.style.top = `${(t - awal) / s}px`;
}
const skala = (el) => el.getBoundingClientRect().width / el.offsetWidth || 1;   // koreksi bila halaman sedang diperbesar
export function online(root, d, tamu) {
  const tenang = matchMedia('(prefers-reduced-motion:reduce)').matches, t = themeOf(d.tema);
  pakai(root, d); root.className = `ol t-${t.id} k-${t.kat}`;
  document.title = `${d.judul} · ${namaAcara(d)}`;
  const sect = (cls, ...k) => h('section', { class: `ol-s ${cls}` }, ...k), up = (el, gaya = '') => { el.classList.add('up', ...gaya.split(' ').filter(Boolean)); return el; };
  const hs = (kecil) => ornament(d, kecil, true).map(frag), [ct, cb] = hs(), [ht, hb] = hs(), [, pb] = hs(), e0 = d.acara[0], latar = () => t.pmd ? frag(pemandangan(paletteOf(d))) : null; if (t.pmd) root.classList.add('berpmd', ...(paletteOf(d).dark ? ['gelap'] : []));
  const jdl = (s) => [up(kataan(h('h2', {}, s)), 'kata'), up(garisHias())], hiasan = (bawah) => { const [a, b] = hs(true); return [up(h('div', { class: 'hs at', 'aria-hidden': 'true' }, a)), bawah && up(h('div', { class: 'hs bw', 'aria-hidden': 'true' }, b))]; };
  const gaya = gayaPembuka(d), surat = () => h('div', {}, fotos[0] ? img(fotos[0], '') : mono(d), nama(d), e0 && h('small', {}, tglPanjang(e0.tgl)));

  const fotos = d.foto.map(fotoUrl).filter(Boolean), img = (src, alt, lain = {}) => h('img', { src, alt, referrerpolicy: 'no-referrer', onerror: (e) => cobaServer(e.target, () => (e.target.closest('figure') || e.target).remove()), ...lain });
  // Foto Drive yang gagal dibuka langsung, dicoba sekali lagi lewat server
  const cobaServer = async (el, gagal) => { const id = /[?&]id=([\w-]+)/.exec(el.src)?.[1]; if (!d.slug || !id || el.dataset.ulang) return gagal(); el.dataset.ulang = '1'; try { const u = await lewat(id), i = fotos.indexOf(el.src); if (i >= 0) fotos[i] = u; el.src = u; } catch { gagal(); } };
  const depan = () => t.pmd ? (fotos[0] ? (() => { const b = bingkai(paletteOf(d)); return h('figure', { class: 'ol-bk' }, h('div', { class: 'ol-dpn', style: `clip-path:url(#${b.potong})` }, img(fotos[0], `Foto ${namaAcara(d)}`)), frag(b.svg)); })() : lambang()) : fotos[0] && h('figure', { class: 'ol-dpn' }, img(fotos[0], `Foto ${namaAcara(d)}`));
  const lambang = () => h('div', { class: 'ol-md', 'aria-hidden': 'true' }, frag(medali(paletteOf(d))), h('b', { class: 'k-nama' }, h('span', {}, [d.a, JENIS[d.jenis].dua && d.b].filter((o) => o?.panggil).map((o) => o.panggil.trim()[0].toUpperCase()).join(' & '))));
  if (fotos[0]) root.classList.add('berfoto');
  const lewat = (id) => api('undFile', d.slug, id), idDrive = (u) => /^drive:([\w-]+)$/.exec(u || '')?.[1];
  // Lagu di Drive diambil lewat server sejak sampul tampil, jadi biasanya sudah siap saat dibuka
  const lagu = musik(idDrive(d.lagu) ? lewat(idDrive(d.lagu)) : laguUrl(d.lagu));
  const btnMusik = h('button', { class: 'ol-msk', type: 'button', 'aria-label': 'Nyalakan atau matikan musik', 'aria-pressed': 'false', hidden: true, onclick: () => setMusik(!lagu.jalan) }, h('i'), h('i'), h('i'), h('i'));
  const setMusik = (on) => { on ? lagu.mulai() : lagu.henti(); btnMusik.setAttribute('aria-pressed', String(on)); };
  const gulir = gulirSendiri();
  // Dibuka lewat tombol, atau dengan mengetuk amplopnya
  const buka = () => {
    if (sampul.classList.contains('buka')) return; sampul.classList.add('buka'); scrollTo(0, 0); if (d.musik) { btnMusik.hidden = false; setMusik(true); }
    const mulai = () => { document.documentElement.classList.remove('kunci'); isi.inert = false; root.classList.add('dibuka'); gulir.hidden = false; pasangGerak(root, isi, d); if (!tenang) hujan(root, d); };
    if (tenang) { sampul.remove(); mulai(); } else bukaSampul(sampul, isi, root, d, mulai);
  };
  const amp = gaya === 'amplop' && amplop(d, surat()); if (amp) amp.addEventListener('click', buka);
  const sampul = h('div', { class: `ol-cover p-${gaya}` }, latar(), ct, cb, h('div', { class: 'ol-ci' }, !amp && !fotos[0] && mono(d),
    h('small', { class: 'ol-k' }, d.judul), !amp && depan(), nama(d, 'k-nama besar'), amp, !amp && e0 && h('div', { class: 'ol-tg' }, tglPanjang(e0.tgl)),
    h('div', { class: 'ol-yth' }, h('small', {}, d.jenis === 'ultah' ? 'Spesial untuk' : 'Kepada Yth. Bapak/Ibu/Saudara/i'), h('b', {}, tamu || 'Tamu Undangan')),
    h('button', { class: 'ol-btn', type: 'button', onclick: buka }, 'Buka Undangan')));

  const hitung = waktu(e0, d.zona), kotak = ['Hari', 'Jam', 'Menit', 'Detik'].map(l => [l, h('b', {}, '0')]);
  const detak = () => { const s = Math.max(0, Math.floor((hitung - Date.now()) / 1000)); [s / 86400, s / 3600 % 24, s / 60 % 60, s % 60].forEach((v, i) => { const b = kotak[i][1], x = String(Math.floor(v)).padStart(2, '0'); if (b.textContent === x) return; const a = h('span', {}, x); b.replaceChildren(a); if (!tenang) a.animate({ transform: ['translateY(-70%)', 'none'], opacity: [0, 1] }, { duration: 380, easing: 'cubic-bezier(.2,.8,.2,1)' }); }); };
  const belum = hitung && hitung > Date.now(); if (belum) { detak(); setInterval(detak, 1000); }

  const utc = (x) => x.toISOString().replace(/[-:]|\.\d{3}/g, '');
  const kal = (e) => { const a = waktu(e, d.zona); if (!a) return ''; const z = e.selesai ? waktu(e, d.zona, 1) : new Date(+a + 72e5); return `https://calendar.google.com/calendar/render?${new URLSearchParams({ action: 'TEMPLATE', text: `${e.nama} · ${namaAcara(d)}`, dates: `${utc(a)}/${utc(z)}`, location: `${e.tempat}, ${e.alamat}` })}`; };
  const peta = (e) => https(d.maps) || (e.alamat || e.tempat ? `https://www.google.com/maps/search/?${new URLSearchParams({ api: 1, query: `${e.tempat} ${e.alamat}` })}` : '');
  const link = (href, txt, cls = 'ol-btn grs') => href && h('a', { class: cls, href, target: '_blank', rel: 'noopener noreferrer' }, txt);
  const salin = (txt) => async (e) => { const b = e.currentTarget; try { await navigator.clipboard.writeText(txt); b.textContent = 'Tersalin ✓'; } catch { b.textContent = txt; } setTimeout(() => { b.textContent = 'Salin nomor'; }, 1800); };
  const inisial = (o) => h('span', { class: 'ol-ini', 'aria-hidden': 'true' }, (o.panggil || o.nama || '?').trim()[0].toUpperCase());
  const wajah = (o) => { const f = fotoUrl(o.foto); return f ? h('img', { class: 'ol-wjh', src: f, alt: `Foto ${o.panggil || o.nama}`, referrerpolicy: 'no-referrer', onerror: (e) => cobaServer(e.target, () => e.target.replaceWith(inisial(o))) }) : inisial(o); };
  const profil = (o, sisi) => up(h('div', { class: 'ol-pf' }, wajah(o), h('b', { class: 'k-nama' }, h('span', {}, o.panggil || o.nama)), o.nama && o.nama !== o.panggil && h('strong', {}, o.nama), o.ortu && h('small', {}, o.ortu), igNama(o.ig) && link(`https://www.instagram.com/${igNama(o.ig)}/`, `@${igNama(o.ig)}`, 'ol-ig')), sisi);
  const live = https(d.live), layanan = live && ([[/instagram\.com/, 'Instagram'], [/youtu\.?be/, 'YouTube'], [/zoom\.us/, 'Zoom'], [/tiktok\.com/, 'TikTok'], [/meet\.google/, 'Google Meet'], [/facebook\.com|fb\.watch/, 'Facebook']].find(([r]) => r.test(new URL(live).hostname))?.[1] || '');
  const kisah = d.kisah.filter(k => k.judul || k.isi);

  const no = noWa(d.wa), form = no && h('form', { class: 'ol-frm', onsubmit: (e) => {
    e.preventDefault(); const f = new FormData(e.target), hadir = f.get('hadir');
    const teks = [`Konfirmasi undangan *${namaAcara(d)}*`, `Nama: ${f.get('nama')}`, `Kehadiran: ${hadir}`, hadir === 'Hadir' && `Jumlah: ${f.get('jml')} orang`, f.get('ucap') && `Ucapan: ${f.get('ucap')}`].filter(Boolean).join('\n');
    terbangkan(e.submitter || e.target); window.open(`https://wa.me/${no}?text=${encodeURIComponent(teks)}`, '_blank', 'noopener');
  } }, h('label', {}, 'Nama', h('input', { name: 'nama', required: true, maxlength: '60', value: tamu || '', autocomplete: 'name' })),
    h('div', { class: 'ol-2' }, h('label', {}, 'Kehadiran', h('select', { name: 'hadir' }, ['Hadir', 'Belum pasti', 'Tidak bisa hadir'].map(x => h('option', {}, x)))), h('label', {}, 'Jumlah', h('select', { name: 'jml' }, [1, 2, 3, 4, 5].map(x => h('option', {}, String(x)))))),
    h('label', {}, 'Ucapan & doa', h('textarea', { name: 'ucap', rows: '3', maxlength: '400' })), h('button', { class: 'ol-btn', type: 'submit' }, 'Kirim lewat WhatsApp'));

  const isi = h('main', { class: 'ol-isi' },
    sect('ol-hero', ht, hb, h('div', { class: 'ol-ci' }, d.nuansa === 'islami' && up(h('div', { class: 'k-ar', lang: 'ar', dir: 'rtl' }, BISMILLAH)), up(h('small', { class: 'ol-k' }, d.judul)), (fotos[0] || t.pmd) && up(depan(), 'bsr'), up(nama(d, 'k-nama besar'), 'tulis'), e0 && up(h('div', { class: 'ol-tg' }, tglPanjang(e0.tgl))), h('span', { class: 'ol-gulir', 'aria-hidden': 'true' }, 'Geser ke atas'))),
    d.kutip && sect('ol-kutip alt berhias dua', h('div', { class: 'lekat' }, hiasan(true), up(garisHias()), tinta(h('p', { class: d.kutip.length > 220 ? 'pjg' : '' }, d.kutip)), d.sumber && up(h('small', {}, d.sumber)))),
    sect('ol-org', salam(d, 0) && up(h('h2', { class: 'ol-slm' }, salam(d, 0))), d.pembuka && up(h('p', {}, d.pembuka)), h('div', { class: 'ol-pfs' }, profil(d.a, JENIS[d.jenis].dua ? 'ki' : 'bsr'), JENIS[d.jenis].dua && d.b.panggil && [d.jenis === 'nikah' ? cincin() : up(h('i', { class: 'ol-dan' }, '&')), profil(d.b, 'ka')])),
    belum && sect('ol-cd alt', jdl('Menuju hari bahagia'), up(h('div', { class: 'ol-kt' }, kotak.map(([l, b]) => h('div', {}, b, h('small', {}, l)))))),
    d.acara.length > 0 && sect('ol-acr berhias', hiasan(), jdl('Waktu & tempat'), h('div', { class: 'ol-tpk' }, d.acara.map(e => { const g = tglBagian(e.tgl); return up(h('div', { class: 'ol-krt' }, h('h3', {}, e.nama), g && h('div', { class: 'ol-kal' }, h('span', {}, g.hari), h('b', {}, g.tgl), h('span', {}, `${g.bln} ${g.thn}`)), h('div', { class: 'ol-jam' }, jam(e, d.zona)), h('strong', {}, e.tempat), h('small', {}, e.alamat), h('div', { class: 'ol-aksi' }, link(peta(e), 'Buka peta', 'ol-btn'), link(kal(e), 'Simpan ke kalender'))), 'lipat'); }))),
    live && sect('ol-live alt', jdl('Siaran langsung'), up(h('p', {}, 'Bagi yang belum bisa hadir, acara kami dapat disaksikan secara langsung.')), d.liveKet && up(h('strong', {}, d.liveKet)), up(link(live, layanan ? `Tonton di ${layanan}` : 'Tonton siaran', 'ol-btn'))),
    kisah.length > 0 && sect('ol-ksh', jdl(JENIS[d.jenis].dua ? 'Kisah kami' : 'Cerita singkat'), h('ol', { class: 'ol-tl' }, kisah.map(k => up(h('li', {}, k.waktu && h('small', {}, k.waktu), k.judul && h('h3', {}, k.judul), k.isi && h('p', {}, k.isi)), 'ka')))),
    fotos.length > 0 && sect('ol-gal alt', h('div', { class: 'lekat' }, jdl('Galeri'), h('div', { class: `ol-ft${fotos.length > 2 ? ' ol-jlr' : ''}` }, fotos.map((f, i) => up(h('figure', {}, h('button', { type: 'button', 'aria-label': `Perbesar foto ${i + 1}`, onclick: () => besar(fotos, i) }, img(f, `Foto ${i + 1}`)))))), fotos.length > 2 && h('span', { class: 'ol-hit', 'aria-hidden': 'true' }))),
    d.slug && d.buku ? bukuTamu(d, tamu, sect, jdl, up) : form && sect('ol-rsvp', jdl('Konfirmasi kehadiran'), up(form)),
    (d.rek.some(r => r.no) || d.alamatKado) && sect('ol-kado alt', up(kado()), jdl('Tanda kasih'), up(h('p', {}, 'Doa restu Anda sudah sangat berarti. Bila ingin mengirim tanda kasih, dapat melalui:')), d.rek.filter(r => r.no).map(r => up(h('div', { class: 'ol-rek' }, h('small', {}, r.bank), h('b', {}, r.no), h('span', {}, r.an && `a.n. ${r.an}`), h('button', { class: 'ol-btn grs', type: 'button', onclick: salin(r.no.replace(/[\s-]/g, '')) }, 'Salin nomor')))), d.alamatKado && up(h('div', { class: 'ol-rek' }, h('small', {}, 'Alamat kirim kado'), h('span', {}, d.alamatKado)))),
    sect('ol-end', pb, h('div', { class: 'ol-ci' }, d.penutup && up(h('p', {}, d.penutup)), salam(d, 1) && up(h('p', { class: 'ol-slm' }, salam(d, 1))), up(nama(d), 'tulis'), capSegel(d), d.keluarga && up(h('strong', {}, d.keluarga)), d.turut && up(h('small', {}, `Turut mengundang: ${d.turut}`)))));
  isi.inert = true; document.documentElement.classList.add('kunci');
  root.replaceChildren(...[latar(), isi, sampul, btnMusik, gulir].filter(Boolean));
  // Laptop: sisi kiri menampilkan nama dan foto besar, undangannya digulir di sisi kanan
document.querySelector('.ol-kiri')?.remove(); const layarLebar = matchMedia('(min-width:1000px) and (hover:hover)'), sisiKiri = () => { if (!layarLebar.matches || document.querySelector('.ol-kiri')) return;
    const [k1, k2] = hs(), [k3, k4] = hs(); document.body.append(pakai(h('aside', { class: `ol-kiri t-${t.id} k-${t.kat}${t.pmd ? ' berpmd' : ''}${paletteOf(d).dark ? ' gelap' : ''}`, 'aria-hidden': 'true' }, latar(), h('div', { class: 'kr-h' }, k1, k2), h('div', { class: 'kr-h kn' }, k3, k4), h('div', { class: 'kr-i' }, h('small', { class: 'ol-k' }, d.judul), nama(d, 'k-nama besar'), e0 && h('div', { class: 'ol-tg' }, tglPanjang(e0.tgl)), depan() || mono(d, true))), d));
  }; sisiKiri(); layarLebar.addEventListener('change', sisiKiri);
  const pas = () => [sampul, isi.querySelector('.ol-hero')].forEach(el => el.isConnected && muatLayar(el)); pas(); document.fonts.ready.then(pas); addEventListener('resize', pas); root.querySelectorAll('.ol-dpn img').forEach(i => i.addEventListener('load', pas));
  document.addEventListener('visibilitychange', () => { if (document.hidden && lagu.jalan) { lagu.henti(); lagu.jeda = true; } else if (!document.hidden && lagu.jeda) { lagu.jeda = false; lagu.mulai(); } });
}

// Buku tamu: ucapan tersimpan di Sheets lewat Apps Script dan tampil untuk semua tamu
function bukuTamu(d, tamu, sect, jdl, up) {
  const KD = 'qcode-tamu', perangkat = (() => { try { let v = localStorage.getItem(KD); if (!v) { v = crypto.randomUUID(); localStorage.setItem(KD, v); } return v; } catch { return ''; } })();
  const angka = h('div', { class: 'ol-hdr', hidden: true }), list = h('ul', { class: 'ol-ucp' }), ket = h('p', { class: 'ol-ket', role: 'status' }), lagi = h('button', { class: 'ol-btn grs', type: 'button', hidden: true, onclick: () => muat(hal + 1) }, 'Ucapan sebelumnya');
  const jam = new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium', timeStyle: 'short' }); let hal = 1;
  const tampil = (r, tambah) => {
    hal = r.halaman; angka.hidden = !r.total; lagi.hidden = r.halaman >= r.jumlahHalaman;
    angka.replaceChildren(...[[r.total, 'Ucapan'], [r.hadir, 'Hadir'], [r.tidak, 'Tidak hadir']].map(([n, l]) => h('div', {}, h('b', {}, String(n)), h('small', {}, l))));
    const el = r.daftar.map(u => h('li', {}, h('div', {}, h('b', {}, u.nama), h('span', {}, u.hadir)), u.ucapan && h('p', {}, u.ucapan), h('small', {}, jam.format(new Date(u.waktu)))));
    tambah ? list.append(...el) : list.replaceChildren(...el);
  };
  const muat = async (n) => { lagi.disabled = true; try { tampil(await api('undUcapan', d.slug, n), n > 1); } catch { if (n > 1) ket.textContent = 'Ucapan belum bisa dimuat. Coba lagi.'; } finally { lagi.disabled = false; } };
  const kirim = h('button', { class: 'ol-btn', type: 'submit' }, 'Kirim ucapan'), jml = h('label', {}, 'Jumlah', h('select', { name: 'jml' }, [1, 2, 3, 4, 5].map(x => h('option', {}, String(x)))));
  const form = h('form', { class: 'ol-frm', onsubmit: async (e) => {
    e.preventDefault(); const f = new FormData(form), isi = { nama: f.get('nama'), hadir: f.get('hadir'), jumlah: Number(f.get('jml')), ucapan: f.get('ucap'), situs: f.get('situs'), perangkat };
    kirim.disabled = true; kirim.textContent = 'Mengirim…'; ket.textContent = '';
    try {
      tampil(await api('undKirimUcapan', d.slug, isi)); form.elements.ucap.value = ''; terbangkan(kirim); ket.replaceChildren('Terima kasih, ucapan Anda sudah masuk.');
      const no = noWa(d.wa); if (no) ket.append(' ', h('a', { href: `https://wa.me/${no}?text=${encodeURIComponent(`Konfirmasi undangan *${namaAcara(d)}*\nNama: ${isi.nama}\nKehadiran: ${isi.hadir}${isi.ucapan ? `\nUcapan: ${isi.ucapan}` : ''}`)}`, target: '_blank', rel: 'noopener noreferrer' }, 'Kabari juga lewat WhatsApp'));
    } catch (x) { ket.textContent = x.message; } finally { kirim.disabled = false; kirim.textContent = 'Kirim ucapan'; }
  } }, h('label', {}, 'Nama', h('input', { name: 'nama', required: true, maxlength: '60', value: tamu || '', autocomplete: 'name' })),
    h('div', { class: 'ol-2' }, h('label', {}, 'Kehadiran', h('select', { name: 'hadir', onchange: (e) => { jml.style.visibility = e.target.value === 'Hadir' ? '' : 'hidden'; } }, ['Hadir', 'Belum pasti', 'Tidak hadir'].map(x => h('option', {}, x)))), jml),
    h('label', {}, 'Ucapan & doa', h('textarea', { name: 'ucap', rows: '3', maxlength: '400' })), h('input', { class: 'ol-jbk', name: 'situs', tabindex: '-1', autocomplete: 'off', 'aria-hidden': 'true' }), kirim);
  muat(1);
  return sect('ol-rsvp', jdl('Ucapan & kehadiran'), up(form), ket, angka, list, lagi);
}

// Foto layar penuh: geser atau pencet panah
function besar(fotos, i) {
  const im = h('img', { alt: '', referrerpolicy: 'no-referrer' }), no = h('span'), ke = (n) => { i = (n + fotos.length) % fotos.length; im.src = fotos[i]; no.textContent = `${i + 1} / ${fotos.length}`; }; let x0 = null;
  const dlg = h('dialog', { class: 'ol-bsr', 'aria-label': 'Galeri foto', onclose: () => dlg.remove(), onclick: (e) => { if (e.target === dlg) dlg.close(); }, onkeydown: (e) => { if (e.key === 'ArrowRight') ke(i + 1); if (e.key === 'ArrowLeft') ke(i - 1); },
    ontouchstart: (e) => { x0 = e.touches[0].clientX; }, ontouchend: (e) => { const g = e.changedTouches[0].clientX - x0; if (Math.abs(g) > 45) ke(i + (g < 0 ? 1 : -1)); } },
  im, h('div', {}, h('button', { type: 'button', 'aria-label': 'Foto sebelumnya', onclick: () => ke(i - 1) }, '‹'), no, h('button', { type: 'button', 'aria-label': 'Foto berikutnya', onclick: () => ke(i + 1) }, '›'), h('button', { type: 'button', onclick: () => dlg.close() }, 'Tutup')));
  document.body.append(dlg); ke(i); dlg.showModal();
}

const dataBlob = (u) => { const [a, b] = u.split(','), s = atob(b), n = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) n[i] = s.charCodeAt(i); return new Blob([n], { type: a.slice(5).split(';')[0] }); };

// Musik lembut buatan sendiri (WebAudio): kotak musik dengan akor pelan, tanpa berkas lagu
function musik(url) {
  let ctx, out, timer, langkah = 0, next = 0;
  const AKOR = [[60, 64, 67, 72, 76], [57, 60, 64, 69, 72], [65, 69, 72, 77, 81], [55, 59, 62, 67, 74]], POLA = [0, 2, 3, 4, 3, 2, 1, 3], TEMPO = .46;
  const nada = (m, at, v, dur) => [1, 2, 4].forEach((k, i) => { const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.value = 440 * 2 ** ((m - 69) / 12) * k; g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(v / (1 + i * 3), at + .012); g.gain.exponentialRampToValueAtTime(.0001, at + dur / (1 + i * .6)); o.connect(g).connect(out); o.start(at); o.stop(at + dur); });
  const isi = () => { while (next < ctx.currentTime + 1) { const a = AKOR[Math.floor(langkah / 8) % 4], i = langkah % 8; if (!i) nada(a[0] - 12, next, .09, 3.6); nada(a[POLA[i]] + 12, next, i % 4 ? .045 : .065, 2.2); langkah++; next += TEMPO; } };
  const M = { jalan: false, jeda: false,
    mulai() { try { if (!ctx) { ctx = new AudioContext(); out = ctx.createGain(); out.connect(ctx.destination); } ctx.resume(); out.gain.setTargetAtTime(.9, ctx.currentTime, .4); next = ctx.currentTime + .15; clearInterval(timer); timer = setInterval(isi, 250); isi(); M.jalan = true; } catch { /* peramban tanpa WebAudio: undangan tetap jalan */ } },
    henti() { clearInterval(timer); if (ctx) { out.gain.setTargetAtTime(0, ctx.currentTime, .12); setTimeout(() => { if (!M.jalan) ctx.suspend(); }, 700); } M.jalan = false; } };
  if (!url) return M;
  // Lagu pilihan sendiri; kalau gagal dimuat, kembali ke musik bawaan
  // url boleh berupa janji (lagu dari server): diputar begitu siap
  const au = new Audio(); au.loop = true; au.preload = 'auto'; au.volume = .75; let gagal = false, siap = false;
  Promise.resolve(url).then(async (u) => { au.src = u.startsWith('data:') ? URL.createObjectURL(dataBlob(u)) : u; siap = true; if (L.jalan) L.mulai(); }).catch(() => { gagal = true; if (L.jalan) M.mulai(); });
  const L = { jalan: false, jeda: false,
    mulai() { L.jalan = true; if (gagal) return M.mulai(); if (!siap) return; au.play().catch((e) => { if (e.name !== 'AbortError' && L.jalan && !gagal) { gagal = true; M.mulai(); } }); },
    henti() { L.jalan = false; au.pause(); M.henti(); } };
  return L;
}
