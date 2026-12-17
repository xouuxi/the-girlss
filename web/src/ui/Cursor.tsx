/* Two toys: the square that follows the mouse, and the name whose letters hop. */
import { motion, useMotionValue, useSpring } from 'motion/react';
import { useEffect, useState } from 'react';
import { calm, cx } from '../utils';

export function Dot() {
  const x = useMotionValue(-100), y = useMotionValue(-100);
  const sx = useSpring(x, { stiffness: 500, damping: 45 }), sy = useSpring(y, { stiffness: 500, damping: 45 });
  const [big, setBig] = useState(false);
  const active = !calm && matchMedia('(pointer: fine)').matches;
  useEffect(() => {
    if (!active) return;
    const move = (e: PointerEvent) => {
      x.set(e.clientX - 6);
      y.set(e.clientY - 6);
      setBig(e.target instanceof Element && !!e.target.closest('a, button, label, input, [role=slider]'));
    };
    addEventListener('pointermove', move);
    return () => removeEventListener('pointermove', move);
  }, [active]);
  if (!active) return null;
  return <motion.i aria-hidden="true" className="pointer-events-none fixed top-0 left-0 z-80 size-3 bg-olive" style={{ x: sx, y: sy }} animate={{ scale: big ? 3 : 1, rotate: big ? 45 : 0, opacity: big ? 0.5 : 1 }} />;
}

const LETTERS = [...'The Girlss'];

/** The name in the footer: letters switching between roman and italic. */
export function Wordmark({ className }: { className?: string }) {
  const [slanted, setSlanted] = useState(() => LETTERS.map((_, i) => [1, 2, 6, 8, 9].includes(i)));
  const [hop, setHop] = useState(-1);
  useEffect(() => {
    if (calm) return;
    let timer = 0;
    const t = setInterval(() => {
      const k = Math.floor(Math.random() * LETTERS.length);
      setSlanted(p => p.map((v, i) => (i === k ? !v : v)));
      setHop(k);
      timer = window.setTimeout(() => setHop(-1), 650);
    }, 900);
    return () => { clearInterval(t); clearTimeout(timer); };
  }, []);
  return (
    <p className={className} aria-label="The Girlss">
      {LETTERS.map((c, i) => (
        <span key={i} aria-hidden="true" className={cx('inline-block transition-[translate] duration-900 ease-glide', slanted[i] && 'italic', hop === i && '-translate-y-[.07em]')}>
          {c === ' ' ? '\u00a0' : c}
        </span>
      ))}
    </p>
  );
}
