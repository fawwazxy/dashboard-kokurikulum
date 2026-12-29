'use strict';
/* Animasi kongsi. Kandungan sentiasa ada tanpa animasi: jika pengguna memilih "kurangkan gerakan",
   tab tersembunyi atau halaman sedang dicetak, nilai akhir terus dipaparkan. */
const Gerak = (() => {
  const LENGKUNG = 'cubic-bezier(.2,.8,.2,1)';
  const kurang = matchMedia('(prefers-reduced-motion: reduce)');
  const tenang = () => kurang.matches || document.hidden || !Element.prototype.animate;

  /* Jalankan f(0..1). Nilai akhir dijamin walaupun bingkai animasi terhenti. */
  function jalan(f, ms = 700) {
    if (tenang()) { f(1); return () => {}; }
    const mula = performance.now();
    let tamat = false, id;
    const siap = () => { if (tamat) return; tamat = true; cancelAnimationFrame(id); clearTimeout(jam); aktif.delete(siap); f(1); };
    const jam = setTimeout(siap, ms + 150);
    const langkah = t => {
      if (tamat) return;
      const x = Math.min(1, Math.max(0, (t - mula) / ms));
      if (x >= 1) return siap();
      f(1 - (1 - x) ** 3); id = requestAnimationFrame(langkah);
    };
    aktif.add(siap); f(0); id = requestAnimationFrame(langkah);
    return () => { tamat = true; cancelAnimationFrame(id); clearTimeout(jam); aktif.delete(siap); };
  }
  const aktif = new Set();
  addEventListener('beforeprint', () => { [...aktif].forEach(f => f()); document.getAnimations().forEach(a => { try { a.finish(); } catch { /* animasi berulang */ } }); });

  /* Nombor bergerak dari nilai lama ke nilai baharu. */
  function nombor(el, v, fmt) {
    if (!el) return;
    el._henti?.();
    if (v == null) { el._n = 0; el.textContent = fmt(null); return; }
    const a = el._n ?? 0; el._n = v;
    if (Math.abs(a - v) < .05) { el.textContent = fmt(v); return; }
    el._henti = jalan(x => { el.textContent = fmt(a + (v - a) * x); }, 800);
  }

  /* Pada komputer perlahan, animasi ditamatkan awal supaya kandungan tidak tertahan. */
  const tamatkan = (a, ms) => setTimeout(() => { if (a.playState !== 'finished') a.finish(); }, ms + 250);

  function masuk(els, { jarak = 45, y = 14, ms = 480 } = {}) {
    if (tenang()) return;
    [...els].slice(0, 24).forEach((el, i) => tamatkan(el.animate(
      [{ opacity: 0, transform: `translateY(${y}px)` }, { opacity: 1, transform: 'none' }],
      { duration: ms, delay: i * jarak, easing: LENGKUNG, fill: 'backwards' }), ms + i * jarak));
  }

  /* Panggil f sekali apabila elemen mula kelihatan. */
  function nampak(el, f) {
    if (!el) return;
    const o = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { o.disconnect(); f(el); } });
    o.observe(el);
  }

  /* Elemen dengan data-f meluncur ke kedudukan baharu selepas ubah() dijalankan. */
  function luncur(kotak, ubah) {
    const baca = () => new Map([...kotak.querySelectorAll('[data-f]')].map(e => [e.dataset.f, e]));
    if (tenang()) return ubah();
    const lama = new Map([...baca()].map(([k, e]) => [k, e.getBoundingClientRect()]));
    ubah();
    for (const [k, e] of baca()) {
      const a = lama.get(k), b = e.getBoundingClientRect();
      if (!a) { tamatkan(e.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300, easing: 'ease-out' }), 300); continue; }
      const dx = a.left - b.left, dy = a.top - b.top;
      if (Math.abs(dx) + Math.abs(dy) > 1) e.animate([{ transform: `translate(${dx}px,${dy}px)` }, { transform: 'none' }], { duration: 450, easing: LENGKUNG });
    }
  }

  /* Penanda menu yang meluncur mengikut pautan aktif. */
  function penanda(menu) {
    if (!menu) return;
    const p = document.createElement('i'); p.className = 'penanda'; p.setAttribute('aria-hidden', 'true'); menu.prepend(p);
    const letak = () => {
      const a = menu.querySelector('[aria-current]');
      p.style.opacity = a ? 1 : 0; if (!a) return;
      Object.assign(p.style, { width: a.offsetWidth + 'px', height: a.offsetHeight + 'px', transform: `translate(${a.offsetLeft}px,${a.offsetTop}px)` });
      if (menu.scrollWidth > menu.clientWidth) menu.scrollTo({ left: a.offsetLeft - (menu.clientWidth - a.offsetWidth) / 2, behavior: tenang() ? 'auto' : 'smooth' });
    };
    menu.classList.add('ada'); letak();
    requestAnimationFrame(() => requestAnimationFrame(() => menu.classList.add('hidup')));
    new MutationObserver(letak).observe(menu, { subtree: true, attributeFilter: ['aria-current'] });
    new ResizeObserver(letak).observe(menu);
    document.fonts?.ready.then(letak);
  }

  /* Bar sisi boleh dikecilkan. Pilihan diingat dalam pelayar. */
  const lipat = document.getElementById('lipat'), akar = document.documentElement;
  if (lipat) {
    const kemas = () => { const s = akar.classList.contains('sempit'); lipat.setAttribute('aria-expanded', !s); lipat.setAttribute('aria-label', s ? 'Besarkan menu' : 'Kecilkan menu'); };
    lipat.addEventListener('click', () => { const s = akar.classList.toggle('sempit'); try { localStorage.setItem('koku-sisi', s ? '1' : '0'); } catch { /* tiada simpanan */ } kemas(); });
    kemas();
  }
  /* Tema gelap ialah tema asal. Pilihan diingat dalam pelayar dan dikongsi antara halaman. */
  const tema = document.getElementById('tema');
  if (tema) {
    const kemas = () => { const c = akar.dataset.tema === 'cerah'; tema.setAttribute('aria-label', c ? 'Tukar ke tema gelap' : 'Tukar ke tema cerah'); tema.title = tema.getAttribute('aria-label'); };
    tema.addEventListener('click', () => {
      const c = akar.dataset.tema !== 'cerah';
      if (c) akar.dataset.tema = 'cerah'; else delete akar.dataset.tema;
      try { localStorage.setItem('koku-tema', c ? 'cerah' : 'gelap'); } catch { /* tiada simpanan */ } kemas();
    });
    kemas();
  }
  document.querySelectorAll('.menu a').forEach(a => { a.dataset.nama = a.querySelector('span').textContent; });

  return { tenang, jalan, nombor, masuk, nampak, luncur, penanda, LENGKUNG };
})();
