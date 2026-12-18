import type { ReactNode, Ref } from 'react';
import { Folio } from '@/components/layout/Folio';
import { cx } from '@/lib/cx';

/* The "sheets": still screens, without animation, that the press reproduces to the pixel. */
export function Sheet({
  ref,
  page,
  kicker,
  arrival,
  children,
}: {
  ref: Ref<HTMLDivElement>;
  page: number;
  kicker: string;
  arrival?: boolean;
  children: ReactNode;
}) {
  return (
    <div
      ref={ref}
      className={cx(
        'sheet flex h-[calc(100lvh-var(--header))] flex-col overflow-hidden bg-paper px-(--gutter) pt-[22px] pb-[66px] mobile:pb-[110px]',
        arrival && 'arrival',
      )}
    >
      <Folio page={page} kicker={kicker} className="mx-0! flex-none" />
      {children}
    </div>
  );
}

export const SheetTitle = ({ t }: { t: string }) => {
  const m = t.split(' ');
  return (
    <h2 className="headline flex-none border-b border-ink py-[2vh]">
      {m.length < 3 ? (
        t
      ) : (
        <>
          {m.slice(0, -2).join(' ')} <em>{m.slice(-2).join(' ')}</em>
        </>
      )}
    </h2>
  );
};

export const ExitSheet = ({ quote, next }: { quote: string; next: number }) => (
  <>
    <blockquote className="flex flex-1 items-center justify-center text-center font-serif text-[clamp(36px,5.6vw,100px)] leading-[1.08] italic">
      {quote}
    </blockquote>
    <footer className="eyebrow flex justify-between gap-4 border-t border-ink pt-3 leading-4">
      <span>Continued on page {next} ☞︎</span>
      <span className="mobile:hidden">Keep scrolling: the press is running</span>
    </footer>
  </>
);

export const ArrivalSheet = ({ title, image, standfirst }: { title: string; image: string; standfirst: string }) => (
  <>
    <SheetTitle t={title} />
    <div className="grid min-h-0 flex-1 grid-cols-2 gap-10 pt-[22px] mobile:grid-cols-1 mobile:grid-rows-[1.2fr_1fr] mobile:gap-3.5">
      <figure className="min-h-0 overflow-hidden">
        <img src={`/img/${image}.jpg`} alt="" className="size-full object-cover" />
      </figure>
      <p className="overflow-hidden text-[clamp(18px,2vw,34px)] leading-[1.4]">{standfirst}</p>
    </div>
  </>
);
