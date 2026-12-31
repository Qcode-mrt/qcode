// Bahasa jawaban AI: Indonesia, bahasa daerah, dan bahasa negara-negara lain. Dipakai bersama oleh Qcode AI dan Kantor AI.
// Kata Semende dan Palembang disusun dari daftar kosakata yang terbit di Wikipedia, detikSumbagsel, dan tulisan penuturnya; kata dari pemilik selalu menang.
const KB = 'qcode-bahasa', KA = 'qcode-bahasa-arti', MAKS = 200, kamus = (v) => `qcode-kamus-${v}`;
const baca = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } }, tulis = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } };
const SEMENDE = `aku=saya; kabah=kamu (sebaya, sesama jenis); dengah=kamu (sebaya, lawan jenis); kamu=Anda (lebih tua, dihormati); die=dia; kite=kita; kami=kami; jeme=orang; jeme kambangan=mereka; diwi'=sendiri; kance=teman; bak/bapang=bapak; endung/umak=ibu; ading=adik; kakang=kakak laki-laki; ayuk=kakak perempuan; muanai=saudara laki-laki; kelawai=saudara perempuan; mamang=paman; nining=nenek; puyang=buyut;
tuape/ape=apa; sape=siapa; dimane=di mana; kemane=ke mana; bile/kebile=kapan; ngape=kenapa; mak mane=bagaimana; berape=berapa;
dik/dikde=tidak; dik bedie/katik=tidak ada; jangan/hala=jangan; lah=sudah; dang=sedang; empai=baru saja; kah/nak=akan, mau; galak=mau; pacak=bisa; keruan=tahu; au/payu=iya; ade=ada; ame=kalau; anye=tetapi; mangke=supaya, maka; ngah/nga=dengan; ye=yang; di=di; ke=ke; ni/ini=ini; tu/itu=itu; tini=ini (benda); titu=itu (benda); mak ini=sekarang; mak itu=begitu; luk/mak=seperti; pule/juge=juga; gale=semua; saje=saja; nian=sekali, sungguh; ige=terlalu; lagi=lagi; kudai=dulu, nanti dulu; basing=terserah; same/semegi=sama;
saghini=hari ini; mahi=kemarin; petang=sore; dalu=malam; senampur=sebentar; tangeh=masih lama; saban=tiap; bahi=usang;
sutek/sikok=satu; due=dua; tige=tiga; sijat=pertama; katah=banyak; kecik=kecil; agung=besar; parak=dekat; jauh=jauh; pucok=atas; jabe=luar; badah=tempat;
begawi/gawi=bekerja, kerja; majuh=makan; minum=minum; busik=main, jalan-jalan; balek=pulang; pegi=pergi; ambek/ngambek=ambil; enjok/ngenjok=beri; usung=bawa; mbeli=beli; nginak/kinak=melihat; betanye=bertanya; ngomong=bicara; mikut=ikut; dudok=duduk; tidok=tidur; belaghi=berlari; berayak=berkunjung; singgah kudai=mampir dulu;
alap/ilok=bagus; cinde=cantik; lemak=enak; buhok=jelek; anyar=baru; gancang=cepat; gedang=kuat; abut=berat; ladas/hanjak=senang; ribang=suka; calak=pintar; sungkan=malas; ringam=pusing; suhang=sendirian; banci=bersih; kamah=kotor; langkung=sombong; kuwawe=berani; kanjat=kaget; lengit=hilang; lapae=lapar;
humah/ghumah=rumah; dusun=desa; dangau=pondok; ayek=air; kawe=kopi; telok=telur; paun=dapur; lawang=pintu; pihing=piring; palak=kepala; cuping=telinga; keting=kaki`;
const PALEMBANG = `aku=saya; kau/awak=kamu; dio=dia; kito=kita; kami=kami; wong=orang; wong tuo=orang tua; budak=anak; lanang=laki-laki; betino=perempuan; mamang/mang cek=paman; bik cek=bibi; ayuk=kakak perempuan; kakak=kakak laki-laki; adek=adik; kawan=teman; dewe'an=sendirian;
apo=apa; siapo=siapa; di mano=di mana; ke mano=ke mana; ngapo=kenapa; cak mano=bagaimana; berapo=berapa; kapan=kapan;
idak/dak=tidak; dak katek=tidak ada; dak usah=tidak usah; dak apo-apo=tidak apa-apa; la=sudah; belom=belum; lagi=sedang; nak=mau, akan; galak=mau, sering; pacak/biso=bisa; dak pacak=tidak bisa; iyo=iya; ado=ada; jugo=juga; bae=saja; galo=semua; nian=sekali, sungguh; igo=terlalu; cak=seperti; cak itu=begitu; cak ini=begini; samo=sama, dengan; kalu=kalau; tapi=tetapi; biar/supayo=supaya; dulu=dulu; kagek=nanti; baseng=terserah; payo=ayo; ini=ini; itu=itu;
sikok=satu; duo=dua; tigo=tiga; empat=empat; limo=lima; banyak=banyak; dikit=sedikit; besak=besar; kecik=kecil; lamo=lama; pocok=atas; bawah=bawah;
gawe/begawe=kerja, bekerja; makan=makan; minum=minum; tedok=tidur; balek=pulang; pegi=pergi; jingok=lihat; ngomong=bicara; cerito=cerita; ngerti=mengerti; tanyo/nanyo=tanya; ambek=ambil; enjuk=beri; bawak=bawa; beli=beli; balen=ulang; prei=libur;
lemak=enak; belagak=tampan; gancang=cepat; biaso=biasa; baek=baik; siru=ribut; rumah=rumah; banyu=air; palak=kepala; baso=bahasa`;
/** Tiap bahasa: n = nama, p = pulau, g = cara bicaranya, k = daftar kata, c = contoh kalimat, s = sapaan di layar awal. */
const B = {
  id: { n: 'Indonesia', p: '' },
  palembang: { n: 'Palembang', p: 'Sumatera Selatan', g: 'Pakai baso Palembang sari-sari (sehari-hari), akrab dan sopan, bukan bebaso alus. Kata Indonesia berakhiran -a biasanya menjadi -o (apo, siapo, ke mano), akhiran -kan menjadi -ke, akhiran -nya menjadi -nyo. Jangan pakai kata kasar atau celaan, dan jangan mencampur bahasa Jawa, Betawi, atau Semende.', k: PALEMBANG, c: ['Cak mano kabar kau? = Bagaimana kabarmu?', 'Dak katek wong di rumah. = Tidak ada orang di rumah.', 'Lemak nian pempek ini! = Enak sekali pempek ini!', 'Aku la balek gawe. = Saya sudah pulang kerja.', 'Payo kito pegi samo-samo. = Ayo kita pergi bersama-sama.'], s: 'Nak nanyo apo?' },
  semende: { n: 'Semende', p: 'Sumatera Selatan', g: 'Santai seperti ngobrol dengan orang sekampung; pemilik penutur asli. Kata berakhiran -a biasanya menjadi -e (ape, kemane, ade). Jangan mencampur bahasa Jawa atau Palembang.', k: SEMENDE, c: ['Sape name kabah? = Siapa nama kamu?', 'Kah kemane kabah busik saghini, kance? = Mau main ke mana kamu hari ini, teman?', 'Aku dang di Jambi mak ini. = Saya sedang di Jambi sekarang.', 'Lemak nian titu! = Enak sekali itu!', 'Aku lah sepuluh tahun dik balek. = Saya sudah sepuluh tahun tidak pulang.', 'Alangkah alap baju ye kabah pakai saghini. = Bagus sekali baju yang kamu pakai hari ini.', 'Die mbeli ayam due tige ikok. = Dia membeli ayam dua tiga ekor.'], s: 'Nak betanye tuape?' },
  aceh: { n: 'Aceh', p: 'Sumatera', g: 'Pakai bahasa Aceh sehari-hari yang sopan (lon, droeneuh).' },
  batak: { n: 'Batak Toba', p: 'Sumatera', g: 'Pakai bahasa Batak Toba, bukan Karo, Simalungun, atau Mandailing.' },
  minang: { n: 'Minangkabau', p: 'Sumatera', g: 'Pakai baso Minang umum (Padang), akrab dan sopan (ambo, awak, uda, uni).' },
  melayu: { n: 'Melayu Riau', p: 'Sumatera', g: 'Pakai Melayu Riau sehari-hari, bukan Melayu Malaysia.' },
  lampung: { n: 'Lampung', p: 'Sumatera', g: 'Pakai bahasa Lampung dialek Api (api = apa).' },
  betawi: { n: 'Betawi', p: 'Jawa', g: 'Pakai Betawi tengahan yang akrab (aye/gue, ape, kagak, nyok), tanpa kata kasar.' },
  sunda: { n: 'Sunda', p: 'Jawa', g: 'Pakai basa Sunda loma yang sopan (abdi, anjeun), bukan Sunda kasar.' },
  jawa: { n: 'Jawa ngoko', p: 'Jawa', g: 'Pakai basa Jawa ngoko yang akrab (aku, kowe, ora, piye).' },
  krama: { n: 'Jawa krama', p: 'Jawa', g: 'Pakai basa Jawa krama yang halus (kula, panjenengan, mboten, kadospundi).' },
  madura: { n: 'Madura', p: 'Jawa', g: 'Pakai bahasa Madura tingkat tengah yang sopan, ejaan umum.' },
  bali: { n: 'Bali', p: 'Bali dan Nusa Tenggara', g: 'Pakai basa Bali yang sopan (tiang, ragane), huruf Latin.' },
  sasak: { n: 'Sasak', p: 'Bali dan Nusa Tenggara', g: 'Pakai bahasa Sasak sehari-hari yang sopan.' },
  kupang: { n: 'Melayu Kupang', p: 'Bali dan Nusa Tenggara', g: 'Pakai Melayu Kupang (beta, lu, sonde).' },
  banjar: { n: 'Banjar', p: 'Kalimantan', g: 'Pakai bahasa Banjar Kuala (ulun/aku, pian/ikam, kada).' },
  dayak: { n: 'Dayak Ngaju', p: 'Kalimantan', g: 'Pakai bahasa Dayak Ngaju, bukan bahasa Dayak lain.' },
  bugis: { n: 'Bugis', p: 'Sulawesi', g: 'Pakai basa Ugi yang sopan, huruf Latin.' },
  makassar: { n: 'Makassar', p: 'Sulawesi', g: 'Pakai bahasa Makassar (basa Mangkasara), huruf Latin, bukan Bugis.' },
  manado: { n: 'Manado', p: 'Sulawesi', g: 'Pakai Melayu Manado (kita, ngana, nyanda, torang).' },
  ambon: { n: 'Ambon', p: 'Maluku dan Papua', g: 'Pakai Melayu Ambon (beta, ose, seng, katong).' },
  papua: { n: 'Melayu Papua', p: 'Maluku dan Papua', g: 'Pakai Melayu Papua (sa, ko, tra, kitong).' },
};

/* Bahasa negara-negara lain: kunci|nama|kode suara|cara baca (untuk yang bukan huruf Latin)|gaya|sapaan. Baris tanpa garis = nama kelompok. */
let kelompok = '';
for (const x of `Paling banyak dipakai
inggris|Inggris|en-US||Inggris Amerika yang jelas dan alami|What can I do for you?
mandarin|Mandarin|zh-CN|pinyin|Putonghua, aksara sederhana (简体字)|我能帮你做什么？
spanyol|Spanyol|es-ES||Spanyol umum yang dipahami di Spanyol dan Amerika Latin, sapaan tú|¿En qué te ayudo?
arab|Arab|ar-SA|huruf Latin|Arab fusha modern yang mudah, bukan dialek|كيف أساعدك؟
prancis|Prancis|fr-FR||Prancis sehari-hari yang sopan|Comment puis-je t'aider ?
rusia|Rusia|ru-RU|huruf Latin|Rusia baku yang ramah|Чем могу помочь?
portugis|Portugis (Brasil)|pt-BR||Portugis Brasil sehari-hari|Como posso ajudar?
jerman|Jerman|de-DE||Jerman baku yang ramah, sapaan du|Wie kann ich dir helfen?
jepang|Jepang|ja-JP|romaji|bentuk sopan desu/masu, kanji umum|何をお手伝いしましょうか？
korea|Korea|ko-KR|huruf Latin|gaya sopan haeyo-che, hangul|무엇을 도와드릴까요?
hindi|Hindi|hi-IN|huruf Latin|Hindi sehari-hari yang sopan (aap), aksara Devanagari|मैं आपकी क्या मदद करूँ?
Asia Tenggara
malaysia|Melayu Malaysia|ms-MY||Bahasa Melayu baku Malaysia, bukan bahasa Indonesia|Apa yang boleh saya bantu?
tagalog|Filipina (Tagalog)|fil-PH||Tagalog sehari-hari yang sopan (po, opo)|Ano ang maitutulong ko?
thailand|Thailand|th-TH|huruf Latin|Thai sehari-hari yang sopan (khrap)|ให้ช่วยอะไรดีครับ
vietnam|Vietnam|vi-VN||Vietnam baku yang ramah, tanda nada lengkap|Tôi có thể giúp gì cho bạn?
khmer|Kamboja (Khmer)|km-KH|huruf Latin|Khmer sehari-hari yang sopan|តើខ្ញុំអាចជួយអ្វីបាន?
myanmar|Myanmar (Burma)|my-MM|huruf Latin|Burma sehari-hari yang sopan, Unicode|ဘာကူညီပေးရမလဲ?
laos|Laos|lo-LA|huruf Latin|Lao sehari-hari yang sopan|ໃຫ້ຊ່ວຍຫຍັງແດ່?
Asia lainnya
taiwan|Mandarin Taiwan|zh-TW|pinyin|Mandarin Taiwan, aksara tradisional (繁體字)|我能幫你做什麼？
kanton|Kanton (Hong Kong)|zh-HK|jyutping|Kanton lisan Hong Kong, aksara tradisional|有咩可以幫到你？
bengali|Bengali (Bangladesh)|bn-BD|huruf Latin|Bengali baku yang sopan (apni)|আমি কীভাবে সাহায্য করতে পারি?
urdu|Urdu (Pakistan)|ur-PK|huruf Latin|Urdu sehari-hari yang sopan (aap)|میں آپ کی کیا مدد کروں؟
tamil|Tamil|ta-IN|huruf Latin|Tamil yang sopan (neengal)|நான் எப்படி உதவலாம்?
nepal|Nepal|ne-NP|huruf Latin|Nepali yang sopan (tapai)|म के मद्दत गरूँ?
persia|Persia (Iran)|fa-IR|huruf Latin|Persia sehari-hari yang sopan (shoma)|چطور می‌توانم کمک کنم؟
turki|Turki|tr-TR||Turki sehari-hari yang sopan|Size nasıl yardımcı olabilirim?
ibrani|Ibrani|he-IL|huruf Latin|Ibrani modern sehari-hari|איך אפשר לעזור?
kazakh|Kazakh|kk-KZ|huruf Latin|Kazakh baku, aksara Kiril|Қалай көмектесе аламын?
uzbek|Uzbek|uz-UZ||Uzbek baku, huruf Latin|Qanday yordam bera olaman?
Eropa
italia|Italia|it-IT||Italia sehari-hari, sapaan tu|Come posso aiutarti?
belanda|Belanda|nl-NL||Belanda sehari-hari, sapaan je|Waarmee kan ik je helpen?
portugal|Portugis (Portugal)|pt-PT||Portugis Eropa, bukan Brasil|Em que posso ajudar?
polandia|Polandia|pl-PL||Polandia sehari-hari yang ramah|W czym mogę pomóc?
ukraina|Ukraina|uk-UA|huruf Latin|Ukraina baku, bukan Rusia|Чим можу допомогти?
yunani|Yunani|el-GR|huruf Latin|Yunani modern|Πώς μπορώ να βοηθήσω;
rumania|Rumania|ro-RO||Rumania baku yang ramah|Cu ce te pot ajuta?
ceko|Ceko|cs-CZ||Ceko sehari-hari yang sopan|S čím mohu pomoci?
hungaria|Hungaria|hu-HU||Hungaria sehari-hari yang sopan|Miben segíthetek?
swedia|Swedia|sv-SE||Swedia sehari-hari|Vad kan jag hjälpa dig med?
norwegia|Norwegia|nb-NO||Norwegia bokmål|Hva kan jeg hjelpe deg med?
denmark|Denmark|da-DK||Denmark sehari-hari|Hvad kan jeg hjælpe med?
finlandia|Finlandia|fi-FI||Finlandia baku yang mudah|Miten voin auttaa?
Afrika
swahili|Swahili (Kenya, Tanzania)|sw-KE||Swahili baku yang sopan|Nikusaidie nini?
amharik|Amharik (Ethiopia)|am-ET|huruf Latin|Amharik sehari-hari yang sopan|ምን ልርዳዎት?
hausa|Hausa (Nigeria)|ha-NG||Hausa baku, huruf Latin (boko)|Me zan taimaka maka?
yoruba|Yoruba (Nigeria)|yo-NG||Yoruba baku dengan tanda nada|Kí ni mo lè ràn ọ́ lọ́wọ́?
zulu|Zulu (Afrika Selatan)|zu-ZA||Zulu sehari-hari yang sopan|Ngingakusiza ngani?
afrikaans|Afrikaans (Afrika Selatan)|af-ZA||Afrikaans sehari-hari|Waarmee kan ek help?`.split('\n')) {
  const [k, n, v, b, g, s] = x.split('|'); if (!n) { kelompok = `Dunia: ${k}`; continue; }
  B[k] = { n, p: kelompok, dunia: true, v, b, g: `Pakai ${g}.`, s };
}

export const bahasa = {
  kini: () => { const v = baca(KB, 'id'); return Object.hasOwn(B, v) ? v : 'id'; },
  ubah: (v) => tulis(KB, v),
  nama: (v = bahasa.kini()) => B[v].n,
  sapa: () => B[bahasa.kini()].s || 'Mau saya kerjakan apa?',
  /** Bahasa dunia disertai artinya sejak awal; bahasa daerah tidak, kecuali dinyalakan. */
  arti: () => baca(KA, null) ?? !!B[bahasa.kini()].dunia,
  dunia: () => !!B[bahasa.kini()].dunia,
  /** Kode untuk tombol Dengarkan. */
  suara: () => B[bahasa.kini()].v || 'id-ID',
  ubahArti: (ya) => tulis(KA, !!ya),
  /** Kata yang diajarkan pemilik untuk bahasa yang sedang dipakai. */
  kata: () => { const l = baca(kamus(bahasa.kini()), []); return Array.isArray(l) ? l.filter((x) => x && x.i && x.s) : []; },
  /** Ajari satu kata: i = Indonesia, s = bahasa daerah. Kata yang sama diganti. */
  ajari(i, s) { const rp = (x) => String(x).replace(/\s+/g, ' ').trim().slice(0, 80), a = rp(i), b = rp(s); if (!a || !b) return false; return tulis(kamus(bahasa.kini()), [{ i: a, s: b }, ...this.kata().filter((x) => x.i.toLowerCase() !== a.toLowerCase())].slice(0, MAKS)); },
  lupakan(i) { return tulis(kamus(bahasa.kini()), this.kata().filter((x) => x.i !== i)); },
};
/** Petunjuk bahasa untuk model; kosong bila memakai bahasa Indonesia. */
export function petunjuk() {
  const v = bahasa.kini(); if (v === 'id') return ''; const b = B[v], saya = bahasa.kata();
  return [`[Petunjuk bahasa dari pemilik, bukan bagian pertanyaan]
Balas obrolan ini dalam bahasa ${b.n}${b.p && !b.dunia ? ` (${b.p})` : ''}, apa pun bahasa pertanyaannya. ${b.g}
Kalau di pesan ini pemilik minta bahasa lain, ikuti permintaannya. ${b.dunia ? 'Pemilik orang Indonesia yang mungkin sedang belajar bahasa ini, jadi pakai kalimat pendek dan kata yang umum.' : 'Kalau tidak yakin padanan sebuah kata, pakai kata Indonesia biasa; jangan mengarang kata.'}
Tetap bahasa Indonesia untuk: hasil kerja yang akan dikirim ke orang lain (surat, email, caption, undangan, dokumen), isian alat, nama, angka, dan istilah teknis, kecuali pemilik meminta bahasa ${b.n}. Peringatan penting soal uang, kesehatan, dan keamanan ditulis dalam bahasa Indonesia juga supaya jelas.
Kalau pemilik membetulkan katamu, terima dan pakai katanya.`,
    bahasa.arti() ? `Setelah jawaban bahasa ${b.n}, ${b.b ? `beri baris kosong lalu tulis "**Cara baca:**" dan ejaan ${b.b}-nya. Sesudah itu ` : ''}beri baris kosong lalu tulis "**Artinya:**" dan terjemahan Indonesianya secara ringkas.` : `Jawab dengan satu bahasa saja; jangan menambahkan terjemahan kecuali diminta.`,
    saya.length ? `Kata dari pemilik (paling benar, menang atas daftar lain): ${saya.map((x) => `${x.s}=${x.i}`).join('; ')}` : '',
    b.k ? `Daftar kata: ${b.k.replace(/\n/g, ' ')}` : '', b.c ? `Contoh: ${b.c.join(' | ')}` : ''].filter(Boolean).join('\n');
}
/** Tempelkan petunjuk ke giliran terakhir pemilik. Hanya pada salinan yang dikirim, tidak ikut tersimpan. */
export function denganBahasa(riwayat) {
  const t = petunjuk(); if (!t) return riwayat; const i = riwayat.findLastIndex((k) => k.role === 'user' && k.parts.some((p) => p.text || p.inlineData)); if (i < 0 || riwayat[i].parts.some((p) => p.text?.startsWith('[Dari manajer]'))) return riwayat;
  return riwayat.map((k, n) => n === i ? { ...k, parts: [...k.parts, { text: t }] } : k);
}
/** Kotak pilihan bahasa, dikelompokkan per pulau. h = pembuat elemen milik halaman. */
export function pilihBahasa(h, saatGanti) {
  const grup = Object.groupBy ? Object.groupBy(Object.entries(B), ([, b]) => b.p) : Object.entries(B).reduce((g, e) => { (g[e[1].p] ||= []).push(e); return g; }, {}), op = ([v, b]) => h('option', { value: v }, b.n);
  const w = h('select', { id: 'aBahasa', onchange: () => { bahasa.ubah(w.value); saatGanti?.(w.value); } }, Object.entries(grup).map(([p, l]) => p ? h('optgroup', { label: p }, l.map(op)) : l.map(op)));
  w.value = bahasa.kini(); return w;
}
