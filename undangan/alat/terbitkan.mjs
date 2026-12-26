// Terbitkan undangan ke link pendek: node alat/terbitkan.mjs cadangan.json nama-pendek
// Hasil: u/<nama>.json + u/<nama>/1.jpg dst. Daftar tamu & pesan WA tidak ikut diterbitkan.
import { readFileSync, writeFileSync, mkdirSync, rmSync } from 'node:fs';
import { rapikan, slugOk } from '../data.js';

const [, , berkas, slug] = process.argv, x = JSON.parse(readFileSync(berkas, 'utf8')), d = rapikan(x);
if (!d || !slugOk(slug)) throw new Error('Cadangan tidak dikenali atau nama pendek salah (huruf kecil, angka, tanda -).');
const akar = new URL('../u/', import.meta.url), foto = (x.fotoHp || []).slice(0, 10);
rmSync(new URL(`${slug}/`, akar), { recursive: true, force: true });
if (foto.length) mkdirSync(new URL(`${slug}/`, akar), { recursive: true });
const jalur = foto.map((f, i) => { const m = /^data:image\/jpeg;base64,([A-Za-z0-9+/=]+)$/.exec(f); if (!m) throw new Error(`Foto ${i + 1} rusak`); writeFileSync(new URL(`${slug}/${i + 1}.jpg`, akar), Buffer.from(m[1], 'base64')); return `u/${slug}/${i + 1}.jpg`; });
d.foto = [...jalur, ...d.foto].slice(0, 10);
writeFileSync(new URL(`${slug}.json`, akar), JSON.stringify(d));
console.log(`Terbit: /undangan/?u=${slug} · ${jalur.length} foto`);
