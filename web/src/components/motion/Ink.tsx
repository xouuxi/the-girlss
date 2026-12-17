import { Fragment, useRef, useState } from 'react';
import { useOnScroll } from '@/hooks/useOnScroll';
import { cx } from '@/lib/cx';
import { clamp01 } from '@/lib/math';

/** Text that goes from grey to ink as you scroll. */
export function Ink({ children, className }: { children: string; className?: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const [n, setN] = useState(0);
  const words = children.split(' ');
  const read = () => {
    if (ref.current)
      setN(Math.ceil(clamp01((innerHeight * 0.92 - ref.current.getBoundingClientRect().top) / (innerHeight * 0.45)) * words.length));
  };
  useOnScroll(read);
  return (
    <p ref={ref} className={className}>
      {words.map((m, i) => (
        <Fragment key={i}>
          <span
            data-word
            className={cx('transition-colors duration-300', i >= n && 'text-[color-mix(in_srgb,var(--ink)_14%,transparent)]')}
          >
            {m}
          </span>{' '}
        </Fragment>
      ))}
    </p>
  );
}
