import { useEffect, useState } from 'react';
import { cx } from '@/lib/cx';
import { reducedMotion } from '@/lib/dom';

const LETTERS = [...'The Girlss'];

/** The name in the footer: letters switching between roman and italic. */
export function Wordmark({ className }: { className?: string }) {
  const [slanted, setSlanted] = useState(() => LETTERS.map((_, i) => [1, 2, 6, 8, 9].includes(i)));
  const [hop, setHop] = useState(-1);
  useEffect(() => {
    if (reducedMotion) return;
    let timer = 0;
    const t = setInterval(() => {
      const k = Math.floor(Math.random() * LETTERS.length);
      setSlanted(p => p.map((v, i) => (i === k ? !v : v)));
      setHop(k);
      timer = window.setTimeout(() => setHop(-1), 650);
    }, 900);
    return () => {
      clearInterval(t);
      clearTimeout(timer);
    };
  }, []);
  return (
    <p className={className} aria-label="The Girlss">
      {LETTERS.map((c, i) => (
        <span
          key={i}
          aria-hidden="true"
          className={cx(
            'inline-block transition-[translate] duration-900 ease-glide',
            slanted[i] && 'italic',
            hop === i && '-translate-y-[.07em]',
          )}
        >
          {c === ' ' ? '\u00a0' : c}
        </span>
      ))}
    </p>
  );
}
