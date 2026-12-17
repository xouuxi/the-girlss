/* Le gabarit, le même partout : chaque chapitre s'ouvre comme une planche de la presse
   (en-tête, titre entre filets), puis des blocs « étiquette à gauche, contenu à droite ». */
import type { ReactNode } from 'react';
import { cx } from '../outils';
import { Encre, Lignes } from './Anime';

export const MARGE = 'px-(--bord)';
export const GRILLE = 'grid grid-cols-12 gap-x-[clamp(20px,3vw,56px)] mobile:grid-cols-1 mobile:*:col-span-full!';
export const LEAD = 'text-[clamp(23px,2.3vw,38px)] leading-[1.32]';

/** L'en-tête de journal : le nom, la mire de couleurs, la page. */
export function Folio({ page, rubrique, className }: { page: number; rubrique: string; className?: string }) {
  return (
    <header className={cx('mx-(--bord) flex items-center justify-between gap-4 border-t-[6px] border-b border-encre py-2 text-encre', className)}>
      <b className="font-serif text-[28px] leading-[34px] font-normal mobile:text-[22px]">The <em>Girlss</em></b>
      <span className="flex mobile:hidden">
        {['bg-rose-vif', 'bg-rose', 'bg-menthe', 'bg-olive', 'bg-encre'].map(c => <i key={c} className={cx('h-2 w-[22px]', c)} />)}
      </span>
      <span className="etiquette flex-1 text-right leading-4">Page {page} · {rubrique}</span>
    </header>
  );
}

/** Un chapitre. « ouverte » : la presse vient déjà d'imprimer son titre et son chapeau. */
export function Chapitre({ nom, id, page, rubrique, titre, chapo, ouverte, children }: { nom: string; id: string; page: number; rubrique: string; titre: string; chapo: string; ouverte?: boolean; children: ReactNode }) {
  return (
    <div data-name={nom} id={id} className="page">
      {!ouverte && (
        <header>
          <Folio page={page} rubrique={rubrique} />
          <div className={cx(MARGE, 'pt-[2vh]')}>
            <div className="border-b border-encre pb-[2vh]"><Lignes texte={titre} italique className="manchette" /></div>
            <Encre className={cx(LEAD, 'mx-auto max-w-[30em] pt-[clamp(40px,7vh,90px)] text-center')}>{chapo}</Encre>
          </div>
        </header>
      )}
      {children}
    </div>
  );
}

/** Une idée, un bloc : l'étiquette reste à gauche, tout le reste s'aligne à droite. */
export function Bloc({ id, nom, label, titre, children }: { id?: string; nom?: string; label: string; titre?: string; children: ReactNode }) {
  return (
    <section id={id} data-name={nom} className={cx(MARGE, 'py-[clamp(60px,11vh,140px)]', nom && 'page')}>
      <div className={cx(GRILLE, 'border-t border-encre pt-6')}>
        <p className="etiquette col-span-3 self-start mobile:mb-4">{label}</p>
        <div className="col-span-9 min-w-0">
          {titre && <Lignes as="h3" texte={titre} italique className="mb-[clamp(28px,4vh,52px)] max-w-[14em] text-[clamp(38px,5vw,84px)] leading-[1.02] tracking-[-.025em] text-balance" />}
          {children}
        </div>
      </div>
    </section>
  );
}

/** La fin d'un bloc : la question qui mène au suivant. */
export function Suite({ a, children }: { a: string; children: string }) {
  return (
    <a href={`#${a}`} className="group mt-[clamp(40px,7vh,80px)] flex items-center justify-between gap-6 border-y border-encre px-1 py-4 font-serif text-[clamp(24px,2.6vw,44px)] leading-[1.15] italic transition-colors hover:bg-rose">
      <span>{children}</span>
      <span aria-hidden="true" className="transition-[translate] duration-500 ease-doux group-hover:translate-y-1.5">↓</span>
    </a>
  );
}

export const Paras = ({ t, className }: { t: ReactNode[]; className?: string }) => (
  <div className={cx('prose max-w-[34em]', className)}>{t.map((x, i) => <p key={i}>{x}</p>)}</div>
);

export const Deux = ({ children, className }: { children: ReactNode; className?: string }) => (
  <div className={cx('grid grid-cols-2 items-start gap-[clamp(24px,4vw,70px)] mobile:grid-cols-1', className)}>{children}</div>
);
