import { motion, useInView } from 'motion/react';
import { useEffect, useEffectEvent, useRef, useState } from 'react';
import { SIGNS } from '@/content/greenwashing';
import { EASE } from '@/config/motion';
import { cx } from '@/lib/cx';
import { reducedMotion } from '@/lib/dom';

/** A deck of cards to turn over; they show themselves once on their own. */
export function SignCards() {
  const ref = useRef<HTMLDivElement>(null);
  const seen = useInView(ref, { once: true, margin: '0px 0px -14% 0px' });
  const [flipped, setFlipped] = useState<boolean[]>(Array(7).fill(false));
  const flip = (i: number, v?: boolean) => setFlipped(t => t.map((x, k) => (k === i ? (v ?? !x) : x)));
  const turn = useEffectEvent(flip);
  useEffect(() => {
    if (!seen || reducedMotion) return;
    const t = SIGNS.flatMap((_, i) => [setTimeout(() => turn(i, true), 700 + i * 160), setTimeout(() => turn(i, false), 2300 + i * 160)]);
    return () => t.forEach(clearTimeout);
  }, [seen]);
  const face =
    'absolute inset-0 flex border border-ink flex-col justify-between p-[18px] [backface-visibility:hidden] [-webkit-backface-visibility:hidden]';
  return (
    <div ref={ref} className="grid grid-cols-4 gap-[clamp(10px,1.2vw,20px)] [perspective:1400px] mobile:grid-cols-1">
      {SIGNS.map(([t, d], i) => (
        <motion.button
          key={t}
          type="button"
          onClick={() => flip(i)}
          className="relative aspect-[3/4] w-full self-stretch text-left mobile:aspect-[4/3] [transform-style:preserve-3d]"
          animate={{ rotateY: flipped[i] ? 180 : 0 }}
          transition={{ duration: 0.9, ease: EASE }}
        >
          <span className={cx(face, 'bg-paper')}>
            <b className="font-serif text-[clamp(60px,7vw,130px)] leading-none font-normal text-olive italic">0{i + 1}</b>
            <strong className="font-serif text-[clamp(22px,2.2vw,36px)] leading-[1.08] font-normal">{t}</strong>
          </span>
          <span className={cx(face, 'rotate-y-180', i % 2 ? 'bg-rose' : 'bg-mint')}>
            <small className="font-mono text-[11px] uppercase">
              0{i + 1} — {t}
            </small>
            <span className="text-[clamp(15px,1.3vw,21px)] leading-[1.45]">{d}</span>
          </span>
        </motion.button>
      ))}
      <div className="flex aspect-[3/4] flex-col justify-between self-stretch border border-ink bg-rose mobile:aspect-[4/3] p-[18px]">
        <b className="font-serif text-[clamp(60px,7vw,130px)] leading-none font-normal italic">
          <svg viewBox="0 0 24 24" className="size-[.62em]" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
            <path d="M12 1v22M2.5 6.5l19 11M21.5 6.5l-19 11" />
          </svg>
        </b>
        <strong className="font-serif text-[clamp(17px,1.6vw,28px)] leading-[1.1] font-normal">
          The golden rule: If a claim sounds impressive but you cannot understand exactly what it means, look closer.
        </strong>
      </div>
    </div>
  );
}
