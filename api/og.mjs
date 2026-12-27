// Gambar pratinjau WhatsApp milik satu undangan (diunggah saat undangan diterbitkan).
import { gas, slugOk, idGambar } from './_gas.mjs';

export default async function handler(req, res) {
  const slug = String(req.query.u || '');
  try {
    if (!slugOk(slug)) throw new Error('slug');
    const id = idGambar(await gas('undAmbil', [slug], 7000));
    if (!id) throw new Error('kosong');
    const m = /^data:image\/jpeg;base64,([A-Za-z0-9+/=]+)$/.exec(await gas('undFile', [slug, id], 15000));
    if (!m) throw new Error('jenis');
    // ?v= berisi id file, jadi gambar baru selalu punya alamat baru dan yang ini aman disimpan lama
    res.setHeader('Content-Type', 'image/jpeg'); res.setHeader('Cache-Control', req.query.v === id ? 'public, max-age=86400, s-maxage=31536000' : 'public, s-maxage=300');
    res.status(200).send(Buffer.from(m[1], 'base64'));
  } catch (e) { console.warn("gambar", slug, e.message); res.setHeader('Cache-Control', 'no-store'); res.setHeader('Location', '/undangan/og.jpg'); res.status(302).end(); }
}
