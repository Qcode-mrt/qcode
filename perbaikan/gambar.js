// Semua gambar dibuat sendiri dengan SVG. Gerakannya ada di gaya.css.
const ulang = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
const r1 = (x) => Math.round(x * 10) / 10;

/** Roda gigi bermodul sama (4), jadi gigi antar roda benar-benar bertemu. fase = sudut gigi pertama, derajat. */
function roda(x, y, n, fase, warna, dalam, arah) {
  const rp = n * 4, luar = rp + 6.5, akar = rp - 7, lkh = Math.PI * 2 / n, p = [];
  for (let i = 0; i < n; i++) for (const [s, r] of [[-.27, akar], [-.15, luar], [.15, luar], [.27, akar]]) {
    const a = fase * Math.PI / 180 + (i + s) * lkh; p.push(`${r1(r * Math.cos(a))} ${r1(r * Math.sin(a))}`);
  }
  const lb = ulang(5, (i) => `<circle cx="${r1(Math.cos(i * 1.2566) * rp * .56)}" cy="${r1(Math.sin(i * 1.2566) * rp * .56)}" r="${r1(rp * .17)}" fill="${dalam}"/>`);
  return `<g transform="translate(${x} ${y})"><g class="putar ${arah} n${n}"><path d="M${p.join('L')}Z" fill="${warna}" stroke="${warna}" stroke-width="2" stroke-linejoin="round"/>${lb}<circle r="${r1(rp * .2)}" fill="${dalam}"/></g></g>`;
}
/** Roda baru di sudut t (derajat) dari roda a; fasenya dihitung supaya giginya masuk ke celah. */
function sambung(a, n, t) {
  const la = 360 / a.n, d = ((t - a.fase) % la + la) % la, jarak = (a.n + n) * 4, rad = t * Math.PI / 180;
  return { n, x: a.x + Math.cos(rad) * jarak, y: a.y + Math.sin(rad) * jarak, fase: t + 180 + d * a.n / n + 180 / n };
}
const teks503 = (x, y, s, w) => `<text x="${x}" y="${y}" font-size="${s}" font-weight="900" text-anchor="middle" fill="${w}">503</text>`;

export const GAYA = {
  robot: {
    nama: 'Robot montir', pesan: 'Robot kami sedang mengencangkan bautnya.',
    svg: () => `
      <ellipse cx="200" cy="272" rx="165" ry="10" fill="#0b3b3a" opacity=".25"/>
      <g><rect x="212" y="84" width="150" height="112" rx="12" fill="#123d3c"/><rect x="221" y="93" width="132" height="94" rx="6" fill="#0c2827"/>
        <g class="kedip">${teks503(287, 156, 48, '#7ef0c9')}</g><rect class="sapu" x="221" y="93" width="132" height="10" fill="#7ef0c9" opacity=".16"/>
        <path d="M275 196h24v44h-24z" fill="#1b5351"/><rect x="246" y="238" width="82" height="12" rx="6" fill="#123d3c"/></g>
      <rect x="196" y="250" width="180" height="12" rx="6" fill="#f3b65b"/><path d="M214 262v10M358 262v10" stroke="#c98a32" stroke-width="9"/>
      <g class="napas">
        <path d="M84 232v34M122 232v34" stroke="#2a6a67" stroke-width="13" stroke-linecap="round"/><path d="M70 268h28M108 268h28" stroke="#123d3c" stroke-width="12" stroke-linecap="round"/>
        <rect x="60" y="148" width="86" height="90" rx="22" fill="#ff8157"/><rect x="78" y="172" width="50" height="34" rx="8" fill="#ffe8c9"/>
        <circle class="lampu" cx="91" cy="189" r="5" fill="#1b9e77"/><circle class="lampu b" cx="114" cy="189" r="5" fill="#e5484d"/>
        <path d="M62 172c-22 8-24 32-12 46" fill="none" stroke="#2a6a67" stroke-width="12" stroke-linecap="round"/>
        <g class="angguk"><path d="M103 72V52" stroke="#2a6a67" stroke-width="6"/><circle class="lampu" cx="103" cy="46" r="8" fill="#f3b65b"/>
          <rect x="56" y="70" width="94" height="72" rx="24" fill="#ffa27e"/><rect x="68" y="86" width="74" height="38" rx="18" fill="#123d3c"/>
          <g class="mata"><circle cx="93" cy="105" r="8" fill="#7ef0c9"/><circle cx="122" cy="105" r="8" fill="#7ef0c9"/></g></g>
        <g class="lengan"><path d="M140 176L186 158" stroke="#2a6a67" stroke-width="13" stroke-linecap="round"/><circle cx="188" cy="157" r="10" fill="#ffa27e"/>
          <path d="M188 157L214 142" stroke="#f6f1e4" stroke-width="9" stroke-linecap="round"/><path d="M227 125a14 14 0 1 0 5 20l-12-3-2-9z" fill="#f6f1e4"/></g>
      </g>
      <g class="percik" stroke="#ffd866" stroke-width="4" stroke-linecap="round"><path d="M221 120l-9-13"/><path d="M233 116l2-16"/><path d="M212 130l-15-5"/></g>`,
  },
  gigi: {
    nama: 'Roda gigi', pesan: 'Mesinnya sedang disetel supaya lebih lancar.',
    svg: () => {
      const a = { x: 138, y: 168, n: 18, fase: 0 }, b = sambung(a, 12, -32), c = sambung(b, 9, 42), d = sambung(a, 9, 218);
      const g = (o, w, k) => roda(r1(o.x), r1(o.y), o.n, o.fase, w, '#fff1d6', k);
      return `<g class="uap"><circle cx="146" cy="60" r="13"/><circle cx="162" cy="52" r="17"/><circle cx="180" cy="62" r="12"/></g>
        <g class="uap b"><circle cx="306" cy="58" r="10"/><circle cx="320" cy="50" r="14"/><circle cx="335" cy="59" r="10"/></g>
        ${g(a, '#d9480f', 'ka')}${g(b, '#1f3a5f', 'ki')}${g(c, '#e9a100', 'ka')}${g(d, '#2b8a6e', 'ki')}
        <rect x="40" y="268" width="320" height="10" rx="5" fill="#1f3a5f" opacity=".18"/><g class="isi"><rect x="40" y="268" width="320" height="10" rx="5" fill="#d9480f"/></g>`;
    },
  },
  gudang: {
    nama: 'Ban berjalan', pesan: 'Setiap bagian sedang diperiksa satu per satu.',
    svg: () => `
      <g opacity=".5">${ulang(3, (i) => `<path d="M${36 + i * 120} 36v104M${116 + i * 120} 36v104M${36 + i * 120} 74h80M${36 + i * 120} 116h80" stroke="#8fb3d9" stroke-width="5"/><rect x="${44 + i * 120}" y="52" width="26" height="20" fill="#b9d2ec"/><rect x="${76 + i * 120}" y="92" width="32" height="22" fill="#b9d2ec"/>`)}</g>
      <g class="jalan">${ulang(5, (i) => { const x = -95 + i * 120, sudah = i > 2; return `<g transform="translate(${x} 158)"><rect width="70" height="60" rx="5" fill="${i % 2 ? '#e0a15e' : '#d48f48'}"/><path d="M28 0h14v22l-7-5-7 5z" fill="#f6dcb6"/><g class="${sudah ? '' : i === 2 ? 'cap' : 'nol'}"><circle cx="52" cy="44" r="11" fill="#1b9e77"/><path d="M46.500 44l4 4.500 7-8" fill="none" stroke="#fff" stroke-width="3.200" stroke-linecap="round" stroke-linejoin="round"/></g></g>`; })}</g>
      <rect x="-10" y="218" width="420" height="20" rx="10" fill="#1d2f4f"/><g>${ulang(9, (i) => `<g transform="translate(${8 + i * 48} 228)"><g class="rol"><circle r="7" fill="#8fb3d9"/><path d="M-5 0h10" stroke="#1d2f4f" stroke-width="2.500"/></g></g>`)}</g>
      <path d="M70 238v34M330 238v34" stroke="#1d2f4f" stroke-width="12"/><path d="M50 274h40M310 274h40" stroke="#1d2f4f" stroke-width="8" stroke-linecap="round"/>
      <g class="stempel"><path d="M200 30v66" stroke="#5a7aa6" stroke-width="12"/><rect x="172" y="92" width="56" height="18" rx="6" fill="#e5484d"/><rect x="180" y="110" width="40" height="7" rx="3" fill="#a32a2f"/></g>
      <path d="M200 0v46" stroke="#1d2f4f" stroke-width="16"/><rect x="158" y="18" width="84" height="38" rx="10" fill="#1d2f4f"/>${teks503(200, 46, 25, '#ffd24a')}`,
  },
  kabel: {
    nama: 'Kabel lepas', pesan: 'Sambungannya sedang dirapikan.',
    svg: () => `
      <g class="neon">${teks503(200, 128, 128, '#ffd6f3')}</g>
      <g class="colok"><path class="aliran" d="M-20 262C40 262 40 208 96 208h44" fill="none" stroke="#8b6cff" stroke-width="11" stroke-linecap="round"/>
        <rect x="128" y="188" width="46" height="40" rx="10" fill="#c6b8ff"/><path d="M174 199h16M174 217h16" stroke="#f4f0ff" stroke-width="6" stroke-linecap="round"/></g>
      <g class="stop"><path class="aliran" d="M420 262c-60 0-60-54-116-54h-40" fill="none" stroke="#ff5fb8" stroke-width="11" stroke-linecap="round"/>
        <rect x="212" y="184" width="54" height="48" rx="12" fill="#ffb3dd"/><path d="M212 199h9M212 217h9" stroke="#2a1145" stroke-width="7" stroke-linecap="round"/></g>
      <g class="kilat" stroke="#ffe066" stroke-width="5" stroke-linecap="round" fill="none"><path d="M200 176l-5-22"/><path d="M180 180l-16-15"/><path d="M220 178l15-17"/><path d="M200 240l5 21"/><path d="M182 236l-14 16"/><path d="M220 238l15 14"/></g>`,
  },
  derek: {
    nama: 'Derek bangunan', pesan: 'Sedang dibangun lagi, bata demi bata.',
    svg: () => `
      <g class="awan" fill="#fff"><path d="M40 78a14 14 0 0 1 4-27 20 20 0 0 1 38-4 16 16 0 0 1 10 31z"/></g><g class="awan b" fill="#fff" opacity=".8"><path d="M250 118a11 11 0 0 1 3-21 16 16 0 0 1 30-3 13 13 0 0 1 8 24z"/></g>
      <path d="M0 268h400v40H0z" fill="#4c7a3f"/>
      <g stroke="#e07a12" stroke-width="5" fill="none"><path d="M44 268V36M74 268V36"/>${ulang(8, (i) => `<path d="M44 ${268 - i * 29}l30-29M74 ${268 - i * 29}l-30-29"/>`)}<path d="M12 36h366M59 8L12 36M59 8l200 28M59 8v28"/><path d="M12 48h366"/>${ulang(14, (i) => `<path d="M${84 + i * 21} 48l10-12 11 12"/>`)}</g>
      <rect x="8" y="36" width="30" height="30" rx="4" fill="#33415c"/><rect x="40" y="50" width="38" height="28" rx="5" fill="#ffcc4d"/><rect x="58" y="56" width="16" height="12" rx="2" fill="#33415c"/>
      <g class="kirim"><rect x="-13" y="44" width="26" height="11" rx="3" fill="#33415c"/><g class="tali"><path d="M0-260V112" stroke="#33415c" stroke-width="3"/><path d="M-20 130L0 112l20 18" stroke="#33415c" stroke-width="3" fill="none"/>
        ${['5', '0', '3'].map((n, i) => `<g class="bawa k${i}"><rect x="-33" y="128" width="66" height="66" rx="8" fill="${['#e5484d', '#1f78c1', '#8a4fd0'][i]}"/><text y="178" font-size="50" font-weight="900" text-anchor="middle" fill="#fff">${n}</text></g>`).join('')}</g></g>
      ${['5', '0', '3'].map((n, i) => `<g class="taruh k${i}"><rect x="${127 + i * 78}" y="202" width="66" height="66" rx="8" fill="${['#e5484d', '#1f78c1', '#8a4fd0'][i]}"/><text x="${160 + i * 78}" y="252" font-size="50" font-weight="900" text-anchor="middle" fill="#fff">${n}</text></g>`).join('')}`,
  },
  kucing: {
    nama: 'Kucing mencabut kabel', pesan: 'Ada yang mencabut kabelnya. Sebentar ya.',
    svg: () => `
      <ellipse cx="200" cy="278" rx="150" ry="9" fill="#5a3b6b" opacity=".18"/>
      <rect x="96" y="150" width="190" height="126" rx="12" fill="#473a63"/>${ulang(3, (i) => `<rect x="108" y="${162 + i * 36}" width="166" height="28" rx="6" fill="#2f2646"/><g class="lampu${i % 2 ? ' b' : ''}"><circle cx="122" cy="${176 + i * 36}" r="4.500" fill="${i === 1 ? '#ffb020' : '#ff5d73'}"/></g><path d="M198 ${171 + i * 36}h62M198 ${181 + i * 36}h62" stroke="#63548a" stroke-width="4" stroke-linecap="round"/>`)}
      <text x="166" y="221" font-size="22" font-weight="900" text-anchor="middle" fill="#ffd9a0">503</text>
      <g class="ekor"><path d="M254 138c44 6 54 46 34 74-6 9 4 18 12 10" fill="none" stroke="#f08a3c" stroke-width="15" stroke-linecap="round"/></g>
      <g class="tidur"><path d="M112 150c-4-50 42-70 86-64 48 4 74 34 70 64z" fill="#f59a4c"/><path d="M196 86l6 22M218 89l2 21M239 98l-3 19" stroke="#d9702a" stroke-width="8" stroke-linecap="round"/></g>
      <g class="tidur k"><path d="M92 92l4-32 24 17M152 92l-4-32-24 17" fill="#f59a4c" stroke="#f59a4c" stroke-width="6" stroke-linejoin="round"/><path d="M101 80l2-12 9 8M143 80l-2-12-9 8" fill="#ffb9a8"/><ellipse cx="122" cy="110" rx="42" ry="36" fill="#f8a85f"/><ellipse cx="122" cy="125" rx="20" ry="14" fill="#fff0dd"/>
        <path d="M96 107q8 8 16 0M132 107q8 8 16 0" fill="none" stroke="#3a2547" stroke-width="4" stroke-linecap="round"/><path d="M117 117h10l-5 6z" fill="#e2607a"/><path d="M122 123v4M122 127q-5 5-9 1M122 127q5 5 9 1" fill="none" stroke="#3a2547" stroke-width="2.500" stroke-linecap="round"/><path d="M84 116l-18-4M84 124l-18 3M160 116l18-4M160 124l18 3" stroke="#3a2547" stroke-width="2" stroke-linecap="round"/></g>
      <path d="M128 150c-6-12 20-14 26-4 2 4-2 6-6 6h-16z" fill="#fff0dd"/>
      <g class="ayun"><path d="M150 148c-4 30-70 20-72 62" fill="none" stroke="#3a2547" stroke-width="5" stroke-linecap="round"/><rect x="66" y="208" width="24" height="24" rx="6" fill="#3a2547"/><path d="M72 232v11M84 232v11" stroke="#8f84a8" stroke-width="5" stroke-linecap="round"/></g>
      <rect x="330" y="206" width="42" height="42" rx="9" fill="#fff"/><circle cx="343" cy="227" r="4" fill="#3a2547"/><circle cx="359" cy="227" r="4" fill="#3a2547"/>
      <g fill="#7a5a94" font-weight="900"><text class="zz" x="166" y="66" font-size="22">z</text><text class="zz b" x="180" y="46" font-size="30">z</text><text class="zz c" x="200" y="26" font-size="38">Z</text></g>`,
  },
  antariksa: {
    nama: 'Astronot', pesan: 'Tim kami sedang keluar sebentar memperbaiki satelitnya.',
    svg: () => `
      ${ulang(34, (i) => `<circle class="bintang s${i % 4}" cx="${(i * 97 + 13) % 400}" cy="${(i * 61 + 9) % 290}" r="${1 + i % 3 * .7}" fill="#fff"/>`)}
      <circle cx="336" cy="262" r="92" fill="#2c6fbb"/><path d="M262 220c24-10 40 12 62 4s30-28 50-20 32 20 50 14v90H250z" fill="#3f9b6c"/><circle cx="336" cy="262" r="92" fill="none" stroke="#9fd0ff" stroke-width="6" opacity=".4"/>
      <path class="komet" d="M60 20l46-16" stroke="#fff" stroke-width="3" stroke-linecap="round"/>
      <g class="satelit"><g transform="rotate(-14 278 104)"><path d="M218 104h120" stroke="#aebbd6" stroke-width="6"/><rect x="196" y="82" width="48" height="44" rx="4" fill="#4b6cf0"/><rect x="312" y="82" width="48" height="44" rx="4" fill="#4b6cf0"/><path d="M212 82v44M228 82v44M196 104h48M328 82v44M344 82v44M312 104h48" stroke="#a9bbff" stroke-width="2"/>
        <rect x="252" y="76" width="54" height="56" rx="9" fill="#f3c04b"/>${teks503(279, 113, 23, '#3a2b00')}<path d="M279 76V58" stroke="#aebbd6" stroke-width="5"/><circle class="lampu" cx="279" cy="54" r="6" fill="#ff5d73"/></g></g>
      <path class="talipusat" d="M0 250C60 290 70 196 104 190" fill="none" stroke="#d7deee" stroke-width="5" stroke-linecap="round"/>
      <g class="layang"><rect x="80" y="122" width="26" height="62" rx="9" fill="#8d9bb8"/><path d="M110 184l-14 42M134 184l10 42" stroke="#eef2fa" stroke-width="20" stroke-linecap="round"/><path d="M90 232h14M138 232h16" stroke="#ff8157" stroke-width="12" stroke-linecap="round"/>
        <rect x="94" y="120" width="58" height="72" rx="22" fill="#fff"/><rect x="108" y="150" width="30" height="20" rx="5" fill="#cfd8ea"/><circle class="lampu" cx="116" cy="160" r="4" fill="#1b9e77"/><circle class="lampu b" cx="129" cy="160" r="4" fill="#e5484d"/>
        <path d="M100 140l-24 30" stroke="#eef2fa" stroke-width="17" stroke-linecap="round"/>
        <g class="lenganku"><path d="M144 142l36-14" stroke="#eef2fa" stroke-width="17" stroke-linecap="round"/><circle cx="184" cy="126" r="10" fill="#ff8157"/><path d="M186 125l18-9" stroke="#c8d2e6" stroke-width="7" stroke-linecap="round"/><path d="M214 103a10 10 0 1 0 4 15l-9-2-2-7z" fill="#c8d2e6"/></g>
        <circle cx="123" cy="92" r="37" fill="#fff"/><rect x="98" y="70" width="58" height="42" rx="20" fill="#1d2a52"/><path d="M110 82q8-6 18-5" stroke="#9fb4ff" stroke-width="5" stroke-linecap="round" fill="none"/></g>`,
  },
  kopi: {
    nama: 'Seduh kopi', pesan: 'Sambil menunggu, silakan ngopi dulu.',
    svg: () => `
      <rect x="40" y="258" width="320" height="14" rx="7" fill="#6b3f22"/>
      <path d="M96 258V44h44" fill="none" stroke="#3c2415" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/><path d="M96 92h64" stroke="#3c2415" stroke-width="9" stroke-linecap="round"/><path d="M70 258h120" stroke="#3c2415" stroke-width="10" stroke-linecap="round"/>
      <path d="M154 78h92l-32 52h-28z" fill="#fff"/><path d="M168 86h64l-22 36h-20z" fill="#7a4a28"/><rect x="186" y="130" width="28" height="10" rx="4" fill="#d9c4ae"/>
      <g class="tuang"><path d="M262 20h64l8 52h-80z" fill="#c2552d"/><path d="M262 42l-28-14-10 6 30 30z" fill="#c2552d"/><path d="M326 28c28-2 30 36 6 38" fill="none" stroke="#3c2415" stroke-width="8"/><rect x="276" y="8" width="36" height="12" rx="5" fill="#3c2415"/></g>
      <path class="air" d="M222 40V84" stroke="#8cc8e8" stroke-width="5" stroke-linecap="round"/>
      <g fill="#5a3216">${ulang(3, (i) => `<ellipse class="tetes t${i}" cx="200" cy="146" rx="3.800" ry="6"/>`)}</g>
      <clipPath id="gelas"><path d="M152 176h96l-8 72q-1 10-12 10h-56q-11 0-12-10z"/></clipPath><path d="M152 176h96l-8 72q-1 10-12 10h-56q-11 0-12-10z" fill="#fff" opacity=".75"/>
      <g clip-path="url(#gelas)"><g class="naik"><path class="ombak" d="M60 186q15-8 30 0t30 0 30 0 30 0 30 0 30 0 30 0 30 0v90H60z" fill="#5a3216"/></g></g>${teks503(200, 232, 34, '#f3a45c')}
      <path d="M247 190c34-4 34 44-3 42" fill="none" stroke="#fff" stroke-width="9" opacity=".85"/>
      <g class="asap" fill="none" stroke="#b08a6a" stroke-width="5" stroke-linecap="round"><path d="M286 236c-10-14 10-20 0-36"/><path d="M304 232c-10-14 10-20 0-36"/></g>`,
  },
};
