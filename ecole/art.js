/* ── les grandes pages typographiques (chargé après anim.js) ── */
(() => {
  if (calm.matches) return;
  const clamp = v => Math.max(0, Math.min(1, v));
  const span = (cls, text, i) => {
    const s = document.createElement('span');
    s.className = cls;
    s.textContent = text;
    if (i !== undefined) s.style.setProperty('--i', i);
    return s;
  };
  /* 0 quand la planche se colle en haut, 1 quand elle repart */
  const progress = el => clamp((66 - el.getBoundingClientRect().top) / (el.offsetHeight - innerHeight + 66));

  /* les mots de l'étiquette, lettre par lettre */
  for (const word of $$('.ar-word')) {
    word.setAttribute('aria-label', word.textContent);
    word.replaceChildren(...[...word.textContent].map((c, i) => span('ar-ch', c, i)));
  }
  /* les citations, mot par mot (l'italique est gardée) */
  for (const quote of $$('.ar-quote')) {
    const walker = document.createTreeWalker(quote, NodeFilter.SHOW_TEXT), texts = [];
    while (walker.nextNode()) texts.push(walker.currentNode);
    for (const node of texts) {
      node.replaceWith(...node.textContent.split(/(\s+)/).filter(Boolean).map(t => /^\s+$/.test(t) ? ' ' : span('ar-w', t)));
    }
  }

  /* une vague à la surface du vert */
  function wave(level, shift) {
    const points = [];
    for (let i = 0; i <= 20; i++) {
      const y = level + Math.sin(i / 20 * Math.PI * 4 + shift) * 5 * Math.sin(clamp(level / 100) * Math.PI);
      points.push(`${i * 5}% ${y.toFixed(2)}%`);
    }
    return `polygon(${points.join(',')},100% 120%,0 120%)`;
  }

  const wash = $('.ar-wash'), washed = $$('.ar-giant span', wash);
  const wordsBox = $('.ar-words'), words = $$('.ar-word', wordsBox);
  const reads = $$('.ar-read').map(el => ({ el, list: $$('.ar-w', el) }));
  const zoom = $('.ar-zoom'), hm = $('.ar-hm', zoom);

  /* le point visé : la barre du H */
  function aim() {
    const scale = hm.style.scale;
    hm.style.scale = '';
    const all = hm.getBoundingClientRect(), h = $('.ar-h', hm).getBoundingClientRect();
    const x = h.left - all.left + h.width / 2, y = h.top - all.top + h.height * .555;
    const pin = hm.parentElement.getBoundingClientRect();
    hm.style.transformOrigin = `${x}px ${y}px`;
    zoom.aim = [pin.left + pin.width / 2 - (all.left + x), pin.top + pin.height / 2 - (all.top + y)];
    hm.style.scale = scale;
  }

  function move() {
    const seen = el => { const b = el.getBoundingClientRect(); return b.bottom > 0 && b.top < innerHeight; };
    if (seen(wash)) {
      const p = progress(wash);
      washed.forEach((s, i) => s.style.setProperty('--wave', wave(108 - clamp(p * 2.1 - i * .55) * 122, p * 22 + i * 2)));
      wash.style.setProperty('--end', clamp((p - .72) * 5));
    }
    if (seen(wordsBox)) {
      const step = Math.floor(progress(wordsBox) * (words.length + 1.4));
      wordsBox.classList.toggle('all', step >= words.length);
      words.forEach((w, i) => { w.classList.toggle('on', i === step); w.classList.toggle('past', i < step); });
    }
    for (const { el, list } of reads) {
      if (!seen(el)) continue;
      const n = Math.round(clamp(progress(el) * 1.35) * list.length);
      list.forEach((w, i) => w.classList.toggle('on', i < n));
    }
    if (seen(zoom) && zoom.aim) {
      const p = progress(zoom), k = clamp((p - .08) / .84);
      const centred = clamp(k * 2.5);
      zoom.style.setProperty('--p', p);
      hm.style.scale = Math.exp(k * k * Math.log(60));
      hm.style.translate = `${zoom.aim[0] * centred}px ${zoom.aim[1] * centred}px`;
      zoom.classList.toggle('inked', k > .93);
    }
  }

  /* les gros titres : les lettres s'affinent sous la souris */
  let letters = [];
  function weigh() {
    for (const word of $$('h2 .ln > span, .mega .ln > span')) {
      if (word.firstElementChild) continue;
      word.replaceChildren(...[...word.textContent].map(c => span('ar-l', c)));
    }
    letters = $$('.ar-l, [data-letters] .ch');
    /* chaque lettre garde sa largeur : les lignes ne bougent pas */
    for (const l of letters) l.style.width = '';
    const sizes = letters.map(l => l.offsetWidth / parseFloat(getComputedStyle(l).fontSize));
    letters.forEach((l, i) => { l.style.width = sizes[i] + 'em'; l.style.textAlign = 'center'; });
  }
  if (matchMedia('(pointer: fine)').matches) {
    addEventListener('pointermove', e => {
      for (const l of letters) {
        const b = l.getBoundingClientRect();
        if (b.bottom < 0 || b.top > innerHeight) continue;
        const d = Math.hypot(e.clientX - b.left - b.width / 2, e.clientY - b.top - b.height / 2);
        const near = clamp(1 - d / Math.max(150, b.height * 1.2));
        l.style.fontWeight = near ? Math.round(500 - near * 280) : '';
      }
    });
  }

  /* le folio en bas à gauche */
  const folio = document.createElement('div');
  folio.className = 'ar-folio';
  folio.setAttribute('aria-hidden', 'true');
  document.body.append(folio);
  const pages = $$('.page');
  const reader = new IntersectionObserver(list => {
    for (const e of list) {
      if (!e.isIntersecting) continue;
      const text = `p. ${String(pages.indexOf(e.target) + 1).padStart(2, '0')} — ${e.target.dataset.name}`;
      folio.replaceChildren(...[...text].map((c, i) => span('', c, i)));
    }
  }, { rootMargin: '-45% 0px -54% 0px' });
  pages.forEach(p => reader.observe(p));

  addEventListener('scroll', move, { passive: true });
  addEventListener('resize', () => { weigh(); aim(); move(); });
  document.fonts.ready.then(() => {
    weigh(); aim(); move();
    const n = /^#p(\d+)$/.exec(location.hash);
    if (n) requestAnimationFrame(() => pages[n[1] - 1]?.scrollIntoView({ behavior: 'instant' }));
  });
})();
