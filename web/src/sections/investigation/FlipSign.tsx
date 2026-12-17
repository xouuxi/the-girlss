import * as Toggle from '@radix-ui/react-toggle';
import { AnimatePresence, motion, useInView } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import { EASE } from '@/config/motion';

/** −20% or +20%? Flips by itself once, then on demand. */
export function FlipSign() {
  const ref = useRef<HTMLButtonElement>(null);
  const touched = useRef(false);
  const [real, setReal] = useState(false);
  const seen = useInView(ref, { once: true, amount: 0.8 });
  useEffect(() => {
    if (!seen) return;
    const t = setTimeout(() => {
      if (!touched.current) setReal(true);
    }, 1800);
    return () => clearTimeout(t);
  }, [seen]);
  return (
    <Toggle.Root
      ref={ref}
      pressed={real}
      onPressedChange={v => {
        touched.current = true;
        setReal(v);
      }}
      className="block w-full border-y border-ink bg-rose px-6 py-[30px] text-left"
    >
      <span className="eyebrow inline-block bg-ink px-[9px] py-[3px] text-paper">
        {real ? 'What the data really meant' : 'As presented on the website — click to read the data'}
      </span>
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={String(real)}
          className="flex flex-wrap items-baseline gap-x-[.2em] font-serif text-[clamp(100px,18vw,330px)] leading-[.9]"
          initial={{ clipPath: 'inset(50% 0)' }}
          animate={{ clipPath: 'inset(0% 0)' }}
          exit={{ clipPath: 'inset(50% 0)' }}
          transition={{ duration: 0.4, ease: EASE }}
        >
          <span>{real ? '+20%' : '−20%'}</span>
          <span className="text-[.28em] italic">{real ? 'more water' : 'less water'}</span>
        </motion.span>
      </AnimatePresence>
    </Toggle.Root>
  );
}
