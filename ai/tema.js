// Tampilan Qcode AI. Dimuat di <head> supaya warna sudah benar sebelum halaman tergambar.
(() => {
  const K = 'qcode-ai-tampilan', KF = 'qcode-ai-latar', E = document.documentElement;
  const PILIHAN = {
    mode: { auto: 'Ikut HP', terang: 'Terang', gelap: 'Gelap' },
    warna: { jambu: 'Jambu', jeruk: 'Jeruk', emas: 'Emas', daun: 'Daun', toska: 'Toska', anggur: 'Anggur', delima: 'Delima', arang: 'Arang' },
    latar: { polos: 'Polos', senja: 'Senja', kawung: 'Kawung', ombak: 'Ombak', titik: 'Titik', bintang: 'Bintang', foto: 'Foto saya' },
    balon: { bulat: 'Bulat', kotak: 'Kotak', garis: 'Garis' },
    huruf: { biasa: 'Biasa', bulat: 'Bulat', buku: 'Buku' },
    ukuran: { kecil: 'Kecil', sedang: 'Sedang', besar: 'Besar' },
  };
  const AWAL = { mode: 'auto', warna: 'jambu', latar: 'polos', balon: 'bulat', huruf: 'biasa', ukuran: 'sedang' };
  const baca = (k) => { try { return localStorage.getItem(k); } catch { return null; } };
  const tulis = (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); return true; } catch { return false; } };
  const gelapHp = matchMedia('(prefers-color-scheme: dark)');
  let lama = {}; try { lama = JSON.parse(baca(K)) || { warna: (JSON.parse(baca('qcode-ai-pilihan')) || {}).warna }; } catch { /* rusak: pakai awal */ }
  const t = {};
  for (const k in AWAL) t[k] = Object.hasOwn(PILIHAN[k], lama[k] ?? '') ? lama[k] : AWAL[k];
  let foto = baca(KF);

  function pasang() {
    const gelap = t.mode === 'gelap' || (t.mode === 'auto' && gelapHp.matches), latar = t.latar === 'foto' && !foto ? 'polos' : t.latar;
    Object.assign(E.dataset, { m: gelap ? 'gelap' : 'terang', w: t.warna, l: latar, b: t.balon, h: t.huruf, u: t.ukuran });
    if (latar === 'foto') E.style.setProperty('--foto', `url("${foto}")`); else E.style.removeProperty('--foto');
    const meta = document.querySelector('meta[name=theme-color]');
    if (meta) requestAnimationFrame(() => { meta.content = getComputedStyle(E).getPropertyValue('--bgp').trim() || (gelap ? '#1d1022' : '#fff7f3'); });
  }
  /* Penanda sinkron: versi server yang sedang dipakai, dan perubahan yang belum terkirim.
     'lama' = tampilan dari sebelum ada sinkron; hanya dikirim bila server masih kosong. */
  const KS = 'qcode-ai-sinkron';
  let s; try { s = JSON.parse(baca(KS)); } catch { /* rusak: mulai lagi */ }
  s ||= { versi: 0, versiFoto: 0, kotor: Object.keys(AWAL).some((k) => t[k] !== AWAL[k]) ? 'lama' : '', foto: !!foto };
  let urut = 0;
  const catat = () => tulis(KS, JSON.stringify(s));
  const berubah = () => { s.kotor = 'ya'; urut++; catat(); window.Tema.saatBerubah?.(); };
  gelapHp.addEventListener('change', pasang);
  window.Tema = {
    PILIHAN, nilai: () => ({ ...t }), adaFoto: () => !!foto,
    ubah(k, v) { if (Object.hasOwn(PILIHAN[k] || {}, v)) { t[k] = v; tulis(K, JSON.stringify(t)); pasang(); berubah(); } },
    foto(url) { if (!/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(url)) return false; const ok = tulis(KF, url); foto = url; s.foto = true; this.ubah('latar', 'foto'); return ok; },
    awal() { Object.assign(t, AWAL); foto = null; tulis(KF, null); tulis(K, JSON.stringify(t)); pasang(); s.foto = false; berubah(); },
    saatBerubah: null,
    sinkron: () => ({ ...s, urut }),
    /** Isi yang perlu dikirim; foto hanya ikut bila memang baru. */
    kiriman: () => ({ nilai: { ...t }, ...(s.foto && foto && t.latar === 'foto' ? { foto } : {}) }),
    terkirim(r, n) { s.versi = r.versi; if (r.versiFoto === r.versi) { s.versiFoto = r.versiFoto; if (n === urut) s.foto = false; } if (n === urut) s.kotor = ''; catat(); },
    perluFoto: (r) => r.nilai.latar === 'foto' && (!foto || r.versiFoto !== s.versiFoto),
    terima(r, fotoBaru) {
      for (const k in AWAL) if (Object.hasOwn(PILIHAN[k], r.nilai[k] ?? '')) t[k] = r.nilai[k];
      if (/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(fotoBaru || '')) { foto = fotoBaru; tulis(KF, foto); s.versiFoto = r.versiFoto; }
      Object.assign(s, { versi: r.versi, kotor: '', foto: false }); tulis(K, JSON.stringify(t)); catat(); pasang();
    },
  };
  pasang();
})();
