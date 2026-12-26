// Pembuat elemen & perender markdown kecil. Semua lewat textContent, tanpa innerHTML untuk isi dari AI.
export const h = (tag, at = {}, ...anak) => {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(at)) {
    if (v == null || v === false) continue;
    if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else if (k === 'class') el.className = v;
    else el.setAttribute(k, v === true ? '' : v);
  }
  el.append(...anak.flat(Infinity).filter((x) => x != null && x !== false));
  return el;
};

const tautan = (url, isi) => /^https:\/\//i.test(url) ? h('a', { href: url, target: '_blank', rel: 'noopener noreferrer' }, isi) : isi;

const BARIS = /(`[^`]+`)|\*\*(.+?)\*\*|\[([^\]]+)\]\(([^)\s]+)\)|(https:\/\/[^\s<>)\]]+)|(?<![\w*])\*(?!\s)([^*]+?)\*(?![\w*])/g;
function baris(s) {
  const out = []; let i = 0;
  for (const m of s.matchAll(BARIS)) {
    if (m.index > i) out.push(s.slice(i, m.index));
    if (m[1]) out.push(h('code', {}, m[1].slice(1, -1)));
    else if (m[2]) out.push(h('strong', {}, baris(m[2])));
    else if (m[3]) out.push(tautan(m[4], m[3]));
    else if (m[5]) out.push(tautan(m[5], m[5]));
    else out.push(h('em', {}, m[6]));
    i = m.index + m[0].length;
  }
  if (i < s.length) out.push(s.slice(i));
  return out;
}

export function markdown(teks) {
  const akar = h('div', { class: 'md' }), L = String(teks).replace(/\r/g, '').split('\n');
  const sel = (r) => r.trim().replace(/^\||\|$/g, '').split('|').map((c) => c.trim());
  for (let i = 0; i < L.length;) {
    const s = L[i]; let m;
    if (!s.trim()) { i++; continue; }
    if (s.trim().startsWith('```')) {
      const isi = []; i++;
      while (i < L.length && !L[i].trim().startsWith('```')) isi.push(L[i++]);
      i++; akar.append(h('pre', {}, h('code', {}, isi.join('\n')))); continue;
    }
    if ((m = s.match(/^(#{1,6})\s+(.*)/))) { akar.append(h('h3', {}, baris(m[2]))); i++; continue; }
    if (/^\s*([-*_])\1{2,}\s*$/.test(s)) { akar.append(h('hr')); i++; continue; }
    if (s.includes('|') && /^\s*\|?[\s:|-]*-[\s:|-]*$/.test(L[i + 1] || '') && L[i + 1].includes('|')) {
      const tb = h('tbody'), t = h('table', {}, h('thead', {}, h('tr', {}, sel(s).map((c) => h('th', {}, baris(c))))), tb);
      for (i += 2; i < L.length && L[i].includes('|'); i++) tb.append(h('tr', {}, sel(L[i]).map((c) => h('td', {}, baris(c)))));
      akar.append(h('div', { class: 'gulir' }, t)); continue;
    }
    const butir = (r) => r.match(/^(\s*)([-*•]|\d+[.)])\s+(.*)/);
    if ((m = butir(s))) {
      const list = h(/\d/.test(m[2]) ? 'ol' : 'ul', /\d/.test(m[2]) ? { start: parseInt(m[2], 10) } : {}); let li;
      for (; i < L.length; i++) {
        const b = butir(L[i]);
        if (b && b[1].length > 1 && li) { let sub = li.querySelector(':scope > ul'); if (!sub) li.append(sub = h('ul')); sub.append(h('li', {}, baris(b[3]))); }
        else if (b && /\d/.test(b[2]) === /\d/.test(m[2])) list.append(li = h('li', {}, baris(b[3])));
        else if (L[i].trim() && /^\s{2,}/.test(L[i]) && li) li.append(' ', ...baris(L[i].trim()));
        else break;
      }
      akar.append(list); continue;
    }
    if (s.startsWith('>')) { const q = []; while (i < L.length && L[i].startsWith('>')) q.push(L[i++].replace(/^>\s?/, '')); akar.append(h('blockquote', {}, baris(q.join(' ')))); continue; }
    const p = h('p');
    do { if (p.childNodes.length) p.append(h('br')); p.append(...baris(L[i++])); } while (i < L.length && L[i].trim() && !/^(#{1,6}\s|```|>|\s*([-*•]|\d+[.)])\s)/.test(L[i]) && !(L[i].includes('|') && /^\s*\|?[\s:|-]*-[\s:|-]*$/.test(L[i + 1] || '')));
    akar.append(p);
  }
  return akar;
}
export const polos = (s) => String(s).replace(/```[\s\S]*?```/g, ' ').replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').replace(/https?:\/\/\S+/g, '').replace(/[*_`#>|]/g, '').trim();
