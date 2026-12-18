import { AnimatePresence, motion, useMotionValue, useSpring } from 'motion/react';
import { useState } from 'react';
import { CONTENTS } from '@/content/navigation';
import { GUTTER } from '@/components/layout/classes';
import { Rise } from '@/components/motion/Rise';

/** A list; hovering a row makes its picture follow the mouse. */
export function Contents() {
  const [view, setView] = useState<string | null>(null);
  const x = useMotionValue(0),
    y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 260, damping: 30 }),
    sy = useSpring(y, { stiffness: 260, damping: 30 });
  const place = (e: { clientX: number; clientY: number }) =>
    [Math.min(e.clientX + 36, innerWidth - 280), Math.max(70, Math.min(e.clientY - 170, innerHeight - 350))] as const;
  return (
    <div data-name="contents" className="page">
      <section
        id="contents"
        aria-label="Contents"
        className={`${GUTTER} flex min-h-[calc(100svh-var(--header))] flex-col justify-center py-[clamp(24px,4vh,70px)]`}
      >
        <p className="eyebrow border-t-[6px] border-b border-ink py-2">Contents</p>
        <ol
          onPointerMove={e => {
            const [a, b] = place(e);
            x.set(a);
            y.set(b);
          }}
          onPointerLeave={() => setView(null)}
        >
          {CONTENTS.map(([id, title, image], i) => (
            <li key={id} className="border-b border-ink">
              <Rise>
                <a
                  href={`#${id}`}
                  onPointerEnter={e => {
                    if (e.pointerType !== 'mouse') return;
                    if (!view) {
                      const [a, b] = place(e);
                      sx.jump(a);
                      sy.jump(b);
                    }
                    setView(image);
                  }}
                  className="group grid grid-cols-[minmax(40px,1fr)_8fr_3fr] items-center gap-4 py-[clamp(6px,1vh,16px)] transition-colors hover:bg-rose mobile:grid-cols-[30px_1fr_56px]"
                >
                  <b className="eyebrow pl-1">0{i + 1}</b>
                  <span className="font-serif text-[clamp(28px,min(4.2vw,5.4vh),70px)] leading-[1.05] tracking-[-.02em] transition-[translate] duration-500 ease-glide group-hover:translate-x-6 group-hover:italic mobile:text-[29px]">
                    {title}
                  </span>
                  <span className="eyebrow justify-self-end pr-1 mobile:hidden">Read ↗︎</span>
                  <img src={`/img/${image}.jpg`} alt="" className="hidden aspect-square w-14 object-cover mobile:block" />
                </a>
              </Rise>
            </li>
          ))}
        </ol>
      </section>
      <AnimatePresence>
        {view && (
          <motion.div
            aria-hidden="true"
            className="pointer-events-none fixed top-0 left-0 z-45 h-[340px] w-[260px] overflow-hidden mobile:hidden"
            style={{ x: sx, y: sy }}
            initial={{ clipPath: 'inset(100% 0 0 0)' }}
            animate={{ clipPath: 'inset(0% 0 0 0)' }}
            exit={{ clipPath: 'inset(100% 0 0 0)' }}
            transition={{ duration: 0.45, ease: [0.76, 0, 0.18, 1] }}
          >
            <img src={`/img/${view}.jpg`} alt="" className="size-full object-cover" />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
