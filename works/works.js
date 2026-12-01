(() => {
  'use strict';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

  /* ---------- page in / out ---------- */
  const show = () => requestAnimationFrame(() => document.body.classList.add('ready'));
  if (document.fonts && document.fonts.ready) Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 900))]).then(show); else show();
  addEventListener('pageshow', e => { if (e.persisted) { document.body.classList.remove('leaving'); document.body.classList.add('ready'); } });
  document.querySelectorAll('a[data-nav]').forEach(a => a.addEventListener('click', e => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || reduce) return;
    e.preventDefault(); document.body.classList.add('leaving');
    setTimeout(() => { location.href = a.href; }, 340);
  }));

  /* ---------- scroll reveal (texts pop, lines draw, images open) ---------- */
  const targets = [...document.querySelectorAll('.rv, .ln, .fig')];
  // light stagger for things that come into view together
  let batch = [], flushT = 0;
  const flush = () => { batch.sort((a, b) => a.getBoundingClientRect().top - b.getBoundingClientRect().top || a.getBoundingClientRect().left - b.getBoundingClientRect().left);
                        batch.forEach((el, i) => { el.style.setProperty('--d', Math.min(i, 6) * 70 + 'ms'); el.classList.add('in'); }); batch = []; };
  const io = new IntersectionObserver(es => {
    es.forEach(e => { if (e.isIntersecting) { batch.push(e.target); io.unobserve(e.target); } });
    clearTimeout(flushT); flushT = setTimeout(flush, 16);
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0 });
  targets.forEach(t => io.observe(t));

  /* ---------- hero parallax ---------- */
  const heroIn = document.querySelector('.hero-in');

  /* ---------- pinned horizontal gallery ---------- */
  const tracks = [...document.querySelectorAll('.track')].map(el => ({ el, row: el.querySelector('.track-row'), cur: el.querySelector('.cur'), n: +el.dataset.n }));
  const sizeTracks = () => tracks.forEach(t => {
    t.dist = Math.max(0, t.row.scrollWidth - innerWidth);
    t.el.style.height = (innerHeight + t.dist) + 'px';
  });

  /* ---------- long pages inside windows ---------- */
  const reels = [...document.querySelectorAll('.reel')].map(el => ({ el, wins: [...el.querySelectorAll('.win')].map(w => ({ w, img: w.querySelector('img') })) }));
  const sizeReels = () => reels.forEach(r => {
    let travel = 0;
    r.wins.forEach(o => { o.travel = Math.max(0, o.w.clientWidth * +o.img.dataset.ar - o.w.clientHeight); travel = Math.max(travel, o.travel); });
    r.dist = travel * .55;                       // the page runs a little faster than the scroll
    r.el.style.height = (innerHeight + r.dist) + 'px';
  });

  const frame = () => {
    const y = scrollY;
    if (heroIn && !reduce) heroIn.style.transform = `translate3d(0, ${(y * .28).toFixed(1)}px, 0)`;
    tracks.forEach(t => {
      const p = clamp((y - t.el.offsetTop) / Math.max(1, t.dist), 0, 1);
      t.row.style.transform = `translate3d(${(-p * t.dist).toFixed(1)}px, 0, 0)`;
      const k = String(Math.min(t.n, Math.round(p * (t.n - 1)) + 1)).padStart(2, '0');
      if (t.cur.textContent !== k) t.cur.textContent = k;
    });
    reels.forEach(r => {
      const p = clamp((y - r.el.offsetTop) / Math.max(1, r.dist), 0, 1);
      const e = p < .5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;   // ease in/out
      r.wins.forEach(o => { o.img.style.transform = `translate3d(0, ${(-e * o.travel).toFixed(1)}px, 0)`; });
    });
  };
  let raf = 0;
  const onScroll = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; frame(); }); };
  const layout = () => { sizeTracks(); sizeReels(); frame(); };
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', layout);
  document.querySelectorAll('.win img, .slide img').forEach(im => { if (!im.complete) im.addEventListener('load', layout, { once: true }); });
  addEventListener('load', layout);
  layout();
})();
