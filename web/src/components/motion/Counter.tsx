import { animate, useInView } from 'motion/react';
import { useEffect, useEffectEvent, useRef } from 'react';
import { reducedMotion } from '@/lib/dom';
import { IN_VIEW } from './inView';

/** A number that counts up to its value. */
export function Counter({ end, from = 0, suffix = '', thousands }: { end: number; from?: number; suffix?: string; thousands?: boolean }) {
  const ref = useRef<HTMLSpanElement>(null);
  const seen = useInView(ref, IN_VIEW);
  const format = (v: number) => (thousands ? Math.round(v).toLocaleString('en-US') : String(Math.round(v))) + suffix;
  const show = useEffectEvent((v: number) => {
    if (ref.current) ref.current.textContent = format(v);
  });
  useEffect(() => {
    if (!seen || reducedMotion) return;
    const a = animate(from, end, {
      duration: 1.8,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: show,
    });
    return () => a.stop();
  }, [seen, from, end]);
  return <span ref={ref}>{format(end)}</span>;
}
