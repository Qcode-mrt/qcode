// Kartun Kantor AI: film 3D-nya di kartun.js (dibungkus dari sumber/), dimuat hanya saat dipilih.
export default {
  id: 'kantor', nama: 'Kartun Kantor AI', ket: 'Tim AI terbangun, kerja bareng, minta ACC, beres. 30 detik.', lama: 30, musik: 'kartun', poster: 5.55, berat: true, gambarPoster: 'poster-kantor.jpg',
  caption: (o) => `Bosnya rebahan, timnya yang lembur 😂\n${o.tutup1} ${o.tutup2}. ${o.tombol} 💌`, gaya: { asli: { n: 'Kantor AI', c: ['#35103f', '#ffd23f'] } },
  isian: [{ k: 'buka1', n: 'Judul pembuka', d: 'Jam 10 malam', m: 26 }, { k: 'buka2', n: 'Kalimat kedua', d: 'kerjaan masih numpuk?', m: 36 }, { k: 'pesan', n: 'Perintah dari Bos', d: 'Tolong buatkan undangan Rina & Dedi ya', m: 56 }, { k: 'jam', n: 'Jam di chat', d: '22.04', m: 5 }, { k: 'harga', n: 'Harga yang dihitung Tari', d: '99000', m: 11, angka: 1 }, { k: 'pasangan', n: 'Nama di undangan', d: 'Rina & Dedi', m: 30 }, { k: 'foto', n: 'Gambar hasil (ganti undangan jadi produkmu)', t: 'foto' }, { k: 'hasil', n: 'Tulisan di bawah Beres!', d: 'undangan siap dibagikan', m: 34 }, { k: 'tutup1', n: 'Penutup', d: 'Butuh undangan?', m: 26, kel: 'Penutup' }, { k: 'tutup2', n: 'Kalimat penutup', d: 'Tim kami siap', m: 34 }, { k: 'tombol', n: 'Tulisan tombol', d: 'Chat WA aja', m: 24 }],
  huruf: ['600 Fredoka', '400 Great Vibes'], siap: async (o) => (await import('./kartun.js')).siap(o),
};
