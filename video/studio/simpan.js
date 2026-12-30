// Proyek dan media disimpan di perangkat ini saja (IndexedDB). Kalau penyimpanan terkunci (mode samaran), tetap jalan di memori.
let db; const RAM = { media: new Map(), proyek: new Map() };
const buka = () => db ??= new Promise((ok) => { try { const r = indexedDB.open('qcode-studio-video', 1); r.onupgradeneeded = () => { r.result.createObjectStore('media'); r.result.createObjectStore('proyek'); }; r.onsuccess = () => ok(r.result); r.onerror = () => ok(null); } catch { ok(null); } });
const minta = async (gudang, mode, f) => { const d = await buka(); if (!d) return undefined; return new Promise((ok) => { try { const r = f(d.transaction(gudang, mode).objectStore(gudang)); r.onsuccess = () => ok(r.result); r.onerror = () => ok(undefined); } catch { ok(undefined); } }); };
export const taruh = async (g, k, v) => { RAM[g].set(k, v); await minta(g, 'readwrite', (s) => s.put(v, k)); };
export const ambil = async (g, k) => RAM[g].get(k) ?? await minta(g, 'readonly', (s) => s.get(k));
export const hapus = async (g, k) => { RAM[g].delete(k); await minta(g, 'readwrite', (s) => s.delete(k)); };
export const semuaProyek = async () => { const L = await minta('proyek', 'readonly', (s) => s.getAll()); const m = new Map((L || []).map((p) => [p.id, p])); for (const [k, p] of RAM.proyek) m.set(k, p); return [...m.values()].sort((a, b) => b.diubah - a.diubah); };
/** Buang media yang tidak dipakai proyek mana pun. */
export async function bersihkan() { const pakai = new Set((await semuaProyek()).flatMap((p) => [...p.adegan.map((a) => a.media), p.lagu, p.logoku]).filter(Boolean)), k = await minta('media', 'readonly', (s) => s.getAllKeys()) || []; for (const x of k) if (!pakai.has(x)) await hapus('media', x); }
