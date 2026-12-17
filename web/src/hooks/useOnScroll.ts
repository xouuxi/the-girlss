import { useMotionValueEvent, useScroll } from 'motion/react';
import { useEffect, useEffectEvent } from 'react';

/** Calls the listener once on mount, then on every scroll (at most once per frame). */
export function useOnScroll(listener: () => void) {
  const { scrollY } = useScroll();
  useMotionValueEvent(scrollY, 'change', listener);
  const onMount = useEffectEvent(listener);
  useEffect(() => onMount(), []);
}
