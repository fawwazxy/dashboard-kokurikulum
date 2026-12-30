'use strict';
{
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const BULAN = ['Januari', 'Februari', 'Mac', 'April', 'Mei', 'Jun', 'Julai', 'Ogos', 'September', 'Oktober', 'November', 'Disember'];
  const HARI = ['Ahad', 'Isnin', 'Selasa', 'Rabu', 'Khamis', 'Jumaat', 'Sabtu'];
  const P = CONFIG.pajsk, KAT = Object.entries(CONFIG.kehadiran).map(([k, v]) => ({ k, kunci: k.toLowerCase(), nama: v.nama, unit: v.unit.map(u => u[0]) }));
  const tarikh = (iso, hari) => { const m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(iso || ''); if (!m) return iso || ''; const d = new Date(+m[1], m[2] - 1, +m[3]); return `${d.getDate()} ${BULAN[d.getMonth()]} ${m[1]}${hari ? ` (${HARI[d.getDay()]})` : ''}`; };
  const hariIni = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };

  let masa;
  function maklum(t) { const m = $('#makluman'); m.textContent = t; m.classList.add('ada'); clearTimeout(masa); masa = setTimeout(() => m.classList.remove('ada'), 4500); }
  async function sibuk(btn, teks, f) {
    const asal = btn.textContent; btn.disabled = true; btn.textContent = teks;
    try { return await f(); }
    catch (x) { maklum(x.message); if (x.kod === 'SESI') tunjukMasuk(); }
    finally { btn.disabled = false; btn.textContent = asal; }
  }

  /* ---------- Kiraan PAJSK ---------- */
  const nombor = v => v === '' || v == null || isNaN(v) ? null : +v;
  function skorHadir(h, j) {
    h = nombor(h); j = nombor(j) || P.perjumpaan;
    if (h == null) return null;
    const p = Math.min(100, h / j * 100);
    return (P.kehadiran.find(([had]) => p >= had) || [0, 0])[1];
  }
  function kira(r) {
    const bidang = {};
    for (const { kunci } of KAT) {
      if (!r[kunci + '_unit']) { bidang[kunci] = null; continue; }
      bidang[kunci] = (skorHadir(r[kunci + '_hadir'], r[kunci + '_perjumpaan']) || 0)
        + Object.entries(P.maks).reduce((a, [k, m]) => a + Math.max(0, Math.min(m, nombor(r[kunci + '_' + k]) || 0)), 0);
    }
    const ada = Object.values(bidang).filter(v => v != null).sort((a, b) => b - a);
    const ek = Math.max(0, Math.min(P.ekMaks, nombor(r.ek) || 0));
    if (ada.length < 2) return { bidang, ek, jumlah: null, gred: null };
    const jumlah = (ada[0] + ada[1]) / 2 + ek, g = P.gred.find(([had]) => jumlah >= had);
    return { bidang, ek, jumlah, gred: g[1], ket: g[2] };
  }

  /* ---------- Keadaan ---------- */
  const data = { OPR: [], PAJSK: [], PAUTAN: [] };
  let paparan = '', kini = null, gambar = [], ubah = false, had = 100;
  const PAPARAN = ['masuk', 'pOpr', 'pBorangOpr', 'pPajsk', 'pBorangPajsk', 'pPautan', 'pJumpa'];
  function tunjuk(id) {
    paparan = id;
    PAPARAN.forEach(p => { $('#' + p).hidden = p !== id; });
    document.body.dataset.paparan = id;
    scrollTo({ top: 0, behavior: 'instant' });
    Gerak.masuk($$(`#${id} > *, #${id} .bidang > *`).filter(e => !e.hidden && !e.matches('#borangPajsk')), { jarak: 40, y: 10, ms: 380 });
  }
  function tunjukMasuk() { $('#keluar').hidden = true; tunjuk('masuk'); $('#pin').value = ''; $('#pin').focus(); }
  const boleh = () => !ubah || confirm('Perubahan belum disimpan. Tinggalkan borang ini?');
  addEventListener('beforeunload', e => { if (ubah) e.preventDefault(); });

  let hashLama = location.hash;
  async function laluan() {
    if (!boleh()) { history.replaceState(null, '', hashLama); return; }
    ubah = false; hashLama = location.hash;
    if (dlgP.open) dlgP.close();
    const [j, id] = { '#pajsk': ['PAJSK', 'pPajsk'], '#pautan': ['PAUTAN', 'pPautan'], '#perjumpaan': ['PERJUMPAAN', 'pJumpa'] }[location.hash] || ['OPR', 'pOpr'];
    $$('.menu a').forEach(a => a.toggleAttribute('aria-current', a.hash === '#' + j.toLowerCase()));
    if (j === 'PERJUMPAAN') { $('#keluar').hidden = true; tunjuk(id); return lukisJumpa(); } /* tiada simpanan, jadi tiada PIN */
    if (!Simpanan.sedia) return tunjukMasuk();
    $('#keluar').hidden = Simpanan.demo;
    tunjuk(id);
    lukis(j, !data[j].length);
    try { data[j] = await Simpanan.senarai(j); if (j === 'PAUTAN') Pautan.ingat(data[j]); lukis(j); }
    catch (x) { maklum(x.message); if (x.kod === 'SESI') tunjukMasuk(); else lukis(j); }
  }
  addEventListener('hashchange', laluan);
  const lukis = (j, muat) => ({ OPR: lukisOpr, PAJSK: lukisPajsk, PAUTAN: lukisPautan })[j](muat);
  function masukRekod(j, r) { const i = data[j].findIndex(x => x.id === r.id); if (i < 0) data[j].push(r); else data[j][i] = r; }

  $('#borangMasuk').addEventListener('submit', async e => {
    e.preventDefault();
    const btn = $('button', e.target), r = $('.ralat', e.target); r.textContent = ''; btn.disabled = true;
    try { await Simpanan.masuk($('#pin').value); laluan(); } catch (x) { r.textContent = x.message; } finally { btn.disabled = false; }
  });
  $('#keluar').addEventListener('click', () => { if (!boleh()) return; ubah = false; Simpanan.keluar(); data.OPR = []; data.PAJSK = []; data.PAUTAN = []; tunjukMasuk(); });
  $$('[data-kembali]').forEach(b => b.addEventListener('click', () => { if (!boleh()) return; ubah = false; const o = paparan === 'pBorangOpr'; tunjuk(o ? 'pOpr' : 'pPajsk'); lukis(o ? 'OPR' : 'PAJSK'); }));

  /* ============ OPR ============ */
  $('#oprKat').innerHTML = '<option value="">Semua kategori</option>' + [...KAT.map(k => k.nama), 'Lain-lain'].map(n => `<option>${esc(n)}</option>`).join('');
  function lukisOpr(muat) {
    const q = $('#oprCari').value.trim().toLowerCase(), k = $('#oprKat').value;
    const s = data.OPR.filter(r => (!k || r.kategori === k) && (!q || [r.tajuk, r.unit, r.disediakan, r.tempat].join(' ').toLowerCase().includes(q))).sort((a, b) => b.tarikh.localeCompare(a.tarikh));
    $('#oprBil').textContent = muat ? '' : `${s.length} laporan`;
    Gerak.luncur($('#oprSenarai'), () => { $('#oprSenarai').innerHTML = muat ? '<li class="kosong">Sedang membuka laporan…</li>' : s.map(r => {
      const [y, m, d] = r.tarikh.split('-');
      return `<li data-f="${esc(r.id)}"><button type="button" data-id="${esc(r.id)}"><time><b>${+d || ''}</b>${esc((BULAN[m - 1] || '').slice(0, 3))} ${esc(y)}</time><span><strong>${esc(r.tajuk)}</strong><small>${esc([r.unit || r.kategori, r.tempat].filter(Boolean).join(', '))}</small></span><small class="kanan">${esc(r.disediakan)}</small></button></li>`;
    }).join('') || `<li class="kosong">${data.OPR.length ? 'Tiada laporan sepadan dengan carian.' : 'Belum ada laporan. Klik "Tambah OPR" untuk mula.'}</li>`; });
  }
  $('#oprCari').addEventListener('input', () => lukisOpr()); $('#oprKat').addEventListener('change', () => lukisOpr());
  $('#oprSenarai').addEventListener('click', e => { const b = e.target.closest('[data-id]'); if (b) bukaOpr(data.OPR.find(r => r.id === b.dataset.id)); });
  $('#oprBaru').addEventListener('click', () => bukaOpr(null));

  const medan = (n, l, jenis, x = {}) => `<div class="medan${x.lebar ? ' lebar' : ''}"><label for="o_${n}">${l}</label>${jenis === 'area'
    ? `<textarea id="o_${n}" name="${n}" rows="${x.baris || 3}" maxlength="${x.maks || 500}"></textarea>`
    : `<input id="o_${n}" name="${n}" type="${jenis}" maxlength="${x.maks || 120}"${x.wajib ? ' required' : ''}${x.senarai ? ` list="${x.senarai}"` : ''}${jenis === 'number' ? ' min="0" max="9999" inputmode="numeric"' : ''}>`}</div>`;
  $('#borangOpr').innerHTML = `
    ${medan('tajuk', 'Tajuk program', 'text', { wajib: 1, lebar: 1 })}
    <div class="medan"><label for="o_kategori">Kategori</label><select id="o_kategori" name="kategori">${[...KAT.map(k => k.nama), 'Lain-lain'].map(n => `<option>${esc(n)}</option>`).join('')}</select></div>
    ${medan('unit', 'Unit', 'text', { senarai: 'unitOpr' })}<datalist id="unitOpr"></datalist>
    ${medan('tarikh', 'Tarikh', 'date', { wajib: 1 })}${medan('masa', 'Masa', 'text', { maks: 40 })}
    ${medan('tempat', 'Tempat', 'text', { lebar: 1 })}
    ${medan('murid', 'Bilangan murid', 'number')}${medan('guru', 'Bilangan guru', 'number')}
    ${medan('objektif', 'Objektif', 'area', { lebar: 1 })}
    ${medan('aktiviti', 'Aktiviti dijalankan', 'area', { lebar: 1, baris: 5, maks: 900 })}
    ${medan('impak', 'Impak atau keberhasilan', 'area', { lebar: 1 })}
    ${medan('penambahbaikan', 'Cadangan penambahbaikan', 'area', { lebar: 1 })}
    <div class="medan lebar"><label for="fail">Gambar aktiviti (maksimum 4)</label><input id="fail" type="file" accept="image/*" multiple><div id="gambar"></div></div>
    ${medan('disediakan', 'Disediakan oleh', 'text')}${medan('jawatan', 'Jawatan', 'text')}`;
  const fo = $('#borangOpr');
  function unitOpr() { const k = KAT.find(x => x.nama === fo.kategori.value); $('#unitOpr').innerHTML = (k ? k.unit : []).map(u => `<option value="${esc(u)}">`).join(''); }

  async function bukaOpr(r) {
    kini = r; ubah = false; fo.reset(); gambar = [];
    if (r) { for (const el of fo.elements) if (el.name && r[el.name] != null) el.value = r[el.name]; gambar = (r.gambar || []).map(g => ({ ...g })); }
    else fo.tarikh.value = hariIni();
    $('#oprPadam').hidden = !r;
    unitOpr(); tunjuk('pBorangOpr'); lukisGambar(); lukisA4();
    const semasa = gambar;
    for (const g of semasa) if (!g.papar) {
      try { g.papar = await Simpanan.gambar(r, g); } catch { g.gagal = true; }
      if (gambar !== semasa) return;
      lukisGambar(); lukisA4();
    }
  }
  function lukisGambar() {
    $('#gambar').innerHTML = gambar.map((g, i) => `<figure>${g.papar ? `<img src="${esc(g.papar)}" alt="Gambar ${i + 1}">` : `<span>${g.gagal ? 'Gagal dibuka' : 'Memuat…'}</span>`}<button type="button" data-buang="${i}" aria-label="Buang gambar ${i + 1}">Buang</button></figure>`).join('');
  }
  $('#gambar').addEventListener('click', e => { const b = e.target.closest('[data-buang]'); if (b) { gambar = gambar.filter((_, i) => i !== +b.dataset.buang); ubah = true; lukisGambar(); lukisA4(); } });
  async function kecilkan(f) {
    const b = await createImageBitmap(f), s = Math.min(1, 1200 / Math.max(b.width, b.height)), c = document.createElement('canvas');
    c.width = Math.round(b.width * s); c.height = Math.round(b.height * s);
    const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(b, 0, 0, c.width, c.height);
    return c.toDataURL('image/jpeg', .78);
  }
  $('#fail').addEventListener('change', async e => {
    const f = [...e.target.files], ruang = 4 - gambar.length; e.target.value = '';
    if (f.length > ruang) maklum('Maksimum 4 gambar. Gambar yang lebih tidak ditambah.');
    for (const x of f.slice(0, ruang)) {
      try { const d = await kecilkan(x); gambar.push({ data: d, papar: d }); ubah = true; } catch { maklum(`"${x.name}" tidak dapat dibaca sebagai gambar.`); }
    }
    lukisGambar(); lukisA4();
  });
  fo.addEventListener('input', e => { if (e.target.id === 'fail') return; ubah = true; if (e.target.name === 'kategori') unitOpr(); lukisA4(); });

  const nilaiOpr = () => Object.fromEntries($$('[name]', fo).map(el => [el.name, el.value.trim()]));
  function lukisA4() {
    const r = nilaiOpr(), peserta = [r.murid && `${r.murid} murid`, r.guru && `${r.guru} guru`].filter(Boolean).join(', ');
    const blok = (t, v) => v ? `<section><h3>${t}</h3><p>${esc(v)}</p></section>` : '';
    $('#a4').innerHTML = `<div class="dalam">
      <header><img src="img/logo.png?v=28" alt=""><div><b>${esc(CONFIG.sekolah)}</b><span>One Page Report Kokurikulum ${r.tarikh.slice(0, 4) || CONFIG.tahun}</span></div></header>
      <h2>${esc(r.tajuk || 'Tajuk program')}</h2>
      <dl>${[['Unit', [r.unit, r.kategori].filter(Boolean).join(', ')], ['Tarikh', tarikh(r.tarikh, true)], ['Masa', r.masa], ['Tempat', r.tempat], ['Kehadiran', peserta]].filter(x => x[1]).map(([a, b]) => `<div><dt>${a}</dt><dd>${esc(b)}</dd></div>`).join('')}</dl>
      <div class="teksOpr">${blok('Objektif', r.objektif)}${blok('Aktiviti dijalankan', r.aktiviti)}${blok('Impak', r.impak)}${blok('Penambahbaikan', r.penambahbaikan)}</div>
      ${gambar.length ? `<div class="foto n${gambar.length}">${gambar.map(g => g.papar ? `<img src="${esc(g.papar)}" alt="">` : '<i></i>').join('')}</div>` : ''}
      <footer><div><span>Disediakan oleh</span><b>${esc(r.disediakan)}</b><small>${esc(r.jawatan)}</small></div><div><span>Disahkan oleh</span><b></b><small>Guru Besar</small></div></footer></div>`;
    muatkan();
  }
  /* Kecilkan teks sehingga laporan muat dalam satu muka. */
  function muatkan() {
    const a = $('#a4'), d = $('.dalam', a); if (!d) return;
    let s = 1; a.style.setProperty('--s', s);
    while (d.scrollHeight > d.clientHeight + 1 && s > .55) { s -= .03; a.style.setProperty('--s', s.toFixed(2)); }
  }
  addEventListener('resize', () => { if (paparan === 'pBorangOpr') muatkan(); });

  fo.addEventListener('submit', async e => {
    e.preventDefault();
    await sibuk($('#oprSimpan'), 'Menyimpan…', async () => {
      const r = { ...nilaiOpr(), id: kini?.id, versi: kini?.versi, gambar: gambar.map(g => g.data ? { data: g.data } : { fail: g.fail }) };
      const papar = gambar.map(g => g.papar), b = await Simpanan.simpan('OPR', r);
      masukRekod('OPR', b); kini = b; ubah = false;
      gambar = (b.gambar || []).map((g, i) => ({ ...g, papar: papar[i] }));
      $('#oprPadam').hidden = false; maklum('OPR disimpan.');
    });
  });
  $('#oprPadam').addEventListener('click', () => padam('OPR', $('#oprPadam'), kini?.tajuk));
  $('#oprCetak').addEventListener('click', () => { document.title = `OPR ${fo.tajuk.value || ''}`.trim(); print(); });
  addEventListener('afterprint', () => { document.title = 'Pengurusan kokurikulum'; });

  async function padam(j, btn, nama) {
    if (!kini || !confirm(`Padam rekod "${nama}"?`)) return;
    await sibuk(btn, 'Memadam…', async () => {
      await Simpanan.padam(j, kini); data[j] = data[j].filter(r => r.id !== kini.id); ubah = false;
      tunjuk(j === 'OPR' ? 'pOpr' : 'pPajsk'); lukis(j); maklum('Rekod dipadam.');
    });
  }

  /* ============ PAJSK ============ */
  const susunKelas = new Intl.Collator('ms', { numeric: true, sensitivity: 'base' });
  const f1 = v => v == null ? '–' : (Math.round(v * 10) / 10).toString();
  let gredPilih = '';
  function tapisPajsk(semuaGred) {
    const q = $('#pajskCari').value.trim().toLowerCase(), k = $('#pajskKelas').value;
    return data.PAJSK.filter(r => (!k || r.kelas === k) && (!q || [r.nama, r.kelas, r.ub_unit, r.kp_unit, r.sp_unit].join(' ').toLowerCase().includes(q)) && (semuaGred || !gredPilih || kira(r).gred === gredPilih))
      .sort((a, b) => susunKelas.compare(a.kelas, b.kelas) || susunKelas.compare(a.nama, b.nama));
  }
  function lukisPajsk(muat, semua) {
    const sel = $('#pajskKelas'), pilih = sel.value, kelas = [...new Set(data.PAJSK.map(r => r.kelas))].sort(susunKelas.compare);
    sel.innerHTML = '<option value="">Semua kelas</option>' + kelas.map(k => `<option${k === pilih ? ' selected' : ''}>${esc(k)}</option>`).join('');
    const asas = tapisPajsk(true).map(r => ({ r, k: kira(r) })), siap = asas.filter(x => x.k.jumlah != null);
    const k = asas.filter(x => !gredPilih || x.k.gred === gredPilih), s = k;
    $('#pajskBil').textContent = muat ? '' : `${s.length} murid${gredPilih ? `, gred ${gredPilih}` : ''}`;
    lukisRingkas(asas.length, siap);
    $('#pajskTajuk').textContent = `Rekod PAJSK ${CONFIG.tahun}, ${pilih || 'semua kelas'}${gredPilih ? `, gred ${gredPilih}` : ''}, ${CONFIG.sekolah}`;
    const papar = semua ? k : k.slice(0, had);
    $('#pajskLagi').hidden = semua || k.length <= had;
    Gerak.luncur($('#pajskJadual'), () => { $('#pajskJadual').innerHTML = !s.length ? `<tbody><tr><td class="kosong">${muat ? 'Sedang membuka rekod…' : data.PAJSK.length ? 'Tiada murid sepadan dengan carian.' : 'Belum ada rekod. Klik "Tambah ramai murid" untuk tampal senarai kelas.'}</td></tr></tbody>`
      : `<thead><tr><th scope="col">Nama murid</th><th scope="col">Kelas</th>${KAT.map(x => `<th scope="col">${esc(x.nama)}</th>`).join('')}<th scope="col">Bonus</th><th scope="col">Jumlah</th><th scope="col">10%</th><th scope="col">Gred</th></tr></thead><tbody>${papar.map(({ r, k }) => `<tr data-f="${esc(r.id)}"><th scope="row"><button type="button" data-id="${esc(r.id)}">${esc(r.nama)}</button></th><td>${esc(r.kelas)}</td>${KAT.map(x => `<td title="${esc(r[x.kunci + '_unit'])}">${f1(k.bidang[x.kunci])}</td>`).join('')}<td>${k.ek || '–'}</td><td class="purata">${f1(k.jumlah)}</td><td>${k.jumlah == null ? '–' : (k.jumlah / 10).toFixed(2)}</td><td>${k.gred ? `<b class="gred g${k.gred}">${k.gred}</b>` : 'Belum lengkap'}</td></tr>`).join('')}</tbody>`; });
  }
  /* Kad ringkasan. Klik gred untuk menapis senarai; klik sekali lagi untuk buang tapisan. */
  function lukisRingkas(bil, siap) {
    const el = $('#pajskRingkas');
    el.hidden = !bil; if (!bil) { gredPilih = ''; return; }
    if (!el.children.length) el.innerHTML = '<div><dt>Lengkap</dt><dd data-r="siap"></dd></div><div><dt>Purata jumlah</dt><dd data-r="purata"></dd></div>'
      + P.gred.map(g => `<div class="kadGred"><dt>Gred ${g[1]}</dt><dd><button type="button" data-gred="${g[1]}" aria-label="Tapis gred ${g[1]}"><span></span></button></dd><i class="palang" aria-hidden="true"><i></i></i></div>`).join('');
    $('[data-r=siap]', el).textContent = `${siap.length} / ${bil}`;
    Gerak.nombor($('[data-r=purata]', el), siap.length ? siap.reduce((a, x) => a + x.k.jumlah, 0) / siap.length : null, v => v == null ? '–' : (Math.round(v * 10) / 10).toFixed(1));
    $$('[data-gred]', el).forEach(b => {
      const n = siap.filter(x => x.k.gred === b.dataset.gred).length;
      b.disabled = !n && gredPilih !== b.dataset.gred; b.setAttribute('aria-pressed', gredPilih === b.dataset.gred);
      Gerak.nombor($('span', b), n, v => String(Math.round(v || 0)));
      $('.palang i', b.closest('.kadGred')).style.setProperty('--p', (siap.length ? n / siap.length * 100 : 0) + '%');
    });
  }
  $('#pajskRingkas').addEventListener('click', e => { const b = e.target.closest('[data-gred]'); if (b) { gredPilih = gredPilih === b.dataset.gred ? '' : b.dataset.gred; had = 100; lukisPajsk(); } });
  $('#pajskCari').addEventListener('input', () => { had = 100; lukisPajsk(); });
  $('#pajskKelas').addEventListener('change', () => { had = 100; lukisPajsk(); });
  $('#pajskLagi').addEventListener('click', () => { had += 200; lukisPajsk(); });
  $('#pajskJadual').addEventListener('click', e => { const b = e.target.closest('[data-id]'); if (b) bukaPajsk(data.PAJSK.find(r => r.id === b.dataset.id)); });
  $('#pajskBaru').addEventListener('click', () => bukaPajsk(null));
  $('#pajskCetak').addEventListener('click', () => { lukisPajsk(false, true); print(); lukisPajsk(); });

  const LABEL = { jawatan: 'Skor jawatan', peringkat: 'Peringkat penglibatan', komitmen: 'Komitmen', khidmat: 'Khidmat sumbangan', pencapaian: 'Pencapaian' };
  const fp = $('#borangPajsk');
  fp.innerHTML = `<div class="kepalaMurid"><div class="medan"><label for="p_nama">Nama murid</label><input id="p_nama" name="nama" required maxlength="120"></div>
      <div class="medan"><label for="p_kelas">Kelas</label><input id="p_kelas" name="kelas" required maxlength="40" list="senaraiKelas"><datalist id="senaraiKelas"></datalist></div>
      <output id="keputusan"><b></b><span></span><i class="skala" aria-hidden="true"><i></i>${P.gred.filter(g => g[0]).map(g => `<em style="left:${g[0]}%">${g[1]}</em>`).join('')}</i></output></div>
    <div class="bidang">${KAT.map(x => `<fieldset><legend>${esc(x.nama)}</legend><output data-skor="${x.kunci}"></output><i class="palang" data-bar="${x.kunci}" aria-hidden="true"><i></i></i>
      <div class="medan lebar"><label for="${x.kunci}_unit">Unit</label><select id="${x.kunci}_unit" name="${x.kunci}_unit"><option value="">Pilih unit</option>${x.unit.map(u => `<option>${esc(u)}</option>`).join('')}</select></div>
      <div class="medan lebar"><label for="${x.kunci}_peranan">Jawatan disandang</label><input id="${x.kunci}_peranan" name="${x.kunci}_peranan" maxlength="60" placeholder="Contoh: Setiausaha"></div>
      <div class="medan"><label for="${x.kunci}_hadir">Kali hadir</label><input id="${x.kunci}_hadir" name="${x.kunci}_hadir" type="number" min="0" max="60" inputmode="numeric"></div>
      <div class="medan"><label for="${x.kunci}_perjumpaan">Jumlah perjumpaan</label><input id="${x.kunci}_perjumpaan" name="${x.kunci}_perjumpaan" type="number" min="1" max="60" inputmode="numeric" placeholder="${P.perjumpaan}"></div>
      <p class="hadirSkor" data-hadir="${x.kunci}"></p>
      ${Object.entries(P.maks).map(([k, m]) => `<div class="skor"><label for="${x.kunci}_${k}">${LABEL[k]}</label><input id="${x.kunci}_${k}" name="${x.kunci}_${k}" type="number" min="0" max="${m}" step="1" inputmode="numeric"><span>/ ${m}</span></div>`).join('')}</fieldset>`).join('')}</div>
    <fieldset class="ek"><legend>Bonus ekstrakurikulum</legend><div class="medan"><label for="p_ek">Skor bonus (maksimum ${P.ekMaks})</label><input id="p_ek" name="ek" type="number" min="0" max="${P.ekMaks}" step="1" inputmode="numeric"></div>
      <div class="medan"><label for="p_ekc">Catatan bonus</label><input id="p_ekc" name="ek_catatan" maxlength="200" placeholder="Contoh: Pengawas, NILAM, anugerah khas"></div></fieldset>`;
  const nilaiPajsk = () => Object.fromEntries($$('[name]', fp).map(el => [el.name, el.value.trim()]));
  function bukaPajsk(r) {
    kini = r; ubah = false; fp.reset();
    if (r) for (const el of fp.elements) if (el.name && r[el.name] != null) {
      if (el.tagName === 'SELECT' && r[el.name] && ![...el.options].some(o => o.value === r[el.name])) el.add(new Option(r[el.name]));
      el.value = r[el.name];
    }
    else if ($('#pajskKelas').value) fp.kelas.value = $('#pajskKelas').value;
    $('#senaraiKelas').innerHTML = [...new Set(data.PAJSK.map(x => x.kelas))].sort(susunKelas.compare).map(k => `<option value="${esc(k)}">`).join('');
    $('#pajskPadam').hidden = !r; tunjuk('pBorangPajsk'); kiraBorang();
  }
  function kiraBorang() {
    const r = nilaiPajsk(), k = kira(r);
    for (const { kunci } of KAT) {
      $(`[data-skor=${kunci}]`).textContent = k.bidang[kunci] == null ? 'Belum diisi' : `${k.bidang[kunci]} / 110`;
      $(`[data-bar=${kunci}] i`).style.setProperty('--p', (k.bidang[kunci] || 0) / 110 * 100 + '%');
      const h = nombor(r[kunci + '_hadir']), j = nombor(r[kunci + '_perjumpaan']) || P.perjumpaan, el = $('#' + kunci + '_hadir');
      el.setCustomValidity(h != null && h > j ? 'Kali hadir melebihi jumlah perjumpaan.' : '');
      $(`[data-hadir=${kunci}]`).textContent = h == null ? 'Skor kehadiran dikira automatik.' : h > j ? 'Kali hadir melebihi jumlah perjumpaan.' : `Kehadiran ${Math.round(h / j * 100)}%: skor ${skorHadir(h, j)} / 40`;
    }
    const kp = $('#keputusan'); kp.classList.toggle('kosong', k.jumlah == null);
    Gerak.nombor($('b', kp), k.jumlah, v => v == null ? '' : f1(v));
    $('span', kp).textContent = k.jumlah == null ? 'Isi sekurang-kurangnya dua bidang untuk melihat gred.' : `Gred ${k.gred}, ${k.ket}`;
    $('.skala i', kp).style.setProperty('--p', Math.min(100, k.jumlah || 0) + '%');
    return k;
  }
  fp.addEventListener('input', () => { ubah = true; kiraBorang(); });
  fp.addEventListener('submit', async e => {
    e.preventDefault();
    const k = kiraBorang(), r = { ...nilaiPajsk(), jumlah: k.jumlah == null ? '' : f1(k.jumlah), gred: k.gred || '', id: kini?.id, versi: kini?.versi };
    const kod = x => (x.nama + '|' + x.kelas).toLowerCase();
    if (data.PAJSK.some(x => x.id !== kini?.id && kod(x) === kod(r))) return maklum(`${r.nama} sudah ada dalam kelas ${r.kelas}.`);
    await sibuk($('#pajskSimpan'), 'Menyimpan…', async () => { const b = await Simpanan.simpan('PAJSK', r); masukRekod('PAJSK', b); kini = b; ubah = false; $('#pajskPadam').hidden = false; maklum('Markah disimpan.'); });
  });
  $('#pajskPadam').addEventListener('click', () => padam('PAJSK', $('#pajskPadam'), kini?.nama));

  $('#pajskCsv').addEventListener('click', () => {
    const sel = v => { let s = String(v ?? ''); if (/^[=+\-@\t]/.test(s)) s = "'" + s; return `"${s.replace(/"/g, '""')}"`; };
    const b = [['Nama', 'Kelas', ...KAT.flatMap(x => [x.nama, 'Skor ' + x.nama]), 'Bonus', 'Jumlah', '10%', 'Gred']];
    for (const r of tapisPajsk()) { const k = kira(r); b.push([r.nama, r.kelas, ...KAT.flatMap(x => [r[x.kunci + '_unit'], k.bidang[x.kunci] ?? '']), k.ek, k.jumlah == null ? '' : f1(k.jumlah), k.jumlah == null ? '' : (k.jumlah / 10).toFixed(2), k.gred || '']); }
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['\ufeff' + b.map(x => x.map(sel).join(',')).join('\r\n')], { type: 'text/csv' }));
    a.download = `pajsk-${CONFIG.tahun}.csv`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  });

  /* ---------- Tambah ramai ---------- */
  function baca(teks) {
    const ok = [], salah = [];
    teks.split(/\r?\n/).map(x => x.trim()).filter(Boolean).forEach(b => {
      const l = b.split(/\t|;|,/).map(x => x.trim()).filter(Boolean);
      if (/^\d+\.?$/.test(l[0]) && l.length > 2) l.shift();
      if (/^nama/i.test(l[0]) && /^kelas/i.test(l[1] || '')) return;
      l.length >= 2 ? ok.push({ nama: l[0], kelas: l[1] }) : salah.push(b);
    });
    return { ok, salah };
  }
  const dlg = $('#ramai');
  $('#pajskRamai').addEventListener('click', () => { $('#ramaiTeks').value = ''; $('#ramaiInfo').textContent = ''; dlg.showModal(); });
  $('#ramaiBatal').addEventListener('click', () => dlg.close());
  $('#ramaiTeks').addEventListener('input', e => { const { ok, salah } = baca(e.target.value); $('#ramaiInfo').textContent = `${ok.length} murid dikenal pasti${salah.length ? `, ${salah.length} baris tiada kelas: ${salah.slice(0, 2).join(' / ')}` : ''}.`; });
  $('#borangRamai').addEventListener('submit', async e => {
    e.preventDefault();
    const { ok, salah } = baca($('#ramaiTeks').value);
    if (!ok.length || salah.length) { $('#ramaiInfo').textContent = 'Setiap baris perlu ada nama dan kelas, dipisahkan dengan tab atau koma.'; return; }
    if (ok.length > 200) { $('#ramaiInfo').textContent = `Ada ${ok.length} murid. Tambah maksimum 200 murid setiap kali.`; return; }
    await sibuk($('#ramaiSimpan'), 'Menambah…', async () => {
      const h = await Simpanan.banyak('PAJSK', ok); data.PAJSK.push(...h.rekod); dlg.close(); lukisPajsk();
      maklum(`${h.rekod.length} murid ditambah${h.langkau ? `, ${h.langkau} dilangkau kerana sudah ada` : ''}.`);
    });
  });

  /* ============ Laporan mingguan ============ */
  const fj = $('#borangJumpa'), LAIN = '__lain', K_JUMPA = 'koku-laporan', LP = CONFIG.laporan;
  const TANDA = ['kbat', 'sivik', 'pikebm'], TEKS_JUMPA = ['objektif', 'langkah', 'refleksi', 'ulasan', 'lelaki', 'perempuan', 'lain'];
  let gambarJ = [], biasa = { guru: {}, ahli: {}, semak: '' };
  const pilihan = (v, t, p) => `<option value="${esc(v)}"${String(v) === String(p) ? ' selected' : ''}>${esc(t)}</option>`;
  const jadualKat = k => CONFIG.takwim.filter(x => k in x[1]).map(([iso, b, nota]) => ({ iso, bil: b[k], nota: b[k] === 0 ? 'Mesyuarat Agung' : nota || '' })).sort((a, b) => a.bil - b.bil);
  const barisTeks = v => v.split(/\r?\n/).map(x => x.trim().replace(/^\d+[.)]\s*/, '')).filter(Boolean);
  const kunciUnit = () => fj.kat.value + '|' + fj.unit.value;
  $$('[data-tanda]', fj).forEach(el => { const k = el.dataset.tanda; el.insertAdjacentHTML('beforeend', LP[k].map((t, i) => `<label class="semak"><input type="checkbox" name="${k}" value="${i}"> <span>${esc(t)}</span></label>`).join('')); });
  function isiKat() {
    const k = fj.kat.value, j = jadualKat(k), lepas = j.filter(x => x.iso <= hariIni()).pop() || j[0];
    fj.unit.innerHTML = pilihan('', 'Pilih unit') + KAT.find(x => x.k === k).unit.map(u => pilihan(u, u)).join('');
    fj.bil.innerHTML = j.map(x => pilihan(x.bil, `${x.bil || 'Mesyuarat Agung'} (${tarikh(x.iso).replace(/ \d{4}$/, '')})`, lepas?.bil)).join('');
    isiBil(); isiUnit();
  }
  function isiBil() {
    const x = jadualKat(fj.kat.value).find(y => String(y.bil) === fj.bil.value), s = [...new Set([x?.nota, 'Mesyuarat Agung', ...(CONFIG.aktiviti?.[fj.kat.value] || [])].filter(Boolean))];
    const dulu = fj.aktiviti.value === LAIN ? LAIN : x?.nota;
    fj.tarikh.value = x?.iso || '';
    fj.aktiviti.innerHTML = pilihan('', 'Pilih tajuk') + s.map(a => pilihan(a, a, dulu)).join('') + pilihan(LAIN, 'Lain-lain (taip sendiri)', dulu);
  }
  /* Nama guru dan bilangan ahli diingat bagi setiap unit supaya tidak perlu ditaip setiap minggu. */
  function isiUnit() { const k = kunciUnit(); fj.guru.value = biasa.guru[k] || ''; fj.ahli.value = biasa.ahli[k] || ''; fj.sedia.value = barisTeks(fj.guru.value)[0] || ''; }
  const jumlahHadir = () => { const l = nombor(fj.lelaki.value), p = nombor(fj.perempuan.value); return l == null && p == null ? null : (l || 0) + (p || 0); };
  const tajukJ = () => fj.aktiviti.value === LAIN ? fj.lain.value.trim() : fj.aktiviti.value;
  function lukisJumpa() {
    const iso = fj.tarikh.value, v = n => fj[n].value.trim();
    fj.hari.value = iso ? HARI[new Date(+iso.slice(0, 4), iso.slice(5, 7) - 1, +iso.slice(8)).getDay()] : '';
    fj.hadir.value = jumlahHadir() ?? ''; $('#j_lainKotak').hidden = fj.aktiviti.value !== LAIN;
    const kat = KAT.find(x => x.k === fj.kat.value).nama, unit = v('unit'), sekolah = CONFIG.sekolah.replace(/^SK /, 'Sekolah Kebangsaan ');
    const minggu = v('bil') === '0' ? 'Mesyuarat Agung' : `Perjumpaan kali ke-${v('bil')}`;
    const senarai = (n, awal = '') => { const b = barisTeks(fj[n].value); return b.length ? `${awal && `<p>${awal}</p>`}<ol>${b.map(x => `<li>${esc(x)}</li>`).join('')}</ol>` : ''; };
    const tanda = k => `<ul class="tanda ${k}">${LP[k].map((t, i) => `<li${$(`[name=${k}][value="${i}"]`, fj).checked ? ' class="ya"' : ''}>${esc(t)}</li>`).join('')}</ul>`;
    const b = (l, isi, c = '') => `<div class="brs ${c}"><h3>${l}</h3><div>${isi}</div></div>`;
    const tt = (l, nama, jawatan) => `<div><b>${l}</b><i></i><p>${nama ? `(${esc(nama)})` : '(<u></u>)'}</p><p>${jawatan}</p><p>${esc(CONFIG.sekolah)}</p></div>`;
    $('#jPapar').innerHTML = `<article class="mukaJ" aria-label="Muka 1"><div class="isiJ">
      <header><img src="img/logo.png?v=28" alt="Lencana sekolah"><h1>${esc(sekolah)}</h1><h2>Pelaporan Mingguan Aktiviti Kokurikulum ${iso.slice(0, 4) || CONFIG.tahun}</h2><p>${esc(minggu)}, ${esc(kat)}</p></header>
      <div class="jad">${b('Unit', `<strong>${esc(unit)}</strong>`)}${b('Guru penasihat hadir', senarai('guru'), 'g3')}
        <div class="brs empat"><h3>Perjumpaan</h3><dl>${[['Sesi', v('sesi')], ['Tarikh', tarikh(iso)], ['Hari', v('hari')], ['Masa', v('masa')]].map(([a, c]) => `<div><dt>${a}</dt><dd>${esc(c)}</dd></div>`).join('')}</dl></div>
        <div class="brs empat"><h3>Kehadiran</h3><dl>${[['Bilangan ahli', v('ahli')], ['Hadir', v('hadir')], ['Lelaki', v('lelaki')], ['Perempuan', v('perempuan')]].map(([a, c]) => `<div><dt>${a}</dt><dd>${esc(c)}</dd></div>`).join('')}</dl></div>
        ${b('Tajuk', `<strong>${esc(tajukJ())}</strong>`)}${b('Objektif', senarai('objektif', 'Pada akhir aktiviti, murid dapat:'), 'g5')}${b('Aktiviti', senarai('langkah'), 'panjang')}${b('Elemen KBAT', tanda('kbat'))}</div>
      </div></article>
      <article class="mukaJ" aria-label="Muka 2"><div class="isiJ">
      <div class="sambung"><span>${esc(CONFIG.sekolah)}</span><span>${esc([unit, minggu, tarikh(iso)].filter(Boolean).join(', '))}</span></div>
      <div class="jad">${b('Sisipan Sivik', tanda('sivik'))}${b('Sisipan PiKeBM', tanda('pikebm'))}${b('Refleksi dan impak', `<p class="alir">${esc(v('refleksi'))}</p>`, 'g5')}${b('Ulasan guru penasihat', `<p class="alir">${esc(v('ulasan'))}</p>`, 'g5')}
        <div class="brs gmb"><h3>Gambar aktiviti</h3><div class="fotoJ n${gambarJ.length}">${gambarJ.map((g, i) => `<img src="${esc(g)}" alt="Gambar aktiviti ${i + 1}">`).join('')}</div></div></div>
      <footer>${tt('Disediakan oleh', v('sedia'), `Guru Penasihat${unit ? ' ' + esc(unit) : ''}`)}${tt('Disemak oleh', v('semak'), 'Penolong Kanan Kokurikulum')}</footer>
      </div></article>`;
    return $$('.isiJ').map(muatMuka).every(Boolean);
  }
  /* Kecilkan teks muka itu sehingga muat. Pulangkan false jika masih tidak muat. */
  function muatMuka(d) {
    if (!d.clientHeight) return true;
    let s = 1; const lebih = () => d.scrollHeight > d.clientHeight + 1;
    while (lebih() && s > .72) d.style.setProperty('--s', (s -= .03).toFixed(2));
    return !lebih();
  }
  addEventListener('resize', () => { if (paparan === 'pJumpa') $$('.isiJ').forEach(d => { d.style.removeProperty('--s'); muatMuka(d); }); });
  document.fonts?.ready.then(() => { if (paparan === 'pJumpa') lukisJumpa(); });

  function simpanDraf() {
    const n = ['sesi', 'kat', 'unit', 'bil', 'tarikh', 'masa', 'guru', 'ahli', 'aktiviti', 'sedia', 'semak', ...TEKS_JUMPA];
    if (fj.unit.value) { biasa.guru[kunciUnit()] = fj.guru.value; biasa.ahli[kunciUnit()] = fj.ahli.value; } biasa.semak = fj.semak.value;
    const draf = Object.fromEntries(n.map(x => [x, fj[x].value])); TANDA.forEach(k => { draf[k] = $$(`[name=${k}]:checked`, fj).map(x => x.value); });
    try { localStorage.setItem(K_JUMPA, JSON.stringify({ draf, biasa })); } catch { /* tiada */ }
  }
  {
    let s = {}; try { s = JSON.parse(localStorage.getItem(K_JUMPA)) || {}; } catch { /* tiada */ }
    const d = s.draf || {}; biasa = { ...biasa, ...s.biasa };
    fj.kat.innerHTML = KAT.map(x => pilihan(x.k, x.nama, d.kat)).join('');
    fj.sesi.value = d.sesi === 'Petang' ? 'Petang' : 'Pagi'; fj.masa.value = LP.masa[fj.sesi.value]; fj.semak.value = biasa.semak;
    isiKat();
    if (d.bil) { fj.bil.value = d.bil; if (fj.bil.selectedIndex < 0) fj.bil.selectedIndex = 0; isiBil(); }
    for (const [k, v] of Object.entries(d)) if (TANDA.includes(k)) $$(`[name=${k}]`, fj).forEach(x => { x.checked = v.includes(x.value); }); else if (!['kat', 'bil'].includes(k) && fj[k]) fj[k].value = v;
    for (const k of ['unit', 'aktiviti']) if (fj[k].selectedIndex < 0) fj[k].selectedIndex = 0;
  }
  fj.addEventListener('input', e => {
    const n = e.target.name; if (!n) return;
    if (n === 'kat') isiKat(); else if (n === 'bil') isiBil(); else if (n === 'unit') isiUnit();
    if (n === 'sesi') fj.masa.value = LP.masa[fj.sesi.value];
    if (n === 'guru') fj.sedia.value = barisTeks(fj.guru.value)[0] || '';
    lukisJumpa(); simpanDraf();
    if (n === 'aktiviti' && fj.aktiviti.value === LAIN) fj.lain.focus();
  });
  $('#jBaru').addEventListener('click', () => {
    if (!confirm('Kosongkan isi laporan ini? Nama guru dan bilangan ahli dikekalkan.')) return;
    TEKS_JUMPA.forEach(n => { fj[n].value = ''; }); $$('[type=checkbox]', fj).forEach(x => { x.checked = false; }); fj.aktiviti.value = ''; gambarJ = [];
    isiBil(); lukisGambarJ(); simpanDraf();
  });
  function lukisGambarJ() {
    $('#jGambar').innerHTML = gambarJ.map((g, i) => `<figure><img src="${esc(g)}" alt="Gambar ${i + 1}"><button type="button" data-buang="${i}" aria-label="Buang gambar ${i + 1}">Buang</button></figure>`).join('');
    lukisJumpa();
  }
  $('#jGambar').addEventListener('click', e => { const b = e.target.closest('[data-buang]'); if (b) { gambarJ.splice(+b.dataset.buang, 1); lukisGambarJ(); } });
  $('#jFail').addEventListener('change', async e => {
    const f = [...e.target.files], ruang = 4 - gambarJ.length; e.target.value = '';
    if (f.length > ruang) maklum('Maksimum 4 gambar. Gambar yang lebih tidak ditambah.');
    for (const x of f.slice(0, ruang)) try { gambarJ.push(await kecilkan(x)); } catch { maklum(`"${x.name}" tidak dapat dibaca sebagai gambar.`); }
    lukisGambarJ();
  });
  fj.addEventListener('submit', async e => {
    e.preventDefault();
    const gagal = (el, t) => { maklum(t); el.focus(); }, h = jumlahHadir(), a = nombor(fj.ahli.value);
    if (!fj.unit.value) return gagal(fj.unit, 'Pilih unit dahulu.');
    if (!fj.tarikh.value) return gagal(fj.tarikh, 'Pilih tarikh perjumpaan.');
    if (!tajukJ()) return gagal(fj.aktiviti.value ? fj.lain : fj.aktiviti, 'Pilih atau taip tajuk aktiviti dahulu.');
    if (h != null && a != null && h > a) return gagal(fj.ahli, 'Jumlah hadir melebihi bilangan ahli. Semak semula.');
    if (!lukisJumpa()) return maklum('Laporan terlalu panjang untuk dua muka. Pendekkan sedikit.');
    await Promise.all($$('#jPapar img').map(i => i.decode().catch(() => {})));
    document.title = `Laporan ${fj.unit.value} ${fj.bil.value === '0' ? 'Mesyuarat Agung' : 'Minggu ' + fj.bil.value}`; print();
  });

  /* ============ Pautan ============ */
  const dlgP = $('#ubahPautan'), fu = $('#borangPautan');
  let butangKini = null;
  const dalaman = u => !!u && !/^https?:/i.test(u);
  const senaraiButang = () => Pautan.gabung(data.PAUTAN).filter(b => !b.kehadiran);
  function lukisPautan(muat) {
    const s = senaraiButang();
    $('#pautanSenarai').innerHTML = muat && !Simpanan.demo ? '<p class="kosong">Sedang membuka pautan…</p>' : [['Utama', 'Pautan Utama'], ['Aktiviti', 'Aktiviti Mingguan']].map(([k, n]) => `<h2>${n}</h2><ul>${s.map((b, i) => ({ b, i })).filter(x => x.b.bahagian === k).map(({ b, i }) =>
      `<li><span><strong>${esc(b.tajuk)}</strong><small class="${b.pautan ? '' : 'belum'}">${b.sembunyi ? 'Disembunyikan. ' : ''}${!b.pautan ? 'Belum ada link' : dalaman(b.pautan) ? 'Buka bahagian dalam dashboard ini' : esc(b.pautan.replace(/^https?:\/\/(www\.)?/i, ''))}</small></span><button type="button" class="btn kecil" data-pautan="${i}" aria-label="Ubah ${esc(b.tajuk)}">${b.pautan ? 'Ubah' : 'Masukkan link'}</button></li>`).join('')}</ul>`).join('');
  }
  function bukaPautan(b) {
    butangKini = b; fu.reset(); $('.ralat', fu).textContent = '';
    $('#ubahPautanTajuk').textContent = b ? 'Ubah button' : 'Tambah button';
    fu.tajuk.value = b?.tajuk || ''; fu.bahagian.value = b?.bahagian || 'Utama'; fu.papar.checked = !b?.sembunyi;
    fu.pautan.value = b?.pautan || '';
    $('#pautanPadam').hidden = !b || !!b.asal;
    dlgP.showModal(); (b ? fu.pautan : fu.tajuk).focus(); if (b) fu.pautan.select();
  }
  /* Link tanpa https:// dilengkapkan sendiri. Pulangkan null jika bukan link. */
  function kemasLink(v) {
    v = v.trim(); if (!v || v === butangKini?.pautan) return v;
    if (!/^[a-z][a-z0-9+.-]*:/i.test(v) && /^[\w-]+(\.[\w-]+)+(\/|$)/.test(v)) v = 'https://' + v;
    try { return /^https?:\/\//i.test(v) && Pautan.selamat(v) && new URL(v).hostname.includes('.') ? v : null; } catch { return null; }
  }
  $('#pautanSenarai').addEventListener('click', e => { const b = e.target.closest('[data-pautan]'); if (b) bukaPautan(senaraiButang()[+b.dataset.pautan]); });
  $('#pautanBaru').addEventListener('click', () => bukaPautan(null));
  $('#pautanBatal').addEventListener('click', () => dlgP.close());
  $('#pautanCuba').addEventListener('click', () => {
    const u = kemasLink(fu.pautan.value), r = $('.ralat', fu); r.textContent = '';
    if (!u) { r.textContent = u === null ? 'Link tidak sah. Salin semula link daripada Google Drive.' : 'Tampal link dahulu.'; return; }
    window.open(dalaman(u) && u[0] === '#' ? 'index.html' + u : u, '_blank', 'noopener');
  });
  fu.addEventListener('submit', async e => {
    e.preventDefault();
    const b = butangKini, ralat = $('.ralat', fu), tajuk = fu.tajuk.value.trim(), pautan = kemasLink(fu.pautan.value); ralat.textContent = '';
    const gagal = (el, t) => { ralat.textContent = t; el.focus(); };
    if (!tajuk) return gagal(fu.tajuk, 'Isi nama button.');
    if (pautan === null) return gagal(fu.pautan, 'Link tidak sah. Salin semula link daripada Google Drive.');
    if (!b && !pautan) return gagal(fu.pautan, 'Tampal link untuk button baharu ini.');
    if (Pautan.gabung(data.PAUTAN).some(x => x.tajuk.toLowerCase() === tajuk.toLowerCase() && !(b && x.asal === b.asal && x.rekod?.id === b.rekod?.id))) return gagal(fu.tajuk, 'Nama button ini sudah digunakan.');
    const btn = $('#pautanSimpan'); btn.disabled = true; btn.textContent = 'Menyimpan…';
    try {
      const r = await Simpanan.simpan('PAUTAN', { bahagian: fu.bahagian.value, tajuk, pautan, asal: b?.asal || '', sembunyi: fu.papar.checked ? '' : 'ya', id: b?.rekod?.id, versi: b?.rekod?.versi });
      masukRekod('PAUTAN', r); Pautan.ingat(data.PAUTAN); dlgP.close(); lukisPautan();
      maklum(Simpanan.demo ? 'Disimpan dalam pelayar ini sahaja (mod demo).' : 'Disimpan. Semua guru akan nampak perubahan ini.');
    } catch (x) { if (x.kod === 'SESI') { dlgP.close(); maklum(x.message); tunjukMasuk(); } else ralat.textContent = x.message; }
    finally { btn.disabled = false; btn.textContent = 'Simpan'; }
  });
  $('#pautanPadam').addEventListener('click', async () => {
    const b = butangKini; if (!b?.rekod || !confirm(`Padam button "${b.tajuk}"?`)) return;
    await sibuk($('#pautanPadam'), 'Memadam…', async () => {
      await Simpanan.padam('PAUTAN', b.rekod); data.PAUTAN = data.PAUTAN.filter(r => r.id !== b.rekod.id); Pautan.ingat(data.PAUTAN); dlgP.close(); lukisPautan(); maklum('Button dipadam.');
    });
  });

  /* ---------- Demo ---------- */
  $('#demo').hidden = !Simpanan.demo;
  $('#contoh').addEventListener('click', async e => {
    await sibuk(e.target, 'Mengisi…', async () => {
      const y = CONFIG.tahun;
      if (!(await Simpanan.senarai('OPR')).length) await Simpanan.simpan('OPR', { tajuk: 'Contoh: Latihan Membuka dan Memasang Khemah', kategori: 'Unit Beruniform', unit: 'Pengakap', tarikh: `${y}-09-09`, masa: '2.00 – 4.00 petang', tempat: 'Dewan sekolah', murid: '110', guru: '8', objektif: 'Murid dapat memasang dan membuka khemah dengan betul secara berkumpulan.\nMurid mengamalkan kerjasama dan disiplin.', aktiviti: 'Taklimat keselamatan dan pengenalan peralatan khemah.\nTunjuk cara oleh guru penasihat.\nLatihan amali mengikut kumpulan dan penilaian ringkas.', impak: 'Semua kumpulan berjaya memasang khemah dalam masa yang ditetapkan.', penambahbaikan: 'Tambah bilangan set khemah supaya masa menunggu lebih singkat.', disediakan: 'Guru Contoh', jawatan: 'Ketua Guru Penasihat', gambar: [] });
      const m = (nama, kelas, ub, kp, sp, ek) => {
        const r = { nama, kelas, ek: String(ek), ek_catatan: ek ? 'Pengawas' : '' };
        [['ub', 'Pengakap', ub], ['kp', 'STEM', kp], ['sp', 'Badminton', sp]].forEach(([k, u, v]) => { if (v) Object.assign(r, { [k + '_unit']: u, [k + '_peranan']: v[6], [k + '_hadir']: String(v[0]), [k + '_perjumpaan']: '12', [k + '_jawatan']: String(v[1]), [k + '_peringkat']: String(v[2]), [k + '_komitmen']: String(v[3]), [k + '_khidmat']: String(v[4]), [k + '_pencapaian']: String(v[5]) }); });
        const k = kira(r); return { ...r, jumlah: k.jumlah == null ? '' : f1(k.jumlah), gred: k.gred || '' };
      };
      await Simpanan.banyak('PAJSK', [m('Murid Contoh A', '5 Delima', [12, 10, 14, 10, 10, 14, 'Ketua'], [11, 8, 11, 10, 5, 11, 'Setiausaha'], [10, 4, 11, 8, 5, 0, 'Ahli aktif'], 7), m('Murid Contoh B', '5 Delima', [9, 4, 11, 7, 5, 0, 'Ahli aktif'], [10, 2, 0, 6, 5, 0, 'Ahli'], null, 0), m('Murid Contoh C', '4 Nilam', [11, 6, 0, 8, 5, 0, 'AJK'], null, null, 0)]);
      ubah = false; await laluan(); maklum('Rekod contoh ditambah.');
    });
  });

  $$('[data-sekolah]').forEach(e => { e.textContent = CONFIG.sekolah; });
  if (!/^#(opr|pajsk|pautan|perjumpaan)$/.test(location.hash)) history.replaceState(null, '', '#opr');
  $('#sambungan').textContent = Simpanan.demo ? 'Mod demo' : 'Google Sheet';
  $('#sambunganKet').textContent = Simpanan.demo ? 'Belum bersambung' : 'Bersambung';
  $('#titikHidup').classList.toggle('mati', Simpanan.demo);
  laluan();
  Gerak.penanda($('.menu'));
  window.URUS = { kira, skorHadir, baca };
}
