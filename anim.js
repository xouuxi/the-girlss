/* ── les animations liées au défilement (chargé après site.js) ── */
(() => {
  if (calm.matches) return;
  const root = document.documentElement;
  root.classList.add('an');
  const clamp = v => Math.max(0, Math.min(1, v));
  /* 0 quand le haut de l'élément est à « from » de l'écran, 1 quand il est à « to » */
  const progress = (el, from, to) => clamp((from * innerHeight - el.getBoundingClientRect().top) / ((from - to) * innerHeight));

  /* les bandeaux qui filent */
  const bands = $$('.an-band').map(band => {
    const run = band.firstElementChild;
    run.innerHTML += run.innerHTML + run.innerHTML + run.innerHTML;
    return { band, run, way: band.classList.contains('an-back') ? 1 : -1 };
  });

  /* les pages de couleur qui s'ouvrent en largeur */
  const sheets = $$('.page.bg-olive, .page.bg-mint, .page.bg-dark, .page.bg-pink').filter(p => !['cover', 'the Higg Index'].includes(p.dataset.name));

  /* le trajet du T-shirt : on descend, les étapes avancent de côté */
  const track = $('.track'), stick = track.firstElementChild, steps = $('.steps', track);
  const wide = matchMedia('(min-width: 801px) and (min-height: 620px)');
  stick.classList.add('an-stick');
  const road = document.createElement('div');
  road.className = 'an-road';
  road.innerHTML = '<i></i><b></b>';
  steps.before(road);
  let travel = 0;
  function measure() {
    steps.style.translate = '';
    if (!wide.matches) { track.style.height = ''; travel = 0; return; }
    travel = Math.max(0, steps.scrollWidth - innerWidth + 2 * steps.offsetLeft);
    track.style.height = stick.offsetHeight + travel + 'px';
  }

  /* le tribunal : un trait se trace le long des dates */
  const timeline = $('.timeline'), dates = $$('li', timeline);

  /* les carrés se remplissent tout seuls, jusqu'à ce qu'on prenne le curseur */
  const gaugeBox = $('.gauge');
  let mine = false;
  range.addEventListener('pointerdown', () => { mine = true; });
  range.addEventListener('keydown', () => { mine = true; });

  /* reduce, reuse… arrivent de chaque côté */
  const rrr = $$('.rrr li'), rrrBox = $('.rrr');
  const plan = $('.plan');

  function move() {
    const bar = 66;
    for (const { band, run, way } of bands) {
      const box = band.getBoundingClientRect();
      if (box.bottom < 0 || box.top > innerHeight) continue;
      const shift = (scrollY * .6) % (run.scrollWidth / 4);
      run.style.translate = `${way < 0 ? -shift : shift - run.scrollWidth / 4}px 0`;
    }
    for (const page of sheets) {
      const k = progress(page, 1, .25);
      page.style.clipPath = k < 1 ? `inset(0 ${(1 - k) * 7}% 0 ${(1 - k) * 7}%)` : '';
    }
    if (travel) {
      const k = clamp((bar - track.getBoundingClientRect().top) / travel);
      steps.style.translate = `${-k * travel}px 0`;
      road.style.setProperty('--k', k);
    }
    const p = plan.getBoundingClientRect();
    if (p.bottom > 0 && p.top < innerHeight) {
      const k = (innerHeight - p.top) / (innerHeight + p.height) - .5;
      for (const m of movers) m.el.style.transform = `translate${m.axis === '--x' ? 'X' : 'Y'}(${(k * m.amp * 4).toFixed(1)}px)`;
    }
    const t = progress(timeline, .8, .1);
    timeline.style.setProperty('--k', t);
    const reach = timeline.getBoundingClientRect().top + t * timeline.offsetHeight;
    for (const li of dates) li.classList.toggle('an-past', li.getBoundingClientRect().top + 20 <= reach);
    if (!mine) {
      const g = progress(gaugeBox, .75, .15), value = Math.round(5 + g * 55);
      if (+range.value !== value) { range.value = value; gauge(); }
    }
    const r = progress(rrrBox, 1, .4);
    rrr.forEach((li, i) => {
      li.style.translate = `${(1 - r) ** 2 * (i % 2 ? 60 : -60)}% 0`;
      $('i', li).style.transform = `rotate(${r * 180}deg)`;
    });
  }

  /* −20 % devient +20 % tout seul, une fois, quand on le regarde */
  let touched = false;
  water.addEventListener('click', () => { touched = true; });
  const watch = new IntersectionObserver(([e]) => {
    if (!e.isIntersecting) return;
    watch.disconnect();
    setTimeout(() => { if (!touched) water.click(); }, 1600);
  }, { threshold: .9 });
  watch.observe(water);

  /* les traits des tableaux se dessinent les uns après les autres */
  const ruled = new IntersectionObserver(list => list.forEach(e => {
    if (!e.isIntersecting) return;
    ruled.unobserve(e.target);
    e.target.classList.add('an-drawn');
  }), { rootMargin: '0px 0px -12% 0px' });
  for (const box of $$('.index, .rows, .numbers, .checks, .list')) {
    box.classList.add('an-ruled');
    [...box.children].forEach((c, i) => c.style.setProperty('--n', i));
    ruled.observe(box);
  }

  /* 6/6 : une pluie de petits carrés */
  $('.checks').addEventListener('change', () => {
    if ($$('.checks input:checked').length !== 6) return;
    const from = $('#score').parentElement.getBoundingClientRect();
    const colours = ['var(--olive)', 'var(--pink)', 'var(--mint)', 'var(--ink)'];
    for (let i = 0; i < 60; i++) {
      const bit = document.createElement('i');
      bit.className = 'an-bit';
      bit.style.cssText = `left:${from.left + 60}px;top:${from.top + 40}px;background:${colours[i % 4]}`;
      document.body.append(bit);
      const x = (Math.random() - .3) * 600, y = -80 - Math.random() * 280;
      bit.animate([
        { translate: '0 0', rotate: '0deg' },
        { translate: `${x * .6}px ${y}px`, rotate: '180deg', offset: .4 },
        { translate: `${x}px ${y + 520}px`, rotate: '420deg', opacity: 0 },
      ], { duration: 1400 + Math.random() * 700, easing: 'cubic-bezier(.3,.6,.6,1)' }).onfinish = () => bit.remove();
    }
  });

  addEventListener('scroll', move, { passive: true });
  const again = () => { measure(); move(); };
  addEventListener('resize', again);
  document.fonts.ready.then(again);
  again();
})();
