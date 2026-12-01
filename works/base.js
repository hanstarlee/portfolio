(() => {
  'use strict';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  window.SF = { reduce, clamp: (v, a, b) => Math.min(b, Math.max(a, v)) };

  /* page in / out */
  const show = () => requestAnimationFrame(() => document.body.classList.add('ready'));
  if (document.fonts && document.fonts.ready) Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 900))]).then(show); else show();
  addEventListener('pageshow', e => { if (e.persisted) { document.body.classList.remove('leaving'); document.body.classList.add('ready'); } });
  document.querySelectorAll('a[data-nav]').forEach(a => a.addEventListener('click', e => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || reduce) return;
    e.preventDefault(); document.body.classList.add('leaving');
    setTimeout(() => { location.href = a.href; }, 340);
  }));

  /* scroll reveal: texts pop, lines draw — things entering together get a light stagger */
  let batch = [], t = 0;
  const flush = () => {
    batch.sort((a, b) => { const A = a.getBoundingClientRect(), B = b.getBoundingClientRect(); return A.top - B.top || A.left - B.left; });
    batch.forEach((el, i) => { if (!el.style.getPropertyValue('--d')) el.style.setProperty('--d', Math.min(i, 6) * 70 + 'ms'); el.classList.add('in'); el.dispatchEvent(new Event('reveal')); });
    batch = [];
  };
  const io = new IntersectionObserver(es => {
    es.forEach(e => { if (e.isIntersecting) { batch.push(e.target); io.unobserve(e.target); } });
    clearTimeout(t); t = setTimeout(flush, 16);
  }, { rootMargin: '0px 0px -8% 0px' });
  document.querySelectorAll('.rv, .ln, .pop').forEach(el => io.observe(el));
})();
