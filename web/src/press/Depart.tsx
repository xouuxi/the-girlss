/* À l'ouverture : la page affichée est imprimée, et la caméra finit exactement de face. */
import { useEffect } from 'react';
import { calme, doux, serre } from '../outils';
import { useGirlss } from '../store';
import { cles, creerPresse, trajet } from './moteur';
import { enPhoto, peindre } from './photo';

const ouvert = () => document.documentElement.classList.remove('sous-presse');

export function useOuverture(pret: boolean) {
  const setImprime = useGirlss(e => e.setImprime);
  useEffect(() => {
    if (!pret) return;
    const fige = new URLSearchParams(location.search).get('at');
    if (fige === null && (calme || scrollY > 40 || location.hash)) return ouvert();
    const toile = document.createElement('canvas');
    toile.className = 'ouverture fixed top-0 left-0 z-[100] block touch-none bg-[#10150b]';
    const presse = creerPresse(toile);
    if (!presse) return ouvert();

    const l = document.documentElement.clientWidth, h = document.documentElement.clientHeight;
    const dpr = Math.min(devicePixelRatio, 2, presse.max / (h * 2.2), presse.max / (l * 1.14));
    const marge = 0.06, periode = Math.round(h * 2 + 90);
    toile.style.width = l + 'px';
    toile.style.height = h + 'px';
    document.body.append(toile);
    presse.taille(l, h, dpr);
    presse.construire(l, h, marge);
    presse.imprimer(enPhoto(() => peindre(l, periode, h, dpr, marge)), periode);
    const images = cles(l, h);

    const cadran = document.createElement('div');
    cadran.className = 'cadran etiquette fixed inset-x-0 bottom-0 z-[101] flex items-center justify-between gap-4 px-(--bord) py-3 text-rose transition-opacity';
    cadran.innerHTML = `<span class="min-w-[15em] mobile:min-w-0">Press running</span><b class="flex gap-1 mobile:hidden">${'<i class="h-4 w-[3px] bg-current"></i>'.repeat(24)}</b><button type="button" class="etiquette border border-current px-4 py-2.5">Skip ↓</button>`;
    document.body.append(cadran);
    const [etat, jauge, passer] = cadran.children as unknown as [HTMLElement, HTMLElement, HTMLButtonElement];

    const DUREE = 5600, D = periode * 7;
    let debut: number | null = null, fini = false, boucle = 0, attente = 0;
    const bloquer = (e: Event) => e.preventDefault();
    const touches = (e: KeyboardEvent) => { if (e.key === 'Escape') finir(); else if (/^(Arrow|Page|Home|End| )/.test(e.key)) e.preventDefault(); };
    const largeur = innerWidth;
    const retaille = () => { if (innerWidth !== largeur) finir(); };
    const liberer = () => {
      removeEventListener('wheel', bloquer);
      removeEventListener('touchmove', bloquer);
      removeEventListener('keydown', touches);
      removeEventListener('resize', retaille);
    };
    const image = (k: number) => {
      const c = serre(k / 0.94), reste = D * (1 - k) ** 3, vitesse = (3 * D * (1 - k) ** 2) / (DUREE / 1000);
      presse.dessiner({ cam: trajet(images, c * 0.7 + doux(c) * 0.3), course: reste, vitesse, plat: doux(serre((k - 0.72) / 0.22)), temps: (k * DUREE) / 1000 });
      const n = Math.round((1 - k) ** 1.5 * 24);
      [...jauge.children].forEach((t, i) => ((t as HTMLElement).style.opacity = i < n ? '1' : '.18'));
      etat.textContent = k < 0.5 ? 'Press running' : k < 0.9 ? 'Press slowing' : 'Press stopped · cut';
    };
    const pas = (t: number) => {
      debut ??= t;
      const k = serre((t - debut) / DUREE);
      image(k);
      if (k >= 1) finir(); else boucle = requestAnimationFrame(pas);
    };
    function finir() {
      if (fini) return;
      fini = true;
      cancelAnimationFrame(boucle);
      image(1);
      liberer();
      cadran.style.cssText = 'opacity:0;pointer-events:none';
      toile.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 180, fill: 'forwards' });
      attente = window.setTimeout(ranger, 260);
      setImprime(false);
    }
    function ranger() { toile.remove(); cadran.remove(); presse!.liberer(); }

    addEventListener('wheel', bloquer, { passive: false });
    addEventListener('touchmove', bloquer, { passive: false });
    addEventListener('keydown', touches);
    addEventListener('resize', retaille);
    passer.addEventListener('click', finir);
    toile.addEventListener('webglcontextlost', finir);

    if (fige !== null) image(serre(+fige));
    else {
      setImprime(true);
      image(0);
      boucle = requestAnimationFrame(pas);
    }
    ouvert();
    return () => { cancelAnimationFrame(boucle); clearTimeout(attente); liberer(); ranger(); setImprime(false); };
  }, [pret]);
}
