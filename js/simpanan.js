'use strict';
/* Simpanan rekod. CONFIG.api kosong = mod demo (pelayar ini sahaja). CONFIG.api diisi = Google Sheet melalui Apps Script. */
const Simpanan = (() => {
  const demo = !CONFIG.api, KUNCI = 'koku-demo-';
  let token = null;
  try { token = sessionStorage.getItem('koku-token'); } catch { /* tiada */ }

  async function panggil(isi) {
    let r;
    try { r = await (await fetch(CONFIG.api, { method: 'POST', body: JSON.stringify({ ...isi, token }) })).json(); }
    catch { throw new Error('Tidak dapat menghubungi simpanan. Semak sambungan internet dan cuba lagi.'); }
    if (r.ralat) { const x = new Error(r.ralat); x.kod = r.kod; if (r.kod === 'SESI') keluar(); throw x; }
    return r;
  }
  function keluar() { token = null; try { sessionStorage.removeItem('koku-token'); } catch { /* tiada */ } }

  const ambil = j => { try { return JSON.parse(localStorage.getItem(KUNCI + j)) || []; } catch { return []; } };
  const letak = (j, v) => { try { localStorage.setItem(KUNCI + j, JSON.stringify(v)); } catch { throw new Error('Ruang mod demo penuh. Kurangkan gambar atau padam rekod contoh.'); } };
  const D = {
    async senarai(j) { return ambil(j); },
    async simpan(j, r) {
      const s = ambil(j), i = s.findIndex(x => x.id === r.id);
      const b = { ...r, id: r.id || crypto.randomUUID(), versi: String(+(r.versi || 0) + 1), dikemas: new Date().toISOString() };
      if (i < 0) s.push(b); else s[i] = b;
      letak(j, s); return b;
    },
    async banyak(j, rs) {
      const s = ambil(j), kod = r => (r.nama + '|' + r.kelas).toLowerCase(), ada = new Set(s.map(kod));
      const baru = rs.filter(r => !ada.has(kod(r)) && ada.add(kod(r))).map(r => ({ ...r, id: crypto.randomUUID(), versi: '1', dikemas: new Date().toISOString() }));
      letak(j, s.concat(baru)); return { rekod: baru, langkau: rs.length - baru.length };
    },
    async padam(j, r) { letak(j, ambil(j).filter(x => x.id !== r.id)); },
    async gambar(r, g) { return g.data; },
  };
  const A = {
    async senarai(j) { return (await panggil({ aksi: 'senarai', jenis: j })).rekod; },
    async simpan(j, r) { return (await panggil({ aksi: 'simpan', jenis: j, rekod: r })).rekod; },
    async banyak(j, rs) { return panggil({ aksi: 'banyak', jenis: j, rekod: rs }); },
    async padam(j, r) { await panggil({ aksi: 'padam', jenis: j, id: r.id, versi: r.versi }); },
    async gambar(r, g) { return g.data || (await panggil({ aksi: 'gambar', jenis: 'OPR', id: r.id, fail: g.fail })).data; },
  };
  return {
    demo, ...(demo ? D : A), keluar,
    get sedia() { return demo || !!token; },
    async masuk(pin) { token = (await panggil({ aksi: 'masuk', pin })).token; try { sessionStorage.setItem('koku-token', token); } catch { /* tiada */ } },
  };
})();
