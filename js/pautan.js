'use strict';
/* Button dashboard = senarai asal dalam config.js + perubahan yang dibuat di halaman "Manage Links".
   Rekod dengan "asal" menggantikan button asal; rekod tanpa "asal" ialah button baharu. */
const Pautan = (() => {
  const ASAS = CONFIG.butang.map(b => ({ ...b })), CACHE = 'koku-pautan', DEMO = 'koku-demo-PAUTAN';
  const selamat = u => /^https?:\/\/[^\s]+$/i.test(u) || /^(?=.)([\w-]+\.html)?(#[\w-]+)?$/.test(u);
  function gabung(rekod) {
    const s = ASAS.map(b => {
      const r = !b.kehadiran && rekod.find(x => x.asal === b.tajuk);
      return r ? { ...b, bahagian: r.bahagian, tajuk: r.tajuk, pautan: r.pautan, sembunyi: r.sembunyi === 'ya', asal: b.tajuk, rekod: r } : { ...b, asal: b.tajuk };
    });
    for (const r of rekod) if (!r.asal) s.push({ bahagian: r.bahagian, tajuk: r.tajuk, pautan: r.pautan, ikon: 'pautan', sembunyi: r.sembunyi === 'ya', asal: '', rekod: r });
    return s;
  }
  const baca = k => { try { const v = JSON.parse(localStorage.getItem(k)); return Array.isArray(v) ? v : []; } catch { return []; } };
  const cache = () => baca(CONFIG.api ? CACHE : DEMO);
  const ingat = rekod => { if (CONFIG.api) try { localStorage.setItem(CACHE, JSON.stringify(rekod)); } catch { /* tiada */ } };
  async function ambil() {
    if (!CONFIG.api) return cache();
    const r = await (await fetch(CONFIG.api)).json();
    if (!Array.isArray(r.pautan)) throw new Error('Senarai pautan tiada');
    ingat(r.pautan); return r.pautan;
  }
  return { selamat, gabung, cache, ingat, ambil };
})();
