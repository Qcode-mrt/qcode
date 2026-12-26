// Daftar harga. Ubah angka & isi paket cukup di sini.
export const PAKET = [
  { id: 'hemat', nama: 'Hemat', harga: 49000, untuk: 'Pas untuk sunatan, aqiqah, dan ulang tahun', isi: ['Nama tiap tamu', 'Peta dan hitung mundur', '3 foto', 'Musik bawaan', '1 kali revisi', 'Aktif 3 bulan'] },
  { id: 'lengkap', nama: 'Lengkap', harga: 99000, unggul: true, untuk: 'Paling pas untuk pernikahan', isi: ['Semua isi paket Hemat', '10 foto dan lagu pilihan sendiri', 'Buku tamu dan konfirmasi hadir', 'Kisah cinta dan siaran langsung', 'Nomor rekening tanda kasih', '3 kali revisi', 'Aktif 6 bulan'] },
  { id: 'istimewa', nama: 'Istimewa', harga: 149000, untuk: 'Untuk yang juga mau undangan cetak', isi: ['Semua isi paket Lengkap', 'PDF siap cetak A5 atau A6', 'Nama tamu tercetak di tiap kartu', '5 kali revisi', 'Aktif 12 bulan'] },
];
export const TAMBAHAN = [['PDF cetak saja, tanpa undangan online', 35000], ['Tambahan: selesai di hari yang sama (tanyakan dulu)', 25000]];
export const rp = (n) => `Rp${new Intl.NumberFormat('id-ID').format(n)}`;
