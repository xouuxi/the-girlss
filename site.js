const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)');
document.documentElement.classList.add('js');

/* titres : chaque mot sort de derrière une règle */
for (const el of $$('[data-lines]')) {
  let i = 0;
  el.setAttribute('aria-label', el.textContent);
  for (const node of [...el.childNodes]) {
    if (node.nodeType !== 3) continue;
    const frag = document.createDocumentFragment();
    for (const part of node.textContent.split(/(\s+)/)) {
      if (!part) continue;
      if (/^\s+$/.test(part)) { frag.append(' '); continue; }
      const mask = document.createElement('span'), word = document.createElement('span');
      mask.className = 'ln';
      mask.setAttribute('aria-hidden', 'true');
      word.style.setProperty('--i', i++);
      word.textContent = part;
      mask.append(word);
      frag.append(mask);
    }
    node.replaceWith(frag);
  }
}
for (const el of $$('[data-letters]')) {
  el.setAttribute('aria-label', el.textContent);
  el.replaceChildren(...[...el.textContent].map((c, i) => {
    const s = document.createElement('span');
    s.className = 'ch';
    s.setAttribute('aria-hidden', 'true');
    s.style.setProperty('--i', i);
    s.textContent = c;
    return s;
  }));
}

/* le grand nom remplit exactement la largeur */
function fit() {
  for (const el of $$('[data-fit]')) {
    const parent = el.parentElement, cs = getComputedStyle(parent);
    const room = parent.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    el.style.fontSize = '100px';
    el.style.fontSize = (100 * room / el.offsetWidth) + 'px';
  }
}

/* composition de barres (grille de 48 × 17) */
const blocks = $('[data-blocks]');
const plan = [
  ['h', 0, 0, 8, 1], ['h', 12, 0, 1, 1], ['dot', 23, 0, 1.5, 1.5], ['v', 34, 0, 1, 11], ['h', 40, 0, 1, 1], ['v', 47, 0, 1, 6],
  ['dot', .6, 4, 1.5, 1.5], ['v', 3.7, 2.2, 1, 9], ['h', 16, 2.3, 8, 1], ['v', 30, 1.3, 1, 2], ['h', 36.5, 2.3, 8, 1],
  ['h', 9.8, 4.2, 22.5, 1], ['dot', 39.4, 4, 1.5, 1.5], ['v', 37, 5.2, 1, 8],
  ['sq', .6, 8.2, 1, 1], ['h', 5.5, 8.2, 9.5, 1], ['dot', 16, 8, 1.5, 1.5], ['sq blue', 22, 7.2, 1, 1], ['h', 39, 8.2, 9, 1],
  ['v', 14.2, 10.2, 1, 3], ['h', 20.4, 10.2, 11, 1], ['dot', 33.6, 12, 1.5, 1.5], ['sq', 43.8, 10.2, 1, 1], ['v', 45.8, 10.2, 1, 3],
  ['h', 0, 12.2, 7.6, 1],
  ['photo', 18, 11.8, 9, 5.2, 'walk.jpg'], ['photo', 39.5, 11.8, 5, 5.2, 'braid.jpg'], ['photo', 8.8, 11.8, 4, 5.2, 'shadow.jpg'],
];
const movers = plan.map(([type, x, y, w, h, src], n) => {
  const el = document.createElement(type === 'photo' ? 'figure' : 'i');
  el.className = type === 'photo' ? '' : type;
  el.style.cssText = `left:${x / .48}%;top:${y / .17}%;width:${w / .48}%;height:${h / .17}%;--d:${(n % 9) * 70}ms`;
  if (src) el.innerHTML = `<img src="img/${src}" alt="">`;
  blocks.append(el);
  // les barres glissent le long de leur axe pendant le défilement
  const axis = type === 'v' ? '--y' : '--x';
  return { el, axis, amp: (n % 2 ? 1 : -1) * (20 + (n % 5) * 14) };
});

/* ── à l'arrivée à l'écran : titres, photos, carrés, chiffres ── */
const REVEAL = '[data-lines], [data-rise], [data-wipe], [data-letters], [data-blocks], .title, .numbers';
const seen = new IntersectionObserver(list => list.forEach(e => {
  if (!e.isIntersecting) return;
  seen.unobserve(e.target);
  e.target.classList.add('in');
  if (e.target.matches('.numbers')) countUp(e.target);
}), { rootMargin: '0px 0px -8% 0px' });
fit();
$$(REVEAL).forEach(el => seen.observe(el));

/* la barre de progression et les photos qui glissent doucement */
const bar = $('.progress'), moving = $$('[data-parallax]');
function scrolled() {
  bar.style.setProperty('--p', scrollY / (document.documentElement.scrollHeight - innerHeight));
  if (calm.matches) return;
  for (const img of moving) {
    const box = img.parentElement.getBoundingClientRect();
    if (box.bottom < 0 || box.top > innerHeight) continue;
    const k = Math.max(0, Math.min(1, (innerHeight - box.top) / (innerHeight + box.height)));
    img.style.translate = `0 ${(k - 1) * 15}%`;
  }
}
addEventListener('scroll', scrolled, { passive: true });
addEventListener('resize', () => { fit(); scrolled(); });
document.fonts.ready.then(() => {
  fit();
  /* les anciennes adresses #p4 mènent toujours à la même partie */
  const n = /^#p(\d+)$/.exec(location.hash);
  if (n) $$('.page')[n[1] - 1]?.scrollIntoView({ behavior: 'instant' });
  scrolled();
});

/* les barres glissent le long de leur axe quand la souris bouge */
addEventListener('pointermove', e => {
  if (calm.matches) return;
  const p = e.clientX / innerWidth - .5;
  for (const m of movers) m.el.style.setProperty(m.axis, (p * m.amp * 1.6).toFixed(1) + 'px');
});

function countUp(box) {
  if (calm.matches) return;
  for (const el of $$('[data-count]', box)) {
    const to = +el.dataset.count, from = +(el.dataset.from || 0), suffix = el.dataset.suffix || '';
    const decimals = el.dataset.count.includes('.') ? 1 : 0, t0 = performance.now();
    const fmt = v => (to === 4000 ? Math.round(v).toLocaleString('en-US') : v.toFixed(decimals)) + suffix;
    const step = now => {
      const k = Math.min(1, (now - t0) / 1500);
      el.textContent = fmt(from + (to - from) * (1 - (1 - k) ** 4));
      if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }
}

/* 100 carreaux */
const cells = $('#cells'), range = $('#range');
cells.append(...Array.from({ length: 100 }, () => document.createElement('i')));
function gauge() {
  $('#pct').textContent = range.value + '%';
  [...cells.children].forEach((c, i) => c.classList.toggle('on', i < +range.value));
}
range.addEventListener('input', gauge);
gauge();

/* −20 % / +20 % */
const water = $('#water');
water.addEventListener('click', () => {
  const data = water.getAttribute('aria-pressed') !== 'true';
  water.setAttribute('aria-pressed', data);
  water.classList.remove('turning');
  void water.offsetWidth;
  water.classList.add('turning');
  $('em', water).textContent = data ? '+20%' : '−20%';
  $('.big > span', water).textContent = data ? 'more water' : 'less water';
  $('.label', water).textContent = data ? 'What the data really meant' : 'As presented on the website — click to read the data';
});

/* liste à cocher */
$('.checks').addEventListener('change', () => { $('#score').textContent = $$('.checks input:checked').length; });
