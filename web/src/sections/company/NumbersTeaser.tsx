import { GUTTER } from '@/components/layout/classes';
import { Lines } from '@/components/motion/Lines';
import { cx } from '@/lib/cx';

/** A breather that hands over from the words to the figures. */
export function NumbersTeaser() {
  return (
    <section
      data-name="shoes"
      aria-label="And the numbers?"
      className={cx(
        'page flex min-h-[calc(100svh-var(--header))] flex-col items-center justify-center gap-[3vh] overflow-hidden bg-rose py-[6vh] text-center',
        GUTTER,
      )}
    >
      <Lines text="And the numbers?" italic className="text-[clamp(56px,11vw,210px)] leading-[.95] tracking-[-.035em]" />
      <img src="/img/shoes.webp" alt="A pair of black pointed mules" className="h-[46svh] w-auto" />
      <p className="prose">Words can be vague. Surely figures are clearer?</p>
    </section>
  );
}
