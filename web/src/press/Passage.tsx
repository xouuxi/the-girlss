/* Au milieu et à la fin : la bande revient, entraînée par le défilement. */
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { cx, doux, serre } from '../outils';
import { FOV, trajet, type Cle } from './moteur';
import { enPhoto, plaque } from './photo';
import { Planche, TitrePlanche } from './Planche';
import { mesures, suivre } from './traversee';

const DEG = Math.PI / 180;

interface Ecran { page: number; rubrique: string; contenu: ReactNode }

/** D'une page à l'autre à travers la machine. « cote » : le flanc par lequel on passe. */
export function Passage({ sortie, arrivee, cote }: { sortie: Ecran; arrivee: Ecran; cote: number }) {
  const section = useRef<HTMLElement>(null), a = useRef<HTMLDivElement>(null), b = useRef<HTMLDivElement>(null);

  useEffect(() => suivre(section.current!, a.current!, b.current!, presse => {
    const { l, h, dpr } = mesures(presse), marge = 0.06, vide = Math.round(h * 0.12);
    presse.taille(l, h, dpr);
    const gare = presse.passage(l, h, marge);
    const { toile, periode } = enPhoto(() => plaque([a.current!, b.current!], l, h, dpr, marge, vide));
    presse.imprimer(toile, periode);
    const c = h / 2 / Math.tan(FOV / 2), L = l * Math.min(1, l / h + 0.2), { y, z } = gare;
    const cles: Cle[] = [
      { at: 0, eye: [0, 0, c], target: [0, 0, 0], fov: FOV, roll: 0 },
      { at: 0.24, eye: [cote * L * 0.72, h * 0.42, c * 1.05], target: [0, -h * 0.4, -h * 0.35], fov: 42 * DEG, roll: cote * 0.05 },
      { at: 0.5, eye: [cote * L * 1.02, y * 0.35, h * 1.2], target: [0, y * 0.5, -h * 1.05], fov: 46 * DEG, roll: cote * 0.02 },
      { at: 0.78, eye: [cote * l * 0.24, y + h * 0.3, z + c * 1.14], target: [0, y + h * 0.03, z], fov: 33 * DEG, roll: 0 },
      { at: 1, eye: [0, y, z + c], target: [0, y, z], fov: FOV, roll: 0 },
    ];
    /* la bande avance pour que la planche suivante tombe pile à l'arrivée */
    const but = (((h + vide - (gare.s2 - gare.s1)) % periode) + periode) % periode - periode * 2;
    return {
      presse, l, h,
      dessiner(k, allure, temps) {
        const plat = Math.max(doux(serre(1 - k / 0.14)), doux(serre((k - 0.82) / 0.18)));
        const pente = Math.abs(but) * 6 * k * (1 - k);
        presse.dessiner({ cam: trajet(cles, k), course: but * doux(k), vitesse: pente * allure * (1 - plat), plat, temps });
      },
    };
  }), [cote]);

  return (
    <section ref={section} className="passage">
      <Planche ref={a} page={sortie.page} rubrique={sortie.rubrique}>{sortie.contenu}</Planche>
      <div className="h-[170svh] bg-fond" />
      <Planche ref={b} page={arrivee.page} rubrique={arrivee.rubrique} arrivee>{arrivee.contenu}</Planche>
    </section>
  );
}

/** La fin : la dernière page est coupée, pliée et empilée. */
export function BoutDePresse() {
  const section = useRef<HTMLElement>(null), a = useRef<HTMLDivElement>(null), arret = useRef<HTMLDivElement>(null);
  const [la, setLa] = useState(false);

  useEffect(() => {
    const voir = () => setLa(arret.current!.getBoundingClientRect().top - 58 < innerHeight * 0.12);
    addEventListener('scroll', voir, { passive: true });
    const ranger = suivre(section.current!, a.current!, arret.current!, presse => {
      const { l, h, dpr } = mesures(presse), marge = 0.06;
      presse.taille(l, h, dpr);
      const tapis = presse.fin(l, h, marge);
      const { toile, periode } = enPhoto(() => plaque([a.current!], l, h, dpr, marge, 0));
      presse.imprimer(toile, periode);
      const c = h / 2 / Math.tan(FOV / 2), d = h * 2.35;
      const cles: Cle[] = [
        { at: 0, eye: [0, 0, c], target: [0, 0, 0], fov: FOV, roll: 0 },
        { at: 0.24, eye: [l * 0.55, h * 0.3, c * 1.25], target: [0, h * 0.08, 0], fov: 40 * DEG, roll: 0.04 },
        { at: 0.55, eye: [-l * 0.48, h * 0.12, c * 1.2], target: [0, -h * 0.12, 0], fov: 38 * DEG, roll: -0.02 },
        { at: 1, eye: [0, tapis.y + d * 0.96, tapis.z + d * 0.26], target: [0, tapis.y, tapis.z - h * 0.1], fov: 34 * DEG, roll: 0 },
      ];
      return {
        presse, l, h,
        dessiner(k, _allure, temps) {
          presse.plier(k);
          presse.dessiner({ cam: trajet(cles, k), course: -k * h * 1.5, vitesse: 0, plat: doux(serre(1 - k / 0.12)), temps });
        },
      };
    }, true);
    return () => { removeEventListener('scroll', voir); ranger(); };
  }, []);

  return (
    <section ref={section} className="passage">
      <Planche ref={a} page={8} rubrique="Last page">
        <TitrePlanche t="Look closer." />
        <div className="grid min-h-0 flex-1 grid-cols-2 gap-10 pt-[22px] mobile:grid-cols-1 mobile:grid-rows-[1.2fr_1fr] mobile:gap-3.5">
          <p className="text-[clamp(18px,2vw,34px)] leading-[1.4]">Fashion doesn’t have to be perfect. But the information behind it should be clear.</p>
          <p className="etiquette text-right text-xs leading-[22px]">Axelle Hertig · Aminatou Diallo · Neus Gumbau<br />TIP school project · H&M and the Greenwashing</p>
        </div>
      </Planche>
      <div className="h-[170svh] bg-[#10150b]" />
      <div ref={arret} className="h-[calc(100svh-58px)] bg-[#10150b]" />
      {createPortal(
        /* le mot de la fin apparaît quand l'exemplaire est posé */
        <div className={cx('dernier pointer-events-none fixed inset-x-0 top-[58px] z-45 bg-linear-to-b from-[#10150b] from-45% to-transparent pt-[22px] pb-[50px] text-center text-rose transition-[opacity,translate,visibility] duration-700', la ? 'visible translate-y-0 opacity-100' : 'invisible translate-y-5 opacity-0')}>
          <p className="etiquette">Press stopped</p>
          <h2 className="mt-1.5 mb-3.5 text-[clamp(40px,5.4vw,92px)] leading-[.92]">End of the <em>run.</em></h2>
          <button type="button" className={cx('etiquette border border-current px-4 py-2.5', la && 'pointer-events-auto')} onClick={() => { history.scrollRestoration = 'manual'; scrollTo({ top: 0, behavior: 'instant' }); location.reload(); }}>Print it again ↑</button>
        </div>,
        document.body,
      )}
    </section>
  );
}
