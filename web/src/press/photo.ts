/* « Photographier » la page : on redessine dans un canvas ce que le navigateur affiche. */
export const ENCRE = '#24301a';
export const TEINTES = ['#e39db1', '#f1d1d9', '#bce3a4', '#838f58', ENCRE];
const PAPIER = '#f8efed';

/** Redessine dans x ce qui est affiché entre les hauteurs « haut » et « bas » de la fenêtre. */
function tirer(x: CanvasRenderingContext2D, racines: (Element | null)[], haut: number, bas: number, ecran = bas) {
  const dehors = (r: DOMRect) => r.width <= 0 || r.height <= 0 || r.bottom < haut || r.top > bas;
  const texte = (noeud: Node, s: CSSStyleDeclaration) => {
    const brut = noeud.textContent ?? '';
    if (!brut.trim()) return;
    x.font = `${s.fontStyle} ${s.fontWeight} ${s.fontSize} ${s.fontFamily}`;
    x.fillStyle = s.color;
    x.letterSpacing = s.letterSpacing === 'normal' ? '0px' : s.letterSpacing;
    x.textBaseline = 'alphabetic';
    x.textAlign = 'left';
    const m = x.measureText('Hg'), a = m.fontBoundingBoxAscent, d = m.fontBoundingBoxDescent;
    const casse = (t: string) => (s.textTransform === 'uppercase' ? t.toUpperCase() : t);
    const range = document.createRange();
    const base = (r: DOMRect) => r.top + (r.height - a - d) / 2 + a;
    const poser = (t: string, r: DOMRect) => x.fillText(casse(t), r.left, base(r));
    for (const mot of brut.matchAll(/\S+/g)) {
      range.setStart(noeud, mot.index);
      range.setEnd(noeud, mot.index + mot[0].length);
      const rects = range.getClientRects();
      if (!rects.length || dehors(rects[0])) continue;
      if (rects.length === 1) { poser(mot[0], rects[0]); continue; }
      /* mot coupé sur deux lignes : lettre par lettre, avec son trait d'union */
      let dernier: DOMRect | null = null;
      for (let i = 0; i < mot[0].length; i++) {
        range.setStart(noeud, mot.index + i);
        range.setEnd(noeud, mot.index + i + 1);
        const r: DOMRect | undefined = range.getClientRects()[0];
        if (!r) continue;
        if (dernier && r.top > dernier.top + 2 && mot[0][i - 1] !== '-') x.fillText('-', dernier.right, base(dernier));
        poser(mot[0][i], r);
        dernier = r;
      }
    }
  };
  const marcher = (n: Element) => {
    const r = n.getBoundingClientRect(), s = getComputedStyle(n);
    if (s.display === 'none' || s.visibility === 'hidden' || (+s.opacity === 0 && r.top < ecran)) return;
    if (!dehors(r)) {
      if (s.backgroundColor !== 'rgba(0, 0, 0, 0)') { x.fillStyle = s.backgroundColor; x.fillRect(r.left, r.top, r.width, r.height); }
      for (const c of ['Top', 'Bottom', 'Left', 'Right'] as const) {
        const e = parseFloat(s[`border${c}Width`]);
        if (!e || s[`border${c}Style`] === 'none') continue;
        x.fillStyle = s[`border${c}Color`];
        if (c === 'Top') x.fillRect(r.left, r.top, r.width, e);
        else if (c === 'Bottom') x.fillRect(r.left, r.bottom - e, r.width, e);
        else if (c === 'Left') x.fillRect(r.left, r.top, e, r.height);
        else x.fillRect(r.right - e, r.top, e, r.height);
      }
      if (n instanceof HTMLImageElement && n.complete && n.naturalWidth) {
        const k = Math.max(r.width / n.naturalWidth, r.height / n.naturalHeight), sw = r.width / k, sh = r.height / k;
        x.drawImage(n, (n.naturalWidth - sw) / 2, (n.naturalHeight - sh) / 2, sw, sh, r.left, r.top, r.width, r.height);
      }
    }
    for (const enfant of n.childNodes) {
      if (enfant instanceof Element) { if (!enfant.matches('script')) marcher(enfant); }
      else if (enfant.nodeType === 3) texte(enfant, s);
    }
  };
  for (const n of racines) if (n) marcher(n);
}

/** L'écran d'ouverture : la page telle qu'elle est, avec les marges de l'imprimeur. */
export function peindre(largeur: number, hauteur: number, ecran: number, dpr: number, marge: number) {
  const bord = Math.round(largeur * marge), toile = document.createElement('canvas');
  toile.width = Math.round((largeur + bord * 2) * dpr);
  toile.height = Math.round(hauteur * dpr);
  const x = toile.getContext('2d')!;
  x.scale(dpr, dpr);
  x.fillStyle = PAPIER;
  x.fillRect(0, 0, largeur + bord * 2, hauteur);
  x.save();
  x.translate(bord, 0);
  x.beginPath();
  x.rect(0, 0, largeur, hauteur - 90);
  x.clip();
  tirer(x, [document.querySelector('main'), document.querySelector('header.bar')], 0, hauteur, ecran);
  x.restore();

  /* repères et bande de couleurs (hors écran une fois de face) */
  for (let y = 24, i = 0; y < hauteur - 100; y += 34, i++) {
    x.fillStyle = TEINTES[i % 5];
    x.fillRect(bord * 0.28, y, bord * 0.42, 26);
    x.fillRect(largeur + bord * 1.3, y, bord * 0.42, 26);
  }
  x.strokeStyle = ENCRE;
  x.lineWidth = 1.2;
  for (let y = 60; y < hauteur; y += ecran * 0.62) for (const cx of [bord * 0.5, largeur + bord * 1.5]) {
    x.beginPath();
    x.arc(cx, y, 9, 0, Math.PI * 2);
    x.moveTo(cx - 16, y); x.lineTo(cx + 16, y); x.moveTo(cx, y - 16); x.lineTo(cx, y + 16);
    x.stroke();
  }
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

/** La plaque : les écrans donnés l'un sous l'autre, séparés par une bande de coupe. */
export function plaque(planches: Element[], l: number, h: number, dpr: number, marge: number, vide: number) {
  const bord = Math.round(l * marge), toile = document.createElement('canvas');
  const periode = (h + vide) * planches.length;
  toile.width = Math.round((l + bord * 2) * dpr);
  toile.height = Math.round(periode * dpr);
  const x = toile.getContext('2d')!;
  x.scale(dpr, dpr);
  x.fillStyle = PAPIER;
  x.fillRect(0, 0, l + bord * 2, periode);
  planches.forEach((pl, i) => {
    const y = i * (h + vide), r = pl.getBoundingClientRect(), haut = Math.min(r.height, h);
    x.save();
    x.translate(bord - r.left, y - r.top);
    x.beginPath();
    x.rect(r.left, r.top, r.width, haut);
    x.clip();
    tirer(x, [pl], r.top, r.top + haut);
    x.restore();
    if (vide) {
      x.strokeStyle = ENCRE; x.lineWidth = 1.2; x.setLineDash([10, 8]);
      x.beginPath(); x.moveTo(0, y + h + vide / 2); x.lineTo(l + bord * 2, y + h + vide / 2); x.stroke(); x.setLineDash([]);
    }
    for (let k = 0, q = y + 20; q < y + h - 30; q += 34, k++) {
      x.fillStyle = TEINTES[k % 5];
      x.fillRect(bord * 0.28, q, bord * 0.42, 26);
      x.fillRect(l + bord * 1.3, q, bord * 0.42, 26);
    }
  });
  return { toile, periode };
}

/** Le temps d'une photo, tout ce qui apparaît au défilement est montré. */
export function enPhoto<T>(faire: () => T) {
  document.documentElement.classList.add('photo');
  try { return faire(); } finally { document.documentElement.classList.remove('photo'); }
}
