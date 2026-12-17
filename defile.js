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

