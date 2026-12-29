'use strict';
{
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const BULAN = ['Jan', 'Feb', 'Mac', 'Apr', 'Mei', 'Jun', 'Jul', 'Ogos', 'Sep', 'Okt', 'Nov', 'Dis'];
  const BULAN_PENUH = ['Januari', 'Februari', 'Mac', 'April', 'Mei', 'Jun', 'Julai', 'Ogos', 'September', 'Oktober', 'November', 'Disember'];
  const HARI = ['Ahad', 'Isnin', 'Selasa', 'Rabu', 'Khamis', 'Jumaat', 'Sabtu'];
  const KAT = Object.keys(CONFIG.kehadiran);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const tkh = iso => { const [y, m, d] = iso.split('-').map(Number); return new Date(y, m - 1, d); };
  const pc = (h, j) => j ? (h / j * 100) : null;
  const fmt = v => v == null ? '–' : v.toFixed(1) + '%';

  /* ---------- Ikon ---------- */
  const IKON = {
    senarai: '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V3h6v1M9 10h6M9 14h6M9 18h3"/>',
    orang: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c0-3.6 2.9-6 6.5-6s6.5 2.4 6.5 6M16 4.8a3.5 3.5 0 0 1 0 6.4M18 14.6c2.1.8 3.5 2.7 3.5 5.4"/>',
    kalendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4M8 14h2M14 14h2M8 17.5h2"/>',
    buku: '<path d="M12 6c-2-1.6-5-2-9-2v14c4 0 7 .4 9 2 2-1.6 5-2 9-2V4c-4 0-7 .4-9 2ZM12 6v14"/>',
    laporan: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8l-5-5Z"/><path d="M14 3v5h5M9 17v-3M12 17v-5M15 17v-2"/>',
    pingat: '<circle cx="12" cy="15" r="6"/><path d="M8.5 10 5 3h5l2 4 2-4h5l-3.5 7M12 12.5l.9 1.7 1.8.3-1.3 1.3.3 1.9-1.7-.9-1.7.9.3-1.9-1.3-1.3 1.8-.3Z"/>',
    murid: '<path d="M12 4 2 9l10 5 10-5-10-5Z"/><path d="M6 11.5V16c0 1.7 2.7 3 6 3s6-1.3 6-3v-4.500M22 9v6"/>',
    muatturun: '<path d="M12 3v12M7 10.500l5 5 5-5M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2"/>',
    perisai: '<path d="M12 3 4 6v6c0 4.500 3.300 7.700 8 9 4.700-1.300 8-4.500 8-9V6l-8-3Z"/><path d="m8.500 12 2.500 2.500 4.500-5"/>',
    piala: '<path d="M7 4h10v6a5 5 0 0 1-10 0V4ZM7 6H3.500c0 3 1.300 5 3.800 5.200M17 6h3.500c0 3-1.300 5-3.800 5.200M12 15v4M8 21h8M9.500 19h5"/>',
    gambar: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="8.500" cy="9.500" r="1.500"/><path d="m4 18 5.500-5 3.500 3 3-2.500 5 4"/>',
    lokasi: '<path d="M12 21.500c4.500-4.700 7-8.300 7-11.500a7 7 0 0 0-14 0c0 3.200 2.500 6.800 7 11.500Z"/><circle cx="12" cy="10" r="2.500"/>',
    folder: '<path d="M3 7a2 2 0 0 1 2-2h4l2.500 3H19a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7Z"/>',
    idea: '<path d="M9 18h6M10 21h4M8.500 15c-1.700-1.200-2.700-3-2.700-5a6.200 6.200 0 0 1 12.400 0c0 2-1 3.800-2.700 5-.3.300-.5.600-.5 1v2H9v-2c0-.4-.2-.7-.5-1Z"/>',
    pautan: '<path d="M10 14a4 4 0 0 0 6 .4l3-3a4 4 0 0 0-5.700-5.700L12 7M14 10a4 4 0 0 0-6-.4l-3 3a4 4 0 0 0 5.700 5.700L12 17"/>',
    luar: '<path d="M8 16 17 7M9 7h8v8"/>',
    bawah: '<path d="M12 5v14M6 13l6 6 6-6"/>',
  };
  const ikon = n => `<svg viewBox="0 0 24 24" aria-hidden="true">${IKON[n] || IKON.pautan}</svg>`;

  /* ---------- Baca Google Sheet (JSONP, tanpa pelayan) ---------- */
  let bil = 0;
  function bacaSheet(id, param) {
    return new Promise((ok, gagal) => {
      const nama = '__koku' + (++bil);
      const s = document.createElement('script');
      const siap = () => { clearTimeout(had); s.remove(); window[nama] = () => {}; };
      const had = setTimeout(() => { siap(); gagal(new Error('Masa tamat')); }, 20000);
      window[nama] = r => { siap(); r && r.table ? ok(Object.assign(r.table, { sig: r.sig })) : gagal(new Error('Helaian tidak dapat dibaca')); };
      s.onerror = () => { siap(); gagal(new Error('Tiada sambungan atau helaian tidak dikongsi')); };
      const q = new URLSearchParams({ ...param, tqx: 'out:json;responseHandler:' + nama });
      s.src = `https://docs.google.com/spreadsheets/d/${encodeURIComponent(id)}/gviz/tq?${q}`;
      document.head.append(s);
    });
  }

  /* ---------- Kiraan kehadiran ---------- */
  const KAL = {};
  for (const [iso, k] of CONFIG.takwim) for (const [kat, b] of Object.entries(k)) (KAL[kat] ??= {})[b] = iso;

  function cariTarikh(teks) {
    const m = teks.match(/(\d{1,2})[\/.\-](\d{1,2})(?:[\/.\-](\d{2,4}))?/);
    if (!m) return null;
    const d = +m[1], b = +m[2], y = m[3] ? (+m[3] < 100 ? 2000 + +m[3] : +m[3]) : CONFIG.tahun;
    if (b < 1 || b > 12 || d < 1 || d > new Date(y, b, 0).getDate() || y !== CONFIG.tahun) return null;
    return `${y}-${String(b).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
  }

  /* Setiap lajur = satu perjumpaan. Tajuk lajur membawa bilangan dan tarikh, cth. "8 12/8". */
  function kiraUnit(table, kat) {
    let lepas = -1;
    const p = [];
    table.cols.forEach((c, i) => {
      const label = c.label || '';
      if (c.type !== 'boolean' || /JUMLAH/i.test(label)) return;
      const iso = cariTarikh(label);
      let b;
      if (/MESY/i.test(label)) b = 0;
      else {
        const n = label.replace(/\d{1,2}[\/.\-]\d{1,2}([\/.\-]\d{2,4})?/, '').match(/\d{1,2}/);
        b = n && +n[0] > lepas ? +n[0] : lepas + 1;
      }
      lepas = b;
      /* Jika baris murid pertama termasuk dalam tajuk, kira semula nilainya. */
      let hadir = /\bTRUE\b/.test(label) ? 1 : 0, jumlah = /\b(TRUE|FALSE)\b/.test(label) ? 1 : 0;
      for (const r of table.rows) { const v = r.c[i] && r.c[i].v; if (v === true) { hadir++; jumlah++; } else if (v === false) jumlah++; }
      p.push({ b, iso, hadir, jumlah });
    });
    /* Tarikh berulang dalam satu unit: yang bercanggah dengan takwim dianggap tersilap taip. */
    const kira = {};
    for (const x of p) if (x.iso) kira[x.iso] = (kira[x.iso] || 0) + 1;
    for (const x of p) {
      const rasmi = KAL[kat] && KAL[kat][x.b];
      if (!x.iso || (kira[x.iso] > 1 && rasmi && x.iso !== rasmi)) { x.iso = rasmi || null; x.takwim = true; }
    }
    /* Perjumpaan tanpa sebarang tanda hadir dianggap belum direkod. */
    return p.filter(x => x.hadir > 0);
  }

  function ringkas(senaraiUnit) {
    const bulan = Array.from({ length: 12 }, () => ({ h: 0, j: 0, n: new Set() }));
    let h = 0, j = 0, tanpaTarikh = 0;
    for (const u of senaraiUnit) for (const x of u.p) {
      h += x.hadir; j += x.jumlah;
      if (!x.iso) { tanpaTarikh++; continue; }
      const b = bulan[+x.iso.slice(5, 7) - 1];
      b.h += x.hadir; b.j += x.jumlah; b.n.add(x.iso);
    }
    return { h, j, v: pc(h, j), bulan: bulan.map(b => ({ h: b.h, j: b.j, v: pc(b.h, b.j), n: b.n.size })), tanpaTarikh };
  }

  /* ---------- Keadaan ---------- */
  const KUNCI = 'koku-kehadiran-v1-' + CONFIG.tahun;
  let data = [], gagal = [], masa = null, memuat = false;
  const st = { hero: 'SEMUA', mod: 'bulan', arah: 'atas', kat: 'SEMUA', unit: null, susun: 'nama', turun: true, takwim: 'SEMUA' };
  const unitKat = kat => data.filter(u => kat === 'SEMUA' || u.kat === kat);

  try {
    const s = JSON.parse(localStorage.getItem(KUNCI));
    if (s && Array.isArray(s.data)) { data = s.data; masa = s.masa; }
  } catch { /* tiada simpanan */ }

  async function muat() {
    if (memuat) return;
    memuat = true; gagal = [];
    const kerja = KAT.flatMap(kat => CONFIG.kehadiran[kat].unit.map(([nama, gid]) => ({ kat, nama, gid })));
    const baru = [];
    let siap = 0;
    status(`Membaca helaian kehadiran 0/${kerja.length}`, .02);
    const giliran = [...kerja];
    await Promise.all(Array.from({ length: 6 }, async () => {
      for (let k; (k = giliran.shift());) {
        const c = CONFIG.kehadiran[k.kat];
        try {
          const t = await bacaSheet(c.sheet, { gid: k.gid, headers: c.kepala, tq: 'select ' + c.lajur });
          baru.push({ ...k, sig: t.sig, p: kiraUnit(t, k.kat) });
        } catch {
          gagal.push(k);
          const lama = data.find(u => u.kat === k.kat && u.gid === k.gid);
          if (lama) baru.push(lama);
        }
        ++siap; status(`Membaca helaian kehadiran ${siap}/${kerja.length}`, siap / kerja.length);
      }
    }));
    const urut = new Map(kerja.map((k, i) => [k.kat + k.gid, i]));
    data = baru.sort((a, b) => urut.get(a.kat + a.gid) - urut.get(b.kat + b.gid));
    /* gid yang salah membuatkan Google memulangkan tab pertama. Data serupa dalam satu kategori = gid tersilap. */
    const jumpa = new Set();
    data = data.filter(u => {
      const k = u.kat + u.sig;
      if (!u.sig || !jumpa.has(k)) { jumpa.add(k); return true; }
      if (!gagal.some(g => g.kat === u.kat && g.gid === u.gid)) gagal.push(u);
      return false;
    });
    memuat = false;
    if (gagal.length < kerja.length) {
      masa = Date.now();
      try { localStorage.setItem(KUNCI, JSON.stringify({ masa, data })); } catch { /* simpanan penuh */ }
    }
    status();
    lukisSemua();
  }

  function status(teks, bahagian = 0) {
    const k = $('#kemajuan'); k.classList.toggle('ada', !!teks); $('i', k).style.transform = `scaleX(${teks ? bahagian : 1})`;
    const t = teks || (masa ? 'Dikemas kini ' + new Date(masa).toLocaleString('ms-MY', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' }) : 'Data belum dapat dibaca');
    $$('[data-status]').forEach(e => { e.textContent = t; });
    $$('[data-segar]').forEach(b => { b.disabled = !!teks; });
    $('#titikHidup').classList.toggle('mati', !teks && (!masa || gagal.length > 0));
    const a = $('#amaran');
    a.hidden = !!teks || !gagal.length;
    if (!a.hidden) $('span', a).textContent = `${gagal.length} unit tidak dapat dibaca: ${gagal.map(g => g.nama).join(', ')}. Semak perkongsian helaian ("Anyone with the link") dan nombor gid dalam config.js.`;
  }

  /* ---------- Carta lajur bulanan ---------- */
  const RANGKA = `<div class="rangka" aria-hidden="true">${[72, 60, 80, 66, 88, 74, 82, 70, 78, 64].map(h => `<i style="height:${h}%"></i>`).join('')}</div>`;
  /* banding: ringkasan semua unit, dipaparkan sebagai garis rujukan. klik(i): bulan dipilih. */
  function carta(el, r, { banding = null, klik } = {}) {
    const ada = r.bulan.map((b, i) => ({ ...b, i })).filter(b => b.v != null);
    el._henti?.();
    if (!ada.length) { el._v = null; el.innerHTML = memuat ? RANGKA + '<p class="sr">Sedang membaca rekod kehadiran…</p>' : '<p class="kosong">Tiada rekod kehadiran untuk dipaparkan.</p>'; return; }
    const akhir = Math.max(9, ...ada.map(b => b.i)), W = el.clientWidth || 600, H = el.clientHeight || 260;
    const kiri = 46, atas = 30, bawahY = H - 28, lebar = (W - kiri) / (akhir + 1), y = v => bawahY - (bawahY - atas) * v / 100;
    const bw = Math.min(40, lebar * .5), kecil = lebar < 42;
    const min = ada.reduce((a, b) => b.v < a.v ? b : a);
    const bd = i => banding ? banding.bulan[i].v : null;
    let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="group" aria-label="Peratus kehadiran bulanan. Pilih bulan untuk butiran.">`;
    for (const g of [0, 50, 100]) s += `<line class="grid" x1="${kiri}" x2="${W}" y1="${y(g)}" y2="${y(g)}"/><text class="paksi" x="${kiri - 8}" y="${y(g) + 4}" text-anchor="end">${g}%</text>`;
    for (let i = 0; i <= akhir; i++) {
      const b = r.bulan[i], cx = kiri + lebar * (i + .5);
      const nama = `<text class="paksi" x="${cx}" y="${H - 8}" text-anchor="middle">${kecil && i === 7 ? 'Ogs' : BULAN[i]}</text>`;
      if (b.v == null) { s += nama + `<text class="paksi" x="${cx}" y="${bawahY - 8}" text-anchor="middle">–</text>`; continue; }
      s += `<g class="bar${b.v === min.v ? ' rendah' : ''}" tabindex="0" role="button" aria-label="${BULAN_PENUH[i]} ${fmt(b.v)}" data-i="${i}">
        <rect x="${cx - lebar / 2 + 1}" y="${atas - 26}" width="${lebar - 2}" height="${H - atas + 26}" rx="8"/>${nama}
        <path/>${bd(i) == null ? '' : `<line class="banding" x1="${cx - bw / 2 - 5}" x2="${cx + bw / 2 + 5}" y1="${y(bd(i))}" y2="${y(bd(i))}"/>`}
        <text class="nilai" x="${cx}" text-anchor="middle"></text></g>`;
    }
    el.innerHTML = s + '</svg>';
    const bar = $$('.bar', el).map(g => ({ i: +g.dataset.i, p: $('path', g), t: $('.nilai', g) }));
    const dari = el._v || Array(12).fill(0), ke = r.bulan.map(b => b.v ?? 0);
    const lukis = x => bar.forEach(({ i, p, t }) => {
      const v = dari[i] + (ke[i] - dari[i]) * x, cx = kiri + lebar * (i + .5), a = cx - bw / 2, ty = y(v), q = Math.max(0, Math.min(5, bawahY - ty));
      p.setAttribute('d', `M${a} ${bawahY}V${ty + q}q0 ${-q} ${q} ${-q}h${bw - 2 * q}q${q} 0 ${q} ${q}V${bawahY}Z`);
      t.setAttribute('y', Math.min(ty, bd(i) == null ? ty : y(bd(i))) - 8); t.textContent = kecil ? Math.round(v) : v.toFixed(1);
    });
    el._v = ke;
    if (dari.every((v, i) => Math.abs(v - ke[i]) < .01)) lukis(1); else el._henti = Gerak.jalan(lukis, 750);
    $$('.bar', el).forEach(g => {
      const i = +g.dataset.i, b = r.bulan[i], beza = bd(i) == null ? null : b.v - bd(i);
      const tunjuk = () => petua($('path', g), fmt(b.v), `${BULAN_PENUH[i]}: ${b.h.toLocaleString('ms-MY')} hadir daripada ${b.j.toLocaleString('ms-MY')} rekod${beza == null ? '' : `, ${Math.abs(beza).toFixed(1)} mata ${beza < 0 ? 'bawah' : 'atas'} purata semua unit`}. Klik untuk butiran.`);
      g.addEventListener('pointerenter', tunjuk); g.addEventListener('focus', tunjuk);
      g.addEventListener('pointerleave', tutupPetua); g.addEventListener('blur', tutupPetua);
      if (klik) {
        g.addEventListener('click', () => { tutupPetua(); klik(i); });
        g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tutupPetua(); klik(i); } });
      }
    });
  }
  /* Garis bulanan bagi setiap kategori, pada satu paksi yang sama. */
  function cartaBanding(el) {
    const siri = ['SEMUA', ...KAT].map(k => ({ k, r: ringkas(unitKat(k)) })).filter(x => x.r.v != null);
    if (!siri.length) return carta(el, ringkas([]));
    el._henti?.(); el._v = null;
    const nilai = siri.flatMap(x => x.r.bulan.map(b => b.v)).filter(v => v != null), lo = Math.max(0, Math.floor((Math.min(...nilai) - 2) / 10) * 10);
    const akhir = Math.max(9, ...siri.flatMap(x => x.r.bulan.map((b, i) => b.v == null ? 0 : i))), W = el.clientWidth || 600, H = el.clientHeight || 260;
    const kiri = 46, atas = 16, bawahY = H - 28, lebar = (W - kiri) / (akhir + 1), y = v => bawahY - (bawahY - atas) * (v - lo) / (100 - lo), x = i => kiri + lebar * (i + .5);
    let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="group" aria-label="Banding peratus kehadiran bulanan antara kategori">`;
    for (let g = lo; g <= 100; g += 100 - lo > 40 ? 20 : 100 - lo > 20 ? 10 : 5) s += `<line class="grid" x1="${kiri}" x2="${W}" y1="${y(g)}" y2="${y(g)}"/><text class="paksi" x="${kiri - 8}" y="${y(g) + 4}" text-anchor="end">${g}%</text>`;
    for (let i = 0; i <= akhir; i++) {
      const ada = siri.some(z => z.r.bulan[i].v != null), nama = `<text class="paksi" x="${x(i)}" y="${H - 8}" text-anchor="middle">${lebar < 42 && i === 7 ? 'Ogs' : BULAN[i]}</text>`;
      s += ada ? `<g class="lajur" tabindex="0" role="button" data-i="${i}" aria-label="${BULAN_PENUH[i]}: ${siri.filter(z => z.r.bulan[i].v != null).map(z => `${namaKat(z.k)} ${fmt(z.r.bulan[i].v)}`).join(', ')}"><rect x="${x(i) - lebar / 2 + 1}" y="0" width="${lebar - 2}" height="${H}" rx="8"/>${nama}</g>` : nama;
    }
    s += '<g class="garisan">' + siri.map(({ k, r }) => {
      const t = r.bulan.map((b, i) => [i, b.v]).filter(b => b[1] != null);
      return `<g style="--k:var(--${k})" class="${k === 'SEMUA' ? 'tebal' : ''}"><path d="${t.map(([i, v], n) => `${n ? 'L' : 'M'}${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join('')}"/>${t.map(([i, v]) => `<circle cx="${x(i).toFixed(1)}" cy="${y(v).toFixed(1)}" r="4.500"/>`).join('')}</g>`;
    }).join('') + '</g>';
    el.innerHTML = s + '</svg>';
    if (!Gerak.tenang()) $('.garisan', el).animate([{ clipPath: `inset(0 100% 0 0)` }, { clipPath: 'inset(0 0 0 0)' }], { duration: 900, easing: 'ease-out' });
    $$('.lajur', el).forEach(g => {
      const i = +g.dataset.i, buka = () => { tutupPetua(); laciBulan(i, 'SEMUA'); };
      const tunjuk = () => petua($('rect', g), `${BULAN_PENUH[i]} ${CONFIG.tahun}`, siri.filter(z => z.r.bulan[i].v != null).sort((a, b) => b.r.bulan[i].v - a.r.bulan[i].v).map(z => ({ k: z.k, nama: namaKat(z.k), v: z.r.bulan[i].v })), true);
      g.addEventListener('pointerenter', tunjuk); g.addEventListener('focus', tunjuk); g.addEventListener('pointerleave', tutupPetua); g.addEventListener('blur', tutupPetua);
      g.addEventListener('click', buka); g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); buka(); } });
    });
  }
  const tip = $('#petua');
  function petua(sasar, besar, kecil, tepi) {
    $('b', tip).textContent = besar; tip.hidden = false;
    if (Array.isArray(kecil)) $('span', tip).innerHTML = `<ul class="legenda tegak">${kecil.map(x => `<li style="--k:var(--${x.k})">${esc(x.nama)} <b>${fmt(x.v)}</b></li>`).join('')}</ul>`;
    else $('span', tip).textContent = kecil;
    const r = sasar.getBoundingClientRect(), t = tip.getBoundingClientRect(), atas = r.top - t.height - 30;
    tip.style.left = Math.max(8, Math.min(innerWidth - t.width - 8, r.left + r.width / 2 - t.width / 2)) + 'px';
    tip.style.top = (atas < 8 ? r.bottom + 12 : atas) + 'px';
    if (tepi) { /* di sebelah lajur, supaya garis tidak terlindung */
      const kanan = r.right + 8 + t.width < innerWidth;
      tip.style.left = Math.max(8, kanan ? r.right + 8 : r.left - t.width - 8) + 'px'; tip.style.top = Math.max(8, r.top + 12) + 'px';
    }
  }
  const tutupPetua = () => { tip.hidden = true; };
  addEventListener('scroll', tutupPetua, { passive: true });

  /* Carta kawasan kecil dalam kad: arah aliran bulanan, paksi 75 hingga 100%. Bulan tanpa perjumpaan dilangkau. */
  function denyut(el, r) {
    const W = el.clientWidth || 160, H = el.clientHeight || 52, ada = r.bulan.map((b, i) => [i, b.v]).filter(x => x[1] != null);
    if (ada.length < 2) { el.innerHTML = ''; return; }
    const a = ada[0][0], z = ada.at(-1)[0], x = i => 2 + (W - 8) * (i - a) / (z - a), y = v => H - 8 - (H - 14) * Math.max(0, Math.min(1, (v - 75) / 25));
    const d = ada.map(([i, v], n) => `${n ? 'L' : 'M'}${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join('');
    el.innerHTML = `<svg width="${W}" height="${H}" aria-hidden="true"><path class="kawasan" d="${d}V${H}H${x(a)}Z"/><path d="${d}"/><circle cx="${x(z)}" cy="${y(ada.at(-1)[1])}" r="3.500"/></svg>`;
    if (!el._siap && !Gerak.tenang()) el.animate([{ clipPath: 'inset(-4px 100% -4px 0)' }, { clipPath: 'inset(-4px 0 -4px 0)' }], { duration: 900, delay: 250, easing: 'ease-out', fill: 'backwards' });
    el._siap = true;
  }

  /* ---------- Paparan utama ---------- */
  const namaKat = k => k === 'SEMUA' ? 'Semua unit' : CONFIG.kehadiran[k].nama;
  const nom = n => n.toLocaleString('ms-MY');
  function lukisHero() {
    const semua = ringkas(data), skop = unitKat(st.hero), r = ringkas(skop), banding = st.mod === 'banding';
    $$('.kpi [data-hero]').forEach(b => {
      const x = ringkas(unitKat(b.dataset.hero)), d = $('.denyut', b), beza = x.v == null || semua.v == null ? null : x.v - semua.v;
      b.setAttribute('aria-pressed', b.dataset.hero === st.hero);
      Gerak.nombor($('strong', b), x.v, fmt);
      if (d) { denyut(d, x); $('em', b).textContent = beza == null ? '' : `${Math.abs(beza).toFixed(1)} mata ${beza < 0 ? 'bawah' : 'atas'} purata`; }
    });
    $('.tolok').style.setProperty('--p', semua.v || 0);
    /* Satu perjumpaan = satu bilangan dalam satu kategori, walaupun unit merekodkan tarikh berbeza. */
    const kiraJumpa = s => new Set(s.flatMap(u => u.p.map(x => u.kat + x.b))).size;
    $('#fakta').innerHTML = semua.j ? [[nom(semua.h), 'tanda hadir'], [nom(semua.j - semua.h), 'tidak hadir'], [data.length, 'unit'], [kiraJumpa(data), 'perjumpaan direkod']].map(([a, b]) => `<span><b>${a}</b>${b}</span>`).join('') : '';
    $('#lencana').textContent = fmt(semua.v);
    $$('#modHero button').forEach(b => b.setAttribute('aria-pressed', b.dataset.mod === st.mod));
    $('#tajukHero').textContent = banding ? 'Banding kategori mengikut bulan' : namaKat(st.hero) + ' mengikut bulan';
    $('#bukaAnalisis').dataset.kat = st.hero;
    const ch = $('#cartaHero'); ch.style.setProperty('--k', `var(--${st.hero})`);
    $('#legenda').innerHTML = !data.length ? '' : banding ? ['SEMUA', ...KAT].map(k => `<li style="--k:var(--${k})">${esc(namaKat(k))}</li>`).join('') : st.hero === 'SEMUA' ? '' : '<li class="rujukan">Purata semua unit</li>';
    if (banding) cartaBanding(ch); else carta(ch, r, { banding: st.hero === 'SEMUA' ? null : semua, klik: i => laciBulan(i, st.hero) });

    /* Kedudukan unit */
    const u = skop.map(x => ({ ...x, v: ringkas([x]).v })).filter(x => x.v != null).sort((a, b) => b.v - a.v).map((x, i) => ({ ...x, no: i + 1 }));
    $$('#arahUnit button').forEach(b => b.setAttribute('aria-pressed', b.dataset.arah === st.arah));
    const senarai = (st.arah === 'atas' ? u : [...u].reverse()).slice(0, 8), kd = $('#kedudukan');
    const isiKd = senarai.map(x => `<li data-f="${esc(x.kat + x.gid)}" style="--k:var(--${x.kat})"><button type="button" data-pilih="${esc(x.kat + x.gid)}" data-k="${x.kat}"><small>${x.no}</small><span>${esc(x.nama)}</span><b>${fmt(x.v)}</b><i class="palang" aria-hidden="true"><i style="--p:${x.v.toFixed(1)}%"></i></i></button></li>`).join('') || `<li class="kosong">${memuat ? 'Sedang membaca rekod…' : 'Tiada rekod unit.'}</li>`;
    if (kd._isi !== isiKd) { kd._isi = isiKd; Gerak.luncur(kd, () => { kd.innerHTML = isiKd; }); }

    /* Sorotan */
    const ada = r.bulan.map((b, i) => ({ ...b, i })).filter(b => b.v != null), kini = ada.at(-1), lepas = ada.at(-2);
    const tinggi = ada.length && ada.reduce((a, b) => b.v > a.v ? b : a), rendah = ada.length && ada.reduce((a, b) => b.v < a.v ? b : a);
    const kad = !ada.length ? [] : [
      ['Bulan tertinggi', BULAN_PENUH[tinggi.i], fmt(tinggi.v), `data-bulan="${tinggi.i}"`],
      ['Bulan terendah', BULAN_PENUH[rendah.i], fmt(rendah.v), `data-bulan="${rendah.i}"`],
      ...(lepas ? [['Perubahan terkini', `${BULAN[lepas.i]} ke ${BULAN[kini.i]}`, `${kini.v < lepas.v ? '−' : '+'}${Math.abs(kini.v - lepas.v).toFixed(1)} mata`, `data-bulan="${kini.i}"`]] : []),
      ['Perjumpaan direkod', 'Lihat takwim', `${kiraJumpa(skop)} kali`, 'data-pergi="#takwim"'],
    ];
    const isi = kad.map(([a, b, c, d]) => `<div><dt>${a}</dt><dd><button type="button" ${d}>${esc(b)} <span>${c}</span></button></dd></div>`).join('');
    const angka = $('#angka');
    if (angka._isi !== isi) { angka._isi = isi; angka.innerHTML = isi; Gerak.masuk($$('button', angka), { jarak: 60, y: 8, ms: 380 }); }
    $$('.jubin [data-peratus]').forEach(e => { const v = ringkas(unitKat(e.dataset.peratus)).v; if (v == null) e.textContent = ''; else Gerak.nombor(e, v, fmt); });
  }

  /* ---------- Panel butiran ---------- */
  const laci = $('#laci');
  let laciSenarai = [], laciKe = 0;
  const jumlahkan = b => { const h = b.reduce((a, x) => a + x.h, 0), j = b.reduce((a, x) => a + x.j, 0); return { h, j, v: pc(h, j) }; };
  /* Setiap butiran: { tajuk, sub, baris: [{ nama, h, j, kat, kunci }] } */
  function bukaLaci(senarai, ke) {
    if (ke < 0 || !senarai[ke]) return;
    laciSenarai = senarai; laciKe = ke;
    if (!laci.open) { $('#laciNilai')._n = 0; laci.showModal(); if (!Gerak.tenang()) laci.animate([{ transform: 'translateX(100%)' }, { transform: 'none' }], { duration: 380, easing: Gerak.LENGKUNG }); }
    lukisLaci(0);
  }
  function lukisLaci(arah) {
    const x = laciSenarai[laciKe], t = jumlahkan(x.baris), kat = KAT.filter(k => x.baris.some(b => b.kat === k));
    $('#laciTajuk').textContent = x.tajuk; $('#laciSub').textContent = x.sub;
    Gerak.nombor($('#laciNilai'), t.v, fmt);
    $('#laciKira').textContent = t.j ? `${t.h.toLocaleString('ms-MY')} hadir, ${(t.j - t.h).toLocaleString('ms-MY')} tidak hadir` : 'Belum ada rekod kehadiran';
    $('#laciLepas').disabled = !laciKe; $('#laciDepan').disabled = laciKe === laciSenarai.length - 1;
    const bar = (n, y, z = '') => `<span>${esc(n)}</span><b>${fmt(y.v)}</b><div class="palang"><i style="--p:${(y.v || 0).toFixed(1)}%"></i></div><small>${y.h} / ${y.j}${z}</small>`;
    const baris = x.baris.map(b => ({ ...b, v: pc(b.h, b.j) })).sort((a, b) => x.ikutMasa ? 0 : b.v - a.v);
    const isi = $('#laciIsi');
    isi.innerHTML = (kat.length > 1 ? `<h3>Mengikut kategori</h3><ul>${kat.map(k => `<li class="barisLaci" style="--k:var(--${k})">${bar(CONFIG.kehadiran[k].nama, jumlahkan(x.baris.filter(b => b.kat === k)))}</li>`).join('')}</ul>` : '')
      + `<h3>${x.ikutMasa ? 'Setiap perjumpaan' : 'Kedudukan unit'}</h3><ol>${baris.map(b => `<li style="--k:var(--${b.kat})">${b.kunci ? `<button type="button" class="barisLaci" data-pilih="${esc(b.kunci)}" data-k="${b.kat}">${bar(b.nama, b)}</button>` : `<div class="barisLaci">${bar(b.nama, b)}</div>`}</li>`).join('')}</ol>`;
    isi.scrollTop = 0;
    if (!Gerak.tenang()) {
      $$('.palang i', isi).slice(0, 30).forEach((e, i) => e.animate([{ transform: 'scaleX(0)' }, { transform: 'none' }], { duration: 600, delay: 80 + i * 25, easing: Gerak.LENGKUNG, fill: 'backwards' }));
      if (arah) [$('#laciKepala'), isi].forEach(e => e.animate([{ opacity: 0, transform: `translateX(${arah * 24}px)` }, { opacity: 1, transform: 'none' }], { duration: 280, easing: Gerak.LENGKUNG }));
    }
  }
  const laciGerak = n => { if (!laciSenarai[laciKe + n]) return; laciKe += n; lukisLaci(n); };
  function tutupLaci() {
    if (!laci.open || laci._tutup) return;
    if (Gerak.tenang()) return laci.close();
    laci._tutup = true;
    const a = laci.animate([{ transform: 'none' }, { transform: 'translateX(100%)' }], { duration: 220, easing: 'ease-in', fill: 'forwards' });
    const siap = () => { if (!laci._tutup) return; laci._tutup = false; laci.close(); a.cancel(); };
    a.onfinish = siap; setTimeout(siap, 400);
  }
  $('#laciTutup').addEventListener('click', tutupLaci);
  $('#laciLepas').addEventListener('click', () => laciGerak(-1));
  $('#laciDepan').addEventListener('click', () => laciGerak(1));
  laci.addEventListener('cancel', e => { e.preventDefault(); tutupLaci(); });
  laci.addEventListener('click', e => { if (e.target === laci) tutupLaci(); });
  for (const n of ['wheel', 'touchmove']) laci.addEventListener(n, e => { if (!e.target.closest('#laciIsi')) e.preventDefault(); }, { passive: false });
  laci.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') laciGerak(-1); if (e.key === 'ArrowRight') laciGerak(1); });

  const tarikhPendek = iso => `${tkh(iso).getDate()} ${BULAN[tkh(iso).getMonth()]}`;
  function laciBulan(i, kat, unit = null) {
    const skop = unit ? [unit] : unitKat(kat), r = ringkas(skop);
    const bulan = r.bulan.map((b, m) => m).filter(m => r.bulan[m].v != null);
    bukaLaci(bulan.map(m => ({
      tajuk: `${BULAN_PENUH[m]} ${CONFIG.tahun}`, sub: unit ? unit.nama : namaKat(kat), ikutMasa: !!unit,
      baris: unit ? unit.p.filter(x => x.iso && +x.iso.slice(5, 7) - 1 === m).map(x => ({ nama: `${x.b === 0 ? 'Mesyuarat Agung' : 'Bil ' + x.b}, ${tarikhPendek(x.iso)}`, h: x.hadir, j: x.jumlah, kat: unit.kat }))
        : skop.map(u => ({ u, b: ringkas([u]).bulan[m] })).filter(x => x.b.j).map(({ u, b }) => ({ nama: u.nama, h: b.h, j: b.j, kat: u.kat, kunci: u.kat + u.gid })),
    })), bulan.indexOf(i));
  }
  /* Rekod semua unit yang sepadan dengan satu tarikh takwim, berdasarkan kategori dan bilangan perjumpaan. */
  const barisTakwim = (k, tapis) => data.flatMap(u => !(u.kat in k) || (tapis !== 'SEMUA' && u.kat !== tapis) ? [] : u.p.filter(x => x.b === k[u.kat]).map(x => ({ nama: u.nama, h: x.hadir, j: x.jumlah, kat: u.kat, kunci: u.kat + u.gid })));
  function laciTakwim(d) {
    const s = CONFIG.takwim.map(([iso, k, nota]) => ({ iso, k, nota, baris: barisTakwim(k, st.takwim) })).filter(x => x.baris.length);
    bukaLaci(s.map(x => ({ tajuk: `${HARI[tkh(x.iso).getDay()]}, ${tkh(x.iso).getDate()} ${BULAN_PENUH[tkh(x.iso).getMonth()]}`, sub: x.nota || Object.entries(x.k).map(([a, b]) => `${CONFIG.kehadiran[a].nama} Bil ${b}`).join(', '), baris: x.baris })), s.findIndex(x => x.iso === d));
  }

  /* ---------- Button ---------- */
  const selamat = Pautan.selamat;
  function lukisButang() {
    for (const [bahagian, el] of [['Utama', $('#gridUtama')], ['Aktiviti', $('#gridAktiviti')]]) {
      el.innerHTML = CONFIG.butang.filter(b => b.bahagian === bahagian).map(b => {
        const isi = `<i>${ikon(b.ikon)}</i><span>${esc(b.tajuk)}</span>`;
        if (b.kehadiran) return `<a class="jubin hadir" href="#kehadiran" data-kat="${b.kehadiran}" style="--k:var(--${b.kehadiran})">${isi}<strong data-peratus="${b.kehadiran}"></strong><small>Peratus setiap bulan</small></a>`;
        if (!b.pautan || !selamat(b.pautan)) return `<button type="button" class="jubin tiada${b.utama ? ' emas' : ''}" data-tajuk="${esc(b.tajuk)}">${isi}<small>Menunggu pautan</small></button>`;
        const dalam = b.pautan[0] === '#', luar = /^https?:/i.test(b.pautan);
        return `<a class="jubin${b.utama ? ' emas' : ''}" href="${esc(b.pautan)}"${luar ? ' target="_blank" rel="noopener"' : ''}>${isi}<em>${ikon(dalam ? 'bawah' : 'luar')}</em></a>`;
      }).join('');
    }
  }
  let masaMakluman;
  function maklum(t) {
    const m = $('#makluman'); m.textContent = t; m.classList.add('ada');
    clearTimeout(masaMakluman); masaMakluman = setTimeout(() => m.classList.remove('ada'), 3500);
  }

  /* Pautan dari Google Sheet: lajur A Bahagian, B Tajuk, C Pautan. Tajuk sama = ganti pautan; tajuk baharu = button baharu. */
  function gabungPautan(baris) {
    const kunci = s => s.toLowerCase().replace(/[^a-z0-9]+/g, '');
    for (const [bahagian, tajuk, pautan] of baris) {
      if (!tajuk || !pautan || !/^https?:\/\//i.test(pautan)) continue;
      const ada = CONFIG.butang.find(b => kunci(b.tajuk) === kunci(tajuk));
      if (ada) { if (!ada.kehadiran) ada.pautan = pautan; }
      else CONFIG.butang.push({ bahagian: /aktiviti/i.test(bahagian) ? 'Aktiviti' : 'Utama', tajuk, ikon: 'pautan', pautan });
    }
  }
  const gunaPautan = rekod => { CONFIG.butang = Pautan.gabung(rekod).filter(b => !b.sembunyi); };
  async function muatPautan() {
    if (CONFIG.api) {
      try {
        const lama = JSON.stringify(Pautan.cache()), baru = await Pautan.ambil();
        if (JSON.stringify(baru) !== lama) { gunaPautan(baru); lukisButang(); lukisHero(); }
      } catch { maklum('Senarai pautan terkini tidak dapat dibaca. Pautan terakhir digunakan.'); }
    }
    if (!CONFIG.sheetPautan) return;
    try {
      const t = await bacaSheet(CONFIG.sheetPautan, { headers: 1, tq: 'select A,B,C' });
      gabungPautan(t.rows.map(r => [0, 1, 2].map(i => String((r.c[i] && r.c[i].v) ?? '').trim())));
      lukisButang(); lukisHero();
    } catch { maklum('Senarai pautan tidak dapat dibaca. Pautan asal digunakan.'); }
  }

  /* ---------- Analisis kehadiran ---------- */
  const tab = [['SEMUA', 'Semua'], ...KAT.map(k => [k, CONFIG.kehadiran[k].nama])];
  $('#tab').innerHTML = tab.map(([k, n]) => `<button type="button" data-kat="${k}" style="--k:var(--${k})">${esc(n)}</button>`).join('');

  let senaraiJumpa = [];
  function lukisKehadiran() {
    const senarai = unitKat(st.kat);
    const unit = st.unit && senarai.find(u => u.kat + u.gid === st.unit);
    const skop = unit ? [unit] : senarai, r = ringkas(skop);
    const nama = unit ? unit.nama : st.kat === 'SEMUA' ? 'Semua unit kokurikulum' : CONFIG.kehadiran[st.kat].nama;
    $$('#tab button').forEach(b => b.setAttribute('aria-pressed', b.dataset.kat === st.kat));
    $('#skop').textContent = nama;
    Gerak.nombor($('#skopNilai'), r.v, fmt);
    $('#kembali').hidden = !unit;
    const kat = unit ? unit.kat : st.kat, sheet = $('#bukaSheet');
    sheet.hidden = kat === 'SEMUA';
    if (kat !== 'SEMUA') sheet.href = `https://docs.google.com/spreadsheets/d/${CONFIG.kehadiran[kat].sheet}/edit${unit ? '#gid=' + unit.gid : ''}`;
    $('#petunjuk2').hidden = kat === 'SEMUA' || !data.length;
    $('#kehadiran .analisis').style.setProperty('--k', `var(--${kat})`);
    carta($('#cartaUtama'), r, { banding: kat === 'SEMUA' ? null : ringkas(data), klik: i => laciBulan(i, st.kat, unit) });

    /* Senarai perjumpaan */
    const kump = new Map();
    for (const u of skop) for (const x of u.p) {
      const k = st.kat === 'SEMUA' && !unit ? (x.iso || 'tiada') : x.b;
      const g = kump.get(k) || { b: x.b, tarikh: new Set(), h: 0, j: 0, baris: [] };
      g.baris.push({ nama: u.nama, h: x.hadir, j: x.jumlah, kat: u.kat, kunci: u.kat + u.gid });
      g.h += x.hadir; g.j += x.jumlah; if (x.iso) g.tarikh.add(x.iso);
      kump.set(k, g);
    }
    const semua = st.kat === 'SEMUA' && !unit;
    const tulisTarikh = g => {
      const t = [...g.tarikh].sort();
      if (!t.length) return 'Tarikh tiada';
      const f = d => `${tkh(d).getDate()} ${BULAN[tkh(d).getMonth()]}`;
      return t.length === 1 ? f(t[0]) : `${f(t[0])} – ${f(t.at(-1))}`;
    };
    const jumpa = [...kump.entries()].sort((a, b) => semua ? String(a[0]).localeCompare(String(b[0])) : a[0] - b[0]).map(([, g]) => g);
    const tajukJumpa = g => semua ? tulisTarikh(g) : g.b === 0 ? 'Mesy. Agung' : 'Bil ' + g.b;
    senaraiJumpa = jumpa.map(g => ({ tajuk: semua ? tulisTarikh(g) : g.b === 0 ? 'Mesyuarat Agung' : 'Perjumpaan Bil ' + g.b, sub: semua ? nama : `${nama}, ${tulisTarikh(g)}`, baris: g.baris }));
    const isiJumpa = jumpa.map((g, i) => {
      const v = pc(g.h, g.j), isi = `<span>${tajukJumpa(g)}</span><small>${semua ? '' : tulisTarikh(g)}</small><div class="palang"><i style="--p:${v.toFixed(1)}%"></i></div><b>${fmt(v)}</b>`;
      return `<li>${unit ? `<div>${isi}</div>` : `<button type="button" data-jumpa="${i}">${isi}</button>`}</li>`;
    }).join('') || '<li class="kosong">Tiada perjumpaan direkodkan.</li>';
    const pj = $('#perjumpaan');
    if (pj._isi !== isiJumpa) {
      pj._isi = isiJumpa; pj.innerHTML = isiJumpa; pj.scrollTop = 0;
      if (!Gerak.tenang()) $$('.palang i', pj).slice(0, 14).forEach((e, i) => e.animate([{ transform: 'scaleX(0)' }, { transform: 'none' }], { duration: 600, delay: i * 30, easing: Gerak.LENGKUNG, fill: 'backwards' }));
    }

    /* Jadual unit x bulan */
    const akhir = Math.max(0, ...data.flatMap(u => u.p.filter(x => x.iso).map(x => +x.iso.slice(5, 7))));
    const lajur = Array.from({ length: akhir }, (_, i) => i).filter(i => senarai.some(u => ringkas([u]).bulan[i].v != null));
    const baris = senarai.map(u => ({ u, r: ringkas([u]), murid: Math.max(0, ...u.p.map(x => x.jumlah)) }));
    if (/^\d+$/.test(st.susun) && !lajur.includes(+st.susun)) st.susun = 'nama';
    const nilai = x => st.susun === 'murid' ? x.murid : st.susun === 'purata' ? x.r.v : x.r.bulan[+st.susun].v;
    if (st.susun !== 'nama') baris.sort((a, b) => { const p = nilai(a), q = nilai(b); return p == null ? 1 : q == null ? -1 : (st.turun ? q - p : p - q); });
    const kepala = (k, t) => `<th scope="col"${st.susun === k ? ` aria-sort="${k === 'nama' ? 'other' : st.turun ? 'descending' : 'ascending'}"` : ''}><button type="button" data-susun="${k}">${t}</button></th>`;
    const sel = (b, i) => {
      const v = b.v;
      if (v == null) return '<td class="nil">–</td>';
      const t = Math.max(0, Math.min(1, (v - 70) / 30));
      return `<td class="haba${t > .66 ? ' pekat' : ''}" style="--t:${(t * 100).toFixed(0)}%" data-petua="${BULAN_PENUH[i]}: ${b.h} hadir daripada ${b.j} rekod">${v.toFixed(1)}</td>`;
    };
    const rk = ringkas(senarai);
    const jd = $('#jadual'), fokus = jd.contains(document.activeElement) ? document.activeElement.dataset : null;
    Gerak.luncur(jd, () => { jd.innerHTML = `<thead><tr>${kepala('nama', 'Unit')}${kepala('murid', 'Murid')}${lajur.map(i => kepala(String(i), BULAN[i])).join('')}${kepala('purata', 'Purata')}</tr></thead>
      <tbody>${baris.map(({ u, r, murid }) => `<tr data-f="${esc(u.kat + u.gid)}"${unit === u ? ' class="pilih"' : ''}><th scope="row"><button type="button" data-unit="${esc(u.kat + u.gid)}">${esc(u.nama)}</button></th><td>${murid}</td>${lajur.map(i => sel(r.bulan[i], i)).join('')}<td class="purata">${fmt(r.v)}</td></tr>`).join('')}</tbody>
      <tfoot><tr><th scope="row">Keseluruhan</th><td></td>${lajur.map(i => `<td>${rk.bulan[i].v == null ? '–' : rk.bulan[i].v.toFixed(1)}</td>`).join('')}<td class="purata">${fmt(rk.v)}</td></tr></tfoot>`; });
    if (fokus?.susun) $(`[data-susun="${fokus.susun}"]`, jd)?.focus(); else if (fokus?.unit) $$('[data-unit]', jd).find(b => b.dataset.unit === fokus.unit)?.focus({ preventScroll: true });
    const n = $('#nota');
    n.textContent = 'Peratus = jumlah tanda hadir ÷ jumlah murid berdaftar bagi semua perjumpaan pada bulan itu. Tarikh diambil daripada helaian kehadiran; jika tiada, takwim sekolah digunakan.'
      + (r.tanpaTarikh ? ` ${r.tanpaTarikh} perjumpaan tanpa tarikh dikira dalam purata sahaja.` : '');
  }

  function pilihKat(kat, unit = null) { st.kat = kat; st.unit = unit; lukisKehadiran(); }

  function csv() {
    const baris = [['Kategori', 'Unit', 'Murid', ...BULAN, 'Purata']];
    for (const u of unitKat(st.kat)) {
      const r = ringkas([u]);
      baris.push([CONFIG.kehadiran[u.kat].nama, u.nama, Math.max(0, ...u.p.map(x => x.jumlah)), ...r.bulan.map(b => b.v == null ? '' : b.v.toFixed(1)), r.v == null ? '' : r.v.toFixed(1)]);
    }
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob(['\ufeff' + baris.map(b => b.map(x => `"${String(x).replace(/"/g, '""')}"`).join(',')).join('\r\n')], { type: 'text/csv' }));
    a.download = `peratus-kehadiran-${CONFIG.tahun}-${st.kat.toLowerCase()}.csv`;
    a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }

  /* ---------- Takwim ---------- */
  function lukisTakwim() {
    const kini = new Date(); kini.setHours(0, 0, 0, 0);
    const seterusnya = CONFIG.takwim.find(([d]) => tkh(d) >= kini);
    const bulan = [...new Set(CONFIG.takwim.map(([d]) => +d.slice(5, 7) - 1))];
    $$('#tapisTakwim button').forEach(b => b.setAttribute('aria-pressed', b.dataset.kat === st.takwim));
    const kal = $('#kalendar'), ada = ([, k]) => st.takwim === 'SEMUA' || st.takwim in k;
    const isi = bulan.map(m => {
      const s = CONFIG.takwim.filter(t => +t[0].slice(5, 7) - 1 === m && ada(t));
      return !s.length ? '' : `<section data-f="b${m}"><h3>${BULAN_PENUH[m]}</h3><ol>${s.map(t => {
        const [d, k, nota] = t, dt = tkh(d), agung = Object.values(k).every(b => b === 0), v = jumlahkan(barisTakwim(k, st.takwim)).v;
        const dalam = `<time datetime="${d}"><b>${dt.getDate()}</b>${HARI[dt.getDay()]}</time><span>${agung ? '' : Object.entries(k).filter(([a]) => st.takwim === 'SEMUA' || a === st.takwim).map(([a, b]) => `<span class="kat" style="--k:var(--${a})">${esc(CONFIG.kehadiran[a].nama)} <em>Bil ${b}</em></span>`).join('')}${nota ? `<small>${esc(nota)}</small>` : ''}</span>`;
        return `<li class="${t === seterusnya ? 'kini' : ''}">${v == null ? `<div>${dalam}</div>` : `<button type="button" data-tarikh="${d}">${dalam}<strong>${fmt(v)}</strong></button>`}</li>`;
      }).join('')}</ol></section>`;
    }).join('');
    if (kal._isi !== isi) { const mula = !kal._isi; kal._isi = isi; const f = () => { kal.innerHTML = isi; }; mula ? f() : Gerak.luncur(kal, f); }
    lukisGarisMasa();
    const el = $('#seterusnya');
    if (seterusnya) {
      const d = tkh(seterusnya[0]);
      el.textContent = `Perjumpaan seterusnya: ${HARI[d.getDay()]}, ${d.getDate()} ${BULAN_PENUH[d.getMonth()]}`;
    } else el.textContent = `Semua ${CONFIG.takwim.length} tarikh perjumpaan ${CONFIG.tahun} telah selesai`;
  }

  /* Garis masa: satu baris bagi setiap kategori, satu titik bagi setiap perjumpaan dalam takwim. */
  function lukisGarisMasa() {
    const el = $('#garisMasa'), bulan = Math.max(...CONFIG.takwim.map(([d]) => +d.slice(5, 7))), th = CONFIG.tahun;
    const mula = new Date(th, 0, 1), julat = new Date(th, bulan, 1) - mula, kedudukan = d => ((d - mula) / julat * 100).toFixed(2) + '%';
    const garis = Array.from({ length: bulan }, (_, i) => `<i class="absolute inset-y-0 border-l border-garis" style="left:${kedudukan(new Date(th, i, 1))}"></i>`).join('');
    let belum = false;
    const baris = KAT.filter(k => st.takwim === 'SEMUA' || st.takwim === k).map(k => `<div class="flex items-center max-sm:block" style="--k:var(--${k})">
      <span class="kat w-44 shrink-0 font-medium max-sm:text-sm">${esc(CONFIG.kehadiran[k].nama)}</span>
      <div class="relative h-11 flex-1 max-sm:h-9"><i class="absolute inset-x-0 top-1/2 border-t border-garis"></i>${garis}${CONFIG.takwim.filter(([, x]) => k in x).map(([d, x, nota]) => {
        const v = jumlahkan(barisTakwim({ [k]: x[k] }, k)).v, dt = tkh(d), nama = x[k] === 0 ? nota || 'Mesyuarat Agung' : `${CONFIG.kehadiran[k].nama} Bil ${x[k]}`, bila = `${dt.getDate()} ${BULAN_PENUH[dt.getMonth()]}`;
        if (v == null) belum = true;
        return `<button type="button" class="titik${v == null ? ' belum' : ''}" style="left:${kedudukan(dt)}" ${v == null ? '' : `data-tarikh="${d}" `}data-besar="${bila}" data-kecil="${esc(nama)}${v == null ? ', belum ada rekod' : ', ' + fmt(v)}" aria-label="${bila}, ${esc(nama)}${v == null ? '' : ', ' + fmt(v)}"></button>`;
      }).join('')}</div></div>`).join('');
    const isi = `${baris}<div class="flex text-[13px] text-ink2"><span class="w-44 shrink-0 max-sm:hidden"></span><div class="relative h-5 flex-1">${Array.from({ length: bulan }, (_, i) => `<span class="absolute pl-1.5 max-sm:pl-0.5 max-sm:text-xs" style="left:${kedudukan(new Date(th, i, 1))}">${BULAN[i]}</span>`).join('')}</div></div>${belum ? '<p class="mt-3 text-sm text-ink2">Bulatan kosong bermaksud belum ada rekod kehadiran.</p>' : ''}`;
    if (el._isi === isi) return;
    el._isi = isi; el.innerHTML = isi;
    if (el._nampak) hidupkanTitik(el);
  }
  const hidupkanTitik = el => {
    el._nampak = true;
    if (!Gerak.tenang()) $$('.titik', el).forEach(t => t.animate([{ opacity: 0, transform: 'scale(0)' }, { opacity: 1, transform: 'none' }], { duration: 360, delay: parseFloat(t.style.left) * 7, easing: 'cubic-bezier(.3,1.4,.6,1)', fill: 'backwards' }));
  };
  for (const [masuk, keluar] of [['pointerover', 'pointerout'], ['focusin', 'focusout']]) {
    $('#garisMasa').addEventListener(masuk, e => { const t = e.target.closest('.titik'); if (t) petua(t, t.dataset.besar, t.dataset.kecil); });
    $('#garisMasa').addEventListener(keluar, tutupPetua);
  }
  Gerak.nampak($('#garisMasa'), hidupkanTitik);

  /* ---------- Carian ---------- */
  const cari = $('#cari'), hasil = $('#hasil');
  const tanda = (t, q) => { const i = t.toLowerCase().indexOf(q); return i < 0 ? esc(t) : `${esc(t.slice(0, i))}<mark>${esc(t.slice(i, i + q.length))}</mark>${esc(t.slice(i + q.length))}`; };
  function lukisCarian() {
    const q = cari.value.trim().toLowerCase();
    hasil.hidden = !q;
    if (!q) return;
    const b = CONFIG.butang.map((x, i) => ({ x, i })).filter(({ x }) => x.tajuk.toLowerCase().includes(q));
    const u = data.filter(x => x.nama.toLowerCase().includes(q));
    hasil.innerHTML = [
      ...b.map(({ x, i }) => `<li><button type="button" data-b="${i}">${ikon(x.ikon)}<span>${tanda(x.tajuk, q)}</span></button></li>`),
      ...u.map(x => `<li><button type="button" data-u="${esc(x.kat + x.gid)}" data-k="${x.kat}">${ikon('laporan')}<span>${tanda(x.nama, q)}</span><b>${fmt(ringkas([x]).v)}</b></button></li>`),
    ].slice(0, 9).join('') || '<li class="kosong">Tiada padanan. Cuba nama unit atau tajuk button.</li>';
  }
  cari.addEventListener('input', lukisCarian);
  cari.addEventListener('focus', lukisCarian);
  addEventListener('keydown', e => {
    if (!laci.open && ((e.key === '/' && !/INPUT|TEXTAREA/.test(document.activeElement.tagName)) || (e.key.toLowerCase() === 'k' && (e.ctrlKey || e.metaKey)))) { e.preventDefault(); cari.focus(); }
    if (e.key === 'Escape') { hasil.hidden = true; tutupPetua(); }
    if (e.key === 'Enter' && document.activeElement === cari) $('button', hasil)?.click();
    if (/^Arrow(Up|Down)$/.test(e.key) && !hasil.hidden && document.activeElement.closest('.carian')) {
      const s = [cari, ...$$('button', hasil)], n = s.indexOf(document.activeElement) + (e.key === 'ArrowDown' ? 1 : -1);
      e.preventDefault(); s[Math.max(0, Math.min(s.length - 1, n))].focus();
    }
  });
  hasil.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    hasil.hidden = true; cari.value = '';
    if (b.dataset.u) { pilihKat(b.dataset.k, b.dataset.u); pergi('#kehadiran'); return; }
    const x = CONFIG.butang[+b.dataset.b];
    if (x.kehadiran) { pilihKat(x.kehadiran); pergi('#kehadiran'); }
    else if (!x.pautan || !selamat(x.pautan)) maklum(`Pautan "${x.tajuk}" belum dimasukkan.`);
    else if (x.pautan[0] === '#') pergi(x.pautan);
    else if (!/^https?:/i.test(x.pautan)) location.href = x.pautan;
    else window.open(x.pautan, '_blank', 'noopener');
  });

  /* ---------- Acara ---------- */
  const pergi = id => $(id)?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  document.addEventListener('click', e => {
    if (!e.target.closest('.carian')) hasil.hidden = true;
    const k = e.target.closest('[data-hero]'); if (k) { st.hero = k.dataset.hero; st.mod = 'bulan'; lukisHero(); }
    const md = e.target.closest('[data-mod]'); if (md && st.mod !== md.dataset.mod) { st.mod = md.dataset.mod; lukisHero(); }
    const ar = e.target.closest('[data-arah]'); if (ar) { st.arah = ar.dataset.arah; lukisHero(); }
    const pg = e.target.closest('[data-pergi]'); if (pg) pergi(pg.dataset.pergi);
    const m = e.target.closest('[data-bulan]'); if (m) laciBulan(+m.dataset.bulan, st.hero);
    const p = e.target.closest('[data-pilih]'); if (p) { tutupLaci(); pilihKat(p.dataset.k, p.dataset.pilih); pergi('#kehadiran'); }
    const j = e.target.closest('[data-jumpa]'); if (j) bukaLaci(senaraiJumpa, +j.dataset.jumpa);
    const d = e.target.closest('[data-tarikh]'); if (d) laciTakwim(d.dataset.tarikh);
    const h = e.target.closest('.hadir'); if (h) { e.preventDefault(); pilihKat(h.dataset.kat); pergi('#kehadiran'); }
    const t = e.target.closest('.tiada'); if (t) maklum(`Pautan "${t.dataset.tajuk}" belum dimasukkan.`);
  });
  $('#tab').addEventListener('click', e => { const b = e.target.closest('button'); if (b) pilihKat(b.dataset.kat); });
  $('#jadual').addEventListener('click', e => {
    const s = e.target.closest('[data-susun]');
    if (s) { const k = s.dataset.susun; if (st.susun === k) st.turun = !st.turun; else { st.susun = k; st.turun = true; } lukisKehadiran(); return; }
    const b = e.target.closest('[data-unit]'); if (!b) return;
    st.unit = st.unit === b.dataset.unit ? null : b.dataset.unit;
    lukisKehadiran(); pergi('#kehadiran');
  });
  $('#kembali').addEventListener('click', () => pilihKat(st.kat));
  /* Silang baris dan lajur dalam jadual */
  let lajurSorot = [];
  const buangSorot = () => { lajurSorot.forEach(c => c.classList.remove('sorot')); lajurSorot = []; };
  $('#jadual').addEventListener('pointerover', e => {
    const c = e.target.closest('td,th'); buangSorot(); if (!c) return;
    lajurSorot = [...$('#jadual').rows].map(r => r.cells[c.cellIndex]).filter(Boolean); lajurSorot.forEach(x => x.classList.add('sorot'));
    if (c.dataset.petua) petua(c, c.textContent + '%', c.dataset.petua); else tutupPetua();
  });
  $('#jadual').addEventListener('pointerleave', () => { buangSorot(); tutupPetua(); });
  $('#tapisTakwim').innerHTML = tab.map(([k, n]) => `<button type="button" data-kat="${k}" style="--k:var(--${k})">${esc(n)}</button>`).join('');
  $('#tapisTakwim').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { st.takwim = b.dataset.kat; lukisTakwim(); } });
  $('#csv').addEventListener('click', csv);
  $('#cetak').addEventListener('click', () => print());
  $$('[data-segar]').forEach(b => b.addEventListener('click', muat));
  $('#cubaLagi').addEventListener('click', muat);

  const nav = $$('.menu a[href^="#"]');
  const pantau = new IntersectionObserver(es => es.forEach(x => {
    if (x.isIntersecting) nav.forEach(a => a.toggleAttribute('aria-current', a.hash === '#' + x.target.id));
  }), { rootMargin: '-16% 0px -83% 0px' });
  $$('main > section[id]').forEach(s => pantau.observe(s));

  function lukisSemua() { lukisHero(); lukisKehadiran(); lukisTakwim(); }
  let lebarLama = 0, jamSaiz;
  const utama = $('main');
  new ResizeObserver(() => {
    if (Math.abs(utama.clientWidth - lebarLama) < 2) return;
    clearTimeout(jamSaiz); jamSaiz = setTimeout(() => { lebarLama = utama.clientWidth; lukisSemua(); }, lebarLama ? 140 : 0);
  }).observe(utama);

  const kiniD = new Date(); $('#hariIni').textContent = `${HARI[kiniD.getDay()]}, ${kiniD.getDate()} ${BULAN_PENUH[kiniD.getMonth()]} ${kiniD.getFullYear()}`;
  $$('[data-sekolah]').forEach(e => { e.textContent = CONFIG.sekolah; });
  $$('[data-tajuk]').forEach(e => { e.textContent = CONFIG.tajuk; });
  $$('[data-tahun]').forEach(e => { e.textContent = CONFIG.tahun; });
  gunaPautan(Pautan.cache()); lukisButang(); lukisSemua(); muatPautan(); muat();

  Gerak.penanda($('.menu'));
  Gerak.masuk([...$$('.kpi > *'), ...$$('#utama .panel')], { jarak: 55 });
  for (const id of ['#gridUtama', '#gridAktiviti', '#kalendar', '#kehadiran .analisis']) Gerak.nampak($(id), el => Gerak.masuk(el.children));
  Gerak.nampak($('#cartaUtama'), el => { el._v = null; $('#perjumpaan')._isi = null; lukisKehadiran(); });

  /* Untuk ujian */
  window.KOKU = { cariTarikh, kiraUnit, ringkas, gabungPautan, lukisButang, get data() { return data; } };
}
