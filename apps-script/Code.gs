/* ============================================================
   SIMPANAN OPR, PAJSK DAN PAUTAN BUTTON
   Tampal dalam Google Sheet: Extensions > Apps Script.
   1. Project Settings > Script properties: tambah PIN (sekurang-kurangnya 6 aksara).
   2. Jalankan fungsi "sediakan" sekali.
   3. Deploy > New deployment > Web app. Execute as: Me. Who has access: Anyone.
   ============================================================ */
const LAJUR = {
  OPR: ['tajuk', 'kategori', 'unit', 'tarikh', 'masa', 'tempat', 'murid', 'guru', 'objektif', 'aktiviti', 'impak', 'penambahbaikan', 'disediakan', 'jawatan', 'gambar'],
  PAJSK: ['nama', 'kelas'].concat(...['ub', 'kp', 'sp'].map(b => ['unit', 'peranan', 'hadir', 'perjumpaan', 'jawatan', 'peringkat', 'komitmen', 'khidmat', 'pencapaian'].map(k => b + '_' + k)), ['ek', 'ek_catatan', 'jumlah', 'gred']),
  PAUTAN: ['bahagian', 'tajuk', 'pautan', 'asal', 'sembunyi'],
};
const WAJIB = { OPR: ['tajuk', 'tarikh'], PAJSK: ['nama', 'kelas'], PAUTAN: ['bahagian', 'tajuk'] };
const SISTEM = ['id', 'versi', 'dikemas', 'dipadam'];
const MAX_GAMBAR = 4, MAX_SAIZ = 3000000, MAX_BANYAK = 200;

function sediakan() {
  const p = PropertiesService.getScriptProperties();
  if (String(p.getProperty('PIN') || '').length < 6) throw new Error('Tetapkan PIN (sekurang-kurangnya 6 aksara) dalam Project Settings > Script properties dahulu.');
  const ss = SpreadsheetApp.getActive();
  Object.keys(LAJUR).forEach(j => {
    if (ss.getSheetByName(j)) return;
    const s = ss.insertSheet(j), kepala = SISTEM.concat(LAJUR[j]);
    s.getRange(1, 1, 1, kepala.length).setValues([kepala]).setFontWeight('bold');
    s.setFrozenRows(1);
  });
  if (!p.getProperty('FOLDER')) p.setProperty('FOLDER', DriveApp.createFolder('Gambar OPR Kokurikulum').getId());
}

/* Terbuka kepada umum: hanya senarai pautan button, yang memang dipaparkan di dashboard. OPR dan PAJSK perlu PIN. */
function doGet() {
  try { return balas({ ok: true, pautan: baca('PAUTAN').filter(r => !r.dipadam).map(bersih) }); }
  catch (x) { console.error(x); return balas({ ralat: 'Senarai pautan belum disediakan.' }); }
}

function doPost(e) {
  try { return balas(proses(JSON.parse(e.postData.contents))); }
  catch (x) {
    if (x.awam) return balas({ ralat: x.message, kod: x.kod });
    console.error(x);
    return balas({ ralat: 'Pelayan tidak dapat memproses permintaan. Cuba lagi.' });
  }
}
function balas(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
function tolak(mesej, kod) { const x = new Error(mesej); x.awam = true; x.kod = kod; throw x; }

function proses(m) {
  if (m.aksi === 'masuk') return masuk(m.pin);
  semakSesi(m.token);
  if (!Object.prototype.hasOwnProperty.call(LAJUR, m.jenis)) tolak('Jenis rekod tidak sah.');
  switch (m.aksi) {
    case 'senarai': return { rekod: baca(m.jenis).filter(r => !r.dipadam).map(bersih) };
    case 'gambar': return gambar(m.id, m.fail);
    case 'simpan': return kunci(() => ({ rekod: simpan(m.jenis, m.rekod) }));
    case 'banyak': return kunci(() => banyak(m.jenis, m.rekod));
    case 'padam': return kunci(() => padam(m.jenis, m.id, m.versi));
  }
  tolak('Tindakan tidak sah.');
}

/* ---------- PIN dan sesi ---------- */
function masuk(pin) {
  const c = CacheService.getScriptCache(), betul = String(PropertiesService.getScriptProperties().getProperty('PIN') || '');
  if (betul.length < 6) tolak('PIN belum ditetapkan oleh pentadbir.');
  const cuba = Number(c.get('cuba') || 0);
  if (cuba >= 15) tolak('Terlalu banyak cubaan. Cuba lagi selepas 10 minit.');
  if (String(pin || '') !== betul) { c.put('cuba', String(cuba + 1), 600); tolak('PIN tidak betul.', 'PIN'); }
  const token = Utilities.getUuid();
  c.put('sesi_' + token, '1', 21600);
  return { token: token };
}
function semakSesi(t) {
  if (!t || !CacheService.getScriptCache().get('sesi_' + String(t).slice(0, 60))) tolak('Sesi tamat. Masukkan PIN semula.', 'SESI');
}

/* ---------- Rekod ---------- */
function kunci(f) {
  const l = LockService.getScriptLock();
  if (!l.tryLock(15000)) tolak('Sistem sedang sibuk. Cuba lagi sebentar.');
  try { const r = f(); SpreadsheetApp.flush(); return r; } finally { l.releaseLock(); }
}
function helaian(jenis) { return SpreadsheetApp.getActive().getSheetByName(jenis) || tolak('Helaian belum disediakan. Jalankan fungsi sediakan.'); }
function baca(jenis) {
  const v = helaian(jenis).getDataRange().getValues(), kepala = v[0];
  return v.slice(1).map((r, i) => {
    const o = { baris: i + 2 };
    kepala.forEach((k, n) => { o[k] = r[n] instanceof Date ? Utilities.formatDate(r[n], Session.getScriptTimeZone(), 'yyyy-MM-dd') : String(r[n]); });
    return o;
  }).filter(r => r.id);
}
function bersih(r) {
  const o = Object.assign({}, r); delete o.baris; delete o.dipadam;
  if ('gambar' in o) o.gambar = failGambar(r).map(f => ({ fail: f }));
  return o;
}
function failGambar(r) { try { return JSON.parse(r.gambar || '[]'); } catch (x) { return []; } }
/* Tanda ' di depan memaksa Google Sheet simpan sebagai teks, supaya input tidak menjadi formula. */
function teks(v) { return "'" + String(v == null ? '' : v).slice(0, 5000); }
function tulis(jenis, r) {
  const kepala = SISTEM.concat(LAJUR[jenis]), s = helaian(jenis);
  s.getRange(r.baris || s.getLastRow() + 1, 1, 1, kepala.length).setValues([kepala.map(k => teks(r[k]))]);
}
function cari(jenis, id, versi) {
  const r = baca(jenis).find(x => x.id === id && !x.dipadam);
  if (!r) tolak('Rekod tidak dijumpai. Muat semula senarai.');
  if (r.versi !== String(versi)) tolak('Rekod ini telah diubah oleh pengguna lain. Muat semula senarai dahulu.');
  return r;
}
function sediaRekod(jenis, masukan) {
  const r = {};
  LAJUR[jenis].forEach(k => { if (k !== 'gambar') r[k] = String(masukan[k] == null ? '' : masukan[k]).trim(); });
  WAJIB[jenis].forEach(k => { if (!r[k]) tolak('Maklumat wajib belum lengkap: ' + k); });
  return r;
}
function simpan(jenis, masukan) {
  if (!masukan) tolak('Tiada rekod diterima.');
  const r = sediaRekod(jenis, masukan), lama = masukan.id ? cari(jenis, masukan.id, masukan.versi) : null;
  if (jenis === 'PAUTAN') {
    if (r.pautan && !/^https?:\/\/[^\s]+$/i.test(r.pautan) && !/^([\w-]+\.html)?(#[\w-]+)?$/.test(r.pautan)) tolak('Link tidak sah.');
    if (!lama && r.asal && baca('PAUTAN').some(x => !x.dipadam && x.asal === r.asal)) tolak('Button ini telah diubah oleh pengguna lain. Muat semula halaman dahulu.');
  }
  r.id = lama ? lama.id : Utilities.getUuid();
  r.versi = lama ? String(Number(lama.versi) + 1) : '1';
  r.dikemas = new Date().toISOString();
  r.dipadam = '';
  if (lama) r.baris = lama.baris;
  if (jenis === 'OPR') {
    const dulu = lama ? failGambar(lama) : [], g = (masukan.gambar || []).slice(0, MAX_GAMBAR);
    const kini = g.map(x => x.data ? muatNaik(x.data, r) : dulu.indexOf(x.fail) >= 0 ? x.fail : null).filter(Boolean);
    r.gambar = JSON.stringify(kini);
    tulis(jenis, r);
    dulu.filter(f => kini.indexOf(f) < 0).forEach(f => { try { DriveApp.getFileById(f).setTrashed(true); } catch (x) { console.warn(x); } });
  } else tulis(jenis, r);
  return bersih(r);
}
function banyak(jenis, senarai) {
  if (jenis !== 'PAJSK' || !Array.isArray(senarai) || !senarai.length) tolak('Senarai murid tidak sah.');
  if (senarai.length > MAX_BANYAK) tolak('Maksimum ' + MAX_BANYAK + ' murid setiap kali.');
  const kod = r => (r.nama + '|' + r.kelas).toLowerCase(), ada = new Set(baca(jenis).filter(r => !r.dipadam).map(kod)), baru = [];
  senarai.forEach(m => {
    const r = sediaRekod(jenis, m);
    if (ada.has(kod(r))) return;
    ada.add(kod(r));
    baru.push(Object.assign(r, { id: Utilities.getUuid(), versi: '1', dikemas: new Date().toISOString(), dipadam: '' }));
  });
  if (baru.length) {
    const s = helaian(jenis), kepala = SISTEM.concat(LAJUR[jenis]);
    s.getRange(s.getLastRow() + 1, 1, baru.length, kepala.length).setValues(baru.map(r => kepala.map(k => teks(r[k]))));
  }
  return { rekod: baru.map(bersih), langkau: senarai.length - baru.length };
}
/* Rekod dipadam hanya ditanda, jadi masih boleh dipulihkan dengan mengosongkan lajur "dipadam". */
function padam(jenis, id, versi) {
  const r = cari(jenis, id, versi);
  r.dipadam = new Date().toISOString();
  tulis(jenis, r);
  return { ok: true };
}

/* ---------- Gambar: kekal peribadi dalam Drive, dihantar hanya kepada sesi yang sah ---------- */
function muatNaik(data, r) {
  const m = /^data:image\/jpeg;base64,([A-Za-z0-9+\/=]+)$/.exec(String(data));
  if (!m || m[1].length > MAX_SAIZ) tolak('Gambar tidak sah atau terlalu besar.');
  const blob = Utilities.newBlob(Utilities.base64Decode(m[1]), 'image/jpeg', (r.tarikh + ' ' + r.tajuk).slice(0, 80) + '.jpg');
  return DriveApp.getFolderById(PropertiesService.getScriptProperties().getProperty('FOLDER')).createFile(blob).getId();
}
function gambar(id, fail) {
  const r = baca('OPR').find(x => x.id === id && !x.dipadam);
  if (!r || failGambar(r).indexOf(fail) < 0) tolak('Gambar tidak dijumpai.');
  return { data: 'data:image/jpeg;base64,' + Utilities.base64Encode(DriveApp.getFileById(fail).getBlob().getBytes()) };
}
