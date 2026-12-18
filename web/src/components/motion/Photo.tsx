import { motion, useInView } from 'motion/react';
import { useRef } from 'react';
import { EASE } from '@/config/motion';
import { cx } from '@/lib/cx';
import { IN_VIEW } from './inView';

/** An unframed photo, uncovered from top to bottom. */
export function Photo({
  img,
  alt = '',
  ext = 'jpg',
  className,
  caption,
}: {
  img: string;
  alt?: string;
  ext?: string;
  className?: string;
  caption?: string;
}) {
  const ref = useRef<HTMLElement>(null);
  const seen = useInView(ref, IN_VIEW);
  return (
    <figure ref={ref} className="min-w-0 mobile:-mx-(--gutter)">
      <div className={cx('overflow-hidden', className)}>
        <motion.img
          data-reveal
          src={`/img/${img}.${ext}`}
          alt={alt}
          className="size-full object-cover"
          initial={{ clipPath: 'inset(0 0 100% 0)' }}
          animate={{ clipPath: seen ? 'inset(0 0 0% 0)' : 'inset(0 0 100% 0)' }}
          transition={{ duration: 1.3, ease: EASE }}
        />
      </div>
      {caption && <figcaption className="eyebrow pt-2">{caption}</figcaption>}
    </figure>
  );
}
