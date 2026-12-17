import * as Checkbox from '@radix-ui/react-checkbox';
import { useEffect, useRef } from 'react';
import { HABITS } from '@/content/habits';
import { useGirlss } from '@/store/useGirlss';
import { Block } from '@/components/layout/Block';
import { Chapter } from '@/components/layout/Chapter';
import { reducedMotion } from '@/lib/dom';
import { cx } from '@/lib/cx';
import { confetti } from './confetti';

export function ShopSmart() {
  const { checked, check } = useGirlss();
  const score = useRef<HTMLElement>(null);
  const n = checked.filter(Boolean).length;
  useEffect(() => {
    if (n === 6 && !reducedMotion && score.current) confetti(score.current.getBoundingClientRect());
  }, [n]);
  return (
    <Chapter
      name="shop smarter"
      id="shop"
      page={6}
      kicker="Shop smarter"
      title="How to shop smarter."
      standfirst="A green image is not a green impact. You don’t need to be a perfect shopper, just a curious one."
    >
      <Block label="08 · Your turn" title="Next time a tag says “green”.">
        <div className="grid grid-cols-[2fr_1fr] items-start gap-[clamp(24px,4vw,70px)] mobile:grid-cols-1">
          <ul className="border-b border-ink">
            {HABITS.map(([t, d], i) => (
              <li key={t} className="border-t border-ink">
                <label
                  className={cx(
                    'grid cursor-pointer grid-cols-[28px_1fr] items-center gap-[22px] bg-linear-to-r from-mint to-mint bg-left bg-no-repeat px-3 py-5 transition-[background-size] duration-500 hover:bg-[length:100%_100%]',
                    checked[i] ? 'bg-[length:100%_100%]' : 'bg-[length:0_100%]',
                  )}
                >
                  <Checkbox.Root
                    checked={checked[i]}
                    onCheckedChange={v => check(i, v === true)}
                    className="grid size-7 place-items-center border border-ink"
                  >
                    <Checkbox.Indicator className="block size-4 bg-ink" />
                  </Checkbox.Root>
                  <span>
                    <b className="block font-serif text-[clamp(24px,2.4vw,40px)] leading-[1.15] font-normal">{t}</b>
                    {d}
                  </span>
                </label>
              </li>
            ))}
          </ul>
          <p
            className="sticky top-[90px] text-center font-serif text-[clamp(90px,11vw,200px)] leading-none italic mobile:static"
            aria-live="polite"
          >
            <b ref={score} className="font-normal">
              {n}
            </b>
            /6
          </p>
        </div>
      </Block>
    </Chapter>
  );
}
