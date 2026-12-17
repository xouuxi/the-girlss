import { create } from 'zustand';

interface Etat {
  /** la presse d'ouverture imprime encore */
  imprime: boolean;
  /** la vue presse (reprendre la machine à la main) */
  vue: boolean;
  /** les cases cochées de « shop smarter » */
  coches: boolean[];
  setImprime: (v: boolean) => void;
  setVue: (v: boolean) => void;
  cocher: (i: number, v: boolean) => void;
}

export const useGirlss = create<Etat>(set => ({
  imprime: false,
  vue: false,
  coches: Array(6).fill(false),
  setImprime: imprime => set({ imprime }),
  setVue: vue => set({ vue }),
  cocher: (i, v) => set(e => ({ coches: e.coches.map((c, k) => (k === i ? v : c)) })),
}));
