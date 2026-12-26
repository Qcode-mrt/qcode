// Terbitkan undangan ke link pendek: node alat/terbitkan.mjs cadangan.json nama-pendek
// Hasil: u/<nama>.json + u/<nama>/1.jpg dst. Daftar tamu & pesan WA tidak ikut diterbitkan.
import { readFileSync, writeFileSync, mkdirSync, rmSync } from 'node:fs';
import { rapikan, slugOk } from '../data.js';

const [, , berkas, slug] = process.argv, x = JSON.parse(readFileSync(berkas, 'utf8')), d = rapikan(x);
if (!d || !slugOk(slug)) throw new Error('Cadangan tidak dikenali atau nama pendek salah (huruf kecil, angka, tanda -).');
const akar = new URL('../u/', import.meta.url), foto = (x.fotoHp || []).slice(0, 10);
rmSync(new URL(`${slug}/`, akar), { recursive: true, force: true });
const muka = Object.entries(x.fotoMuka || {}).filter(([k, v]) => /^[ab]$/.test(k) && v), lagu = /^data:audio\/(mpeg|mp4);base64,([A-Za-z0-9+/=]+)$/.exec(x.laguHp || '');
if (foto.length || muka.length || lagu) mkdirSync(new URL(`${slug}/`, akar), { recursive: true });
const simpan = (f, n) => { const m = /^data:image\/jpeg;base64,([A-Za-z0-9+/=]+)$/.exec(f); if (!m) throw new Error(`Foto ${n} rusak`); writeFileSync(new URL(`${slug}/${n}.jpg`, akar), Buffer.from(m[1], 'base64')); return `u/${slug}/${n}.jpg`; };
const jalur = foto.map((f, i) => simpan(f, i + 1));
for (const [k, v] of muka) d[k].foto = simpan(v, k);
if (lagu) { const n = `lagu.${lagu[1] === 'mpeg' ? 'mp3' : 'm4a'}`; writeFileSync(new URL(`${slug}/${n}`, akar), Buffer.from(lagu[2], 'base64')); d.lagu = `u/${slug}/${n}`; }
d.foto = [...jalur, ...d.foto].slice(0, 10);
writeFileSync(new URL(`${slug}.json`, akar), JSON.stringify(d));
console.log(`Terbit: /undangan/?u=${slug} · ${jalur.length} foto galeri, ${muka.length} foto mempelai, ${lagu ? 'dengan' : 'tanpa'} lagu`);
