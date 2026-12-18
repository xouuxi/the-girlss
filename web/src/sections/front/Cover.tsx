import { useEffect, useRef, useState } from 'react';
import { REEL } from '@/content/navigation';
import { HEADER_HEIGHT } from '@/config/layout';
import { useOnScroll } from '@/hooks/useOnScroll';
import { reducedMotion } from '@/lib/dom';
import { clamp01 } from '@/lib/math';

/** The giant name and the window that opens, with photos flipping inside. */
export function Cover() {
  const ref = useRef<HTMLDivElement>(null);
  const [k, setK] = useState(0);
  const [tick, setTick] = useState(0);
  const read = () => {
    const b = ref.current?.getBoundingClientRect();
    if (b && b.bottom > 0 && b.top < innerHeight) setK(clamp01((HEADER_HEIGHT - b.top) / (b.height - innerHeight)));
  };
  useOnScroll(read);
  useEffect(() => {
    if (reducedMotion) return;
    const t = setInterval(() => setTick(v => v + 1), 700);
    return () => clearInterval(t);
  }, []);
  const open = clamp01(k * 1.3) ** 2;
  const small = innerWidth <= 900 ? innerWidth * 0.72 : Math.min(innerWidth, innerHeight) * 0.42;
  const photo = k > 0.6 ? REEL[0] : REEL[tick % REEL.length];
  return (
    <div ref={ref} data-name="cover story" className="page h-[220svh] mobile:h-[170svh]">
      <div className="sticky top-(--header) h-[calc(100svh-var(--header))] overflow-hidden">
        <p
          aria-hidden="true"
          className="absolute inset-x-0 -bottom-[.16em] text-center font-serif text-[36vw] leading-none tracking-[-.04em] whitespace-nowrap italic"
          style={{ translate: `${(k - 0.3) * -12}vw 0` }}
        >
          girlss
        </p>
        <figure
          className="absolute top-1/2 left-1/2 -translate-1/2 overflow-hidden"
          style={{ width: small + (innerWidth - small) * open, height: small + (innerHeight - HEADER_HEIGHT - small) * open }}
        >
          <img src={`/img/${photo}.jpg`} alt="A girl lying on a mountain of clothes" className="size-full object-cover" />
          <figcaption
            className="eyebrow absolute inset-x-0 bottom-0 flex justify-between gap-4 bg-paper px-(--gutter) py-3"
            style={{ opacity: clamp01((open - 0.9) * 10) }}
          >
            <span>Fig. 02 — The wardrobe</span>
            <span className="mobile:hidden">Scroll to open the investigation</span>
          </figcaption>
        </figure>
      </div>
    </div>
  );
}
