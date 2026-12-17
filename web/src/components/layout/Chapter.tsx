import type { ReactNode } from 'react';
import { Ink } from '@/components/motion/Ink';
import { Lines } from '@/components/motion/Lines';
import { cx } from '@/lib/cx';
import { GUTTER, LEAD } from './classes';
import { Folio } from './Folio';

/** A chapter. "opened": the press has just printed its title and standfirst. */
export function Chapter({
  name,
  id,
  page,
  kicker,
  title,
  standfirst,
  opened,
  children,
}: {
  name: string;
  id: string;
  page: number;
  kicker: string;
  title: string;
  standfirst: string;
  opened?: boolean;
  children: ReactNode;
}) {
  return (
    <div data-name={name} id={id} className="page">
      {!opened && (
        <header>
          <Folio page={page} kicker={kicker} />
          <div className={cx(GUTTER, 'pt-[2vh]')}>
            <div className="border-b border-ink pb-[2vh]">
              <Lines text={title} italic className="headline" />
            </div>
            <Ink className={cx(LEAD, 'mx-auto max-w-[30em] pt-[clamp(40px,7vh,90px)] text-center')}>{standfirst}</Ink>
          </div>
        </header>
      )}
      {children}
    </div>
  );
}
