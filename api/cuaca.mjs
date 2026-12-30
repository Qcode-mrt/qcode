// Cuaca hasil pengamatan (bukan perkiraan) dari stasiun bandara terdekat, sumber: METAR aviationweather.gov (NOAA).
// Lewat server karena layanan itu tidak bisa dipanggil langsung dari browser.
const JARAK_MAKS = 40, UMUR_MAKS = 100;   // km, menit
const NAMA = { WIII: 'Bandara Soekarno-Hatta', WIHH: 'Bandara Halim' };
const rad = Math.PI / 180;
const jarak = (a, b, c, d) => { const s = Math.sin((c - a) * rad / 2) ** 2 + Math.cos(a * rad) * Math.cos(c * rad) * Math.sin((d - b) * rad / 2) ** 2; return 12742 * Math.asin(Math.sqrt(s)); };

/** METAR → [kode WMO, keterangan]. Awalan VC (sekitar) berarti tidak terjadi di titik itu. */
export function baca(raw) {
  const isi = String(raw || '').replace(/^(METAR|SPECI)\s+/, '').split(/\s(?:RMK|NOSIG|TEMPO|BECMG)\b/)[0], kata = isi.split(/\s+/).slice(2);
  const cuaca = kata.filter((k) => /^(\+|-|VC)?(MI|PR|BC|DR|BL|SH|TS|FZ)?(DZ|RA|SN|GR|GS|BR|FG|FU|VA|DU|SA|HZ)*$/.test(k) && k), dekat = cuaca.filter((k) => k.startsWith('VC')), sini = cuaca.filter((k) => !k.startsWith('VC'));
  const ada = (r) => sini.find((k) => r.test(k)), hujan = ada(/RA/);
  if (ada(/TS/)) return [95, hujan ? 'Hujan petir' : 'Ada petir'];
  if (hujan) return hujan[0] === '-' ? [61, 'Hujan ringan'] : hujan[0] === '+' ? [65, 'Hujan deras'] : [63, 'Hujan'];
  if (ada(/DZ/)) return [51, 'Gerimis'];
  if (ada(/FG/)) return [45, 'Berkabut'];
  const tutup = kata.some((k) => /^(BKN|OVC)\d/.test(k)) ? 3 : kata.some((k) => /^SCT\d/.test(k)) ? 2 : kata.some((k) => /^FEW\d/.test(k)) ? 1 : 0;
  const nama = tutup === 3 ? 'Berawan' : tutup ? 'Cerah berawan' : 'Cerah';
  return [tutup, dekat.some((k) => /TS/.test(k)) ? `${nama}, petir di sekitar` : dekat.length ? `${nama}, hujan di sekitar` : ada(/HZ|FU/) ? `${nama}, udara kabur` : nama];
}
const lembap = (t, d) => Math.round(100 * Math.exp(17.625 * d / (243.04 + d) - 17.625 * t / (243.04 + t)));

export function pilih(daftar, lat, lon, kini = Date.now()) {
  return (Array.isArray(daftar) ? daftar : []).map((m) => ({ m, km: jarak(lat, lon, +m.lat, +m.lon), t: Number(m.obsTime) * 1000 || Date.parse(m.reportTime) }))
    .filter((x) => x.km <= JARAK_MAKS && kini - x.t < UMUR_MAKS * 6e4 && Number.isFinite(+x.m.temp) && x.m.temp !== null).sort((a, b) => a.km - b.km || b.t - a.t)
    .map(({ m, km, t }) => { const [kode, teks] = baca(m.rawOb); return { stasiun: m.icaoId, nama: NAMA[m.icaoId] || `Bandara ${String(m.name || m.icaoId).split(',')[0].replace(/\//g, '-').replace(/\s+(Intl|Arpt|Airport)\b.*/i, '').trim()}`, km: Math.round(km), waktu: t, suhu: Math.round(m.temp), lembap: Number.isFinite(+m.dewp) && m.dewp !== null ? lembap(+m.temp, +m.dewp) : null, angin: Math.round((+m.wspd || 0) * 1.852), kode, teks }; })[0] || null;
}

export default async function handler(req, res) {
  const lat = Number(req.query.lat), lon = Number(req.query.lon);
  res.setHeader('Access-Control-Allow-Origin', '*');
  if (!req.query.lat || !req.query.lon || !(Math.abs(lat) <= 85) || !(Math.abs(lon) <= 180)) return res.status(400).json({ error: 'lokasi' });
  const kotak = [lat - .4, lon - .4, lat + .4, lon + .4].map((x) => x.toFixed(2)).join(',');
  try {
    const r = await fetch(`https://aviationweather.gov/api/data/metar?bbox=${kotak}&format=json&hours=2`, { headers: { 'User-Agent': 'QCode-Portal/1.0', Accept: 'application/json' }, signal: AbortSignal.timeout(8000) });
    const isi = r.status === 204 ? '' : await r.text(); if (!r.ok) throw new Error(`metar ${r.status}`);
    res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=300');
    res.status(200).json({ amatan: pilih(isi ? JSON.parse(isi) : [], lat, lon) });
  } catch (e) { console.warn('cuaca', e.message); res.setHeader('Cache-Control', 'no-store'); res.status(200).json({ amatan: null }); }
}
