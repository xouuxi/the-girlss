import { motion, useMotionValue, useSpring } from 'motion/react';
import { useEffect, useState } from 'react';
import { reducedMotion } from '@/lib/dom';

/** The square that follows the mouse. */
export function Dot() {
  const x = useMotionValue(-100),
    y = useMotionValue(-100);
  const sx = useSpring(x, { stiffness: 500, damping: 45 }),
    sy = useSpring(y, { stiffness: 500, damping: 45 });
  const [big, setBig] = useState(false);
  const active = !reducedMotion && matchMedia('(pointer: fine)').matches;
  useEffect(() => {
    if (!active) return;
    const move = (e: PointerEvent) => {
      x.set(e.clientX - 6);
      y.set(e.clientY - 6);
      setBig(e.target instanceof Element && !!e.target.closest('a, button, label, input, [role=slider]'));
    };
    addEventListener('pointermove', move);
    return () => removeEventListener('pointermove', move);
  }, [active, x, y]);
  if (!active) return null;
  return (
    <motion.i
      aria-hidden="true"
      className="pointer-events-none fixed top-0 left-0 z-80 size-3 bg-olive"
      style={{ x: sx, y: sy }}
      animate={{ scale: big ? 3 : 1, rotate: big ? 45 : 0, opacity: big ? 0.5 : 1 }}
    />
  );
}
