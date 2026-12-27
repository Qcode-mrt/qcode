// Data dasar: jenis dokumen, desain, warna, dan contoh isi (semua usaha di contoh ini karangan).
export const JENIS = {
  surat: { nama: 'Kop Surat', w: 794, h: 1123, s: 1, kertas: 'A4', mm: [210, 297] },
  nota: { nama: 'Nota', w: 559, h: 794, s: .74, kertas: 'A5', mm: [148, 210], isi: 2 },
  invoice: { nama: 'Invoice', w: 794, h: 1123, s: 1, kertas: 'A4', mm: [210, 297] },
  kuitansi: { nama: 'Kuitansi', w: 794, h: 374, s: .7, kertas: 'sepertiga A4', mm: [210, 99], isi: 3 },
};

/* kop: letak kepala surat. kontak: 'kop' = di samping nama, 'kaki' = di bawah halaman, 'samping' = di bilah kiri.
   tabel: 'penuh' judul kolom berwarna, 'garis' garis tipis, 'kotak' semua sel bergaris. pad = jarak tepi [atas, kanan, bawah, kiri]. */
export const TEMA = [
  { id: 'lengkung', nama: 'Lengkung', cocok: 'Kontraktor, jasa, distributor', c: ['#12355b', '#f28c1b'], font: 'albert', kop: 'kiri', kontak: 'kaki', tabel: 'penuh', logo: 'bulat', pad: [58, 62, 92, 62] },
  { id: 'resmi', nama: 'Resmi', cocok: 'CV, yayasan, sekolah, instansi', c: ['#1d1d1f', '#8a1c1c'], font: 'lora', kop: 'tengah', kontak: 'kop', tabel: 'kotak', logo: 'perisai', pad: [44, 64, 52, 64] },
  { id: 'blok', nama: 'Blok', cocok: 'Toko, percetakan, elektronik', c: ['#0f5b4a', '#f5b82e'], font: 'albert', kop: 'blok', kontak: 'kop', tabel: 'penuh', logo: 'kotak', pad: [40, 58, 64, 58] },
  { id: 'pita', nama: 'Pita', cocok: 'Ekspedisi, otomotif, bengkel', c: ['#b3201f', '#23262b'], font: 'barlow', kop: 'kiri', kontak: 'kaki', tabel: 'penuh', logo: 'miring', pad: [56, 60, 88, 60] },
  { id: 'kawung', nama: 'Kawung', cocok: 'Batik, kerajinan, oleh-oleh', c: ['#5a2d16', '#d9a441'], font: 'lora', kop: 'tengah', kontak: 'kop', tabel: 'garis', logo: 'bulat', pad: [88, 62, 74, 62] },
  { id: 'samping', nama: 'Samping', cocok: 'Studio, konsultan, agensi', c: ['#3b2467', '#ff8a5c'], font: 'albert', kop: 'samping', kontak: 'samping', tabel: 'garis', logo: 'bulat', pad: [54, 54, 54, 238] },
  { id: 'baja', nama: 'Baja', cocok: 'Konstruksi, las, alat teknik', c: ['#2b2f36', '#f2b705'], font: 'barlow', kop: 'kiri', kontak: 'kop', tabel: 'penuh', logo: 'segienam', pad: [60, 60, 70, 60] },
  { id: 'daun', nama: 'Daun', cocok: 'Katering, herbal, hidroponik', c: ['#2f6b2f', '#a7c957'], font: 'albert', kop: 'kiri', kontak: 'kaki', tabel: 'garis', logo: 'daun', pad: [58, 62, 92, 62] },
  { id: 'gelombang', nama: 'Gelombang', cocok: 'Laundry, air minum, wisata', c: ['#0b6e74', '#7fd1c7'], font: 'albert', kop: 'kiri', kontak: 'kop', tabel: 'penuh', logo: 'bulat', pad: [70, 62, 138, 62] },
  { id: 'klasik', nama: 'Klasik', cocok: 'Toko bangunan, sembako, grosir', c: ['#a3262a', '#a3262a'], font: 'zilla', kop: 'kiri', kontak: 'kop', tabel: 'kotak', logo: 'kotak', pad: [50, 52, 50, 52] },
  { id: 'elegan', nama: 'Elegan', cocok: 'Butik, salon, wedding, kue', c: ['#3a2e39', '#b8895a'], font: 'lora', kop: 'tengah', kontak: 'kaki', tabel: 'garis', logo: 'cincin', pad: [66, 76, 72, 76] },
  { id: 'titik', nama: 'Titik', cocok: 'Komputer, digital, kafe', c: ['#7a1f5c', '#f26b5e'], font: 'albert', kop: 'kiri', kontak: 'kaki', tabel: 'penuh', logo: 'kotak', pad: [58, 62, 88, 62] },
];
export const tema = (id) => TEMA.find((t) => t.id === id) || TEMA[0];
export const WARNA = [['#12355b', '#f28c1b'], ['#0f5b4a', '#f5b82e'], ['#b3201f', '#23262b'], ['#5a2d16', '#d9a441'], ['#3b2467', '#ff8a5c'], ['#0b6e74', '#7fd1c7'], ['#7a1f5c', '#f26b5e'], ['#2b2f36', '#f2b705'], ['#3a2e39', '#b8895a'], ['#1d1d1f', '#8a1c1c']];

const U = (nama, bidang, alamat, web, ttdNama, ttdJabatan) => ({ nama, bidang, alamat, telp: '0812-0000-0000', email: `halo@${web}`, web: `www.${web}`, bank: `Bank Contoh 000-000-0000\na.n. ${nama}`, ttdNama, ttdJabatan });
const B = (...r) => r.map(([nama, qty, satuan, harga]) => ({ nama, qty, satuan, harga }));
export const CONTOH = {
  lengkung: [U('CV Bina Griya Contoh', 'Kontraktor dan Renovasi Rumah', 'Jl. Contoh Raya No. 12, Tangerang', 'binagriya.contoh', 'Andi Saputra', 'Direktur'), B(['Pengecatan dinding luar', 120, 'm²', 35000], ['Pasang plafon gypsum', 45, 'm²', 95000], ['Perbaikan talang air', 1, 'paket', 850000])],
  resmi: [U('Yayasan Cahaya Contoh', 'Pendidikan dan Sosial', 'Jl. Contoh Damai No. 5, Tangerang', 'cahaya.contoh', 'Siti Aminah, S.Pd.', 'Ketua Yayasan'), B(['Buku paket kelas 4', 30, 'buku', 48000], ['Seragam olahraga', 30, 'stel', 95000], ['Alat tulis', 30, 'set', 22000])],
  blok: [U('Toko Terang Contoh', 'Lampu dan Alat Listrik', 'Ruko Contoh Blok A3, Tangerang', 'terang.contoh', 'Budi Hartono', 'Pemilik'), B(['Lampu LED 12 watt', 20, 'pcs', 28000], ['Kabel NYM 2x1,5', 2, 'roll', 465000], ['Stop kontak ganda', 12, 'pcs', 24500], ['Saklar tunggal', 10, 'pcs', 15000])],
  pita: [U('Bengkel Laju Contoh', 'Servis Mobil dan Truk', 'Jl. Contoh Industri No. 88, Tangerang', 'laju.contoh', 'Rudi Setiawan', 'Kepala Bengkel'), B(['Ganti oli mesin 15W-40', 6, 'liter', 85000], ['Filter oli', 1, 'pcs', 120000], ['Kampas rem depan', 1, 'set', 375000], ['Jasa servis', 1, 'kali', 250000])],
  kawung: [U('Batik Sekar Contoh', 'Batik Tulis dan Cap', 'Jl. Contoh Pasar No. 7, Pekalongan', 'sekar.contoh', 'Ratna Dewi', 'Pemilik'), B(['Kain batik tulis kawung', 2, 'lembar', 650000], ['Kemeja batik cap', 5, 'pcs', 185000], ['Selendang', 4, 'pcs', 95000])],
  samping: [U('Studio Arah Contoh', 'Desain dan Fotografi', 'Jl. Contoh Kreatif No. 21, Bandung', 'arah.contoh', 'Dimas Pratama', 'Creative Lead'), B(['Desain logo dan panduan merek', 1, 'paket', 3500000], ['Foto produk', 24, 'foto', 45000], ['Desain feed Instagram', 12, 'desain', 75000])],
  baja: [U('Karya Baja Contoh', 'Las, Kanopi, dan Konstruksi', 'Kawasan Contoh Blok F9, Bekasi', 'karyabaja.contoh', 'Hendra Wijaya', 'Kepala Produksi'), B(['Kanopi baja ringan', 18, 'm²', 285000], ['Pagar besi hollow', 7, 'm²', 520000], ['Pasang dan kirim', 1, 'paket', 600000])],
  daun: [U('Dapur Hijau Contoh', 'Katering Sehat Harian', 'Jl. Contoh Melati No. 3, Bogor', 'dapurhijau.contoh', 'Wulan Lestari', 'Pemilik'), B(['Nasi kotak ayam bakar', 50, 'kotak', 27000], ['Snack box', 50, 'kotak', 12500], ['Jus buah segar', 50, 'botol', 9000])],
  gelombang: [U('Laundry Segar Contoh', 'Laundry Kiloan dan Satuan', 'Jl. Contoh Bahari No. 15, Tangerang', 'segar.contoh', 'Maya Sari', 'Pemilik'), B(['Cuci setrika kiloan', 14, 'kg', 8000], ['Selimut tebal', 2, 'pcs', 30000], ['Jas', 1, 'pcs', 35000])],
  klasik: [U('TB Rejeki Contoh', 'Bahan Bangunan, Cat, dan Pipa', 'Jl. Contoh Pasar Baru No. 40, Tangerang', 'rejeki.contoh', 'H. Slamet', 'Pemilik'), B(['Semen 50 kg', 10, 'sak', 68000], ['Pasir', 1, 'pick up', 350000], ['Pipa PVC 3/4"', 8, 'batang', 32000], ['Cat tembok 5 kg', 2, 'galon', 165000])],
  elegan: [U('Rumah Kue Contoh', 'Kue Pernikahan dan Hampers', 'Jl. Contoh Anggrek No. 9, Jakarta', 'rumahkue.contoh', 'Clara Anindya', 'Pemilik'), B(['Kue pernikahan 3 tingkat', 1, 'buah', 2750000], ['Hampers kue kering', 15, 'paket', 185000], ['Ongkos kirim', 1, 'kali', 150000])],
  titik: [U('Kopi Titik Contoh', 'Kopi dan Ruang Kerja', 'Jl. Contoh Kampus No. 2, Depok', 'kopititik.contoh', 'Fajar Nugroho', 'Pemilik'), B(['Kopi susu literan', 10, 'botol', 65000], ['Sewa ruang rapat', 3, 'jam', 75000], ['Paket camilan', 12, 'porsi', 22000])],
};
export const CONTOH_ISI = {
  surat: { lampiran: '1 berkas', perihal: 'Penawaran Kerja Sama', kepada: 'Bapak/Ibu Pimpinan\nPerusahaan Penerima\ndi Tempat', isi: 'Dengan hormat,\n\nMelalui surat ini kami memperkenalkan usaha kami dan bermaksud menawarkan kerja sama dengan perusahaan yang Bapak/Ibu pimpin.\n\nKami siap memenuhi kebutuhan Bapak/Ibu dengan mutu yang terjaga, harga yang jelas, dan pengiriman yang tepat waktu. Daftar harga dan contoh hasil kerja kami lampirkan bersama surat ini.\n\nKami berharap dapat bertemu untuk membicarakannya lebih lanjut. Atas perhatian dan waktu Bapak/Ibu, kami ucapkan terima kasih.' },
  nota: { kepada: 'Ibu Pelanggan' }, invoice: { kepada: 'PT Pelanggan Contoh', alamatKe: 'Jl. Pelanggan No. 1, Jakarta' },
  kuitansi: { dari: 'Bapak Pelanggan', jumlah: 1500000, untuk: 'Pembayaran uang muka pekerjaan' },
};
