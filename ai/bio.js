// Sidik jari khusus HP. Memakai simpanan yang sama dengan "Mode admin" di portal (alamatnya sama),
// jadi cukup aktif di salah satu. Sidik jari diperiksa HP; PIN tersimpan terenkripsi di HP ini saja.
const LK = 'qcode.bio.admin', AK = 'aes.admin', DB = 'qcode-bio', ST = 'k';
const b64 = (b) => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const unb64 = (s) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));
const acak = (n) => crypto.getRandomValues(new Uint8Array(n));
const simpanan = () => { try { return JSON.parse(localStorage.getItem(LK)); } catch { return null; } };
const idb = (mode, fn) => new Promise((ok, no) => {
  const o = indexedDB.open(DB, 1);
  o.onupgradeneeded = () => o.result.createObjectStore(ST);
  o.onerror = () => no(o.error);
  o.onsuccess = () => { const tx = o.result.transaction(ST, mode), r = fn(tx.objectStore(ST)); tx.oncomplete = () => { o.result.close(); ok(r?.result); }; tx.onerror = () => no(tx.error); };
});
const diHp = () => navigator.userAgentData?.mobile ?? /Android|iPhone|iPad/i.test(navigator.userAgent);

let bisa = null;
export const jari = {
  bisa: async () => bisa ??= diHp() && window.isSecureContext && !!window.PublicKeyCredential && !!window.indexedDB
    && await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable().catch(() => false),
  aktif: () => !!simpanan(),
  async nyalakan(pin) {
    const c = await navigator.credentials.create({ publicKey: {
      challenge: acak(32), rp: { name: 'QCode' }, user: { id: acak(16), name: 'QCode Admin', displayName: 'QCode Admin' },
      pubKeyCredParams: [{ type: 'public-key', alg: -7 }, { type: 'public-key', alg: -257 }],
      authenticatorSelection: { authenticatorAttachment: 'platform', userVerification: 'required', residentKey: 'discouraged' }, timeout: 60000, attestation: 'none' } });
    const kunci = await crypto.subtle.generateKey({ name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
    const iv = acak(12), ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, kunci, new TextEncoder().encode(JSON.stringify([pin])));
    await idb('readwrite', (s) => s.put(kunci, AK));
    localStorage.setItem(LK, JSON.stringify({ cred: b64(c.rawId), iv: b64(iv), ct: b64(ct), at: Date.now() }));
  },
  /** Minta sidik jari, lalu kembalikan PIN yang tersimpan. */
  async buka() {
    const v = simpanan(); if (!v) throw new Error('Sidik jari belum aktif di HP ini.');
    await navigator.credentials.get({ publicKey: { challenge: acak(32), userVerification: 'required', timeout: 60000, allowCredentials: [{ type: 'public-key', id: unb64(v.cred), transports: ['internal'] }] } });
    const kunci = await idb('readonly', (s) => s.get(AK)); if (!kunci) throw new Error('Sidik jari perlu diaktifkan ulang.');
    return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(v.iv) }, kunci, unb64(v.ct))))[0];
  },
  async matikan() { try { localStorage.removeItem(LK); await idb('readwrite', (s) => s.delete(AK)); } catch { /* sudah kosong */ } },
  pesan: (e) => e?.name === 'NotAllowedError' ? 'Sidik jari dibatalkan atau tidak dikenali.' : e?.name === 'SecurityError' ? 'Sidik jari hanya bisa di qcode-mrt.vercel.app.' : e?.message || String(e),
};
