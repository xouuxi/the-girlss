/* The template, the same everywhere: each chapter opens like a press sheet
   (header, title between rules), then blocks with "label left, content right". */
import type { ReactNode } from 'react';
import { cx } from '../utils';
import { Ink, Lines } from './Reveal';

export const GUTTER = 'px-(--gutter)';
export const GRID = 'grid grid-cols-12 gap-x-[clamp(20px,3vw,56px)] mobile:grid-cols-1 mobile:*:col-span-full!';
export const LEAD = 'text-[clamp(23px,2.3vw,38px)] leading-[1.32]';

/** The newspaper header: the name, the colour bar, the page. */
export function Folio({ page, kicker, className }: { page: number; kicker: string; className?: string }) {
  return (
    <header className={cx('mx-(--gutter) flex items-center justify-between gap-4 border-t-[6px] border-b border-ink py-2 text-ink', className)}>
      <b className="font-serif text-[28px] leading-[34px] font-normal mobile:text-[22px]">The <em>Girlss</em></b>
      <span className="flex mobile:hidden">
        {['bg-rose-bright', 'bg-rose', 'bg-mint', 'bg-olive', 'bg-ink'].map(c => <i key={c} className={cx('h-2 w-[22px]', c)} />)}
      </span>
      <span className="eyebrow flex-1 text-right leading-4">Page {page} · {kicker}</span>
    </header>
  );
}

/** A chapter. "opened": the press has just printed its title and standfirst. */
export function Chapter({ name, id, page, kicker, title, standfirst, opened, children }: { name: string; id: string; page: number; kicker: string; title: string; standfirst: string; opened?: boolean; children: ReactNode }) {
  return (
    <div data-name={name} id={id} className="page">
      {!opened && (
        <header>
          <Folio page={page} kicker={kicker} />
          <div className={cx(GUTTER, 'pt-[2vh]')}>
            <div className="border-b border-ink pb-[2vh]"><Lines text={title} italic className="headline" /></div>
            <Ink className={cx(LEAD, 'mx-auto max-w-[30em] pt-[clamp(40px,7vh,90px)] text-center')}>{standfirst}</Ink>
          </div>
        </header>
      )}
      {children}
    </div>
  );
}

/** One idea, one block: the label stays left, everything else aligns right. */
export function Block({ id, name, label, title, children }: { id?: string; name?: string; label: string; title?: string; children: ReactNode }) {
  return (
    <section id={id} data-name={name} className={cx(GUTTER, 'py-[clamp(60px,11vh,140px)]', name && 'page')}>
      <div className={cx(GRID, 'border-t border-ink pt-6')}>
        <p className="eyebrow col-span-3 self-start mobile:mb-4">{label}</p>
        <div className="col-span-9 min-w-0">
          {title && <Lines as="h3" text={title} italic className="mb-[clamp(28px,4vh,52px)] max-w-[14em] text-[clamp(38px,5vw,84px)] leading-[1.02] tracking-[-.025em] text-balance" />}
          {children}
        </div>
      </div>
    </section>
  );
}

/** The end of a block: the question that leads to the next one. */
export function NextUp({ a, children }: { a: string; children: string }) {
  return (
    <a href={`#${a}`} className="group mt-[clamp(40px,7vh,80px)] flex items-center justify-between gap-6 border-y border-ink px-1 py-4 font-serif text-[clamp(24px,2.6vw,44px)] leading-[1.15] italic transition-colors hover:bg-rose">
      <span>{children}</span>
      <span aria-hidden="true" className="transition-[translate] duration-500 ease-glide group-hover:translate-y-1.5">↓</span>
    </a>
  );
}

export const Paras = ({ t, className }: { t: ReactNode[]; className?: string }) => (
  <div className={cx('prose max-w-[34em]', className)}>{t.map((x, i) => <p key={i}>{x}</p>)}</div>
);

export const Columns = ({ children, className }: { children: ReactNode; className?: string }) => (
  <div className={cx('grid grid-cols-2 items-start gap-[clamp(24px,4vw,70px)] mobile:grid-cols-1', className)}>{children}</div>
);
