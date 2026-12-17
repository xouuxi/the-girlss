import type { ReactNode } from 'react';
import { cx } from '@/lib/cx';

export const Paras = ({ t, className }: { t: ReactNode[]; className?: string }) => (
  <div className={cx('prose max-w-[34em]', className)}>
    {t.map((x, i) => (
      <p key={i}>{x}</p>
    ))}
  </div>
);
