import * as Slider from '@radix-ui/react-slider';
import { useRef, useState } from 'react';
import { Columns } from '@/components/layout/Columns';
import { Paras } from '@/components/layout/Paras';
import { useOnScroll } from '@/hooks/useOnScroll';
import { cx } from '@/lib/cx';
import { clamp01 } from '@/lib/math';

/** 100 squares: the share of recycled material, driven by scrolling, then by hand. */
export function RecycledGauge() {
  const ref = useRef<HTMLDivElement>(null);
  const touched = useRef(false);
  const [v, setV] = useState(5);
  useOnScroll(() => {
    const b = ref.current?.getBoundingClientRect();
    if (b && !touched.current) setV(Math.round(5 + clamp01((innerHeight * 0.75 - b.top) / (innerHeight * 0.55)) * 55));
  });
  return (
    <div ref={ref}>
      <Columns className="items-center!">
        <div>
          <output className="block font-serif text-[clamp(110px,16vw,280px)] leading-[.9] italic">{v}%</output>
          <Slider.Root
            min={5}
            max={60}
            value={[v]}
            onValueChange={([n]) => {
              touched.current = true;
              setV(n);
            }}
            className="relative my-4 flex h-[30px] w-full cursor-ew-resize touch-none items-center"
          >
            <Slider.Track className="h-px grow bg-ink" />
            <Slider.Thumb aria-label="Share of recycled material" className="block size-[30px] bg-ink" />
          </Slider.Root>
          <Paras
            t={['“Contains recycled material” can mean 5% or 60%. The words are the same; the garment is not. Drag the square to see.']}
          />
        </div>
        <div aria-hidden="true" className="grid grid-cols-10 border-t border-l border-ink">
          {Array.from({ length: 100 }, (_, i) => (
            <i key={i} className={cx('aspect-square border-r border-b border-ink transition-colors', i < v && 'bg-mint')} />
          ))}
        </div>
      </Columns>
    </div>
  );
}
