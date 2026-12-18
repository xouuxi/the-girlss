/* "Photograph" the page: redraw in a canvas what the browser is showing. */
export const INK = '#24301a';
export const TINTS = ['#e39db1', '#f1d1d9', '#bce3a4', '#838f58', INK];
const PAPER = '#f8efed';

/** Redraws into x what is shown between the "top" and "bottom" heights of the window. */
function paint(x: CanvasRenderingContext2D, roots: (Element | null)[], top: number, bottom: number, screen = bottom) {
  const outside = (r: DOMRect) => r.width <= 0 || r.height <= 0 || r.bottom < top || r.top > bottom;
  const text = (node: Node, s: CSSStyleDeclaration) => {
    const raw = node.textContent ?? '';
    if (!raw.trim()) return;
    x.font = `${s.fontStyle} ${s.fontWeight} ${s.fontSize} ${s.fontFamily}`;
    x.fillStyle = s.color;
    x.letterSpacing = s.letterSpacing === 'normal' ? '0px' : s.letterSpacing;
    x.textBaseline = 'alphabetic';
    x.textAlign = 'left';
    const m = x.measureText('Hg'),
      a = m.fontBoundingBoxAscent,
      d = m.fontBoundingBoxDescent;
    const applyCase = (t: string) => (s.textTransform === 'uppercase' ? t.toUpperCase() : t);
    const range = document.createRange();
    const base = (r: DOMRect) => r.top + (r.height - a - d) / 2 + a;
    const put = (t: string, r: DOMRect) => x.fillText(applyCase(t), r.left, base(r));
    for (const word of raw.matchAll(/\S+/g)) {
      range.setStart(node, word.index);
      range.setEnd(node, word.index + word[0].length);
      const rects = range.getClientRects();
      if (!rects.length || outside(rects[0])) continue;
      if (rects.length === 1) {
        put(word[0], rects[0]);
        continue;
      }
      /* word split over two lines: letter by letter, with its hyphen */
      let last: DOMRect | null = null;
      for (let i = 0; i < word[0].length; i++) {
        range.setStart(node, word.index + i);
        range.setEnd(node, word.index + i + 1);
        const r: DOMRect | undefined = range.getClientRects()[0];
        if (!r) continue;
        if (last && r.top > last.top + 2 && word[0][i - 1] !== '-') x.fillText('-', last.right, base(last));
        put(word[0][i], r);
        last = r;
      }
    }
  };
  const walk = (n: Element) => {
    const r = n.getBoundingClientRect(),
      s = getComputedStyle(n);
    if (s.display === 'none' || s.visibility === 'hidden' || (+s.opacity === 0 && r.top < screen)) return;
    if (!outside(r)) {
      if (s.backgroundColor !== 'rgba(0, 0, 0, 0)') {
        x.fillStyle = s.backgroundColor;
        x.fillRect(r.left, r.top, r.width, r.height);
      }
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
        const k = Math.max(r.width / n.naturalWidth, r.height / n.naturalHeight),
          sw = r.width / k,
          sh = r.height / k;
        x.drawImage(n, (n.naturalWidth - sw) / 2, (n.naturalHeight - sh) / 2, sw, sh, r.left, r.top, r.width, r.height);
      }
    }
    for (const child of n.childNodes) {
      if (child instanceof Element) {
        if (!child.matches('script')) walk(child);
      } else if (child.nodeType === 3) text(child, s);
    }
  };
  for (const n of roots) if (n) walk(n);
}

/** The opening screen: the page as it is, with the printer’s margins. */
export function paintOpening(width: number, height: number, screen: number, dpr: number, margin: number) {
  const edge = Math.round(width * margin),
    canvas = document.createElement('canvas');
  canvas.width = Math.round((width + edge * 2) * dpr);
  canvas.height = Math.round(height * dpr);
  const x = canvas.getContext('2d')!;
  x.scale(dpr, dpr);
  x.fillStyle = PAPER;
  x.fillRect(0, 0, width + edge * 2, height);
  x.save();
  x.translate(edge, 0);
  x.beginPath();
  x.rect(0, 0, width, height - 90);
  x.clip();
  paint(x, [document.querySelector('main'), document.querySelector('header.bar')], 0, height, screen);
  x.restore();

  /* registration marks and colour bar (off screen once head-on) */
  for (let y = 24, i = 0; y < height - 100; y += 34, i++) {
    x.fillStyle = TINTS[i % 5];
    x.fillRect(edge * 0.28, y, edge * 0.42, 26);
    x.fillRect(width + edge * 1.3, y, edge * 0.42, 26);
  }
  x.strokeStyle = INK;
  x.lineWidth = 1.2;
  for (let y = 60; y < height; y += screen * 0.62)
    for (const cx of [edge * 0.5, width + edge * 1.5]) {
      x.beginPath();
      x.arc(cx, y, 9, 0, Math.PI * 2);
      x.moveTo(cx - 16, y);
      x.lineTo(cx + 16, y);
      x.moveTo(cx, y - 16);
      x.lineTo(cx, y + 16);
      x.stroke();
    }
  x.setLineDash([10, 8]);
  x.beginPath();
  x.moveTo(0, height - 45);
  x.lineTo(width + edge * 2, height - 45);
  x.stroke();
  x.setLineDash([]);
  x.fillStyle = INK;
  x.font = '400 13px "DM Mono"';
  x.letterSpacing = '2px';
  x.textAlign = 'center';
  x.fillText('✂︎  THE GIRLSS · CUT HERE  ✂︎', edge + width / 2, height - 56);
  return canvas;
}

/** The plate: the given screens one under the other, separated by a cut strip. */
export function plate(sheets: Element[], l: number, h: number, dpr: number, margin: number, gap: number) {
  const edge = Math.round(l * margin),
    canvas = document.createElement('canvas');
  const period = (h + gap) * sheets.length;
  canvas.width = Math.round((l + edge * 2) * dpr);
  canvas.height = Math.round(period * dpr);
  const x = canvas.getContext('2d')!;
  x.scale(dpr, dpr);
  x.fillStyle = PAPER;
  x.fillRect(0, 0, l + edge * 2, period);
  sheets.forEach((sheetEl, i) => {
    const y = i * (h + gap),
      r = sheetEl.getBoundingClientRect(),
      shown = Math.min(r.height, h);
    x.save();
    x.translate(edge - r.left, y - r.top);
    x.beginPath();
    x.rect(r.left, r.top, r.width, shown);
    x.clip();
    paint(x, [sheetEl], r.top, r.top + shown);
    x.restore();
    if (gap) {
      x.strokeStyle = INK;
      x.lineWidth = 1.2;
      x.setLineDash([10, 8]);
      x.beginPath();
      x.moveTo(0, y + h + gap / 2);
      x.lineTo(l + edge * 2, y + h + gap / 2);
      x.stroke();
      x.setLineDash([]);
    }
    for (let k = 0, q = y + 20; q < y + h - 30; q += 34, k++) {
      x.fillStyle = TINTS[k % 5];
      x.fillRect(edge * 0.28, q, edge * 0.42, 26);
      x.fillRect(l + edge * 1.3, q, edge * 0.42, 26);
    }
  });
  return { canvas, period };
}

/** For the duration of a photo, everything revealed on scroll is shown. */
export function forPhoto<T>(run: () => T) {
  document.documentElement.classList.add('photo');
  try {
    return run();
  } finally {
    document.documentElement.classList.remove('photo');
  }
}
