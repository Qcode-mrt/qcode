// Link pendek /u/nama. Halamannya sama dengan /undangan/, tetapi judul & gambar untuk WhatsApp diisi
// sesuai undangannya, karena WhatsApp membaca HTML tanpa menjalankan JavaScript.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { gas, slugOk, idGambar } from './_gas.mjs';

const HALAMAN = readFileSync(join(process.cwd(), 'undangan/index.html'), 'utf8');
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const teks = (v, n) => typeof v === 'string' ? v.replace(/\s+/g, ' ').trim().slice(0, n) : '';
const tanggal = (t) => /^\d{4}-\d{2}-\d{2}$/.test(t || '') ? new Intl.DateTimeFormat('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${t}T00:00:00Z`)) : '';

export function isiMeta(html, d, slug, asal) {
  const nama = [teks(d.a?.panggil || d.a?.nama, 60), teks(d.b?.panggil, 60)].filter(Boolean).join(' & '), e = d.acara?.[0] || {}, id = idGambar(d);
  const judul = [teks(d.judul, 80) || 'Undangan', nama].filter(Boolean).join(' '), ket = [tanggal(e.tgl), teks(e.tempat, 80)].filter(Boolean).join(' · ') || 'Buka untuk melihat undangan dan detail acaranya.';
  const ganti = (h, prop, v) => h.replace(new RegExp(`(<meta (?:property|name)="${prop}" content=")[^"]*`), (_, awal) => awal + esc(v));
  let h = ganti(ganti(ganti(html, 'og:title', judul), 'og:description', ket), 'description', ket).replace(/<title>[^<]*/, () => `<title>${esc(judul)}`);
  if (id) h = ganti(h, 'og:image', `${asal}/api/og?u=${slug}&v=${id}`).replace('<link rel="icon"', '<meta property="og:image:width" content="1200">\n<meta property="og:image:height" content="630">\n<link rel="icon"');
  return h;
}

export default async function handler(req, res) {
  const slug = String(req.query.slug || '').toLowerCase(), host = String(req.headers['x-forwarded-host'] || req.headers.host || '');
  const asal = `https://${/^[\w.-]+(:\d+)?$/.test(host) ? host : 'qcode-mrt.vercel.app'}`;
  let html = HALAMAN.replace('<meta charset="utf-8">', '<meta charset="utf-8">\n<base href="/undangan/">'), simpan = 'no-store';
  if (slugOk(slug)) {
    // Gagal atau terlalu lama: halaman tetap dibuka, hanya gambar WA-nya yang umum
    try { html = isiMeta(html, await gas('undAmbil', [slug], 7000), slug, asal); simpan = 'public, max-age=0, s-maxage=300, stale-while-revalidate=2592000'; } catch (e) { console.warn("undangan", slug, e.message); }
  }
  res.setHeader('Content-Type', 'text/html; charset=utf-8'); res.setHeader('Cache-Control', simpan);
  res.status(200).send(html);
}
