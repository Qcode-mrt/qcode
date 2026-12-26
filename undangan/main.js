// Pintu masuk: link tamu (#u=… atau ?u=nama-pendek) membuka undangan; selain itu membuka pembuat undangan.
import { buka, rapikan, slugOk } from './data.js';
import { online, h } from './view.js';

const app = document.getElementById('app');
const P = new URLSearchParams(location.hash.slice(1)), Q = new URLSearchParams(location.search);
addEventListener('hashchange', () => location.reload());

const kode = P.get('u'), slug = Q.get('u');
if (kode || slug) {
  let d = kode && buka(kode), pesanGagal = slug ? 'Undangan ini sudah tidak tersedia, atau link-nya salah ketik.' : 'Link-nya terpotong atau tidak lengkap. Minta pengirim mengirim ulang link undangannya.';
  // Link pendek: isi undangan diambil dari Apps Script QCode
  if (!d && slug && slugOk(slug)) {
    app.replaceChildren(h('div', { class: 'tunggu', role: 'status' }, h('i', { 'aria-hidden': 'true' }), h('p', {}, 'Membuka undangan…')));
    const { api } = await import('./api.js');
    try { d = rapikan(await api('undAmbil', slug)); if (d) d.slug = slug; }
    catch (e) { if (e.message !== 'UNDANGAN_TIDAK_ADA') pesanGagal = 'Koneksi ke server terputus. Cek internet, lalu muat ulang halaman ini.'; }
  }
  // Pratinjau di editor: pakai foto yang tersimpan di HP/laptop ini
  if (d && P.get('hp')) { const F = await import('./foto.js'), f = await F.ambil(P.get('hp')), x = await F.ambilLain(P.get('hp')); if (f.length) d.foto = [...f, ...d.foto].slice(0, 10); d.a.foto = x.muka.a || d.a.foto; d.b.foto = x.muka.b || d.b.foto; d.lagu = x.lagu || d.lagu; }
  if (d) online(app, d, (P.get('to') || Q.get('to') || '').slice(0, 80));
  else app.replaceChildren(h('div', { class: 'rusak' }, h('h1', {}, 'Undangan tidak bisa dibuka'), h('p', {}, pesanGagal)));
} else {
  (await import('./editor.js')).mulai(app);
}
