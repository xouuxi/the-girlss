import type { ReactNode } from 'react';
import { cx } from '@/lib/cx';

export const Columns = ({ children, className }: { children: ReactNode; className?: string }) => (
  <div className={cx('grid grid-cols-2 items-start gap-[clamp(24px,4vw,70px)] mobile:grid-cols-1', className)}>{children}</div>
);
