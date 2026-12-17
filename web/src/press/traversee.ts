/* La machine pilotée par le défilement entre deux planches. */
import { serre } from '../outils';
import { creerPresse, type Presse } from './moteur';

export interface Pret { presse: Presse; l: number; h: number; dessiner(k: number, allure: number, temps: number): void }

export function mesures(presse: Presse) {
  const l = document.documentElement.clientWidth, h = document.documentElement.clientHeight - 58;
  return { l, h, dpr: Math.min(devicePixelRatio, 1.75, presse.max / (h * 2.4), presse.max / (l * 1.14)) };
}

/**
 * Pose une toile fixe et la fait avancer entre « depart » et « arrivee ».
 * La machine n'est construite qu'à l'approche. Renvoie la fonction de rangement.
 */
export function suivre(section: Element, depart: Element, arrivee: Element, preparer: (presse: Presse) => Pret, garderFin = false) {
  let toile: HTMLCanvasElement | null = null;
  let pret: Pret | null = null;
  let glisse: number | null = null;
  let boucle = 0, dernier = 0;

  const jeter = () => { pret?.presse.liberer(); toile?.remove(); pret = toile = null; };
  const preparerToile = () => {
    toile = document.createElement('canvas');
    toile.className = 'traversee pointer-events-none fixed top-[58px] left-0 z-40 block';
    toile.hidden = true;
    document.body.append(toile);
    const presse = creerPresse(toile);
    if (!presse) return;
    pret = preparer(presse);
    toile.style.width = pret.l + 'px';
    toile.style.height = pret.h + 'px';
  };

  const pas = (t: number) => {
    boucle = 0;
    const dt = Math.min(0.05, (t - dernier) / 1000 || 0.016);
    dernier = t;
    const r = section.getBoundingClientRect();
    if (r.top > innerHeight * 2.5 || (r.bottom < -innerHeight && !garderFin)) {
      if (toile) toile.hidden = true;
      glisse = null;
      return;
    }
    if (!pret) { jeter(); preparerToile(); }
    if (!pret || !toile) return;
    const a = depart.getBoundingClientRect().top - 58, b = arrivee.getBoundingClientRect().top - 58;
    const k = serre(-a / Math.max(1, b - a));
    if (glisse === null || Math.abs(k - glisse) > 0.6) glisse = k;
    const avant: number = glisse;
    glisse += (k - glisse) * Math.min(1, dt * 9);
    if (Math.abs(k - glisse) < 0.0006) glisse = k;
    const visible = glisse > 0.001 && (garderFin || glisse < 0.999);
    if (visible) pret.dessiner(glisse, Math.abs(glisse - avant) / dt, t / 1000);
    toile.hidden = !visible;
    if (glisse !== k) reveiller();
  };
  const reveiller = () => { if (!boucle) boucle = requestAnimationFrame(pas); };
  const retaille = () => {
    if (pret && (pret.l !== document.documentElement.clientWidth || Math.abs(pret.h - (document.documentElement.clientHeight - 58)) > 90)) jeter();
    reveiller();
  };
  addEventListener('scroll', reveiller, { passive: true });
  addEventListener('resize', retaille);
  reveiller();
  return () => {
    removeEventListener('scroll', reveiller);
    removeEventListener('resize', retaille);
    cancelAnimationFrame(boucle);
    jeter();
  };
}
