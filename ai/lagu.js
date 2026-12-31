// Setel lagu dari obrolan: perintahnya dibaca di sini (tanpa server), lalu diputar lewat pemutar resmi YouTube.
import { ALBUM, DAERAH, DANGDUT, LAGU, RELIGI, SHOLAWAT, SUASANA } from './lagu-data.js';
const SAYA = 'qcode.laguSaya';   // daftar yang sama dengan menu Musik di portal
const baca = () => { try { return JSON.parse(localStorage.getItem(SAYA)) || []; } catch { return []; } }, tulis = (l) => { try { localStorage.setItem(SAYA, JSON.stringify(l.slice(0, 200))); return true; } catch { return false; } };
const sah = (id) => /^[\w-]{11}$/.test(id), jadi = ([band, judul, id]) => ({ band, judul, id }), SEMUA = LAGU.map(jadi), PENUH = ALBUM.map(jadi), saya = () => baca().filter((l) => sah(l?.id)).map((l) => ({ band: 'Lagu saya', judul: String(l.judul || 'Lagu dari YouTube'), id: l.id }));
const kecil = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f']/g, '').replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim(), kocok = (l) => l.map((x) => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);

/* ---------- memahami perintah ---------- */
const PUTAR = /\b(?:setel(?:in|kan|kah)?|stel(?:in|kan)?|put[ae]r(?:in|kan|kah)?|play|nyala(?:in|kan)|hidup(?:in|kan)|mainkan|dengar(?:in|kan)|dengerin|denger|pasang(?:in|kan)?)\b/, BENDA = /\b(?:lagu\w*|musik\w*|album|tembang|rejung\w*|gitar tunggal|batang ?hari|nyanyian|sholawat\w*|shalawat\w*|solawat\w*|salawat\w*|dangdut\w*|koplo|nasyid|religi|qasidah)\b/;
const BUKAN = /\b(?:lirik|kunci gitar|chord|arti|bikin|buatkan|buat (?:lagu|musik|video|gambar)|ciptakan|carikan berita|siapa|kenapa|apa itu|tulis\w*|terjemah\w*|alarm|ingatkan)\b/;
const SUAS = [['Galau malam', /\b(?:galau|sedih|patah hati|mewek|nangis|hujan|kangen|rindu)\b/], ['Semangat kerja', /\b(?:semangat|kerja|olahraga|ngantuk|joget)\b/], ['Santai sore', /\b(?:santai|ngopi|kopi|tenang|adem|sore|tidur|istirahat)\b/], ['Lagu cinta', /\b(?:cinta|romantis|istri|sayang)\b/], ['Zaman sekolah', /\b(?:sekolah|nostalgia|jadul|kenangan|2000 ?an|lawas)\b/]];
const TEMPAT = [['Lagu Semende', /\bsemend[eo]\b/], ['Lahat dan Besemah', /\b(?:lahat|besemah|pasemah|pagar ?alam)\b/], ['OKU Selatan', /\b(?:oku|okus|ranau|pulau beringin|serasan)\b/], ['Lagu Palembang', /\b(?:palembang|plembang)\b/], ['Gitar Tunggal Sumsel', /\b(?:gitar tunggal|batang ?hari(?: sembilan)?|rejung\w*)\b/]];
const UMUM = new Set('yang di ke dari dan dong ya min tolong coba bisa mau pengen ingin saya aku kami kita lagu lagunya musik album tembang nyanyian buat untuk sama dengan judul judulnya penyanyi band dulu sekarang lagi satu yg biar itu ini ada nya aja saja please qcode'.split(' '));
/** Jarak ketik: "merantou" tetap ketemu "merantau". */
const mirip = (a, b) => { if (a === b) return 1; if (Math.min(a.length, b.length) < 4 || Math.abs(a.length - b.length) > 1) return 0; let d = Array.from({ length: b.length + 1 }, (_, i) => i); for (let i = 1; i <= a.length; i++) { const e = [i]; for (let j = 1; j <= b.length; j++) e[j] = Math.min(d[j] + 1, e[j - 1] + 1, d[j - 1] + (a[i - 1] !== b[j - 1])); d = e; } return d[b.length] <= (b.length > 7 ? 2 : 1) ? .8 : 0; };
const kata = (s) => kecil(s).split(' ').filter((k) => k && !UMUM.has(k));
/** Seberapa banyak kata sasaran yang disebut pengguna, 0 sampai 1. */
const cocok = (minta, sasaran) => { const s = kata(sasaran); return s.length ? s.reduce((n, k) => n + Math.max(0, ...minta.map((m) => mirip(m, k))), 0) / s.length : 0; };
const linkYt = (t) => { const m = t.match(/https?:\/\/[^\s]+/); if (!m) return null; let u; try { u = new URL(m[0]); } catch { return null; } if (!/(^|\.)youtube\.com$|^youtu\.be$/.test(u.hostname)) return null; const id = u.searchParams.get('v') || (u.hostname === 'youtu.be' ? u.pathname.slice(1, 12) : (u.pathname.match(/^\/(?:live|shorts|embed)\/([\w-]{11})/) || [])[1]); return sah(id) ? { id, sisa: t.replace(m[0], ' ') } : null; };

/** Kembalikan { jawab, antre, mulai, aksi, cari } atau null kalau bukan soal lagu. */
export function bacaLagu(teks, aktif) {
  const t = kecil(teks.replace(/https?:\/\/\S+/g, ' ')), tautan = linkYt(teks);
  if (tautan && (t.split(' ').length < 14) && (!t || PUTAR.test(t) || BENDA.test(t) || /\b(?:simpan|masuk\w*|tambah\w*)\b/.test(t)) && !/\b(?:rangkum|ringkas|jelas\w*|isi)\b/.test(t)) {
    const judul = (tautan.sisa.match(/judul(?:nya)?\s*[:=]?\s*["“]?([^"”\n]{2,80})/i)?.[1] || '').trim(), L = baca(), ada = L.find((x) => x.id === tautan.id); if (ada) { if (judul) ada.judul = judul; } else L.unshift({ id: tautan.id, judul });
    const ok = tulis(L); return { jawab: `${ok ? 'Tersimpan di **Lagu saya**' : 'Memori browser penuh, jadi belum tersimpan'}, sekarang saya setel. Nanti cukup bilang "setel lagu saya".`, antre: saya(), mulai: Math.max(0, saya().findIndex((x) => x.id === tautan.id)) };
  }
  if (!t || t.split(' ').length > 22) return null;
  // Kendali pemutar yang sedang jalan
  if (aktif && t.split(' ').length <= 6) {
    const soal = BENDA.test(t) || t.split(' ').length <= 2;
    if (soal && /\b(?:stop|henti\w*|berhenti\w*|matikan|matiin|tutup)\b/.test(t)) return { aksi: 'tutup', jawab: 'Lagunya sudah saya matikan.' };
    if (soal && /\b(?:jeda|pause|tahan)\b/.test(t)) return { aksi: 'jeda', jawab: 'Dijeda. Bilang "lanjutkan" kalau mau disetel lagi.' };
    if (soal && /^(?:lanjut\w*|resume)(?: (?:lagu\w*|musik\w*))?$/.test(t)) return { aksi: 'lanjut', jawab: 'Lanjut lagi.' };
    if (soal && /\b(?:next|skip|ganti|berikutnya|selanjutnya)\b/.test(t) && !PUTAR.test(t)) return { aksi: 'maju', jawab: 'Ganti ke lagu berikutnya.' };
    if (soal && /\b(?:sebelumnya|mundur)\b/.test(t)) return { aksi: 'mundur', jawab: 'Balik ke lagu sebelumnya.' };
  }
  if (BUKAN.test(t)) return null; const putar = PUTAR.test(t), benda = BENDA.test(t); if (!putar && !(benda && /\b(?:mau|pengen|ingin|minta|request)\b/.test(t))) return null;
  const minta = kata(t.replace(PUTAR, ' ')), semua = [...saya(), ...SEMUA];
  // sholawat, lagu islami, dan dangdut tanpa judul atau penyanyi
  const jenis = [['sholawat', SHOLAWAT, /\bs(?:h?o|h?a)lawat\w*/], ['lagu islami', RELIGI, /\b(?:islami\w*|religi\w*|nasyid|ramadh?an)\b/], ['dangdut koplo', ['Dangdut Koplo'], /\bkoplo\b/], ['dangdut kenangan', DANGDUT.filter((n) => n !== 'Dangdut Koplo'), /\bdangdut\b.*\b(?:lawas|lama|jadul|kenangan|nostalgia)\b/], ['dangdut', DANGDUT, /\bdangdut\w*/]].find(([, , r]) => r.test(t));
  if (jenis && !minta.some((k) => !/^(?:s(?:h?o|h?a)lawat\w*|nabi|islami\w*|religi\w*|nasyid|ramadh?an|dangdut\w*|koplo|lawas|lama|jadul|kenangan|nostalgia|acak|kocok|enak|merdu)$/.test(k))) { const a = kocok(SEMUA.filter((x) => jenis[1].includes(x.band))); return { jawab: `Saya setel **${jenis[0]}**, diacak dari ${a.length} lagu. Yang pertama ${a[0].judul}.`, antre: a }; }
  const suasana = SUAS.some(([, r]) => r.test(t));
  // 1. judul yang disebut
  const nilai = [...semua, ...PENUH].map((l) => [cocok(minta, l.judul.replace(/\(.*?\)/g, '')) * (1 + Math.min(.3, kata(l.judul).length * .06)) + cocok(minta, l.band) * .2 + (/\balbum\b/.test(t) && PENUH.includes(l) ? .1 : 0), l]).sort((a, b) => b[0] - a[0]), [n, l] = nilai[0] || [0];
  if (l && n >= (suasana ? 1 : .8) && (benda || putar)) { const teman = PENUH.includes(l) ? PENUH.filter((x) => x.band === l.band) : semua.filter((x) => x.band === l.band); return { jawab: `Siap, saya setel **${l.judul}**${l.band === 'Lagu saya' ? '' : ` (${l.band})`}${teman.length > 1 ? '. Habis itu lanjut ke lagu lain dari daftar yang sama.' : '.'}`, antre: teman, mulai: teman.indexOf(l) }; }
  // 2. daftar sendiri, daerah, penyanyi, suasana
  if (/\blagu (?:saya|aku|sendiri)\b/.test(t)) return saya().length ? { jawab: `Saya setel daftar **Lagu saya**, ada ${saya().length} lagu.`, antre: saya() } : { jawab: 'Daftar **Lagu saya** masih kosong. Kirim link YouTube-nya ke sini, nanti saya simpan dan langsung disetel.' };
  const tempat = TEMPAT.find(([, r]) => r.test(t)); if (tempat) { const a = SEMUA.filter((x) => x.band === tempat[0]); return { jawab: `Saya setel **${tempat[0]}**, ada ${a.length} lagu. Yang pertama ${a[0].judul}.`, antre: a }; }
  if (/\b(?:sumsel|sumatera selatan|sumatra selatan|daerah|kampung\w*|dusun|jeme kite)\b/.test(t)) { const a = kocok(SEMUA.filter((x) => DAERAH.includes(x.band))); return { jawab: `Saya setel lagu **Sumatera Selatan**, diacak dari ${a.length} lagu. Yang pertama ${a[0].judul}.`, antre: a }; }
  const band = [...new Set([...SEMUA, ...PENUH].map((x) => x.band))].map((b) => [cocok(minta, b), b]).sort((a, b) => b[0] - a[0])[0]; if (band[0] >= .8) { const p = PENUH.filter((x) => x.band === band[1]), s = SEMUA.filter((x) => x.band === band[1]), a = /\balbum\b/.test(t) && p.length || !s.length ? p : s; return { jawab: `Saya setel **${band[1]}**, mulai dari ${a[0].judul}.`, antre: a }; }
  if (!benda) return null;
  const s = SUAS.find(([, r]) => r.test(t)); if (s) { const a = kocok(SUASANA[s[0]].map((j) => SEMUA.find((x) => x.judul === j)).filter(Boolean)); return { jawab: `Saya setel suasana **${s[0]}**. Yang pertama ${a[0].judul} dari ${a[0].band}.`, antre: a }; }
  const sisa = minta.filter((k) => !/^(?:acak|bebas|apa|terserah|enak|bagus|kocok|random)$/.test(k)).join(' '); if (!sisa) { const a = kocok(SEMUA.filter((x) => !SHOLAWAT.includes(x.band) && !RELIGI.includes(x.band))); return { jawab: `Saya acak ya. Yang pertama **${a[0].judul}** (${a[0].band}).`, antre: a }; }
  return { jawab: `Lagu "${sisa}" belum ada di daftar. Pencet tombol di bawah untuk mencarinya, lalu kirim link-nya ke sini. Nanti saya setel dan saya simpan di **Lagu saya**.`, cari: sisa };
}
/** Kelompok lagu Sumatera Selatan untuk tombol lagu di Kantor AI. */
export const daerah = DAERAH.map((n) => [n, SEMUA.filter((l) => l.band === n)]);
export { saya as laguSaya, kocok };
export const kartuCari = (q) => ({ judul: `Cari "${q}" di YouTube`, ket: 'Salin link lagunya, lalu tempel di obrolan ini', url: `https://www.youtube.com/results?search_query=${encodeURIComponent(q)}` });

/* ---------- pemutar di atas kotak tulis ---------- */
export function buatPemutar(h, ikon, wadah, kabari = () => {}) {
  let fr = null, L = [], k = 0, jalan = false, gagal = 0; const judul = h('b'), ket = h('small'), daftar = h('ol', { class: 'pm-d', hidden: true }), layar = h('div', { class: 'pm-v' });
  const tb = (n, label, f) => h('button', { type: 'button', class: 'ik', 'aria-label': label, onclick: f }, ikon(n)), bJeda = tb('jeda', 'Jeda', () => kendali(jalan ? 'jeda' : 'lanjut')), bDaftar = tb('daftar', 'Daftar lagu', () => { daftar.hidden = !daftar.hidden; bDaftar.setAttribute('aria-expanded', String(!daftar.hidden)); daftar.querySelector('[aria-current]')?.scrollIntoView({ block: 'nearest' }); });
  wadah.append(h('div', { class: 'pm-a' }, layar, h('div', { class: 'pm-t', role: 'status' }, judul, ket), h('div', { class: 'pm-b' }, tb('mundur', 'Lagu sebelumnya', () => kendali('mundur')), bJeda, tb('maju', 'Lagu berikutnya', () => kendali('maju')), bDaftar, tb('silang', 'Tutup pemutar', () => kendali('tutup')))), daftar);
  const suruh = (func, args = []) => fr?.contentWindow?.postMessage(JSON.stringify({ event: 'command', func, args }), '*');
  const segar = () => { kabari(jalan && !!fr, L[k]); judul.textContent = L[k]?.judul || ''; ket.textContent = `${L[k]?.band || ''}${L.length > 1 ? ` · ${k + 1} dari ${L.length}` : ''}`; bJeda.replaceChildren(ikon(jalan ? 'jeda' : 'putar')); bJeda.setAttribute('aria-label', jalan ? 'Jeda' : 'Putar'); wadah.classList.toggle('jalan', jalan); [...daftar.children].forEach((li, i) => i === k ? li.firstChild.setAttribute('aria-current', 'true') : li.firstChild.removeAttribute('aria-current')); };
  function mainkan(i) {
    k = (i + L.length) % L.length; jalan = true; wadah.hidden = false; try { if (parent !== window) parent.postMessage({ qcode: 'diam' }, location.origin); } catch { /* bukan di dalam portal */ }
    const asal = /^http/.test(location.origin) ? `&origin=${encodeURIComponent(location.origin)}` : ''; fr?.remove(); const f = fr = h('iframe', { title: `Pemutar ${L[k].judul}`, allow: 'autoplay; encrypted-media; fullscreen; picture-in-picture', referrerpolicy: 'strict-origin-when-cross-origin', src: `https://www.youtube-nocookie.com/embed/${L[k].id}?autoplay=1&playsinline=1&rel=0&enablejsapi=1${asal}` });
    // Minta YouTube memberi kabar supaya bisa lanjut sendiri ke lagu berikutnya
    f.addEventListener('load', () => [0, 600, 2000].forEach((t) => setTimeout(() => { if (f !== fr) return; f.contentWindow?.postMessage('{"event":"listening","id":1,"channel":"widget"}', '*'); f.contentWindow?.postMessage('{"event":"command","func":"addEventListener","args":["onError"],"id":1,"channel":"widget"}', '*'); }, t))); layar.replaceChildren(f); segar();
  }
  addEventListener('message', (e) => {
    if (!fr || e.source !== fr.contentWindow || !/^https:\/\/www\.youtube(-nocookie)?\.com$/.test(e.origin)) return; let d; try { d = typeof e.data === 'string' ? JSON.parse(e.data) : e.data; } catch { return; }
    if (d?.event === 'onError') { if (++gagal >= Math.min(L.length, 6)) { jalan = false; segar(); ket.textContent = 'Lagu ini tidak bisa diputar di sini'; } else mainkan(k + 1); return; }
    const i = d?.info; if (!i || typeof i !== 'object') return;
    if (typeof i.playerState === 'number') { if (i.playerState === 0) return L.length > 1 ? mainkan(k + 1) : (jalan = false, segar()); const j = i.playerState === 1 || i.playerState === 3; if (i.playerState === 1) gagal = 0; if (i.playerState >= 1 && j !== jalan) { jalan = j; segar(); } }
    // Lagu dari link: judulnya diambil dari YouTube, lalu ikut disimpan
    const n = i.videoData?.title; if (typeof n === 'string' && n && L[k]?.judul === 'Lagu dari YouTube') { L[k].judul = n.slice(0, 90); const S = baca(), s = S.find((x) => x.id === L[k].id); if (s && !s.judul) { s.judul = L[k].judul; tulis(S); } isiDaftar(); segar(); }
  });
  const isiDaftar = () => daftar.replaceChildren(...L.map((l, i) => h('li', {}, h('button', { type: 'button', onclick: () => mainkan(i) }, h('span', {}, l.judul), h('small', {}, l.band)))));
  function kendali(a) {
    if (!fr) return; if (a === 'tutup') { fr.remove(); fr = null; jalan = false; wadah.hidden = true; daftar.hidden = true; kabari(false); return; } if (a === 'maju') return mainkan(k + 1); if (a === 'mundur') return mainkan(k - 1);
    jalan = a === 'lanjut'; suruh(jalan ? 'playVideo' : 'pauseVideo'); segar();
  }
  return { aktif: () => !!fr, kini: () => fr ? L[k]?.id : '', lagu: () => fr ? { ...L[k], ke: k + 1, dari: L.length, jalan } : null, kendali, setel(antre, mulai = 0) { L = antre.map((x) => ({ ...x })); gagal = 0; isiDaftar(); mainkan(mulai); } };
}
