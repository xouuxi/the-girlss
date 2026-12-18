import { motion, useScroll } from 'motion/react';
import { useState } from 'react';
import { LINKS } from '@/content/navigation';
import { useOnScroll } from '@/hooks/useOnScroll';
import { cx } from '@/lib/cx';

export function NavBar() {
  const { scrollYProgress } = useScroll();
  const [current, setCurrent] = useState('top');
  useOnScroll(() => {
    let v = 'top';
    for (const [id] of LINKS) if ((document.getElementById(id)?.getBoundingClientRect().top ?? Infinity) < innerHeight / 2) v = id;
    setCurrent(v);
  });
  return (
    <header className="bar fixed inset-x-0 top-0 z-50 h-(--header) border-b pt-[env(safe-area-inset-top,0px)] border-ink bg-paper">
      <nav className="flex h-full items-center justify-between px-(--gutter) [scrollbar-width:none] mobile:justify-start mobile:gap-5 mobile:overflow-x-auto">
        {LINKS.map(([id, name], i) => (
          <a key={id} href={`#${id}`} className={cx('eyebrow leading-[14px] whitespace-nowrap', current === id && 'border-b-2 border-ink')}>
            <i className={cx('mr-2 inline-block h-[11px] w-[22px]', i % 2 ? 'bg-olive' : 'bg-rose-bright')} />
            {name}
          </a>
        ))}
      </nav>
      <motion.b className="absolute -bottom-px left-0 h-0.5 w-full origin-left bg-olive" style={{ scaleX: scrollYProgress }} />
    </header>
  );
}
