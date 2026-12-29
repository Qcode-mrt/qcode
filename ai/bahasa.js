// Bahasa jawaban AI: Indonesia atau Semende. Dipakai bersama oleh Qcode AI dan Kantor AI.
// Kata bawaan disusun dari Wikipedia "Bahasa Semende", penelitian bahasa Semende, dan tulisan penuturnya; kata dari pemilik selalu menang.
const KB = 'qcode-bahasa', KK = 'qcode-kamus-semende', MAKS = 200;
const baca = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } }, tulis = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } };
export const BAHASA = { id: 'Indonesia', semende: 'Semende' };
const KATA = `aku=saya; kabah=kamu (sebaya, sesama jenis); dengah=kamu (sebaya, lawan jenis); kamu=Anda (lebih tua, dihormati); die=dia; kite=kita; kami=kami; jeme=orang; jeme kambangan=mereka; diwi'=sendiri; kance=teman; bak/bapang=bapak; endung/umak=ibu; ading=adik; kakang=kakak laki-laki; ayuk=kakak perempuan; muanai=saudara laki-laki; kelawai=saudara perempuan; mamang=paman; nining=nenek; puyang=buyut;
tuape/ape=apa; sape=siapa; dimane=di mana; kemane=ke mana; bile/kebile=kapan; ngape=kenapa; mak mane=bagaimana; berape=berapa;
dik/dikde=tidak; dik bedie/katik=tidak ada; jangan/hala=jangan; lah=sudah; dang=sedang; empai=baru saja; kah/nak=akan, mau; galak=mau; pacak=bisa; keruan=tahu; au/payu=iya; ade=ada; ame=kalau; anye=tetapi; mangke=supaya, maka; ngah/nga=dengan; ye=yang; di=di; ke=ke; ni/ini=ini; tu/itu=itu; tini=ini (benda); titu=itu (benda); mak ini=sekarang; mak itu=begitu; luk/mak=seperti; pule/juge=juga; gale=semua; saje=saja; nian=sekali, sungguh; ige=terlalu; lagi=lagi; kudai=dulu, nanti dulu; basing=terserah; same/semegi=sama;
saghini=hari ini; mahi=kemarin; petang=sore; dalu=malam; senampur=sebentar; tangeh=masih lama; saban=tiap; bahi=usang;
sutek/sikok=satu; due=dua; tige=tiga; sijat=pertama; katah=banyak; kecik=kecil; agung=besar; parak=dekat; jauh=jauh; pucok=atas; jabe=luar; badah=tempat;
begawi/gawi=bekerja, kerja; majuh=makan; minum=minum; busik=main, jalan-jalan; balek=pulang; pegi=pergi; ambek/ngambek=ambil; enjok/ngenjok=beri; usung=bawa; mbeli=beli; nginak/kinak=melihat; betanye=bertanya; ngomong=bicara; mikut=ikut; dudok=duduk; tidok=tidur; belaghi=berlari; berayak=berkunjung; singgah kudai=mampir dulu;
alap/ilok=bagus; cinde=cantik; lemak=enak; buhok=jelek; anyar=baru; gancang=cepat; gedang=kuat; abut=berat; ladas/hanjak=senang; ribang=suka; calak=pintar; sungkan=malas; ringam=pusing; suhang=sendirian; banci=bersih; kamah=kotor; langkung=sombong; kuwawe=berani; kanjat=kaget; lengit=hilang; lapae=lapar;
humah/ghumah=rumah; dusun=desa; dangau=pondok; ayek=air; kawe=kopi; telok=telur; paun=dapur; lawang=pintu; pihing=piring; palak=kepala; cuping=telinga; keting=kaki`.replace(/\n/g, ' ');
const CONTOH = ['Sape name kabah? = Siapa nama kamu?', 'Kah kemane kabah busik saghini, kance? = Mau main ke mana kamu hari ini, teman?', 'Aku dang di Jambi mak ini. = Saya sedang di Jambi sekarang.', 'Lemak nian titu! = Enak sekali itu!', 'Aku lah sepuluh tahun dik balek. = Saya sudah sepuluh tahun tidak pulang.', 'Alangkah alap baju ye kabah pakai saghini. = Bagus sekali baju yang kamu pakai hari ini.', 'Die mbeli ayam due tige ikok. = Dia membeli ayam dua tiga ekor.'];

export const bahasa = {
  kini: () => { const v = baca(KB, 'id'); return BAHASA[v] ? v : 'id'; },
  ubah: (v) => tulis(KB, v),
  kata: () => baca(KK, []).filter((x) => x && x.i && x.s),
  /** Ajari satu kata: i = Indonesia, s = Semende. Kata yang sama diganti. */
  ajari(i, s) { const rp = (x) => String(x).replace(/\s+/g, ' ').trim().slice(0, 80), a = rp(i), b = rp(s); if (!a || !b) return false; return tulis(KK, [{ i: a, s: b }, ...this.kata().filter((x) => x.i.toLowerCase() !== a.toLowerCase())].slice(0, MAKS)); },
  lupakan(i) { return tulis(KK, this.kata().filter((x) => x.i !== i)); },
};
/** Petunjuk bahasa untuk model; kosong bila memakai bahasa Indonesia. */
export function petunjuk() {
  if (bahasa.kini() !== 'semende') return ''; const saya = bahasa.kata();
  return `[Petunjuk bahasa dari pemilik, bukan bagian pertanyaan]
Balas obrolan ini dalam bahasa Semende (Sumatera Selatan), santai seperti ngobrol dengan orang sekampung. Pemilik penutur asli.
Aturan: kata berakhiran -a biasanya menjadi -e (ape, kemane, ade). Pakai kata dari daftar di bawah. Kalau tidak yakin padanan sebuah kata, pakai kata Indonesia biasa; jangan mengarang kata Semende dan jangan mencampur bahasa Jawa.
Tetap bahasa Indonesia untuk: hasil kerja yang akan dikirim ke orang lain (surat, email, caption, undangan, dokumen), isian alat, nama, angka, dan istilah teknis, kecuali pemilik meminta Semende. Peringatan penting soal uang, kesehatan, dan keamanan ditulis dalam bahasa Indonesia juga supaya jelas.
Kalau pemilik membetulkan katamu, terima dan pakai katanya.
${saya.length ? `Kata dari pemilik (paling benar, menang atas daftar lain): ${saya.map((x) => `${x.s}=${x.i}`).join('; ')}\n` : ''}Daftar kata: ${KATA}
Contoh: ${CONTOH.join(' | ')}`;
}
/** Tempelkan petunjuk ke giliran terakhir pemilik. Hanya pada salinan yang dikirim, tidak ikut tersimpan. */
export function denganBahasa(riwayat) {
  const t = petunjuk(); if (!t) return riwayat; const i = riwayat.findLastIndex((k) => k.role === 'user' && k.parts.some((p) => p.text || p.inlineData)); if (i < 0 || riwayat[i].parts.some((p) => p.text?.startsWith('[Dari manajer]'))) return riwayat;
  return riwayat.map((k, n) => n === i ? { ...k, parts: [...k.parts, { text: t }] } : k);
}
/** Dua tombol pilihan bahasa. h = pembuat elemen milik halaman. */
export function pilihBahasa(h, saatGanti) { const w = h('div', { class: 'bhs', role: 'group', 'aria-label': 'Bahasa jawaban' }, Object.entries(BAHASA).map(([v, n]) => h('button', { type: 'button', 'data-v': v, 'aria-pressed': String(bahasa.kini() === v), onclick: () => { bahasa.ubah(v); w.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.v === v))); saatGanti?.(v); } }, n))); return w; }
