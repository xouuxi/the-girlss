/* Reveals: titles line by line, rises, images uncovering, text inking in. */
import { animate, motion, useInView, useMotionValueEvent, useScroll } from 'motion/react';
import { Fragment, useEffect, useRef, useState, type ReactNode } from 'react';
import { calm, cx, EASE, clamp01 } from '../utils';

const IN_VIEW = { once: true, margin: '0px 0px -14% 0px' } as const;

/** A title whose words rise one after another. `italic`: the last two words. */
export function Lines({ text, className, italic, as: Tag = 'h2' }: { text: string; className?: string; italic?: boolean; as?: 'h2' | 'h3' | 'p' }) {
  const ref = useRef<HTMLHeadingElement>(null);
  const seen = useInView(ref, IN_VIEW);
  const lines = text.split('\n').map(l => l.split(' '));
  const total = lines.flat().length;
  let i = 0;
  return (
    <Tag ref={ref} className={className} aria-label={text.replace('\n', ' ')}>
      {lines.map((words, l) => (
        <Fragment key={l}>
          {l > 0 && <br />}
          {words.map((word, m) => {
            const k = i++;
            return (
              <Fragment key={m}>
                <span aria-hidden="true" className={cx('-m-[.04em_.08em_.16em] inline-block overflow-hidden p-[.04em_.08em_.16em] align-top', italic && k >= total - 2 && 'italic')}>
                  <motion.span data-reveal className="inline-block" initial={{ y: '112%' }} animate={{ y: seen ? '0%' : '112%' }} transition={{ duration: 1.1, ease: EASE, delay: k * 0.07 }}>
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

export function Rise({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <motion.div data-reveal className={className} initial={{ opacity: 0, y: 44 }} whileInView={{ opacity: 1, y: 0 }} viewport={IN_VIEW} transition={{ duration: 0.9, ease: EASE }}>
      {children}
    </motion.div>
  );
}

/** An unframed photo, uncovered from top to bottom. */
export function Photo({ img, alt = '', ext = 'jpg', className, caption }: { img: string; alt?: string; ext?: string; className?: string; caption?: string }) {
  const ref = useRef<HTMLElement>(null);
  const seen = useInView(ref, IN_VIEW);
  return (
    <figure ref={ref} className="min-w-0">
      <div className={cx('overflow-hidden', className)}>
        <motion.img data-reveal src={`/img/${img}.${ext}`} alt={alt} className="size-full object-cover" initial={{ clipPath: 'inset(0 0 100% 0)' }} animate={{ clipPath: seen ? 'inset(0 0 0% 0)' : 'inset(0 0 100% 0)' }} transition={{ duration: 1.3, ease: EASE }} />
      </div>
      {caption && <figcaption className="eyebrow pt-2">{caption}</figcaption>}
    </figure>
  );
}

/** Text that goes from grey to ink as you scroll. */
export function Ink({ children, className }: { children: string; className?: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const { scrollY } = useScroll();
  const [n, setN] = useState(0);
  const words = children.split(' ');
  const read = () => {
    if (ref.current) setN(Math.ceil(clamp01((innerHeight * 0.92 - ref.current.getBoundingClientRect().top) / (innerHeight * 0.45)) * words.length));
  };
  useMotionValueEvent(scrollY, 'change', read);
  useEffect(read, []);
  return (
    <p ref={ref} className={className}>
      {words.map((m, i) => (
        <Fragment key={i}>
          <span data-word className={cx('transition-colors duration-300', i >= n && 'text-[color-mix(in_srgb,var(--ink)_14%,transparent)]')}>
            {m}
          </span>{' '}
        </Fragment>
      ))}
    </p>
  );
}

/** A number that counts up to its value. */
export function Counter({ end, from = 0, suffix = '', thousands }: { end: number; from?: number; suffix?: string; thousands?: boolean }) {
  const ref = useRef<HTMLSpanElement>(null);
  const seen = useInView(ref, IN_VIEW);
  const format = (v: number) => (thousands ? Math.round(v).toLocaleString('en-US') : String(Math.round(v))) + suffix;
  useEffect(() => {
    if (!seen || calm) return;
    const a = animate(from, end, { duration: 1.8, ease: [0.16, 1, 0.3, 1], onUpdate: v => { if (ref.current) ref.current.textContent = format(v); } });
    return () => a.stop();
  }, [seen]);
  return <span ref={ref}>{format(end)}</span>;
}
