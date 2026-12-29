// Lemari baju karyawan: model, warna, dan pelengkap. Pilihan tersimpan di perangkat ini.
const KUNCI = 'qcode-kantor-baju';
export const MODEL = { kemeja: 'Kemeja', dasi: 'Kemeja dasi', kaos: 'Kaos', polo: 'Polo', batik: 'Batik', koko: 'Koko', hoodie: 'Hoodie', jaket: 'Jaket', jas: 'Jas', rompi: 'Rompi safety', wearpack: 'Wearpack' };
export const WARNA = { '#f2c14e': 'Kuning', '#1f7fc4': 'Biru', '#c2255c': 'Merah muda', '#2e8b57': 'Hijau', '#e8731c': 'Oranye', '#4a1d5e': 'Ungu', '#d6322c': 'Merah', '#2f7d74': 'Toska', '#f4efe6': 'Putih', '#33363f': 'Hitam', '#8a5634': 'Cokelat', '#8a94a3': 'Abu' };
export const TUTUP = { '': 'Tanpa topi', topi: 'Topi', helm: 'Helm', peci: 'Peci' };
const PUTIH = '#fbf6ee', GELAP = '#2a222e';
/** Gelapkan atau terangkan warna heksa; k di bawah 1 = lebih gelap. */
const nada = (w, k) => '#' + [1, 3, 5].map((i) => { const v = parseInt(w.slice(i, i + 2), 16); return Math.round(k < 1 ? v * k : v + (255 - v) * (k - 1)).toString(16).padStart(2, '0'); }).join('');
const terang = (w) => parseInt(w.slice(1, 3), 16) * .3 + parseInt(w.slice(3, 5), 16) * .59 + parseInt(w.slice(5, 7), 16) * .11 > 150;

/** Badan baju. p = perakit bentuk dari dunia.js; bagian depan di z = .15. */
export function gambarBaju(p, r) {
  const w = r.baju, g = nada(w, .72), t = nada(w, 1.35), kancing = (z = .158) => { for (const y of [.58, .68, .78, .88]) p.kotak(0, y, z, .026, .026, .012, terang(w) ? g : PUTIH); }, kerah = (c) => { for (const s of [-1, 1]) p.kotak(s * .075, .95, .13, .13, .06, .08, c, { rz: s * .35, r: .015 }); }, dada = { r: .12 };
  switch (r.model) {
    case 'kaos': p.kotak(0, .5, 0, .46, .52, .3, w, dada).kotak(0, .8, .003, .465, .07, .304, t, { r: .02 }).kotak(0, .7, .003, .465, .035, .304, g, { r: .015 }).kotak(0, .985, .02, .2, .035, .2, g, { r: .015 }); break;
    case 'polo': p.kotak(0, .5, 0, .46, .52, .3, w, dada).kotak(0, .86, .152, .07, .15, .012, g).kotak(.12, .8, .152, .07, .05, .01, terang(w) ? '#c2255c' : PUTIH); kerah(t); break;
    case 'batik': p.kotak(0, .5, 0, .46, .52, .3, w, dada); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) for (const s of [1, -1]) p.kotak(-.15 + i * .1 + (j % 2) * .035, .56 + j * .11, s * .15, .055, .055, .012, (i + j) % 2 ? '#f0c04f' : nada(w, .55), { rz: .785 }); p.kotak(0, .54, .157, .02, .44, .01, g); kerah(nada(w, .55)); break;
    case 'koko': p.kotak(0, .44, 0, .47, .58, .31, w, dada).kotak(0, .97, .01, .24, .06, .24, g, { r: .02 }).kotak(0, .7, .158, .1, .32, .012, terang(w) ? '#c9973a' : '#f0d58a', { r: .01 }).kotak(0, .7, .166, .05, .3, .008, w); break;
    case 'hoodie': p.kotak(0, .48, 0, .5, .55, .34, w, { r: .13 }).kotak(0, .9, -.13, .38, .2, .18, g, { r: .08 }).kotak(0, .55, .172, .28, .14, .02, g, { r: .03 }); for (const s of [-1, 1]) p.kotak(s * .055, .77, .172, .018, .16, .014, PUTIH); p.kotak(0, .47, 0, .47, .07, .32, g, { r: .03 }); break;
    case 'jaket': p.kotak(0, .5, 0, .49, .53, .33, w, dada).kotak(0, .54, .162, .13, .44, .012, PUTIH).kotak(0, .47, 0, .47, .07, .32, g, { r: .03 }).kotak(0, .95, -.01, .32, .08, .26, g, { r: .03 }); for (const s of [-1, 1]) p.kotak(s * .08, .54, .17, .025, .44, .014, g).kotak(s * .16, .62, .167, .1, .02, .012, g); break;
    case 'jas': p.kotak(0, .47, 0, .49, .56, .32, w, dada).kotak(0, .66, .158, .15, .32, .012, PUTIH).kotak(0, .66, .168, .055, .27, .012, r.dasi || '#c2255c').kotak(.15, .8, .163, .08, .035, .01, PUTIH); for (const s of [-1, 1]) p.kotak(s * .095, .79, .165, .06, .3, .02, g, { rz: s * -.22, r: .01 }); for (const y of [.53, .61]) p.kotak(.03, y, .17, .028, .028, .01, GELAP); break;
    case 'rompi': p.kotak(0, .5, 0, .46, .52, .3, '#33475a', dada).kotak(0, .5, .004, .485, .47, .315, w, { r: .1 }).kotak(0, .54, .162, .03, .42, .012, '#33475a'); for (const y of [.58, .74]) p.kotak(0, y, .004, .492, .05, .322, '#f4f0c8', { r: .012 }); for (const s of [-1, 1]) p.kotak(s * .14, .85, .16, .05, .2, .012, '#f4f0c8'); break;
    case 'wearpack': p.kotak(0, .48, 0, .47, .54, .31, w, dada).kotak(0, .5, .158, .022, .46, .012, '#cfd6da').kotak(0, .5, 0, .475, .06, .315, GELAP, { r: .02 }).kotak(0, .73, .003, .478, .045, .316, '#f4f0c8', { r: .012 }); for (const s of [-1, 1]) p.kotak(s * .13, .82, .158, .12, .09, .012, g, { r: .01 }); kerah(g); break;
    case 'kemeja': case 'dasi': p.kotak(0, .5, 0, .46, .52, .3, w, dada); kerah(t); r.model === 'dasi' ? p.kotak(0, .62, .154, .075, .28, .02, r.dasi || (terang(w) ? '#4a1d5e' : '#f2a11f')).kotak(0, .9, .156, .085, .055, .026, r.dasi || (terang(w) ? '#4a1d5e' : '#f2a11f')) : kancing(); p.kotak(.13, .74, .152, .11, .1, .01, g, { r: .008 }); break;
    default: p.kotak(0, .5, 0, .46, .52, .3, w, dada); if (r.rompi) p.kotak(0, .52, .012, .48, .4, .3, r.rompi, { r: .1 }).kotak(0, .66, .165, .42, .05, .01, '#f4f0c8'); if (r.dasi) p.kotak(0, .62, .152, .07, .26, .02, r.dasi);
  }
  if (r.kartu) p.kotak(.1, .7, .172, .1, .13, .02, '#fff').kotak(.1, .77, .184, .06, .03, .006, '#1f7fc4');
}
export const lenganPendek = (r) => ['kaos', 'polo', 'rompi'].includes(r.model) && r.gaya !== 'hijab';
export const warnaLengan = (r) => r.model === 'rompi' ? '#33475a' : r.baju;
export const warnaCelana = (r) => r.model === 'wearpack' ? nada(r.baju, .9) : r.celana || '#3b3045';

const baca = () => { try { return JSON.parse(localStorage.getItem(KUNCI)) || {}; } catch { return {}; } }, tulis = (o) => { try { localStorage.setItem(KUNCI, JSON.stringify(o)); } catch { /* penyimpanan terblokir */ } };
const WAJAR = { model: (v) => v in MODEL, baju: (v) => v in WARNA, tutup: (v) => v in TUTUP, kacamata: (v) => typeof v === 'boolean' };
export const lemari = {
  /** Pilihan tersimpan satu karyawan; nilai yang tidak dikenal dibuang. */
  punya: (id) => Object.fromEntries(Object.entries(baca()[id] || {}).filter(([k, v]) => WAJAR[k]?.(v))),
  pakai(id, ubah) { const s = baca(); s[id] = { ...this.punya(id), ...ubah }; tulis(s); },
  lepas(id) { const s = baca(); delete s[id]; tulis(s); },
  /** Gabungkan rupa asli dengan pilihan pemilik. */
  rupa(d) {
    const p = this.punya(d.id), r = { ...d.rupa }; if (p.model) r.model = p.model; if (p.baju) { r.baju = p.baju; r.model ||= 'kemeja'; } if (typeof p.kacamata === 'boolean') r.kacamata = p.kacamata;
    if (p.tutup !== undefined && r.gaya !== 'hijab') { const asli = r.gaya; r.gaya = p.tutup || (['topi', 'helm'].includes(asli) ? '' : asli); if (['topi', 'helm'].includes(asli) && r.gaya !== asli) r.rambut = '#241a1e'; else if (r.gaya && r.gaya !== asli) r.rambutAsli = d.rupa.rambut; if (r.gaya !== asli && r.gaya) r.rambut = r.gaya === 'helm' ? '#f5c518' : r.gaya === 'peci' ? '#211b26' : r.baju; }
    return r;
  },
};
/** Isi lemari untuk panel. h = pembuat elemen; ganti() dipanggil tiap ada perubahan. */
export function gambarLemari(h, d, ganti) {
  const w = h('div', { class: 'lemari' }), ubah = (u) => { lemari.pakai(d.id, u); ganti(); segar(); };
  const baris = (judul, isi, kelas = '') => h('fieldset', {}, h('legend', {}, judul), h('div', { class: kelas }, isi));
  function segar() {
    const r = lemari.rupa(d), hijab = d.rupa.gaya === 'hijab', kini = document.activeElement?.dataset?.k, tb = (k, aktif, isi, u, x = {}) => h('button', { type: 'button', 'data-k': k, 'aria-pressed': String(aktif), onclick: () => ubah(u), ...x }, isi);
    w.replaceChildren(baris('Model', Object.entries(MODEL).map(([k, n]) => tb(`m-${k}`, (r.model || '') === k, n, { model: k }))),
      baris('Warna', Object.entries(WARNA).map(([k, n]) => tb(`w-${k}`, r.baju === k, h('span', { class: 'sr' }, n), { baju: k }, { title: n, style: `--c:${k}` })), 'warna'),
      baris('Pelengkap', [tb('kc', !!r.kacamata, 'Kacamata', { kacamata: !r.kacamata }), ...(hijab ? [] : Object.entries(TUTUP).map(([k, n]) => tb(`t-${k}`, (['topi', 'helm', 'peci'].includes(r.gaya) ? r.gaya : '') === k, n, { tutup: k })))]),
      h('button', { type: 'button', class: 'asal', 'data-k': 'asal', onclick: () => { lemari.lepas(d.id); ganti(); segar(); } }, 'Kembali ke baju awal'));
    if (kini) w.querySelector(`[data-k="${CSS.escape(kini)}"]`)?.focus({ preventScroll: true });
  }
  segar(); return w;
}
