// Data undangan: jenis acara, contoh isian, kode link, dan pembantu tanggal.

export const JENIS = {
  nikah:    { label: 'Pernikahan', judul: 'Undangan Pernikahan', dua: true },
  sunat:    { label: 'Sunatan', judul: 'Tasyakuran Khitanan' },
  aqiqah:   { label: 'Aqiqah', judul: 'Tasyakuran Aqiqah' },
  ultah:    { label: 'Ulang Tahun', judul: 'Undangan Ulang Tahun' },
  syukuran: { label: 'Syukuran & lainnya', judul: 'Undangan Tasyakuran' },
};

// Kalimat siap pakai. Boleh diganti pemakai di form.
export const KALIMAT = {
  nikah: {
    islami: { pembuka: 'Dengan memohon rahmat dan rida Allah SWT, kami mengundang Bapak/Ibu/Saudara/i untuk hadir pada pernikahan putra-putri kami.', kutip: 'Di antara tanda kebesaran-Nya, Dia menciptakan pasangan untukmu agar hatimu tenteram, dan Dia tumbuhkan kasih serta sayang di antara kamu.', sumber: 'Makna QS. Ar-Rum: 21' },
    umum: { pembuka: 'Dengan penuh sukacita, kami mengundang Bapak/Ibu/Saudara/i untuk hadir dan merayakan hari bahagia kami.', kutip: 'Dua cerita yang berbeda, kini berjalan di halaman yang sama.', sumber: '' },
  },
  sunat: {
    islami: { pembuka: 'Dengan memohon rahmat Allah SWT, kami mengundang Bapak/Ibu/Saudara/i untuk hadir pada syukuran khitanan putra kami.', kutip: 'Semoga menjadi anak yang saleh, sehat, dan berbakti kepada kedua orang tua.', sumber: '' },
    umum: { pembuka: 'Kami mengundang Bapak/Ibu/Saudara/i untuk hadir pada syukuran khitanan putra kami.', kutip: 'Semoga tumbuh sehat, berani, dan membanggakan keluarga.', sumber: '' },
  },
  aqiqah: {
    islami: { pembuka: 'Dengan penuh rasa syukur kepada Allah SWT atas kelahiran buah hati kami, kami mengundang Bapak/Ibu/Saudara/i untuk hadir pada acara aqiqah.', kutip: 'Semoga menjadi anak yang saleh/salehah dan penyejuk hati keluarga.', sumber: '' },
    umum: { pembuka: 'Dengan penuh rasa syukur atas kelahiran buah hati kami, kami mengundang Bapak/Ibu/Saudara/i untuk hadir.', kutip: 'Selamat datang di dunia, kesayangan kami.', sumber: '' },
  },
  ultah: {
    islami: { pembuka: 'Dengan rasa syukur atas bertambahnya usia anak kami, kami mengundang teman-teman untuk hadir dan mendoakan bersama.', kutip: 'Semoga panjang umur, sehat, dan makin saleh/salehah.', sumber: '' },
    umum: { pembuka: 'Hai teman-teman! Yuk datang dan seru-seruan di pesta ulang tahunku.', kutip: 'Ada kue, permainan, dan banyak tawa. Jangan sampai ketinggalan!', sumber: '' },
  },
  syukuran: {
    islami: { pembuka: 'Dengan memohon rida Allah SWT, kami mengundang Bapak/Ibu/Saudara/i untuk hadir pada acara syukuran keluarga kami.', kutip: 'Semoga kebersamaan ini membawa keberkahan bagi kita semua.', sumber: '' },
    umum: { pembuka: 'Kami mengundang Bapak/Ibu/Saudara/i untuk hadir pada acara syukuran keluarga kami.', kutip: 'Kehadiran Anda melengkapi kebahagiaan kami.', sumber: '' },
  },
};
export const PENUTUP = 'Merupakan kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir dan memberikan doa restu.';
/* ───── Pesan WhatsApp siap kirim. {nama} {link} {mempelai} {tanggal} {pengundang} diisi otomatis ───── */
const ACARA_WA = { nikah: 'pernikahan', sunat: 'syukuran khitanan', aqiqah: 'aqiqah', ultah: 'ulang tahun', syukuran: 'syukuran' };
export const GAYA_WA = { islami: 'Islami', formal: 'Formal', santai: 'Santai (teman)' };
export const pesanWa = (jenis, gaya) => {
  const ac = ACARA_WA[jenis], siapa = `*{mempelai}*`;
  return {
    islami: `Assalamu'alaikum Wr. Wb.\n\nYth. Bapak/Ibu/Saudara/i\n*{nama}*\n\nDengan memohon rahmat Allah SWT, izinkan kami mengundang Anda beserta keluarga ke acara ${ac}:\n\n${siapa}\n{tanggal}\n\nWaktu, lokasi, dan keterangan lainnya ada di undangan berikut:\n{link}\n\nKehadiran dan doa restu Anda sangat berarti bagi kami. Mohon maaf undangan ini kami sampaikan lewat pesan WhatsApp.\n\nWassalamu'alaikum Wr. Wb.\n{pengundang}`,
    formal: `Yth. Bapak/Ibu/Saudara/i\n*{nama}*\n\nDengan hormat, kami mengundang Anda untuk hadir pada acara ${ac}:\n\n${siapa}\n{tanggal}\n\nUndangan lengkapnya dapat dibuka di sini:\n{link}\n\nMerupakan kebahagiaan bagi kami apabila Anda berkenan hadir. Mohon maaf undangan ini kami sampaikan lewat pesan WhatsApp.\n\nHormat kami,\n{pengundang}`,
    santai: `Halo *{nama}* 👋\n\nAda kabar bahagia nih! Datang ya ke acara ${ac}:\n\n${siapa}\n{tanggal}\n\nJam dan lokasinya ada di sini:\n{link}\n\nDitunggu banget kedatangannya. Sampai ketemu! 🤗`,
  }[gaya];
};
// Pesan bawaan versi lama: dianggap belum pernah diubah pemakai
const PESAN_LAMA = 'Kepada Yth.\nBapak/Ibu/Saudara/i *{nama}*\n\nTanpa mengurangi rasa hormat, kami mengundang Anda untuk hadir di acara kami.\n\nBuka undangannya di sini:\n{link}\n\nTerima kasih.';
export const pesanSendiri = (p) => typeof p === 'string' && p.trim() && p !== PESAN_LAMA ? p.slice(0, 1500) : '';

const nanti = (hari) => { const t = new Date(Date.now() + hari * 864e5); return `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-${String(t.getDate()).padStart(2, '0')}`; };

// Isian contoh (nama & alamat karangan)
export const contoh = (jenis, tema = 'daun', warna = 0) => {
  const k = KALIMAT[jenis].islami, base = {
    v: 1, jenis, tema, warna, nuansa: 'islami', judul: JENIS[jenis].judul, pembuka: k.pembuka, kutip: k.kutip, sumber: k.sumber, penutup: PENUTUP,
    a: { panggil: '', nama: '', ortu: '' }, b: { panggil: '', nama: '', ortu: '' }, acara: [], maps: '', wa: '', rek: [], foto: [], turut: '', keluarga: '', zona: 'WIB', musik: true, bukaan: 'otomatis', lagu: '', alamatKado: '', kisah: [], live: '', liveKet: '', buku: true,
  };
  const tempat = { tempat: 'Gedung Serbaguna Melati', alamat: 'Jl. Contoh Raya No. 12, Tangerang' }, rumah = { tempat: 'Rumah kediaman kami', alamat: 'Jl. Contoh Raya No. 12, RT 01/RW 02, Tangerang' };
  const isi = {
    nikah: { a: { panggil: 'Rina', nama: 'Rina Anggraini, S.Pd.', ortu: 'Putri dari Bapak Hasan & Ibu Nurlaila' }, b: { panggil: 'Dedi', nama: 'Dedi Kurniawan, S.T.', ortu: 'Putra dari Bapak Sulaiman & Ibu Ratna' },
      acara: [{ nama: 'Akad Nikah', tgl: nanti(60), mulai: '08:00', selesai: '10:00', ...tempat }, { nama: 'Resepsi', tgl: nanti(60), mulai: '11:00', selesai: '', ...tempat }], keluarga: 'Keluarga Bapak Hasan & Keluarga Bapak Sulaiman' },
    sunat: { a: { panggil: 'Fathan', nama: 'Muhammad Fathan Alfarizi', ortu: 'Putra dari Bapak Hendra & Ibu Sari' }, acara: [{ nama: 'Syukuran Khitanan', tgl: nanti(30), mulai: '10:00', selesai: '', ...rumah }], keluarga: 'Keluarga Bapak Hendra' },
    aqiqah: { a: { panggil: 'Aisyah', nama: 'Aisyah Humaira Putri', ortu: 'Putri dari Bapak Rizal & Ibu Dewi' }, acara: [{ nama: 'Aqiqah', tgl: nanti(21), mulai: '16:00', selesai: '', ...rumah }], keluarga: 'Keluarga Bapak Rizal' },
    ultah: { a: { panggil: 'Kinan', nama: 'Kinan yang ke-5', ortu: 'Putri dari Ayah Andi & Bunda Lia' }, acara: [{ nama: 'Pesta Ulang Tahun', tgl: nanti(21), mulai: '15:00', selesai: '17:00', ...rumah }], keluarga: 'Ayah Andi & Bunda Lia' },
    syukuran: { a: { panggil: 'Keluarga Hasan', nama: 'Syukuran Rumah Baru', ortu: '' }, acara: [{ nama: 'Syukuran', tgl: nanti(14), mulai: '19:30', selesai: '', ...rumah }], keluarga: 'Keluarga Bapak Hasan' },
  }[jenis];
  return { ...base, ...structuredClone(isi) };
};

/* ───── Tanggal & jam ───── */
const Z = { WIB: 7, WITA: 8, WIT: 9 };
const tglObj = (s) => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || ''); return m ? new Date(Date.UTC(+m[1], m[2] - 1, +m[3])) : null; };
const fmt = (o) => new Intl.DateTimeFormat('id-ID', { timeZone: 'UTC', ...o });
export const tglPanjang = (s) => { const d = tglObj(s); return d ? fmt({ weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(d) : ''; };
export const tglBagian = (s) => { const d = tglObj(s); return d ? { hari: fmt({ weekday: 'long' }).format(d), tgl: String(d.getUTCDate()).padStart(2, '0'), bln: fmt({ month: 'long' }).format(d), thn: d.getUTCFullYear() } : null; };
export const jam = (e, zona) => e.mulai ? `${e.mulai.replace(':', '.')}${e.selesai ? ` – ${e.selesai.replace(':', '.')}` : ''} ${zona || 'WIB'}${e.selesai ? '' : ' – selesai'}` : '';
export const waktu = (e, zona, akhir) => { const d = tglObj(e?.tgl); if (!d) return null; const [h, m] = ((akhir ? e.selesai : e.mulai) || '00:00').split(':').map(Number); return new Date(d.getTime() + (h - (Z[zona] || 7)) * 36e5 + m * 6e4); };

/* ───── Aman-aman: hanya https, dan link foto Google Drive diubah ke bentuk gambar ───── */
export const https = (u) => { try { const x = new URL(String(u).trim()); return x.protocol === 'https:' ? x.href : ''; } catch { return ''; } };
export const fotoUrl = (u) => { const g = /^drive:([\w-]{20,80})$/.exec(u); if (g) return `https://drive.google.com/thumbnail?id=${g[1]}&sz=w1280`; if (/^u\/[a-z0-9-]+\/(?:\d+|a|b)\.jpg$/.test(u) || /^data:image\/jpeg;base64,/.test(u)) return u; const s = https(u), m = /drive\.google\.com\/(?:file\/d\/|open\?id=|uc\?(?:.*&)?id=)([\w-]{20,})/.exec(s); return m ? `https://drive.google.com/thumbnail?id=${m[1]}&sz=w1200` : s; };
// Lagu: link https langsung, berkas yang sudah diterbitkan, atau berkas dari HP (pratinjau)
export const laguUrl = (u) => /^u\/[a-z0-9-]+\/lagu\.(?:mp3|m4a)$/.test(u) || /^data:audio\/(?:mpeg|mp4);base64,/.test(u) ? u : https(u);
export const igNama = (s) => { const m = /^(?:https?:\/\/)?(?:www\.)?(?:instagram\.com\/)?@?([\w.]{1,30})\/?(?:\?.*)?$/i.exec(String(s || '').trim()); return m ? m[1] : ''; };
export const slugOk = (s) => /^[a-z0-9-]{2,60}$/.test(s || '');
export const noWa = (s) => { const n = String(s || '').replace(/\D/g, ''); return n.startsWith('0') ? `62${n.slice(1)}` : n.startsWith('8') ? `62${n}` : n; };

/* ───── Isi undangan → kode di link. Letaknya setelah tanda #, jadi tidak pernah terkirim ke server ───── */
const LOKAL = ['id', 'tamu', 'pesan', 'gayaWa', 'fotoCetak', 'fotoHp', 'fotoMuka', 'laguHp', 'slug', 'terbit', 'media', 'ubah'];   // hanya untuk editor, tidak ikut ke tamu
const ramping = (o) => Array.isArray(o) ? o.map(ramping) : o && typeof o === 'object' ? Object.fromEntries(Object.entries(o).filter(([, v]) => v !== '' && v != null && !(Array.isArray(v) && !v.length)).map(([k, v]) => [k, ramping(v)])) : o;
export const kemas = (d) => LZString.compressToEncodedURIComponent(JSON.stringify(ramping(Object.fromEntries(Object.entries(d).filter(([k]) => !LOKAL.includes(k)))))).replaceAll('+', '_').replaceAll('$', '');
export const buka = (s) => { try { return rapikan(JSON.parse(LZString.decompressFromEncodedURIComponent(s.replaceAll('_', '+')))); } catch { return null; } };

// Data dari luar (link/berkas) dibentuk ulang supaya tampilan tidak pernah rusak
const str = (v, n = 300) => typeof v === 'string' ? v.slice(0, n) : '';
export function rapikan(x) {
  if (!x || typeof x !== 'object' || !JENIS[x.jenis]) return null;
  const org = (o = {}) => ({ panggil: str(o?.panggil, 60), nama: str(o?.nama, 90), ortu: str(o?.ortu, 200), ig: str(o?.ig, 100), foto: str(o?.foto, 600) });
  const arr = (v, n) => Array.isArray(v) ? v.slice(0, n) : [];
  return { v: 1, jenis: x.jenis, tema: str(x.tema, 20), warna: [0, 1, 2].includes(x.warna) ? x.warna : 0, nuansa: x.nuansa === 'umum' ? 'umum' : 'islami',
    judul: str(x.judul, 80), pembuka: str(x.pembuka, 500), kutip: str(x.kutip, 500), sumber: str(x.sumber, 80), penutup: str(x.penutup, 500), a: org(x.a), b: org(x.b),
    acara: arr(x.acara, 3).map(e => ({ nama: str(e?.nama, 60), tgl: str(e?.tgl, 10), mulai: str(e?.mulai, 5), selesai: str(e?.selesai, 5), tempat: str(e?.tempat, 120), alamat: str(e?.alamat, 300) })),
    maps: str(x.maps, 600), wa: str(x.wa, 20), rek: arr(x.rek, 3).map(r => ({ bank: str(r?.bank, 40), no: str(r?.no, 40), an: str(r?.an, 60) })), foto: arr(x.foto, 10).map(f => str(f, 600)),
    turut: str(x.turut, 600), keluarga: str(x.keluarga, 160), zona: Z[x.zona] ? x.zona : 'WIB', musik: x.musik !== false, bukaan: /^(amplop|gerbang|tirai|mekar)$/.test(x.bukaan) ? x.bukaan : 'otomatis', lagu: str(x.lagu, 600), alamatKado: str(x.alamatKado, 300),
    kisah: arr(x.kisah, 6).map(k => ({ judul: str(k?.judul, 80), waktu: str(k?.waktu, 40), isi: str(k?.isi, 700) })), live: str(x.live, 600), liveKet: str(x.liveKet, 160), buku: x.buku !== false };
}
export const namaAcara = (d) => JENIS[d.jenis].dua && d.b.panggil ? `${d.a.panggil} & ${d.b.panggil}` : d.a.panggil || d.a.nama;
