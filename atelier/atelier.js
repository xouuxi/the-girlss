const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
const serre = v => Math.max(0, Math.min(1, v));
const el = (tag, cls, parent, text) => {
  const n = document.createElement(tag);
  n.className = cls;
  if (text) n.textContent = text;
  parent?.append(n);
  return n;
};

/* ── préparation ── */
/* rubrique au-dessus de chaque titre */
for (const title of $$('.page .title')) {
  const k = el('p', 'kicker');
  el('i', '', k);
  k.append(title.closest('.page').dataset.name);
  title.prepend(k);
}
/* découpe en mots, en gardant les retours à la ligne */
function mots(node, faire) {
  let i = 0;
  for (const child of [...node.childNodes]) {
    if (child.nodeType !== 3) continue;
    child.replaceWith(...child.textContent.split(/(\s+)/).filter(Boolean).map(t => /^\s+$/.test(t) ? ' ' : faire(t, i++)));
  }
}
for (const h of $$('[data-lines]')) {
  if (h.matches('.quote')) continue;
  h.setAttribute('aria-label', h.textContent);
  mots(h, (t, i) => {
    const masque = el('span', 'ln'), m = el('span', '', masque, t);
    masque.setAttribute('aria-hidden', 'true');
    m.style.setProperty('--i', i);
    return masque;
  });
}
const lectures = $$('.lead, .quote, .big-s');
for (const p of lectures) {
  p.removeAttribute('data-rise');
  mots(p, t => el('span', 'w', null, t));
}
for (const list of $$('.rows, .list')) [...list.children].forEach((c, i) => c.style.setProperty('--n', i));
$$('.rows details').forEach(d => { d.removeAttribute('name'); d.open = true; });
$$('[data-letters]').forEach(w => w.replaceChildren(...[...w.textContent].map((c, i) => {
  const s = el('span', '', null, c);
  s.style.setProperty('--i', i);
  return s;
})));

/* ── les formes, posées dans le vide ── */
const formes = [];
function forme(dans, type, css, vitesse) {
  const f = el('i', `forme f-${type} vit`);
  el('i', `f-${type}`, f);
  f.classList.remove(`f-${type}`);
  f.style.cssText = css;
  f.setAttribute('aria-hidden', 'true');
  dans.prepend(f);
  formes.push({ f, vitesse });
}
const page = name => $(`.page[data-name="${name}"]`);
const hero = $('.hero');
forme(hero, 'rond', 'width:24vw;height:24vw;left:-10vw;top:8vh', .25);
forme(hero, 'fleur', 'width:15vw;height:15vw;right:7vw;top:13vh', -.35);
forme(hero, 'demi', 'width:24vw;height:12vw;right:-5vw;bottom:0', .15);
forme(hero, 'damier', 'width:8vw;height:8vw;left:6vw;bottom:6vh', -.2);
const decor = [
  ['fashion looks good', 'anneau', 'width:20vw;height:20vw;right:-7vw;top:12vh'],
  ['greenwashing', 'fleur', 'width:16vw;height:16vw;right:3vw;top:8vh'],
  ['who is H&M?', 'rond', 'width:18vw;height:18vw;left:-8vw;top:18vh'],
  ['don’t worry', 'demi', 'width:24vw;height:12vw;right:-5vw;top:10vh'],
  ['clever marketing?', 'damier', 'width:10vw;height:10vw;right:4vw;top:11vh'],
  ['by the numbers', 'fleur', 'width:12vw;height:12vw;left:4vw;top:9vh'],
  ['really green?', 'anneau', 'width:22vw;height:22vw;left:-9vw;bottom:14vh'],
  ['reduce, reuse', 'rond', 'width:14vw;height:14vw;right:5vw;top:6vh'],
];
for (const [name, type, css] of decor) {
  const p = page(name);
  p.style.overflow = 'clip';
  forme(p, type, css, -.18);
}

/* le tampon rond */
function tampon(dans, css) {
  const t = el('div', 'tampon', dans);
  t.style.cssText = css;
  t.setAttribute('aria-hidden', 'true');
  t.innerHTML = '<svg viewBox="0 0 100 100"><path id="cercle" fill="none" d="M50 50m-40 0a40 40 0 1 1 80 0a40 40 0 1 1-80 0"/><text><textPath href="#cercle" textLength="250">Reduce · Reuse · Recycle · Reware ·</textPath></text></svg>';
  return t;
}
const tampons = [tampon(hero, 'right:5vw;bottom:8vh')];

/* le disque rose derrière « Green is the new black » */
const plan = $('.plan'), disque = el('i', 'disque');
plan.prepend(disque);

/* ── le fil et son aiguille ── */
const NS = 'http://www.w3.org/2000/svg';
const fil = document.createElementNS(NS, 'svg');
fil.setAttribute('class', 'fil');
fil.setAttribute('aria-hidden', 'true');
fil.setAttribute('viewBox', '0 0 70 1000');
fil.setAttribute('preserveAspectRatio', 'none');
const d = 'M30 0 C70 90 -6 170 30 260 S66 420 28 500 S-4 660 34 740 S62 900 30 1000';
fil.innerHTML = `<path class="trace" d="${d}"/><path class="cousu" d="${d}"/><circle r="6"/>`;
document.body.append(fil);
const cousu = $('.cousu', fil), aiguille = $('circle', fil), longueur = cousu.getTotalLength();
cousu.style.strokeDasharray = longueur;

/* ── apparitions ── */
const vus = new IntersectionObserver(list => list.forEach(e => {
  if (!e.isIntersecting) return;
  vus.unobserve(e.target);
  e.target.classList.add('in');
  if (e.target.matches('.numbers')) compter(e.target);
}), { rootMargin: '0px 0px -12% 0px' });
$$('[data-lines], [data-rise], figure:not(.full), .numbers, .list, .text, .timeline li').forEach(n => vus.observe(n));

function compter(box) {
  if (calme) return;
  for (const n of $$('[data-count]', box)) {
    const fin = +n.dataset.count, debut = +(n.dataset.from || 0), suite = n.dataset.suffix || '';
    const dec = n.dataset.count.includes('.') ? 1 : 0, t0 = performance.now();
    const pas = now => {
      const k = Math.min(1, (now - t0) / 1800), v = debut + (fin - debut) * (1 - (1 - k) ** 4);
      n.textContent = (fin === 4000 ? Math.round(v).toLocaleString('en-US') : v.toFixed(dec)) + suite;
      if (k < 1) requestAnimationFrame(pas);
    };
    requestAnimationFrame(pas);
  }
}

/* ── tout ce qui suit le défilement ── */
const barre = $('.progress'), ou = $('#where'), pages = $$('.page');
const bandes = $$('.band').map(b => ({ b, run: b.firstElementChild, sens: b.classList.contains('back') ? 1 : -1 }));
const pleines = $$('.full'), track = $('.track'), etapes = $('.steps'), frise = $('.timeline');
const range = $('#range');
let trajet = 0, pris = false;

function mesurer() {
  etapes.style.translate = '';
  trajet = Math.max(0, etapes.scrollWidth - innerWidth);
  track.style.height = innerHeight + trajet + 'px';
}
function defile() {
  const total = document.documentElement.scrollHeight - innerHeight, p = serre(scrollY / total);
  barre.style.setProperty('--p', p);
  const point = cousu.getPointAtLength(longueur * p);
  cousu.style.strokeDashoffset = longueur * (1 - p);
  aiguille.setAttribute('cx', point.x);
  aiguille.setAttribute('cy', point.y);
  const courante = pages.findLast(n => n.getBoundingClientRect().top < innerHeight / 2);
  if (courante && ou.textContent !== courante.dataset.name) {
    ou.textContent = courante.dataset.name;
    ou.animate([{ translate: '0 10px', opacity: 0 }, { translate: '0 0', opacity: 1 }], 350);
  }
  if (calme) return;
  const visible = b => b.bottom > 0 && b.top < innerHeight;
  for (const { f, vitesse } of formes) {
    const box = f.parentElement.getBoundingClientRect();
    if (!visible(box)) continue;
    f.style.translate = `0 ${box.top * vitesse}px`;
    f.style.rotate = `${box.top * vitesse * .12}deg`;
  }
  for (const t of tampons) t.style.rotate = `${scrollY * .18}deg`;
  for (const { b, run, sens } of bandes) {
    if (!visible(b.getBoundingClientRect())) continue;
    const x = (scrollY * .7) % (run.scrollWidth / 4);
    run.style.translate = `${sens < 0 ? -x : x - run.scrollWidth / 4}px 0`;
  }
  for (const f of pleines) {
    const box = f.getBoundingClientRect();
    if (!visible(box)) continue;
    f.style.setProperty('--c', 12 * (1 - serre((innerHeight - box.top) / innerHeight)) + '%');
    f.firstElementChild.style.translate = `0 ${(serre((innerHeight - box.top) / (innerHeight + box.height)) - 1) * 15}%`;
  }
  const pb = plan.getBoundingClientRect();
  if (visible(pb)) disque.style.setProperty('--k', .1 + serre((innerHeight - pb.top) / pb.height) * 2.2);
  const tb = track.getBoundingClientRect();
  etapes.style.translate = `${-serre(-tb.top / Math.max(1, trajet)) * trajet}px 0`;
  frise.style.setProperty('--k', serre((innerHeight * .8 - frise.getBoundingClientRect().top) / frise.offsetHeight));
  for (const l of lectures) {
    const box = l.getBoundingClientRect();
    if (!visible(box)) continue;
    const liste = $$('.w', l), n = Math.ceil(serre((innerHeight * .92 - box.top) / (innerHeight * .45)) * liste.length);
    liste.forEach((w, i) => w.classList.toggle('on', i < n));
  }
  if (!pris) {
    const gb = $('.gauge').getBoundingClientRect(), v = Math.round(5 + serre((innerHeight * .8 - gb.top) / (innerHeight * .6)) * 55);
    if (+range.value !== v) { range.value = v; jauge(); }
  }
  /* les quatre mots arrivent de chaque côté */
  const rb = $('.rrr').getBoundingClientRect(), r = serre((innerHeight - rb.top) / (innerHeight * .75));
  $$('.rrr li').forEach((li, i) => {
    li.style.translate = `${(1 - r) ** 2 * (i % 2 ? 55 : -55)}vw 0`;
    li.lastElementChild.style.rotate = `${r * 360}deg`;
  });
}

/* ── 100 pastilles ── */
const cases = $('#cells');
cases.append(...Array.from({ length: 100 }, () => document.createElement('i')));
function jauge() {
  $('#pct').textContent = range.value + '%';
  [...cases.children].forEach((c, i) => c.classList.toggle('on', i < +range.value));
}
range.addEventListener('input', () => { pris = true; jauge(); });
jauge();

/* ── −20 % / +20 % ── */
const eau = $('#water');
let touche = false;
function basculer() {
  const vrai = eau.getAttribute('aria-pressed') !== 'true';
  eau.setAttribute('aria-pressed', vrai);
  eau.classList.remove('turn');
  void eau.offsetWidth;
  eau.classList.add('turn');
  setTimeout(() => {
    $('em', eau).textContent = vrai ? '+20%' : '−20%';
    $('.big > span', eau).textContent = vrai ? 'more water' : 'less water';
    $('.label', eau).textContent = vrai ? 'What the data really meant' : 'As presented on the website — click to read the data';
  }, 380);
}
eau.addEventListener('click', () => { touche = true; basculer(); });
const regard = new IntersectionObserver(([e]) => {
  if (!e.isIntersecting) return;
  regard.disconnect();
  setTimeout(() => { if (!touche) basculer(); }, 1800);
}, { threshold: .7 });
regard.observe(eau);

/* ── à cocher ── */
$('.checks').addEventListener('change', () => {
  const n = $$('.checks input:checked').length;
  $('#score').textContent = n;
  if (n !== 6 || calme) return;
  const de = $('#score').getBoundingClientRect();
  for (let i = 0; i < 70; i++) {
    const c = el('i', 'confetti', document.body);
    c.style.cssText = `left:${de.left}px;top:${de.top}px;background:var(--${['rose-vif', 'menthe', 'olive', 'rose'][i % 4]});border-radius:${i % 3 ? '50%' : '0'}`;
    const x = (Math.random() - .25) * 800, y = -100 - Math.random() * 300;
    c.animate([{ translate: '0 0' }, { translate: `${x * .6}px ${y}px`, offset: .4 }, { translate: `${x}px ${y + 600}px`, rotate: '500deg', opacity: 0 }],
      { duration: 1500 + Math.random() * 900, easing: 'cubic-bezier(.3,.6,.6,1)' }).onfinish = () => c.remove();
  }
});

/* ── souris : pastille, aperçu du sommaire, formes qui s'écartent ── */
if (matchMedia('(pointer: fine)').matches && !calme) {
  const curseur = el('i', 'curseur', document.body), apercu = el('div', 'apercu', document.body), photo = el('img', '', apercu);
  photo.alt = '';
  let x = -100, y = -100, cx = x, cy = y;
  addEventListener('pointermove', e => {
    x = e.clientX; y = e.clientY;
    curseur.classList.toggle('grand', !!e.target.closest('a, button, label, input'));
    apercu.style.left = x + 'px';
    apercu.style.top = y + 'px';
    for (const { f, vitesse } of formes) f.firstElementChild.style.translate = `${(x / innerWidth - .5) * vitesse * -120}px ${(y / innerHeight - .5) * vitesse * -90}px`;
  });
  const suivre = () => {
    cx += (x - cx) * .18; cy += (y - cy) * .18;
    curseur.style.translate = `${cx}px ${cy}px`;
    requestAnimationFrame(suivre);
  };
  suivre();
  for (const a of $$('.index a')) {
    a.addEventListener('pointerenter', () => { photo.src = $('img', a).src; apercu.classList.add('on'); });
    a.addEventListener('pointerleave', () => apercu.classList.remove('on'));
  }
}

addEventListener('scroll', defile, { passive: true });
addEventListener('resize', () => { mesurer(); defile(); });
document.fonts.ready.then(() => { mesurer(); defile(); });
mesurer();
defile();
