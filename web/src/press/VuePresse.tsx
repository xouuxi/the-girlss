/* « Press view » : on reprend la machine à la main. */
import * as Dialog from '@radix-ui/react-dialog';
import { useCallback, useEffect, useRef, useState } from 'react';
import { cx, vers } from '../outils';
import { useGirlss } from '../store';
import { cles, creerPresse, trajet } from './moteur';
import { enPhoto, plaque } from './photo';

const PAGES: [string, () => Element | null][] = [
  ['the front page', () => document.querySelector('[data-name="cover"]')],
  ['the contents', () => document.querySelector('[data-name="contents"]')],
  ['Greenwashing', () => document.querySelector('[data-name="fashion looks good"]')],
  ['H&M', () => document.querySelectorAll('.planche.arrivee')[0] ?? document.querySelector('[data-name="who is H&M?"]')],
  ['the data', () => document.querySelectorAll('.planche.arrivee')[1] ?? document.querySelector('[data-name="the Higg Index"]')],
  ['Shop smarter', () => document.querySelector('[data-name="shop smarter"]')],
];

/** La machine chargée des pages du site, telles qu'elles sont à l'écran. */
function Machine() {
  const setVue = useGirlss(e => e.setVue);
  const boite = useRef<HTMLDivElement | null>(null);
  const [toile, setToile] = useState<HTMLCanvasElement | null>(null);
  const [n, setN] = useState(0);
  const jeu = useRef({ course: 0, vitesse: 1800, saisi: null as number | null });

  useEffect(() => {
    if (!toile) return;
    const presse = creerPresse(toile);
    if (!presse) return setVue(false);
    const elements = PAGES.map(p => p[1]()!);
    const l = document.documentElement.clientWidth, h = document.documentElement.clientHeight - 58, marge = 0.06;
    const dpr = Math.min(devicePixelRatio, 1.5, presse.max / (h * elements.length), presse.max / (l * 1.14));
    presse.construire(l, h, marge);
    const { toile: image, periode } = enPhoto(() => plaque(elements, l, h, dpr, marge, 0));
    presse.imprimer(image, periode);
    const images = cles(l, h), w = toile.clientWidth, haut = toile.clientHeight, ratio = w / haut;
    presse.taille(w, haut, Math.min(devicePixelRatio, 1.5));

    let boucle = 0, dernier = performance.now(), vu = -1;
    const pas = (t: number) => {
      boucle = requestAnimationFrame(pas);
      const dt = Math.min(0.05, (t - dernier) / 1000 || 0.016), j = jeu.current;
      dernier = t;
      if (j.saisi === null) { j.course -= j.vitesse * dt; j.vitesse += (260 - j.vitesse) * Math.min(1, dt * 1.6); }
      const cam = trajet(images, 0.64), recul = Math.max(1, (l / h / ratio) * 1.04);
      cam.eye = cam.eye.map((v, i) => cam.target[i] + (v - cam.target[i]) * recul);
      presse.dessiner({ cam, course: j.course, vitesse: j.vitesse, plat: 0, temps: t / 1000 });
      const i = Math.floor(((((h * 0.5 + j.course) % periode) + periode) % periode) / h);
      if (i !== vu) setN((vu = i));
    };
    boucle = requestAnimationFrame(pas);

    const molette = (e: WheelEvent) => { e.preventDefault(); jeu.current.vitesse = Math.max(-5000, Math.min(5000, jeu.current.vitesse + e.deltaY * 4)); };
    const el = boite.current!;
    el.addEventListener('wheel', molette, { passive: false });
    const fermer = () => setVue(false);
    addEventListener('resize', fermer);
    return () => { cancelAnimationFrame(boucle); el.removeEventListener('wheel', molette); removeEventListener('resize', fermer); presse.liberer(); };
  }, [toile, setVue]);

  const lacher = () => { jeu.current.saisi = null; };
  const bouton = 'etiquette border border-current px-4 py-2.5 hover:bg-rose hover:text-encre';
  return (
    <Dialog.Content ref={boite} aria-describedby={undefined} className="vue fixed inset-0 z-[100] touch-none bg-[#10150b] text-rose">
      <canvas
        ref={useCallback((c: HTMLCanvasElement | null) => setToile(c), [])}
        className="block size-full cursor-grab active:cursor-grabbing"
        onPointerDown={e => { jeu.current.saisi = e.clientY; jeu.current.vitesse = 0; e.currentTarget.setPointerCapture(e.pointerId); }}
        onPointerMove={e => {
          const j = jeu.current;
          if (j.saisi === null) return;
          const d = ((e.clientY - j.saisi) / innerHeight) * 1400;
          j.saisi = e.clientY;
          j.course -= d;
          j.vitesse = d * 40;
        }}
        onPointerUp={lacher}
        onPointerCancel={lacher}
      />
      <Dialog.Title className="etiquette pointer-events-none absolute top-(--bord) left-(--bord) leading-[1.8]">Press view<br />Drag or scroll to run the press.</Dialog.Title>
      <Dialog.Close className={cx(bouton, 'absolute top-(--bord) right-(--bord)')}>Close</Dialog.Close>
      <button type="button" className="etiquette absolute bottom-(--bord) left-1/2 -translate-x-1/2 border border-current bg-rose px-4 py-2.5 whitespace-nowrap text-encre" onClick={() => { const but = PAGES[n][1](); setVue(false); if (but) setTimeout(() => vers(but), 0); }}>
        Read {PAGES[n][0]} ↗
      </button>
    </Dialog.Content>
  );
}

export function VuePresse() {
  const { vue, setVue, imprime } = useGirlss();
  return (
    <Dialog.Root open={vue} onOpenChange={setVue}>
      <Dialog.Trigger className={cx('etiquette fixed bottom-3.5 left-(--bord) z-55 border border-rose bg-encre px-4 py-2.5 text-rose motion-reduce:hidden', imprime && 'invisible')}>Press view</Dialog.Trigger>
      <Dialog.Portal><Machine /></Dialog.Portal>
    </Dialog.Root>
  );
}
