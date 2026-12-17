/* La presse.
   1. À l'ouverture : la page affichée est « photographiée », imprimée sur la bande, et la caméra
      finit exactement de face : le site prend le relais sans décalage.
   2. Au milieu et à la fin : la bande revient, entraînée par le défilement.
   3. « Press view » : on reprend la machine à la main. */
import { creerPresse, trajet, cles, FOV } from './moteur.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const el = (tag, cls, parent, text) => {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text !== undefined) n.textContent = text;
  parent?.append(n);
  return n;
};
const calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
const pageDe = name => $(`.page[data-name="${name}"]`);
const serre = v => Math.max(0, Math.min(1, v));
const doux = k => k * k * (3 - 2 * k);
const PAPIER = getComputedStyle(document.documentElement).getPropertyValue('--fond').trim();
const ENCRE = '#24301a', ROSE = '#f1d1d9';
const TEINTES = ['#e39db1', ROSE, '#bce3a4', '#838f58', ENCRE];
const ouvert = () => document.documentElement.classList.remove('sous-presse');

/* ═══ le journal : légendes, coupes entre les pages ═══ */
for (const fig of $$('.chapter figure')) {
  const alt = $('img', fig)?.alt;
  if (alt && !$('figcaption', fig)) el('figcaption', 'legende', fig, alt);
}
const MIRE = '<i class="mire"><s></s><s></s><s></s><s></s><s></s></i>';
const tete = (rubrique, numero) => `<header class="folio"><b>The <em>Girlss</em></b>${MIRE}<span>Page ${numero} · ${rubrique}</span></header>`;
const RUBRIQUES = [
  [2, 'Editor’s note', ['editor']],
  [3, 'Greenwashing', ['fashion looks good', 'greenwashing', '7 ways to spot it', 'real labels']],
  [4, 'H&amp;M', ['who is H&M?', 'why H&M?', 'the real cost', 'don’t worry', 'clever marketing?', 'how much is recycled?']],
  [5, 'Data &amp; court', ['the Higg Index', '−20% or +20%?', 'going to court', 'by the numbers', 'follow the T-shirt', 'making it', 'moving it', 'after we buy it', 'promises vs reality']],
  [6, 'Shop smarter', ['shop smarter', 'really green?', 'reduce, reuse']],
  [7, 'About us', ['about us']],
];
for (const [numero, rubrique, noms] of RUBRIQUES) for (const nom of noms) pageDe(nom)?.insertAdjacentHTML('afterbegin', tete(rubrique, numero));

/* ═══ photographier la page ═══ */
/* redessine dans x ce qui est affiché entre les hauteurs « haut » et « bas » de la fenêtre */
function tirer(x, racines, haut, bas, ecran = bas) {
  const dehors = r => r.width <= 0 || r.height <= 0 || r.bottom < haut || r.top > bas;
  const texte = (noeud, s) => {
    const brut = noeud.textContent;
    if (!brut.trim()) return;
    x.font = `${s.fontStyle} ${s.fontWeight} ${s.fontSize} ${s.fontFamily}`;
    x.fillStyle = s.color;
    x.letterSpacing = s.letterSpacing === 'normal' ? '0px' : s.letterSpacing;
    x.textBaseline = 'alphabetic';
    x.textAlign = 'left';
    const m = x.measureText('Hg'), a = m.fontBoundingBoxAscent, d = m.fontBoundingBoxDescent;
    const casse = t => s.textTransform === 'uppercase' ? t.toUpperCase() : t;
    const range = document.createRange();
    const base = r => r.top + (r.height - a - d) / 2 + a;
    const poser = (t, r) => x.fillText(casse(t), r.left, base(r));
    for (const mot of brut.matchAll(/\S+/g)) {
      range.setStart(noeud, mot.index);
      range.setEnd(noeud, mot.index + mot[0].length);
      const rects = range.getClientRects();
      if (!rects.length || dehors(rects[0])) continue;
      if (rects.length === 1) { poser(mot[0], rects[0]); continue; }
      /* mot coupé sur deux lignes : lettre par lettre, avec son trait d'union */
      let dernier = null;
      for (let i = 0; i < mot[0].length; i++) {
        range.setStart(noeud, mot.index + i);
        range.setEnd(noeud, mot.index + i + 1);
        const r = range.getClientRects()[0];
        if (!r) continue;
        if (dernier && r.top > dernier.top + 2 && mot[0][i - 1] !== '-') x.fillText('-', dernier.right, base(dernier));
        poser(mot[0][i], r);
        dernier = r;
      }
    }
  };
  const marcher = n => {
    const r = n.getBoundingClientRect(), s = getComputedStyle(n);
    if (s.display === 'none' || s.visibility === 'hidden' || (+s.opacity === 0 && r.top < ecran)) return;
    if (!dehors(r)) {
      if (s.backgroundColor !== 'rgba(0, 0, 0, 0)') { x.fillStyle = s.backgroundColor; x.fillRect(r.left, r.top, r.width, r.height); }
      for (const c of ['Top', 'Bottom', 'Left', 'Right']) {
        const e = parseFloat(s[`border${c}Width`]);
        if (!e || s[`border${c}Style`] === 'none') continue;
        x.fillStyle = s[`border${c}Color`];
        if (c === 'Top') x.fillRect(r.left, r.top, r.width, e);
        else if (c === 'Bottom') x.fillRect(r.left, r.bottom - e, r.width, e);
        else if (c === 'Left') x.fillRect(r.left, r.top, e, r.height);
        else x.fillRect(r.right - e, r.top, e, r.height);
      }
      if (n.tagName === 'IMG' && n.complete && n.naturalWidth) {
        const k = Math.max(r.width / n.naturalWidth, r.height / n.naturalHeight), sw = r.width / k, sh = r.height / k;
        x.drawImage(n, (n.naturalWidth - sw) / 2, (n.naturalHeight - sh) / 2, sw, sh, r.left, r.top, r.width, r.height);
      }
    }
    for (const enfant of n.childNodes) {
      if (enfant.nodeType === 1 && !enfant.matches('script, .entree, .cases')) marcher(enfant);
      else if (enfant.nodeType === 3) texte(enfant, s);
    }
  };
  for (const n of racines) if (n) marcher(n);
}

/* une « planche » : un écran fixe du site, que la presse peut reproduire au pixel */
function photoPlanche(x, planche, y, h) {
  const r = planche.getBoundingClientRect();
  x.save();
  x.translate(-r.left, y - r.top);
  x.beginPath();
  const haut = Math.min(r.height, h);
  x.rect(r.left, r.top, r.width, haut);
  x.clip();
  tirer(x, [planche], r.top, r.top + haut);
  x.restore();
}

function peindre(largeur, hauteur, ecran, dpr, marge) {
  const bord = Math.round(largeur * marge), toile = document.createElement('canvas');
  toile.width = Math.round((largeur + bord * 2) * dpr);
  toile.height = Math.round(hauteur * dpr);
  const x = toile.getContext('2d');
  x.scale(dpr, dpr);
  x.fillStyle = PAPIER;
  x.fillRect(0, 0, largeur + bord * 2, hauteur);
  x.save();
  x.translate(bord, 0);
  x.beginPath();
  x.rect(0, 0, largeur, hauteur - 90);
  x.clip();

  tirer(x, [$('main'), $('header.bar')], 0, hauteur, ecran);
  x.restore();

  /* marges de l'imprimeur : repères et bande de couleurs (hors écran une fois de face) */
  for (let y = 24, i = 0; y < hauteur - 100; y += 34, i++) {
    x.fillStyle = TEINTES[i % 5];
    x.fillRect(bord * .28, y, bord * .42, 26);
    x.fillRect(largeur + bord * 1.3, y, bord * .42, 26);
  }
  x.strokeStyle = ENCRE;
  x.lineWidth = 1.2;
  for (let y = 60; y < hauteur; y += ecran * .62) for (const cx of [bord * .5, largeur + bord * 1.5]) {
    x.beginPath();
    x.arc(cx, y, 9, 0, Math.PI * 2);
    x.moveTo(cx - 16, y); x.lineTo(cx + 16, y); x.moveTo(cx, y - 16); x.lineTo(cx, y + 16);
    x.stroke();
  }
  /* la coupe entre deux exemplaires */
  x.setLineDash([10, 8]);
  x.beginPath(); x.moveTo(0, hauteur - 45); x.lineTo(largeur + bord * 2, hauteur - 45); x.stroke();
  x.setLineDash([]);
  x.fillStyle = ENCRE;
  x.font = '400 13px "DM Mono"';
  x.letterSpacing = '2px';
  x.textAlign = 'center';
  x.fillText('✂  THE GIRLSS · CUT HERE  ✂', bord + largeur / 2, hauteur - 56);
  return toile;
}

const W = 1200;
const propre = t => (t || '').replace(/\s+/g, ' ').trim();
const titreDe = nom => {
  const h = $('h2', pageDe(nom)), mots = $$('.ln > span', h).map(s => s.textContent);
  return propre(mots.length ? mots.join(' ') : h.textContent);
};

/* une presse chargée des pages du site, telles qu'elles sont à l'écran */
function atelier(toile, elements) {
  const moteur = creerPresse(toile);
  if (!moteur) return null;
  const l = document.documentElement.clientWidth, h = document.documentElement.clientHeight - 58, marge = .06;
  const dpr = Math.min(devicePixelRatio, 1.5, moteur.max / (h * elements.length), moteur.max / (l * 1.14));
  moteur.construire(l, h, marge);
  /* le temps de la photo, tout ce qui apparaît au défilement est montré */
  document.documentElement.classList.add('photo');
  const { toile: image, periode } = plaque(elements, l, h, dpr, marge, 0);
  document.documentElement.classList.remove('photo');
  moteur.imprimer(image, periode);
  const images = cles(l, h);
  let ratio = 1;
  return {
    h, total: periode,
    taille() {
      const w = toile.clientWidth, haut = toile.clientHeight;
      ratio = w / haut;
      moteur.taille(w, haut, Math.min(devicePixelRatio, 1.5));
    },
    vue(k, etat) {
      const cam = trajet(images, k), recul = Math.max(1, (l / h) / ratio * 1.04);
      cam.eye = cam.eye.map((v, i) => cam.target[i] + (v - cam.target[i]) * recul);
      moteur.dessiner({ cam, ...etat });
    },
  };
}

/* ═══ 1. l'ouverture ═══ */
async function ouverture() {
  const fige = new URLSearchParams(location.search).get('at');
  if (fige === null && (calme || scrollY > 40 || location.hash)) return ouvert();
  const toile = el('canvas', 'presse ouverture');
  const moteur = creerPresse(toile);
  if (!moteur) return ouvert();
  await Promise.all(['400 100px "Instrument Serif"', 'italic 400 100px "Instrument Serif"', '400 20px "Inter Tight"', '400 18px "Newsreader"', 'italic 400 18px "Newsreader"', '400 12px "DM Mono"'].map(f => document.fonts.load(f)));
  await document.fonts.ready;
  await Promise.all($$('main img').slice(0, 3).map(i => i.decode().catch(() => {})));
  await new Promise(r => setTimeout(r, 60));

  const l = document.documentElement.clientWidth, h = document.documentElement.clientHeight;
  const dpr = Math.min(devicePixelRatio, 2, moteur.max / (h * 2.2), moteur.max / (l * 1.14));
  const marge = .06, periode = Math.round(h * 2 + 90);
  toile.style.width = l + 'px';
  toile.style.height = h + 'px';
  document.body.append(toile);
  moteur.taille(l, h, dpr);
  moteur.construire(l, h, marge);
  moteur.imprimer(peindre(l, periode, h, dpr, marge), periode);
  const images = cles(l, h);

  const cadran = el('div', 'cadran', document.body);
  const etat = el('span', '', cadran, 'Press running'), jauge = el('b', '', cadran), passer = el('button', '', cadran, 'Skip ↓');
  for (let i = 0; i < 24; i++) el('i', '', jauge);

  const DUREE = 5600, D = periode * 7;
  let debut = null, fini = false, boucle = 0;
  const bloquer = e => e.preventDefault();
  const touches = e => { if (e.key === 'Escape') finir(); else if (/^(Arrow|Page|Home|End| )/.test(e.key)) e.preventDefault(); };
  const largeurAvant = innerWidth;
  const retaille = () => { if (innerWidth !== largeurAvant) finir(); };
  addEventListener('wheel', bloquer, { passive: false });
  addEventListener('touchmove', bloquer, { passive: false });
  addEventListener('keydown', touches);
  addEventListener('resize', retaille);
  passer.addEventListener('click', () => finir());
  toile.addEventListener('webglcontextlost', () => finir());

  function image(k) {
    const c = serre(k / .94), reste = D * (1 - k) ** 3, vitesse = 3 * D * (1 - k) ** 2 / (DUREE / 1000);
    moteur.dessiner({ cam: trajet(images, c * .7 + doux(c) * .3), course: reste, vitesse, plat: doux(serre((k - .72) / .22)), temps: k * DUREE / 1000 });
    const n = Math.round((1 - k) ** 1.5 * 24);
    [...jauge.children].forEach((t, i) => t.classList.toggle('on', i < n));
    etat.textContent = k < .5 ? 'Press running' : k < .9 ? 'Press slowing' : 'Press stopped · cut';
  }
  function pas(t) {
    debut ??= t;
    const k = serre((t - debut) / DUREE);
    image(k);
    if (k >= 1) finir(); else boucle = requestAnimationFrame(pas);
  }
  function finir() {
    if (fini) return;
    fini = true;
    cancelAnimationFrame(boucle);
    image(1);
    removeEventListener('wheel', bloquer);
    removeEventListener('touchmove', bloquer);
    removeEventListener('keydown', touches);
    removeEventListener('resize', retaille);
    cadran.classList.add('parti');
    const ranger = () => { toile.remove(); cadran.remove(); moteur.liberer(); };
    toile.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 180, fill: 'forwards' });
    setTimeout(ranger, 260);
    document.documentElement.classList.remove('imprime');
  }
  if (fige !== null) { image(serre(+fige)); ouvert(); return; }
  document.documentElement.classList.add('imprime');
  image(0);
  ouvert();
  boucle = requestAnimationFrame(pas);
}

/* ═══ 2. les passages : d'une page à l'autre à travers la machine ═══ */
const planche = (cls, html) => {
  const n = el('div', 'planche ' + cls);
  n.innerHTML = html;
  return n;
};
const securise = t => propre(t).replace(/&/g, '&amp;').replace(/</g, '&lt;');
/* les deux derniers mots en italique, comme les titres du site */
const titrer = t => { const m = t.split(' '); return m.length < 3 ? t : `${m.slice(0, -2).join(' ')} <em>${m.slice(-2).join(' ')}</em>`; };

/* la plaque : la planche quittée, une bande de coupe, la planche rejointe */
function plaque(planches, l, h, dpr, marge, vide) {
  const bord = Math.round(l * marge), toile = document.createElement('canvas');
  const periode = (h + vide) * planches.length;
  toile.width = Math.round((l + bord * 2) * dpr);
  toile.height = Math.round(periode * dpr);
  const x = toile.getContext('2d');
  x.scale(dpr, dpr);
  x.fillStyle = PAPIER;
  x.fillRect(0, 0, l + bord * 2, periode);
  planches.forEach((pl, i) => {
    const y = i * (h + vide);
    x.save(); x.translate(bord, 0); photoPlanche(x, pl, y, h); x.restore();
    if (vide) {
      x.strokeStyle = ENCRE; x.lineWidth = 1.2; x.setLineDash([10, 8]);
      x.beginPath(); x.moveTo(0, y + h + vide / 2); x.lineTo(l + bord * 2, y + h + vide / 2); x.stroke(); x.setLineDash([]);
    }
    for (let k = 0, q = y + 20; q < y + h - 30; q += 34, k++) {
      x.fillStyle = TEINTES[k % 5];
      x.fillRect(bord * .28, q, bord * .42, 26);
      x.fillRect(l + bord * 1.3, q, bord * .42, 26);
    }
  });
  return { toile, periode };
}

/* un écran posé sur le site, piloté par le défilement entre deux planches */
function scene(classe) {
  const toile = el('canvas', 'traversee ' + classe, document.body);
  toile.hidden = true;
  return { toile, moteur: null };
}
function mesures(moteur) {
  const l = document.documentElement.clientWidth, h = document.documentElement.clientHeight - 58;
  return { l, h, dpr: Math.min(devicePixelRatio, 1.75, moteur.max / (h * 2.4), moteur.max / (l * 1.14)) };
}
const suites = [];
let boucle = 0, dernier = 0;
function animer(t) {
  const dt = Math.min(.05, (t - dernier) / 1000 || .016);
  dernier = t;
  let encore = false;
  for (const s of suites) if (s(dt, t / 1000)) encore = true;
  boucle = encore ? requestAnimationFrame(animer) : 0;
}
const reveiller = () => { if (!boucle) { dernier = performance.now(); boucle = requestAnimationFrame(animer); } };
addEventListener('scroll', reveiller, { passive: true });

function suivre(section, depart, arrivee, ecran, preparer, garderFin) {
  let glisse = null, pret = null;
  const cible = () => {
    const a = depart.getBoundingClientRect().top - 58, b = arrivee.getBoundingClientRect().top - 58;
    return serre(-a / Math.max(1, b - a));
  };
  const jeter = () => { pret?.moteur.liberer(); pret = null; ecran.toile.remove(); Object.assign(ecran, scene(ecran.toile.classList[1])); };
  addEventListener('resize', () => {
    if (pret && (pret.l !== document.documentElement.clientWidth || Math.abs(pret.h - (document.documentElement.clientHeight - 58)) > 90)) jeter();
    reveiller();
  });
  suites.push((dt, temps) => {
    const k = cible(), r = section.getBoundingClientRect();
    if (r.top > innerHeight * 2.5 || (r.bottom < -innerHeight && !garderFin)) { ecran.toile.hidden = true; glisse = null; return false; }
    if (!pret) {
      pret = preparer(ecran.toile);
      if (!pret) return false;
    }
    if (glisse === null || Math.abs(k - glisse) > .6) glisse = k;
    const avant = glisse;
    glisse += (k - glisse) * Math.min(1, dt * 9);
    if (Math.abs(k - glisse) < .0006) glisse = k;
    const visible = glisse > .001 && (garderFin || glisse < .999);
    if (visible) pret.dessiner(glisse, Math.abs(glisse - avant) / dt, temps);
    ecran.toile.hidden = !visible;
    return glisse !== k;
  });
}

function poser(ecran, m, l, h, dpr) {
  ecran.toile.style.width = l + 'px';
  ecran.toile.style.height = h + 'px';
  m.taille(l, h, dpr);
}

function passageEntre(avant, a, b, cote) {
  if (calme || !avant) return;
  const section = el('section', 'passage'), trou = el('div', 'trou');
  section.append(a, trou, b);
  avant.before(section);
  suivre(section, a, b, scene('p' + suites.length), toile => {
    const m = creerPresse(toile);
    if (!m) return null;
    const { l, h, dpr } = mesures(m), marge = .06, vide = Math.round(h * .12);
    poser({ toile }, m, l, h, dpr);
    const gare = m.passage(l, h, marge);
    const { toile: image, periode } = plaque([a, b], l, h, dpr, marge, vide);
    m.imprimer(image, periode);
    const c = h / 2 / Math.tan(FOV / 2), L = l * Math.min(1, l / h + .2), deg = Math.PI / 180, { y, z } = gare;
    const cles = [
      { at: 0, eye: [0, 0, c], target: [0, 0, 0], fov: FOV, roll: 0 },
      { at: .24, eye: [cote * L * .72, h * .42, c * 1.05], target: [0, -h * .4, -h * .35], fov: 42 * deg, roll: cote * .05 },
      { at: .5, eye: [cote * L * 1.02, y * .35, h * 1.2], target: [0, y * .5, -h * 1.05], fov: 46 * deg, roll: cote * .02 },
      { at: .78, eye: [cote * l * .24, y + h * .3, z + c * 1.14], target: [0, y + h * .03, z], fov: 33 * deg, roll: 0 },
      { at: 1, eye: [0, y, z + c], target: [0, y, z], fov: FOV, roll: 0 },
    ];
    /* la bande avance pour que la planche suivante tombe pile à l'arrivée */
    const but = ((h + vide - (gare.s2 - gare.s1)) % periode + periode) % periode - periode * 2;
    const course = k => but * k * k * (3 - 2 * k);
    return {
      moteur: m, l, h,
      dessiner(k, allure, temps) {
        const plat = Math.max(doux(serre(1 - k / .14)), doux(serre((k - .82) / .18)));
        const pente = Math.abs(but) * 6 * k * (1 - k);
        m.dessiner({ cam: trajet(cles, k), course: course(k), vitesse: pente * allure * (1 - plat), plat, temps });
      },
    };
  });
}

function finDePresse(apres, a) {
  if (calme) return;
  const section = el('section', 'passage bout'), trou = el('div', 'trou'), arret = el('div', 'arret');
  section.append(a, trou, arret);
  apres.after(section);
  const mot = el('div', 'dernier', document.body);
  mot.innerHTML = '<p>Press stopped</p><h2>End of the <em>run.</em></h2><button type="button">Print it again ↑</button>';
  $('button', mot).addEventListener('click', () => { history.scrollRestoration = 'manual'; scrollTo({ top: 0, behavior: 'instant' }); location.reload(); });
  suivre(section, a, arret, scene('derniere'), toile => {
    const m = creerPresse(toile);
    if (!m) return null;
    const { l, h, dpr } = mesures(m), marge = .06;
    poser({ toile }, m, l, h, dpr);
    const tapis = m.fin(l, h, marge);
    const { toile: image, periode } = plaque([a], l, h, dpr, marge, 0);
    m.imprimer(image, periode);
    const c = h / 2 / Math.tan(FOV / 2), deg = Math.PI / 180, d = h * 2.35;
    const cles = [
      { at: 0, eye: [0, 0, c], target: [0, 0, 0], fov: FOV, roll: 0 },
      { at: .24, eye: [l * .55, h * .3, c * 1.25], target: [0, h * .08, 0], fov: 40 * deg, roll: .04 },
      { at: .55, eye: [-l * .48, h * .12, c * 1.2], target: [0, -h * .12, 0], fov: 38 * deg, roll: -.02 },
      { at: 1, eye: [0, tapis.y + d * .96, tapis.z + d * .26], target: [0, tapis.y, tapis.z - h * .1], fov: 34 * deg, roll: 0 },
    ];
    return {
      moteur: m, l, h,
      dessiner(k, allure, temps) {
        m.plier(k);
        m.dessiner({ cam: trajet(cles, k), course: -k * h * 1.5, vitesse: 0, plat: doux(serre(1 - k / .12)), temps });
      },
    };
  }, true);
  /* le mot de la fin apparaît quand l'exemplaire est posé */
  addEventListener('scroll', () => mot.classList.toggle('la', arret.getBoundingClientRect().top - 58 < innerHeight * .12), { passive: true });
}

/* ═══ 3. la vue presse ═══ */
function vuePresse(ouvrir, pages) {
  let boite, toile, a, lire, course = 0, vitesse = 0, saisi = null, boucle = 0, dernier = 0;
  const n = () => Math.floor((((a.h * .5 + course) % a.total) + a.total) % a.total / a.h);
  function pas(t) {
    boucle = requestAnimationFrame(pas);
    const dt = Math.min(.05, (t - dernier) / 1000 || .016);
    dernier = t;
    if (saisi === null) { course -= vitesse * dt; vitesse += (260 - vitesse) * Math.min(1, dt * 1.6); }
    a.vue(.64, { course, vitesse, plat: 0, temps: t / 1000 });
    lire.textContent = `Read ${pages[n()][0]} ↗`;
  }
  function fermer() {
    if (!boite || boite.hidden) return;
    boite.hidden = true;
    cancelAnimationFrame(boucle);
  }
  function monter() {
    boite = el('div', 'presse vue', document.body);
    toile = el('canvas', '', boite);
    const note = el('p', '', boite, 'Press view');
    el('br', '', note);
    note.append('Drag or scroll to run the press.');
    el('button', 'fermer', boite, 'Close').addEventListener('click', fermer);
    lire = el('button', 'lire', boite, '');
    lire.addEventListener('click', () => {
      const but = pages[n()][1];
      fermer();
      scrollTo({ top: but.getBoundingClientRect().top + scrollY - 58, behavior: 'instant' });
    });
    toile.addEventListener('pointerdown', e => { saisi = e.clientY; vitesse = 0; toile.setPointerCapture(e.pointerId); });
    toile.addEventListener('pointermove', e => {
      if (saisi === null) return;
      const d = (e.clientY - saisi) / innerHeight * 1400;
      saisi = e.clientY;
      course -= d;
      vitesse = d * 40;
    });
    for (const fin of ['pointerup', 'pointercancel']) toile.addEventListener(fin, () => { saisi = null; });
    boite.addEventListener('wheel', e => { e.preventDefault(); vitesse = Math.max(-5000, Math.min(5000, vitesse + e.deltaY * 4)); }, { passive: false });
    a = atelier(toile, pages.map(q => q[1]));
  }
  ouvrir.addEventListener('click', () => {
    if (!boite) monter();
    if (!a) { boite.remove(); ouvrir.remove(); return; }
    boite.hidden = false;
    a.taille();
    vitesse = 1800;
    cancelAnimationFrame(boucle);
    dernier = performance.now();
    boucle = requestAnimationFrame(pas);
  });
  addEventListener('resize', () => {
    if (!boite) return;
    fermer();
    boite.remove();
    boite = a = null;
    course = 0;
  });
  addEventListener('keydown', e => { if (e.key === 'Escape') fermer(); });
}

async function lancer() {
  const ouvrir = el('button', 'ouvrir', document.body, 'Press view');
  try { await ouverture(); } catch (e) { console.error(e); ouvert(); $$('.ouverture, .cadran').forEach(n => n.remove()); }

  await document.fonts.ready;
  const citations = $$('.quote').filter(q => !q.closest('.full')).map(q => securise(q.textContent));
  const entre = (i, nom, rubrique, numero, image, cote) => {
    const page = pageDe(nom);
    if (!page) return;
    const titre = securise(titreDe(nom)), chapo = securise(($('.lead', page) || $('.lead-s, .text p', page))?.textContent);
    const sortie = planche('sortie', `${tete('To be continued', numero - 1)}<blockquote>${citations[i] || securise(titreDe(nom))}</blockquote><footer><span>Continued on page ${numero} ☞</span><span>Keep scrolling: the press is running</span></footer>`);
    const entree = planche('arrivee', `${tete(rubrique, numero)}<h2>${titrer(titre)}</h2><div><figure><img src="../img/${image}.jpg" alt=""></figure><p>${chapo}</p></div>`);
    page.classList.add('ouverte');
    $('.folio', page)?.remove();
    const avant = page.previousElementSibling?.matches('.coupe') ? page.previousElementSibling : null;
    avant?.remove();
    passageEntre(page, sortie, entree, cote);
  };
  entre(0, 'who is H&M?', 'H&amp;M', 4, 'runway', -1);
  entre(1, 'the Higg Index', 'Data &amp; court', 5, 'studio', 1);
  finDePresse($('main'), planche('fin', `${tete('Last page', 8)}<h2>Look <em>closer.</em></h2><div><p>Fashion doesn’t have to be perfect. But the information behind it should be clear.</p><p>Axelle Hertig · Aminatou Diallo · Neus Gumbau<br>TIP school project · H&amp;M and the Greenwashing</p></div>`));
  await Promise.all($$('.planche img').map(i => i.decode().catch(() => {})));
  vuePresse(ouvrir, [
    ['the front page', $('.hero').closest('.page')],
    ['the contents', pageDe('contents')],
    ['Greenwashing', pageDe('fashion looks good')],
    ['H&M', $$('.planche.arrivee')[0]],
    ['the data', $$('.planche.arrivee')[1]],
    ['Shop smarter', pageDe('shop smarter')],
  ].filter(q => q[1]));
  reveiller();
  dispatchEvent(new Event('resize'));
}
lancer();
