const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
const serre = v => Math.max(0, Math.min(1, v));
const el = (tag, cls, parent, text) => {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text !== undefined) n.textContent = text;
  parent?.append(n);
  return n;
};
const pageDe = name => $(`.page[data-name="${name}"]`);

/* ── rubriques et découpe des textes ── */
for (const title of $$('.page .title')) {
  const k = el('p', 'kicker', null, title.closest('.page').dataset.name);
  title.prepend(k);
}
function mots(node, faire) {
  let i = 0;
  for (const child of [...node.childNodes]) {
    if (child.nodeType !== 3) continue;
    child.replaceWith(...child.textContent.split(/(\s+)/).filter(Boolean).map(t => /^\s+$/.test(t) ? ' ' : faire(t, i++)));
  }
}
for (const h of $$('h2[data-lines]')) {
  h.setAttribute('aria-label', h.textContent);
  mots(h, (t, i) => {
    const masque = el('span', 'ln'), m = el('span', '', masque, t);
    masque.setAttribute('aria-hidden', 'true');
    m.style.setProperty('--i', i);
    return masque;
  });
}
const lectures = $$('.lead, .quote:not(.full .quote), .big-s');
for (const p of lectures) {
  p.removeAttribute('data-rise');
  mots(p, t => el('span', 'w', null, t));
}

/* le nom : des lettres qui passent du romain à l'italique */
const noms = $$('.wordmark');
for (const w of noms) {
  w.setAttribute('aria-label', 'The Girlss');
  w.replaceChildren(...[...'The Girlss'].map((c, i) => el('span', [1, 2, 6, 8, 9].includes(i) ? 'it' : '', null, c === ' ' ? ' ' : c)));
}
if (!calme) setInterval(() => {
  for (const w of noms) {
    const s = w.children[Math.floor(Math.random() * w.children.length)];
    s.classList.toggle('it');
    s.classList.add('saut');
    setTimeout(() => s.classList.remove('saut'), 650);
  }
}, 900);

/* ── la trame vivante (couverture et plan) ── */
function trame(dans) {
  const g = el('div', 'cases');
  g.setAttribute('aria-hidden', 'true');
  dans.prepend(g);
  const cases = Array.from({ length: 70 }, () => el('i', '', g));
  const signes = { 2: '✳', 8: '2', 9: '0', 18: '2', 19: '6', 23: '+', 27: '+', 40: '↙', 46: '+', 51: '✳', 58: '↗' };
  for (const [n, s] of Object.entries(signes)) cases[n].textContent = s;
  const allumer = (c, cls) => { c.classList.add(cls); setTimeout(() => c.classList.remove(cls), 250); };
  g.parentElement.addEventListener('pointermove', e => {
    const b = g.getBoundingClientRect(), col = getComputedStyle(g).gridTemplateColumns.split(' ').length, t = b.width / col;
    const c = cases[Math.floor((e.clientY - b.top) / t) * col + Math.floor((e.clientX - b.left) / t)];
    if (c) allumer(c, (Math.floor(e.clientX / t) % 2) ? 'r' : 'v');
  });
  if (!calme) setInterval(() => {
    const b = g.getBoundingClientRect();
    if (b.bottom < 0 || b.top > innerHeight) return;
    allumer(cases[Math.floor(Math.random() * 40)], Math.random() < .5 ? 'r' : 'v');
  }, 260);
}
trame($('.hero'));
trame($('.plan'));
for (const p of ['fashion looks good', 'who is H&M?', 'really green?']) pageDe(p).classList.add('trame');
pageDe('the Higg Index').classList.add('trame');

/* ── le nom en géant et la fenêtre où les photos défilent ── */
const couv = pageDe('cover story'), figure = $('figure', couv);
figure.className = 'fenetre';
const geant = el('p', 'geant', null, 'girlss');
geant.setAttribute('aria-hidden', 'true');
figure.before(geant);
const photo = $('img', figure), suite = ['cover', 'walk', 'glasses', 'jeans', 'studio', 'crouch', 'runway'].map(n => `../img/${n}.jpg`);
suite.forEach(s => { new Image().src = s; });
let tour = 0, ouverture = 0;
if (!calme) setInterval(() => {
  if (ouverture > .6) { photo.src = suite[0]; return; }
  photo.src = suite[++tour % suite.length];
}, 700);

/* ── les 7 façons deviennent des cartes ── */
const rows = $('.rows'), cartes = el('div', 'cartes');
const regle = $('.ways .rule-note');
$$('details', rows).forEach(d => {
  const carte = el('button', 'carte', cartes), face = el('span', 'face', carte), dos = el('span', 'dos', carte);
  const titre = [...$('summary', d).childNodes].filter(n => n.nodeType === 3).map(n => n.textContent).join('');
  el('b', '', face, $('summary b', d).textContent);
  el('strong', '', face, titre);
  el('small', '', dos, $('summary b', d).textContent + ' — ' + titre);
  el('p', '', dos, $('p', d).textContent);
  carte.type = 'button';
  carte.addEventListener('click', () => carte.classList.toggle('tournee'));
});
const or = el('div', 'carte or', cartes), orFace = el('span', 'face', or);
el('b', '', orFace, '✳');
el('strong', '', orFace, regle.textContent.replace('The golden rule', 'The golden rule:'));
rows.replaceWith(cartes);
regle.remove();

/* ── sommaire : une étiquette par ligne ── */
$$('.index a').forEach(a => el('em', 'tag', a, 'Read ↗'));

/* ── fin : l'invitation avant l'équipe ── */
const appel = el('h2', 'appel');
appel.innerHTML = 'Look <em>closer.</em>';
$('.foot .grid').prepend(appel);

/* ── apparitions ── */
for (const list of $$('.list')) [...list.children].forEach((c, i) => c.style.setProperty('--n', i));
const vus = new IntersectionObserver(list => list.forEach(e => {
  if (!e.isIntersecting) return;
  vus.unobserve(e.target);
  e.target.classList.add('in');
  if (e.target.matches('.numbers')) compter(e.target);
  if (e.target === cartes) [...cartes.children].slice(0, 7).forEach((c, i) => {
    setTimeout(() => c.classList.add('tournee'), 700 + i * 160);
    setTimeout(() => c.classList.remove('tournee'), 2300 + i * 160);
  });
}), { rootMargin: '0px 0px -14% 0px' });
$$('h2[data-lines], [data-rise], .chapter figure, .numbers, .list, .timeline li').forEach(n => vus.observe(n));
vus.observe(cartes);

function compter(box) {
  if (calme) return;
  for (const n of $$('[data-count]', box)) {
    const fin = +n.dataset.count, debut = +(n.dataset.from || 0), apres = n.dataset.suffix || '';
    const dec = n.dataset.count.includes('.') ? 1 : 0, t0 = performance.now();
    const pas = now => {
      const k = Math.min(1, (now - t0) / 1800), v = debut + (fin - debut) * (1 - (1 - k) ** 4);
      n.textContent = (fin === 4000 ? Math.round(v).toLocaleString('en-US') : v.toFixed(dec)) + apres;
      if (k < 1) requestAnimationFrame(pas);
    };
    requestAnimationFrame(pas);
  }
}

/* ── ce qui suit le défilement ── */
const barre = $('.progress'), liens = $$('.bar a'), ancres = liens.map(a => document.getElementById(a.hash.slice(1)));
const bandes = $$('.band').map(b => ({ b, run: b.firstElementChild }));
const track = $('.track'), etapes = $('.steps'), range = $('#range');
let trajet = 0, pris = false;
const vu = b => b.bottom > 0 && b.top < innerHeight;

function mesurer() {
  etapes.style.translate = '';
  trajet = Math.max(0, etapes.scrollWidth - innerWidth);
  track.style.height = innerHeight - 58 + trajet + 'px';
}
function defile() {
  barre.style.setProperty('--p', serre(scrollY / (document.documentElement.scrollHeight - innerHeight)));
  let ici = 0;
  ancres.forEach((a, i) => { if (a.getBoundingClientRect().top < innerHeight / 2) ici = i; });
  liens.forEach((a, i) => a.classList.toggle('ici', i === ici));

  const cb = couv.getBoundingClientRect();
  ouverture = serre((58 - cb.top) / (cb.height - innerHeight));
  if (vu(cb)) {
    const k = serre(ouverture * 1.3), petit = Math.min(innerWidth, innerHeight) * .42;
    figure.style.setProperty('--lw', petit + (innerWidth - petit) * k * k + 'px');
    figure.style.setProperty('--lh', petit + (innerHeight - 58 - petit) * k * k + 'px');
    figure.style.setProperty('--cap', serre((k - .9) * 10));
    geant.style.translate = `${(ouverture - .3) * -12}vw 0`;
  }
  for (const { b, run } of bandes) {
    if (!vu(b.getBoundingClientRect())) continue;
    run.style.translate = `${-((scrollY * .6) % (run.scrollWidth / 4))}px 0`;
  }
  const tb = track.getBoundingClientRect();
  etapes.style.translate = `${-serre((58 - tb.top) / Math.max(1, trajet)) * trajet}px 0`;
  for (const a of $$('.index a')) a.style.setProperty('--lu', serre((innerHeight * .9 - a.getBoundingClientRect().top) / (innerHeight * .3)));
  for (const l of lectures) {
    const box = l.getBoundingClientRect();
    if (!vu(box)) continue;
    const liste = $$('.w', l), n = Math.ceil(serre((innerHeight * .92 - box.top) / (innerHeight * .45)) * liste.length);
    liste.forEach((w, i) => w.classList.toggle('on', i < n));
  }
  if (!pris) {
    const gb = $('.gauge').getBoundingClientRect(), v = Math.round(5 + serre((innerHeight * .75 - gb.top) / (innerHeight * .55)) * 55);
    if (+range.value !== v) { range.value = v; jauge(); }
  }
  const rb = $('.rrr').getBoundingClientRect();
  if (vu(rb) && !calme) {
    const r = serre((innerHeight - rb.top) / (innerHeight * .8));
    $$('.rrr li').forEach((li, i) => { li.style.translate = `${(1 - r) ** 2 * (i % 2 ? 45 : -45)}vw 0`; });
  }
}

/* ── 100 carreaux ── */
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
}, { threshold: .8 });
regard.observe(eau);

/* ── à cocher ── */
$('.checks').addEventListener('change', () => {
  const n = $$('.checks input:checked').length;
  $('#score').textContent = n;
  if (n !== 6 || calme) return;
  const de = $('#score').getBoundingClientRect();
  for (let i = 0; i < 70; i++) {
    const c = el('i', 'confetti', document.body);
    c.style.cssText = `left:${de.left}px;top:${de.top}px;background:var(--${['rose-vif', 'menthe', 'olive', 'rose'][i % 4]})`;
    const x = (Math.random() - .25) * 800, y = -100 - Math.random() * 300;
    c.animate([{ translate: '0 0' }, { translate: `${x * .6}px ${y}px`, offset: .4 }, { translate: `${x}px ${y + 600}px`, rotate: '500deg', opacity: 0 }],
      { duration: 1500 + Math.random() * 900, easing: 'cubic-bezier(.3,.6,.6,1)' }).onfinish = () => c.remove();
  }
});

/* ── souris : le carré qui suit, l'aperçu du sommaire ── */
if (matchMedia('(pointer: fine)').matches && !calme) {
  const point = el('i', 'point', document.body), apercu = el('div', 'apercu', document.body), vue = el('img', '', apercu);
  vue.alt = '';
  let x = -100, y = -100, cx = x, cy = y;
  addEventListener('pointermove', e => {
    x = e.clientX; y = e.clientY;
    point.classList.toggle('grand', !!e.target.closest('a, button, label, input'));
    apercu.style.left = x + 'px';
    apercu.style.top = y + 'px';
  });
  const suivre = () => {
    cx += (x - cx) * .2; cy += (y - cy) * .2;
    point.style.translate = `${cx}px ${cy}px`;
    requestAnimationFrame(suivre);
  };
  suivre();
  for (const a of $$('.index a')) {
    a.addEventListener('pointerenter', () => { vue.src = $('img', a).src; apercu.classList.add('on'); });
    a.addEventListener('pointerleave', () => apercu.classList.remove('on'));
  }
}

/* ── l'entrée : un compteur ── */
const entree = $('.entree'), compteur = $('b', entree);
let pct = 0;
const monte = setInterval(() => {
  pct = Math.min(100, pct + 4);
  compteur.textContent = pct;
  if (pct < 100) return;
  clearInterval(monte);
  entree.classList.add('fini');
  setTimeout(() => entree.remove(), 1200);
}, 40);

addEventListener('scroll', defile, { passive: true });
addEventListener('resize', () => { mesurer(); defile(); });
document.fonts.ready.then(() => { mesurer(); defile(); });
mesurer();
defile();
