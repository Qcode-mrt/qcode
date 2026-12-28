// Nomor WA penerima pesanan, dipakai katalog undangan dan halaman pesan.
export const WA = '6285217058280';
export const kirimWa = (t) => `https://wa.me/${WA}?text=${encodeURIComponent(t)}`;
