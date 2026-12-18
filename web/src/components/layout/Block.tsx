import type { ReactNode } from 'react';
import { Lines } from '@/components/motion/Lines';
import { cx } from '@/lib/cx';
import { GRID, GUTTER } from './classes';

/** One idea, one block: the label stays left, everything else aligns right. */
export function Block({
  id,
  name,
  label,
  title,
  children,
}: {
  id?: string;
  name?: string;
  label: string;
  title?: string;
  children: ReactNode;
}) {
  return (
    <section id={id} data-name={name} className={cx(GUTTER, 'py-[clamp(60px,11vh,140px)]', name && 'page')}>
      <div className={cx(GRID, 'border-t border-ink pt-6')}>
        <p className="eyebrow col-span-3 self-start mobile:mb-4">{label}</p>
        <div className="col-span-9 min-w-0">
          {title && (
            <Lines
              as="h3"
              text={title}
              italic
              className="mb-[clamp(10px,1.6vh,20px)] max-w-[14em] text-[clamp(38px,5vw,84px)] leading-[1.02] tracking-[-.025em] text-balance"
            />
          )}
          {children}
        </div>
      </div>
    </section>
  );
}
