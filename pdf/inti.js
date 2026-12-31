// Bagian bersama: membuka PDF, menggambar halaman, dan membuat JPG. Pustaka baru dimuat saat dipakai.
let _js, _lib;
export const pdfjs = async () => { if (!_js) { _js = await import('./lib/pdf.min.js'); _js.GlobalWorkerOptions.workerSrc = new URL('lib/pdf.worker.min.js', import.meta.url).href; } return _js; };
export const pdflib = async () => (_lib ??= await import('./lib/pdf-lib.esm.min.js'));
export const byte = async (f) => new Uint8Array(await f.arrayBuffer());
/** PDF untuk dibaca dan digambar. Isi disalin karena pekerja mengambil alih memorinya. */
export async function buka(b) { const j = await pdfjs(); try { return await j.getDocument({ data: b.slice(), isEvalSupported: false, standardFontDataUrl: new URL('lib/fonts/', import.meta.url).href }).promise; } catch (e) { throw Error(/password/i.test(e.name + e.message) ? 'PDF ini dikunci sandi. Buka dulu di aplikasi PDF, simpan tanpa sandi, lalu coba lagi.' : 'Berkas ini bukan PDF yang utuh.'); } }
/** PDF untuk disunting. */
export async function ubah(b) { const L = await pdflib(); try { return await L.PDFDocument.load(b, { updateMetadata: false }); } catch (e) { throw Error(/encrypt/i.test(e.message) ? 'PDF ini dikunci sandi. Simpan dulu tanpa sandi, lalu coba lagi.' : 'Berkas ini bukan PDF yang utuh.'); } }
export const kanvas = (w, t) => Object.assign(document.createElement('canvas'), { width: Math.max(1, Math.round(w)), height: Math.max(1, Math.round(t)) });
export const jpg = (c, mutu) => new Promise((r, g) => c.toBlob(async (b) => b ? r(new Uint8Array(await b.arrayBuffer())) : g(Error('Gambarnya terlalu besar untuk perangkat ini.')), 'image/jpeg', mutu));
export const buang = (c) => { c.width = c.height = 0; };   // melepas memori kanvas di HP
export async function gambarHalaman(hal, dpi, maks = 5000) { const a = hal.getViewport({ scale: 1 }), v = hal.getViewport({ scale: Math.min(dpi / 72, maks / Math.max(a.width, a.height)) }), c = kanvas(v.width, v.height), g = c.getContext('2d', { alpha: false }); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); await hal.render({ canvasContext: g, viewport: v }).promise; return c; }
export const jeda = () => new Promise((r) => setTimeout(r, 0));
