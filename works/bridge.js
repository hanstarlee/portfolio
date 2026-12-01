(() => {
  'use strict';
  const { reduce, clamp } = window.SF;
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];

  /* ---------- hero: pieces fly in and join; glow + wave follow the pointer ---------- */
  const hero = $('#hero'), glow = $('.b-glow'), wave = $('.b-wave');
  const bars = Array.from({ length: 46 }, () => wave.appendChild(document.createElement('i')));
  requestAnimationFrame(() => setTimeout(() => hero.classList.add('on'), 150));
  let gx = innerWidth * .5, gy = innerHeight * .62, tx = gx, ty = gy, energy = 0, lastX = 0, lastY = 0;
  hero.addEventListener('pointermove', e => {
    const r = hero.getBoundingClientRect(); tx = e.clientX - r.left; ty = e.clientY - r.top;
    energy = Math.min(1, energy + Math.hypot(e.clientX - lastX, e.clientY - lastY) / 260); lastX = e.clientX; lastY = e.clientY;
  });
  let t0 = performance.now();
  const loop = now => {
    const t = (now - t0) / 1000;
    gx += (tx - gx) * .06; gy += (ty - gy) * .06; glow.style.transform = `translate(${gx}px, ${gy}px) translate(-50%, -50%)`;
    energy *= .965;
    bars.forEach((b, i) => { const k = Math.sin(i * .55 + t * 3.1) * .5 + .5, env = Math.sin(Math.PI * i / (bars.length - 1));
      b.style.height = (6 + env * (18 + energy * 72) * (.35 + .65 * k)) + '%'; });
    if (hero.getBoundingClientRect().bottom > 0) requestAnimationFrame(loop); else { const w = () => { if (hero.getBoundingClientRect().bottom > 0) { requestAnimationFrame(loop); removeEventListener('scroll', w); } }; addEventListener('scroll', w, { passive: true }); }
  };
  if (!reduce) requestAnimationFrame(loop);

  /* ---------- logo construction on hover ---------- */
  const lsm = $('.ls-main');
  lsm.addEventListener('pointerenter', () => lsm.classList.add('show'));
  lsm.addEventListener('pointerleave', () => lsm.classList.remove('show'));
  lsm.addEventListener('click', () => lsm.classList.toggle('show'));

  /* ---------- color swatches copy their value ---------- */
  $$('.sw').forEach(s => s.addEventListener('click', () => {
    const cp = s.querySelector('.cp');
    (navigator.clipboard ? navigator.clipboard.writeText(s.dataset.hex) : Promise.reject()).then(() => { cp.textContent = 'Copied'; }, () => { cp.textContent = s.dataset.hex; });
    setTimeout(() => { cp.textContent = 'Click to copy'; }, 1300);
  }));

  /* ---------- type scale follows what you type ---------- */
  const tIn = $('#tIn'), lines = $$('.t-line .s');
  const syncType = () => lines.forEach(l => { l.textContent = tIn.value || ' '; });
  tIn.addEventListener('input', syncType); syncType();

  /* ---------- onboarding: the phone walks through the steps as you scroll ---------- */
  const ob = $('#ob'), shots = $$('#ob .shot'), steps = $$('.ob-step'), rail = $('.ob-steps .rail b'), obN = $('#obN'), obT = $('#obT'), obD = $('#obD');
  const OBD = ['브랜드 슬로건과 심볼로 서비스의 첫인상을 전합니다.', '쌓아 온 경험을 아직 세상에 보여주지 못한 사용자에게 브릿지를 소개합니다.',
               '말로 들려주기만 하면 AI가 이야기를 정리해 준다는 핵심 기능을 안내합니다.', '대화에서 찾은 강점이 나만의 브랜드가 된다는 점을 설명합니다.',
               '완성된 프로필이 새로운 일자리와 연결된다는 흐름으로 마무리합니다.'];
  let obK = -1;
  const obFrame = () => {
    const p = clamp((scrollY - ob.offsetTop) / (ob.offsetHeight - innerHeight), 0, 1);
    const k = Math.min(shots.length - 1, Math.floor(p * shots.length * .999));
    rail.style.height = (p * 100) + '%';
    if (k !== obK) { obK = k; shots.forEach((s, i) => s.classList.toggle('on', i === k)); steps.forEach((s, i) => s.classList.toggle('on', i === k)); obN.textContent = String(k + 1).padStart(2, '0'); obT.textContent = steps[k].querySelector('.t').textContent; obD.textContent = OBD[k]; }
  };

  /* ---------- interview prototype ---------- */
  const app = $('#app'), scr = $('#ivScr'), bub = $('#bub'), wv = $('#wv'), chips = $('#chips'), cta = $('#cta'), mic = $('#mic'), hint = $('#hint'), ivSteps = $$('#ivSteps .st'), bar = $('.app .bar b');
  const wbars = Array.from({ length: 36 }, () => wv.appendChild(document.createElement('i')));
  const fit = () => { const k = scr.clientWidth / 402; app.style.transform = `scale(${k})`; };
  new ResizeObserver(fit).observe(scr); fit();
  const Q1 = bub.textContent, Q2 = '영수 님의 이야기 속에서 반짝이는 보석 같은 단어들을 찾아보았어요. 이 중에서 영수 님을 가장 잘 나타내는 단어는 무엇인가요? 직접 골라주세요.';
  const setStep = n => ivSteps.forEach((s, i) => s.classList.toggle('on', i === n));
  const say = txt => { bub.classList.add('out'); setTimeout(() => { bub.textContent = txt; bub.classList.remove('out'); }, 320); };
  let state = 'idle', wvT = 0;
  const listenAnim = now => { if (state !== 'listen') return; const t = now / 1000;
    wbars.forEach((b, i) => { const env = Math.sin(Math.PI * i / (wbars.length - 1)); b.style.height = (6 + env * 70 * (.25 + .75 * Math.abs(Math.sin(i * 1.7 + t * 9) * Math.sin(i * .4 + t * 4)))) + 'px'; });
    requestAnimationFrame(listenAnim); };
  mic.addEventListener('click', () => {
    if (state !== 'idle') return;
    state = 'listen'; app.className = 'app listen' + (app.classList.contains('big') ? ' big' : ''); setStep(0); hint.style.opacity = 0;
    requestAnimationFrame(listenAnim); bar.style.width = '62%';
    clearTimeout(wvT); wvT = setTimeout(() => {
      state = 'pick'; app.classList.remove('listen'); app.classList.add('pick'); setStep(1); say(Q2); bar.style.width = '88%';
      setTimeout(() => { chips.classList.add('on'); setStep(2); }, 450);
    }, 2300);
  });
  chips.querySelectorAll('.chip').forEach(c => c.addEventListener('click', () => {
    if (state !== 'pick') return;
    const on = chips.querySelectorAll('.chip.sel').length;
    if (!c.classList.contains('sel') && on >= 3) return;
    c.classList.toggle('sel'); cta.classList.toggle('dis', !chips.querySelector('.chip.sel'));
  }));
  cta.addEventListener('click', () => {
    if (state !== 'pick' || cta.classList.contains('dis')) return;
    state = 'card'; setStep(3); bar.style.width = '100%';
    $('#kw').innerHTML = [...chips.querySelectorAll('.chip.sel')].map(c => `<span>${c.textContent.trim()}</span>`).join('');
    app.classList.remove('pick'); app.classList.add('card');
  });
  $('#again').addEventListener('click', () => {
    state = 'idle'; app.className = 'app idle' + ($('#bigT').classList.contains('on') ? ' big' : '');
    chips.classList.remove('on'); chips.querySelectorAll('.chip').forEach(c => c.classList.remove('sel')); cta.classList.add('dis');
    bub.textContent = Q1; bar.style.width = '25%'; setStep(0); hint.style.opacity = '';
  });
  // the badge tilts with the pointer
  const badge = $('#badge');
  $('.iv-stage').addEventListener('pointermove', e => {
    if (state !== 'card') return; const r = badge.getBoundingClientRect();
    const nx = (e.clientX - (r.left + r.width / 2)) / innerWidth, ny = (e.clientY - (r.top + r.height / 2)) / innerHeight;
    badge.style.animation = 'none'; badge.style.transition = 'transform .25s ease-out';
    badge.style.transform = `perspective(700px) rotateY(${(nx * 40).toFixed(2)}deg) rotateX(${(-ny * 30).toFixed(2)}deg) rotate(${(nx * 6).toFixed(2)}deg)`;
  });
  $('.iv-stage').addEventListener('pointerleave', () => { if (state === 'card') badge.style.transform = 'none'; });
  $('#again').addEventListener('click', () => { badge.style.animation = ''; badge.style.transform = ''; badge.style.transition = ''; });
  $('#bigT').addEventListener('click', e => { const b = e.currentTarget; b.classList.toggle('on'); app.classList.toggle('big', b.classList.contains('on')); });

  /* ---------- profile phones drift at their own pace ---------- */
  const pfs = $$('.pf-item'), pf = $('#pf');
  const pfFrame = () => {
    const r = pf.getBoundingClientRect(); const p = (innerHeight - r.top) / (innerHeight + r.height);
    pfs.forEach((it, i) => { const s = [70, -30, 110, 10][i]; it.style.transform = `translate3d(0, ${((.5 - p) * s * 2 * innerWidth / 1920).toFixed(1)}px, 0)`; });
  };

  /* ---------- website: switch pages, the page scrolls with you ---------- */
  const tabs = $$('#tabs button'), pages = $$('#bview img'), bview = $('#bview');
  let cur = 0;
  tabs.forEach((t, i) => t.addEventListener('click', () => { cur = i; tabs.forEach((x, j) => x.classList.toggle('on', j === i)); pages.forEach((x, j) => x.classList.toggle('on', j === i)); webFrame(); }));
  const webFrame = () => {
    const r = bview.getBoundingClientRect(); const p = clamp((innerHeight * .85 - r.top) / (innerHeight * .85 + r.height * .4), 0, 1);
    const img = pages[cur]; const travel = Math.max(0, img.offsetHeight - bview.clientHeight);
    img.style.transform = `translate3d(0, ${(-p * travel).toFixed(1)}px, 0)`;
  };

  /* ---------- background: three problems, two numbers each ---------- */
  const PR = [[59, '60대 고용률', 58, '20대 고용률'], [93.8, '스마트폰 보유율', 41.2, '심화 서비스 활용'], [42.6, '복잡한 메뉴 구조', 31.2, '작은 글씨와 시력']];
  const prs = $$('#prList .pr'), b2 = $$('#bars .bar2'), barsEl = $('#bars');
  let pk = 0, prT = 0, seen = false;
  const count = (el, to) => { const fr = parseFloat(el.dataset.v) || 0, t0 = performance.now(), dec = to % 1 ? 1 : 0;
    const st = now => { const k = Math.min(1, (now - t0) / 1000), e = 1 - Math.pow(1 - k, 3); el.textContent = (fr + (to - fr) * e).toFixed(dec) + '%'; if (k < 1) requestAnimationFrame(st); else el.dataset.v = to; };
    requestAnimationFrame(st); };
  const showPr = k => {
    pk = k; prs.forEach((p, i) => { p.classList.remove('on'); if (i === k) { void p.offsetWidth; p.classList.add('on'); } });
    const d = PR[k]; [0, 1].forEach(j => { b2[j].style.height = d[j * 2] + '%'; b2[j].querySelector('.l').textContent = d[j * 2 + 1]; count(b2[j].querySelector('.v'), d[j * 2]); });
    clearTimeout(prT); prT = setTimeout(() => showPr((pk + 1) % PR.length), 5000);
  };
  prs.forEach((p, i) => p.addEventListener('click', () => showPr(i)));
  new IntersectionObserver((es, o) => es.forEach(e => { if (e.isIntersecting && !seen) { seen = true; showPr(0); o.disconnect(); } }), { threshold: .35 }).observe(barsEl);

  const msgs = $$('#chat .msg');
  new IntersectionObserver((es, o) => es.forEach(e => { if (e.isIntersecting) { msgs.forEach((m, i) => setTimeout(() => m.classList.add('in'), reduce ? 0 : i * 650)); o.disconnect(); } }), { threshold: .4 }).observe($('#chat'));

  let raf = 0;
  const frame = () => { raf = 0; obFrame(); pfFrame(); webFrame(); };
  addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(frame); }, { passive: true });
  addEventListener('resize', frame);
  pages.forEach(im => im.addEventListener('load', frame));
  frame();
})();
