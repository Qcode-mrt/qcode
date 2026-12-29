/**
 * Qcode · Dokumen GDSP
 * Backend Google Apps Script:
 *  - Menyajikan web app (Index.html)
 *  - Menyimpan PDF hasil (dokumentasi timbangan / scan rapi) ke Google Drive
 *  - Mencatat riwayat ke Google Sheet (untuk Dashboard & Riwayat)
 *
 * Folder & Sheet dibuat otomatis saat pertama kali dipakai.
 */

const APP_NAME = 'Qcode · Dokumen GDSP';
const ROOT_FOLDER_NAME = 'Qcode Dokumen GDSP';
const SHEET_NAME = 'Riwayat';
const HEADERS = ['Waktu', 'Jenis', 'Week', 'Nama File', 'URL', 'File ID', 'Halaman', 'Total Kg', 'Ukuran (KB)', 'Oleh', 'Detail Kg (JSON)'];
const STATUS_SHEET = 'Status';
const STATUS_HEADERS = ['Week', 'Tahun', 'Dikirim ke FA', 'Diupdate'];

const TYPE_FOLDER = {
  DOKUMENTASI: 'Dokumentasi Timbangan',
  SCAN: 'Scan Rapi',
};

const DEFAULT_SETTINGS = {
  plant: '1601',
  jenisBarang: ['BESI', 'KUNINGAN', 'STAINLESS STEEL', 'KABEL', 'ALUMUNIUM', 'SAMPAH'],
  penandaTangan: ['Admin GDSP', 'UH Gudang', 'SH Gudang'],
  autoBrighten: true,
  fotoKualitas: 'standar', // standar | tinggi
};

/* ───────────────────────── Web app ───────────────────────── */

function doGet() {
  return HtmlService.createHtmlOutputFromFile('Index')
    .setTitle(APP_NAME)
    .addMetaTag('viewport', 'width=device-width, initial-scale=1')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

/* ───────────────────────── Setup otomatis ───────────────────────── */

/** Ambil / buat folder induk + spreadsheet riwayat. ID disimpan di Script Properties. */
function ensureSetup_() {
  const props = PropertiesService.getScriptProperties();
  let rootId = props.getProperty('ROOT_ID');
  let sheetId = props.getProperty('SHEET_ID');

  // Folder induk
  let root = null;
  if (rootId) {
    try { root = DriveApp.getFolderById(rootId); if (root.isTrashed()) root = null; } catch (e) { root = null; }
  }
  if (!root) {
    root = DriveApp.createFolder(ROOT_FOLDER_NAME);
    props.setProperty('ROOT_ID', root.getId());
  }

  // Spreadsheet riwayat
  let ss = null;
  if (sheetId) {
    try { ss = SpreadsheetApp.openById(sheetId); } catch (e) { ss = null; }
  }
  if (!ss) {
    ss = SpreadsheetApp.create('Qcode Dokumen GDSP - Riwayat');
    DriveApp.getFileById(ss.getId()).moveTo(root);
    props.setProperty('SHEET_ID', ss.getId());
  }

  let sh = ss.getSheetByName(SHEET_NAME);
  if (!sh) {
    sh = ss.getSheets()[0];
    sh.setName(SHEET_NAME);
  }
  styleHeader_(sh, HEADERS);

  // Sheet status per week (tanda sudah dikirim ke FA)
  let st = ss.getSheetByName(STATUS_SHEET);
  if (!st) st = ss.insertSheet(STATUS_SHEET);
  styleHeader_(st, STATUS_HEADERS);
  return { root, ss, sh, st };
}

/** Tulis/lengkapi baris header (aman untuk sheet lama yang kolomnya lebih sedikit). */
function styleHeader_(sh, headers) {
  const cur = sh.getLastRow() ? sh.getRange(1, 1, 1, headers.length).getValues()[0] : [];
  if (headers.some((h, i) => cur[i] !== h)) {
    sh.getRange(1, 1, 1, headers.length).setValues([headers])
      .setFontWeight('bold').setBackground('#1F4E78').setFontColor('#FFFFFF');
    sh.setFrozenRows(1);
  }
}

/** Folder tujuan: <root>/<Jenis>/<WEEK xx> (week opsional). */
function getTargetFolder_(root, type, week) {
  const typeName = TYPE_FOLDER[type] || 'Lainnya';
  const typeFolder = getOrCreateChild_(root, typeName);
  return week ? getOrCreateChild_(typeFolder, 'WEEK ' + week) : typeFolder;
}

function getOrCreateChild_(parent, name) {
  const it = parent.getFoldersByName(name);
  return it.hasNext() ? it.next() : parent.createFolder(name);
}

/* ───────────────────────── API untuk frontend ───────────────────────── */

/**
 * Simpan PDF ke Drive & catat ke riwayat.
 * @param {{name:string, base64:string, type:'DOKUMENTASI'|'SCAN', week?:string, pages?:number, totalKg?:number, detail?:Object<string,number>}} p
 */
function saveFile(p) {
  if (!p || !p.base64 || !p.name) throw new Error('Data file tidak lengkap.');
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const { root, sh } = ensureSetup_();
    const folder = getTargetFolder_(root, p.type, p.week);
    const name = sanitizeName_(p.name.endsWith('.pdf') ? p.name : p.name + '.pdf');

    // File dengan nama sama dipindah ke sampah (versi terbaru yang dipakai)
    const old = folder.getFilesByName(name);
    while (old.hasNext()) old.next().setTrashed(true);

    const bytes = Utilities.base64Decode(p.base64);
    const file = folder.createFile(Utilities.newBlob(bytes, 'application/pdf', name));

    sh.appendRow([
      new Date(),
      p.type,
      p.week || '',
      name,
      file.getUrl(),
      file.getId(),
      Number(p.pages) || '',
      p.totalKg != null ? Number(p.totalKg) : '',
      Math.round(bytes.length / 1024),
      Session.getActiveUser().getEmail() || '',
      p.detail ? JSON.stringify(p.detail) : '',
    ]);
    return { ok: true, url: file.getUrl(), id: file.getId(), folderUrl: folder.getUrl() };
  } finally {
    lock.releaseLock();
  }
}

/** Data dashboard + riwayat (maks 500 baris terbaru). */
function getDashboard() {
  const { root, ss, sh, st } = ensureSetup_();
  const last = sh.getLastRow();
  let rows = [];
  if (last > 1) {
    const start = Math.max(2, last - 499);
    rows = sh.getRange(start, 1, last - start + 1, HEADERS.length).getValues()
      .map(r => ({
        waktu: r[0] instanceof Date ? r[0].toISOString() : String(r[0]),
        type: r[1], week: String(r[2]), name: r[3], url: r[4], id: r[5],
        pages: r[6], totalKg: r[7], sizeKB: r[8], oleh: r[9],
        detail: parseJson_(r[10]),
      }))
      .reverse();
  }
  // status kirim FA: { "2026-44": "2026-11-14T..." }
  const status = {};
  if (st.getLastRow() > 1) {
    st.getRange(2, 1, st.getLastRow() - 1, 3).getValues().forEach(r => {
      if (r[0] && r[2]) status[`${r[1]}-${r[0]}`] = r[2] instanceof Date ? r[2].toISOString() : String(r[2]);
    });
  }
  return {
    rows,
    status,
    settings: getSettings(),
    rootUrl: root.getUrl(),
    sheetUrl: ss.getUrl(),
    owner: Session.getEffectiveUser().getEmail(), // akun Google pemilik server (tampil di Pengaturan)
  };
}

/** Tandai / batalkan status "sudah dikirim ke FA" untuk week tertentu. */
function setStatus(week, year, sent) {
  const { st } = ensureSetup_();
  const n = st.getLastRow();
  const vals = n > 1 ? st.getRange(2, 1, n - 1, 2).getValues() : [];
  let row = vals.findIndex(r => String(r[0]) === String(week) && String(r[1]) === String(year));
  row = row < 0 ? n + 1 : row + 2;
  st.getRange(row, 1, 1, 4).setValues([[Number(week), Number(year), sent ? new Date() : '', new Date()]]);
  return { ok: true };
}

function parseJson_(v) {
  if (!v) return null;
  try { return JSON.parse(v); } catch (e) { return null; }
}

function getSettings() {
  const raw = PropertiesService.getUserProperties().getProperty('SETTINGS');
  return Object.assign({}, DEFAULT_SETTINGS, raw ? JSON.parse(raw) : {});
}

function saveSettings(s) {
  const clean = {
    plant: String(s.plant || DEFAULT_SETTINGS.plant).trim().slice(0, 10),
    jenisBarang: (s.jenisBarang || []).map(x => String(x).trim().toUpperCase()).filter(Boolean).slice(0, 30),
    penandaTangan: (s.penandaTangan || []).map(x => String(x).trim()).filter(Boolean).slice(0, 6),
    autoBrighten: !!s.autoBrighten,
    fotoKualitas: s.fotoKualitas === 'tinggi' ? 'tinggi' : 'standar',
  };
  PropertiesService.getUserProperties().setProperty('SETTINGS', JSON.stringify(clean));
  return clean;
}

/** Hapus catatan riwayat (file di Drive dipindah ke sampah). */
function deleteRecord(fileId) {
  const { sh } = ensureSetup_();
  const ids = sh.getRange(2, 6, Math.max(sh.getLastRow() - 1, 1), 1).getValues();
  for (let i = ids.length - 1; i >= 0; i--) {
    if (ids[i][0] === fileId) {
      sh.deleteRow(i + 2);
      try { DriveApp.getFileById(fileId).setTrashed(true); } catch (e) { /* file sudah tidak ada */ }
      return { ok: true };
    }
  }
  return { ok: false };
}

function sanitizeName_(n) {
  return String(n).replace(/[\\/:*?"<>|]+/g, '_').replace(/\s+/g, '_').slice(0, 150);
}

/* ───────────────────────── API untuk frontend di luar Apps Script (Vercel / GitHub Pages) ───────────────────────── */

/** Fungsi yang boleh dipanggil dari luar. */
const API_FUNCS = { getDashboard, saveFile, getSettings, saveSettings, setStatus, deleteRecord };

/**
 * Frontend mengirim POST text/plain berisi {fn, args, key}.
 * Wajib menyertakan kunci akses (Script Property API_KEY) karena web app dibuka untuk "Siapa saja".
 */
function doPost(e) {
  const out = obj => ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
  try {
    const body = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    const key = PropertiesService.getScriptProperties().getProperty('API_KEY');
    if (!key) return out({ ok: false, code: 'NO_KEY', error: 'Kunci akses belum dibuat. Jalankan fungsi buatKunciApi() di editor Apps Script.' });
    if (body.key !== key) return out({ ok: false, code: 'BAD_KEY', error: 'Kunci akses salah.' });
    const fn = API_FUNCS[body.fn];
    if (!fn) return out({ ok: false, error: 'Fungsi tidak dikenal: ' + body.fn });
    return out({ ok: true, data: fn.apply(null, body.args || []) });
  } catch (err) {
    return out({ ok: false, error: String(err && err.message || err) });
  }
}

/**
 * Jalankan SEKALI dari editor (pilih fungsi ini → Run).
 * Kunci akses muncul di Log eksekusi → salin ke menu Pengaturan di aplikasi.
 */
function buatKunciApi() {
  const key = Utilities.getUuid().replace(/-/g, '').slice(0, 20);
  PropertiesService.getScriptProperties().setProperty('API_KEY', key);
  Logger.log('KUNCI AKSES APLIKASI: ' + key);
  return key;
}
