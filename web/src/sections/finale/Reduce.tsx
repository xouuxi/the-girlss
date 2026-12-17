import { useRef, useState } from 'react';
import { useOnScroll } from '@/hooks/useOnScroll';
import { reducedMotion } from '@/lib/dom';
import { cx } from '@/lib/cx';
import { clamp01 } from '@/lib/math';

/** Reduce, reuse…: the words slide in from both sides. */
export function Reduce() {
  const ref = useRef<HTMLUListElement>(null);
  const [r, setR] = useState(reducedMotion ? 1 : 0);
  useOnScroll(() => {
    const b = ref.current?.getBoundingClientRect();
    if (b && !reducedMotion) setR(clamp01((innerHeight - b.top) / (innerHeight * 0.8)));
  });
  return (
    <section data-name="reduce, reuse" className="page overflow-hidden bg-rose py-[5vh]">
      <ul ref={ref}>
        {['Reduce.', 'Reuse.', 'Recycle.', 'Rewear.'].map((m, i) => (
          <li
            key={m}
            data-reveal
            className={cx(
              'text-center font-serif text-[min(15vw,19vh)] mobile:text-[18vw] leading-[.98] tracking-[-.035em] whitespace-nowrap',
              i % 2 === 1 && 'italic',
            )}
            style={{ translate: `${(1 - r) ** 2 * (i % 2 ? 45 : -45)}vw 0` }}
          >
            {m}
          </li>
        ))}
      </ul>
    </section>
  );
}
