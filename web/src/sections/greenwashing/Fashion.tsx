// oxlint-disable jsx-a11y/prefer-tag-over-role -- a word stretched in SVG cannot be an <img>
import { motion, useInView } from 'motion/react';
import { useRef } from 'react';
import { EASE } from '@/config/motion';
import { reducedMotion } from '@/lib/dom';

/** The word alone, stretched to the edges of the screen: black on white. */
export function Fashion() {
  const ref = useRef<HTMLElement>(null);
  const seen = useInView(ref, { once: true, amount: 0.3 });
  return (
    <section
      ref={ref}
      data-name="fashion"
      className="page flex h-[calc(100svh-var(--header))] items-center bg-white px-[1.2vw] py-[3vh] mobile:h-auto mobile:py-[6vh]"
    >
      <h2 className="m-0 size-full">
        <motion.svg
          data-reveal
          role="img"
          aria-label="Fashion"
          viewBox="15 -752 2458 768"
          preserveAspectRatio="none"
          className="block size-full origin-bottom fill-[#0b0b0b] mobile:h-[38svh]"
          initial={{ scaleY: reducedMotion ? 1 : 0.08 }}
          animate={{ scaleY: seen || reducedMotion ? 1 : 0.08 }}
          transition={{ duration: 1.2, ease: EASE }}
        >
          <text x="0" y="0" className="font-serif" style={{ fontSize: 1000, letterSpacing: -30 }}>
            Fashion
          </text>
        </motion.svg>
      </h2>
    </section>
  );
}
