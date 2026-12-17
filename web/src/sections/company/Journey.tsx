import { useEffect, useEffectEvent, useRef, useState } from 'react';
import { JOURNEY } from '@/content/company';
import { GUTTER } from '@/components/layout/classes';
import { Lines } from '@/components/motion/Lines';
import { HEADER_HEIGHT } from '@/config/layout';
import { useOnScroll } from '@/hooks/useOnScroll';
import { cx } from '@/lib/cx';
import { clamp01 } from '@/lib/math';

/** The T-shirt journey: scroll down and the steps move sideways. */
export function Journey() {
  const section = useRef<HTMLElement>(null);
  const list = useRef<HTMLOListElement>(null);
  const [total, setTotal] = useState(0);
  const [x, setX] = useState(0);
  /* shifts the list by the share of the section already scrolled, over its overflowing width */
  const slide = (distance: number) => {
    const b = section.current?.getBoundingClientRect();
    if (b) setX(-clamp01((HEADER_HEIGHT - b.top) / Math.max(1, distance)) * distance);
  };
  useOnScroll(() => slide(total));
  useEffect(() => {
    const measure = () => setTotal(Math.max(0, (list.current?.scrollWidth ?? 0) - (list.current?.parentElement?.clientWidth ?? 0)));
    measure();
    document.fonts.ready.then(measure);
    addEventListener('resize', measure);
    return () => removeEventListener('resize', measure);
  }, []);
  const sync = useEffectEvent(slide);
  useEffect(() => sync(total), [total]);
  return (
    <section
      ref={section}
      data-name="the real cost"
      id="cost"
      className="page"
      style={{ height: `calc(100svh - var(--header) + ${total}px)` }}
    >
      <div className={cx(GUTTER, 'sticky top-(--header) flex h-[calc(100svh-var(--header))] flex-col justify-center overflow-hidden')}>
        <p className="eyebrow border-t border-ink pt-6">The journey</p>
        <Lines
          text={'A T-shirt looks simple.\nIts journey is not.'}
          italic
          className="my-[clamp(24px,5vh,60px)] text-[clamp(38px,5.6vw,104px)] leading-[1.02] tracking-[-.025em]"
        />
        <ol ref={list} className="flex w-max" style={{ translate: `${x}px 0` }}>
          {JOURNEY.map(([t, d], i) => (
            <li
              key={t}
              className="flex w-[clamp(240px,26vw,430px)] flex-col gap-2 border-t border-ink pt-4 pr-6 transition-colors hover:bg-rose"
            >
              <b className="font-serif text-[clamp(48px,5vw,88px)] leading-none font-normal text-olive italic">0{i + 1}</b>
              <h3 className="m-0 text-[clamp(28px,2.6vw,44px)]">{t}</h3>
              <p className="pb-5">{d}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
