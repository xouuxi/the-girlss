import { create } from 'zustand';

interface State {
  /** the opening press is still printing */
  printing: boolean;
  /** the press view (taking over the machine by hand) */
  view: boolean;
  /** the ticked boxes of "shop smarter" */
  checked: boolean[];
  setPrinting: (v: boolean) => void;
  setView: (v: boolean) => void;
  check: (i: number, v: boolean) => void;
}

export const useGirlss = create<State>(set => ({
  printing: false,
  view: false,
  checked: Array(6).fill(false),
  setPrinting: printing => set({ printing }),
  setView: view => set({ view }),
  check: (i, v) => set(e => ({ checked: e.checked.map((c, k) => (k === i ? v : c)) })),
}));
