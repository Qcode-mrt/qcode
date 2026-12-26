// Pintu masuk: link tamu (#u=… atau ?u=nama-pendek) membuka undangan; selain itu membuka pembuat undangan.
import { buka, rapikan, slugOk } from './data.js';
import { online, h } from './view.js';

const app = document.getElementById('app');
const P = new URLSearchParams(location.hash.slice(1)), Q = new URLSearchParams(location.search);
addEventListener('hashchange', () => location.reload());

const kode = P.get('u'), slug = Q.get('u');
if (kode || slug) {
  let d = kode && buka(kode);
  // Link pendek: isi undangan disimpan sebagai berkas u/<nama>.json di repo
  if (!d && slug && slugOk(slug)) d = await fetch(`u/${slug}.json`).then(r => r.ok ? r.json() : null).then(rapikan).catch(() => null);
  // Pratinjau di editor: pakai foto yang tersimpan di HP/laptop ini
  if (d && P.get('hp')) { const F = await import('./foto.js'), f = await F.ambil(P.get('hp')), x = await F.ambilLain(P.get('hp')); if (f.length) d.foto = [...f, ...d.foto].slice(0, 10); d.a.foto = x.muka.a || d.a.foto; d.b.foto = x.muka.b || d.b.foto; d.lagu = x.lagu || d.lagu; }
  if (d) online(app, d, (P.get('to') || Q.get('to') || '').slice(0, 80));
  else app.replaceChildren(h('div', { class: 'rusak' }, h('h1', {}, 'Undangan tidak bisa dibuka'), h('p', {}, 'Link-nya terpotong atau tidak lengkap. Minta pengirim mengirim ulang link undangannya.')));
} else {
  (await import('./editor.js')).mulai(app);
}
