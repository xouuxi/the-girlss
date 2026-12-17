/* Deux jeux : le carré qui suit la souris, et le nom dont les lettres sautillent. */
import { motion, useMotionValue, useSpring } from 'motion/react';
import { useEffect, useState } from 'react';
import { calme, cx } from '../outils';

export function Point() {
  const x = useMotionValue(-100), y = useMotionValue(-100);
  const sx = useSpring(x, { stiffness: 500, damping: 45 }), sy = useSpring(y, { stiffness: 500, damping: 45 });
  const [grand, setGrand] = useState(false);
  const actif = !calme && matchMedia('(pointer: fine)').matches;
  useEffect(() => {
    if (!actif) return;
    const bouger = (e: PointerEvent) => {
      x.set(e.clientX - 6);
      y.set(e.clientY - 6);
      setGrand(e.target instanceof Element && !!e.target.closest('a, button, label, input, [role=slider]'));
    };
    addEventListener('pointermove', bouger);
    return () => removeEventListener('pointermove', bouger);
  }, [actif]);
  if (!actif) return null;
  return <motion.i aria-hidden="true" className="pointer-events-none fixed top-0 left-0 z-80 size-3 bg-olive" style={{ x: sx, y: sy }} animate={{ scale: grand ? 3 : 1, rotate: grand ? 45 : 0, opacity: grand ? 0.5 : 1 }} />;
}

const LETTRES = [...'The Girlss'];

/** Le nom en pied de page : des lettres qui passent du romain à l'italique. */
export function Nom({ className }: { className?: string }) {
  const [penchees, setPenchees] = useState(() => LETTRES.map((_, i) => [1, 2, 6, 8, 9].includes(i)));
  const [saut, setSaut] = useState(-1);
  useEffect(() => {
    if (calme) return;
    let retour = 0;
    const t = setInterval(() => {
      const k = Math.floor(Math.random() * LETTRES.length);
      setPenchees(p => p.map((v, i) => (i === k ? !v : v)));
      setSaut(k);
      retour = window.setTimeout(() => setSaut(-1), 650);
    }, 900);
    return () => { clearInterval(t); clearTimeout(retour); };
  }, []);
  return (
    <p className={className} aria-label="The Girlss">
      {LETTRES.map((c, i) => (
        <span key={i} aria-hidden="true" className={cx('inline-block transition-[translate] duration-900 ease-doux', penchees[i] && 'italic', saut === i && '-translate-y-[.07em]')}>
          {c === ' ' ? '\u00a0' : c}
        </span>
      ))}
    </p>
  );
}
