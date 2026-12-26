// Pintu masuk: link tamu (#u=… atau ?u=nama-pendek) membuka undangan; selain itu membuka pembuat undangan.
import { buka, rapikan } from './data.js';
import { online, h } from './view.js';

const app = document.getElementById('app');
const P = new URLSearchParams(location.hash.slice(1)), Q = new URLSearchParams(location.search);
addEventListener('hashchange', () => location.reload());

const kode = P.get('u'), slug = Q.get('u');
if (kode || slug) {
  let d = kode && buka(kode);
  // Link pendek: isi undangan disimpan sebagai berkas u/<nama>.json di repo
  if (!d && slug && /^[a-z0-9-]{2,60}$/.test(slug)) d = await fetch(`u/${slug}.json`).then(r => r.ok ? r.json() : null).then(rapikan).catch(() => null);
  if (d) online(app, d, (P.get('to') || Q.get('to') || '').slice(0, 80));
  else app.replaceChildren(h('div', { class: 'rusak' }, h('h1', {}, 'Undangan tidak bisa dibuka'), h('p', {}, 'Link-nya terpotong atau tidak lengkap. Minta pengirim mengirim ulang link undangannya.')));
} else {
  (await import('./editor.js')).mulai(app);
}
