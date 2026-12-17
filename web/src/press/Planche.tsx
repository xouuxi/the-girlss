/* Les « planches » : des écrans fixes, sans animation, que la presse reproduit au pixel. */
import type { ReactNode, Ref } from 'react';
import { cx } from '../outils';
import { Folio } from '../ui/Page';

export function Planche({ ref, page, rubrique, arrivee, children }: { ref: Ref<HTMLDivElement>; page: number; rubrique: string; arrivee?: boolean; children: ReactNode }) {
  return (
    <div ref={ref} className={cx('planche flex h-[calc(100svh-58px)] flex-col overflow-hidden bg-fond px-(--bord) pt-[22px] pb-[66px]', arrivee && 'arrivee')}>
      <Folio page={page} rubrique={rubrique} className="mx-0! flex-none" />
      {children}
    </div>
  );
}

export const TitrePlanche = ({ t }: { t: string }) => {
  const m = t.split(' ');
  return (
    <h2 className="manchette flex-none border-b border-encre py-[2vh]">
      {m.length < 3 ? t : <>{m.slice(0, -2).join(' ')} <em>{m.slice(-2).join(' ')}</em></>}
    </h2>
  );
};

export const Sortie = ({ citation, suite }: { citation: string; suite: number }) => (
  <>
    <blockquote className="flex flex-1 items-center justify-center text-center font-serif text-[clamp(36px,5.6vw,100px)] leading-[1.08] italic">{citation}</blockquote>
    <footer className="etiquette flex justify-between gap-4 border-t border-encre pt-3 leading-4">
      <span>Continued on page {suite} ☞</span><span className="mobile:hidden">Keep scrolling: the press is running</span>
    </footer>
  </>
);

export const Arrivee = ({ titre, image, chapo }: { titre: string; image: string; chapo: string }) => (
  <>
    <TitrePlanche t={titre} />
    <div className="grid min-h-0 flex-1 grid-cols-2 gap-10 pt-[22px] mobile:grid-cols-1 mobile:grid-rows-[1.2fr_1fr] mobile:gap-3.5">
      <figure className="min-h-0 overflow-hidden"><img src={`/img/${image}.jpg`} alt="" className="size-full object-cover" /></figure>
      <p className="overflow-hidden text-[clamp(18px,2vw,34px)] leading-[1.4]">{chapo}</p>
    </div>
  </>
);
