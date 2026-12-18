import { motion, useInView } from 'motion/react';
import { Fragment, useRef } from 'react';
import { EASE } from '@/config/motion';
import { cx } from '@/lib/cx';
import { KERNED, KERN_CLASS } from '@/lib/kern';
import { IN_VIEW } from './inView';

/** A title whose words rise one after another. `italic`: the last two words. */
export function Lines({
  text,
  className,
  italic,
  as: Tag = 'h2',
}: {
  text: string;
  className?: string;
  italic?: boolean;
  as?: 'h2' | 'h3' | 'p';
}) {
  const ref = useRef<HTMLHeadingElement>(null);
  const seen = useInView(ref, IN_VIEW);
  const lines = text.split('\n').map(l => l.split(' '));
  const total = lines.flat().length;
  /* position of the first word of each line, to stagger the whole title */
  const offsets = lines.map((_, l) => lines.slice(0, l).flat().length);
  return (
    <Tag ref={ref} className={className} aria-label={text.replace('\n', ' ')}>
      {lines.map((words, l) => (
        <Fragment key={l}>
          {l > 0 && <br />}
          {words.map((word, m) => {
            const k = offsets[l] + m;
            return (
              <Fragment key={m}>
                <span
                  aria-hidden="true"
                  className={cx(
                    '-m-[.04em_.08em_.16em] inline-block overflow-hidden p-[.04em_.08em_.16em] align-top',
                    italic && k >= total - 2 && 'italic',
                    KERNED.test(word) && KERN_CLASS,
                  )}
                >
                  <motion.span
                    data-reveal
                    className="inline-block"
                    initial={{ y: '112%' }}
                    animate={{ y: seen ? '0%' : '112%' }}
                    transition={{ duration: 1.1, ease: EASE, delay: k * 0.07 }}
                  >
                    {word}
                  </motion.span>
                </span>{' '}
              </Fragment>
            );
          })}
        </Fragment>
      ))}
    </Tag>
  );
}
