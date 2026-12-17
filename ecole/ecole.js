/* ── version « école d'art » : rubriques au-dessus des titres, ronds de l'affiche ── */
(() => {
  for (const title of $$('.page .title')) {
    const kicker = document.createElement('p');
    kicker.className = 'ec-kicker';
    kicker.textContent = title.closest('.page').dataset.name;
    title.prepend(kicker);
  }

  /* l'affiche : de grands ronds qui fuient la souris et montent quand on descend */
  const hero = $('.hero');
  const discs = [
    ['Green', 3, 3, 21, 'var(--olive)', '#fff', 1.6],
    ['Eco', 30, 2, 13, 'var(--pink)', 'var(--ink)', -1],
    ['H&M', 49, 4, 23, 'var(--paper)', 'var(--ink)', .7],
    ['%', 79, 2, 17, 'var(--ink)', 'var(--mint)', -1.5],
  ].map(([word, left, top, size, back, ink, pull]) => {
    const el = document.createElement('i');
    el.className = 'ec-disc';
    el.setAttribute('aria-hidden', 'true');
    el.textContent = word;
    el.style.cssText = `left:${left}%;top:${top}%;width:${size}vw;background:${back};color:${ink};font-size:${size / 4.2}vw;font-style:normal`;
    hero.append(el);
    return { el, pull };
  });
  if (calm.matches) return;
  let x = 0, y = 0;
  const float = () => {
    for (const { el, pull } of discs) el.style.translate = `${x * pull * -60}px ${y * pull * -40 - scrollY * .18 * Math.abs(pull)}px`;
  };
  addEventListener('pointermove', e => { x = e.clientX / innerWidth - .5; y = e.clientY / innerHeight - .5; float(); });
  addEventListener('scroll', float, { passive: true });
})();
