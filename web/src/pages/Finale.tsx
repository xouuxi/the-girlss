/* Shop smarter, reduce, the team. */
import * as Checkbox from '@radix-ui/react-checkbox';
import { useMotionValueEvent, useScroll } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import { calm, cx, clamp01 } from '../utils';
import { useGirlss } from '../store';
import { Photo } from '../ui/Reveal';
import { Block, Chapter, Columns, GUTTER, Paras } from '../ui/Page';
import { Wordmark } from '../ui/Cursor';

const HABITS = [
  ['Question the label', '“Green” and “sustainable” sound good. Meaning what?'],
  ['Look for numbers', '“Made with recycled materials”: how much?'],
  ['Check the source', 'Is there a certification or a clear method?'],
  ['Think about the whole product', 'Production, transport, use and end of life.'],
  ['Buy less, wear longer', 'Keep the clothes you already own going.'],
  ['Second-hand counts', 'Buy, resell, reuse.'],
];

function confetti(from: DOMRect) {
  for (let i = 0; i < 70; i++) {
    const c = document.createElement('i');
    c.style.cssText = `position:fixed;z-index:60;width:18px;height:18px;pointer-events:none;left:${from.left}px;top:${from.top}px;background:${['#e39db1', '#bce3a4', '#838f58', '#f1d1d9'][i % 4]}`;
    document.body.append(c);
    const x = (Math.random() - 0.25) * 800, y = -100 - Math.random() * 300;
    c.animate([{ translate: '0 0' }, { translate: `${x * 0.6}px ${y}px`, offset: 0.4 }, { translate: `${x}px ${y + 600}px`, rotate: '500deg', opacity: 0 }], { duration: 1500 + Math.random() * 900, easing: 'cubic-bezier(.3,.6,.6,1)' }).onfinish = () => c.remove();
  }
}

function ShopSmart() {
  const { checked, check } = useGirlss();
  const score = useRef<HTMLElement>(null);
  const n = checked.filter(Boolean).length;
  useEffect(() => {
    if (n === 6 && !calm && score.current) confetti(score.current.getBoundingClientRect());
  }, [n]);
  return (
    <Chapter name="shop smarter" id="shop" page={6} kicker="Shop smarter" title="How to shop smarter." standfirst="A green image is not a green impact. You don’t need to be a perfect shopper, just a curious one.">
      <Block label="08 · Your turn" title="Next time a tag says “green”.">
        <div className="grid grid-cols-[2fr_1fr] items-start gap-[clamp(24px,4vw,70px)] mobile:grid-cols-1">
          <ul className="border-b border-ink">
            {HABITS.map(([t, d], i) => (
              <li key={t} className="border-t border-ink">
                <label className={cx('grid cursor-pointer grid-cols-[28px_1fr] items-center gap-[22px] bg-linear-to-r from-mint to-mint bg-left bg-no-repeat px-3 py-5 transition-[background-size] duration-500 hover:bg-[length:100%_100%]', checked[i] ? 'bg-[length:100%_100%]' : 'bg-[length:0_100%]')}>
                  <Checkbox.Root checked={checked[i]} onCheckedChange={v => check(i, v === true)} className="grid size-7 place-items-center border border-ink">
                    <Checkbox.Indicator className="block size-4 bg-ink" />
                  </Checkbox.Root>
                  <span><b className="block font-serif text-[clamp(24px,2.4vw,40px)] leading-[1.15] font-normal">{t}</b>{d}</span>
                </label>
              </li>
            ))}
          </ul>
          <p className="sticky top-[90px] text-center font-serif text-[clamp(90px,11vw,200px)] leading-none italic mobile:static" aria-live="polite"><b ref={score} className="font-normal">{n}</b>/6</p>
        </div>
      </Block>
    </Chapter>
  );
}

/** Reduce, reuse…: the words slide in from both sides. */
function Reduce() {
  const ref = useRef<HTMLUListElement>(null);
  const { scrollY } = useScroll();
  const [r, setR] = useState(calm ? 1 : 0);
  useMotionValueEvent(scrollY, 'change', () => {
    const b = ref.current?.getBoundingClientRect();
    if (b && !calm) setR(clamp01((innerHeight - b.top) / (innerHeight * 0.8)));
  });
  return (
    <section data-name="reduce, reuse" className="page overflow-hidden bg-rose py-[5vh]">
      <ul ref={ref}>
        {['Reduce.', 'Reuse.', 'Recycle.', 'Rewear.'].map((m, i) => (
          <li key={m} data-reveal className={cx('text-center font-serif text-[min(15vw,19vh)] mobile:text-[18vw] leading-[.98] tracking-[-.035em] whitespace-nowrap', i % 2 === 1 && 'italic')} style={{ translate: `${(1 - r) ** 2 * (i % 2 ? 45 : -45)}vw 0` }}>
            {m}
          </li>
        ))}
      </ul>
    </section>
  );
}

export function Finale() {
  return (
    <>
      <ShopSmart />
      <Reduce />
      <div data-name="about us" className="page">
        <Block label="About us" title="Three girls, one magazine.">
          <Columns>
            <Paras t={['The Girlss was created for our TIP school project, to combine our studies with what we love: fashion, design and creativity.', 'The best green label? One you actually understand. Fashion doesn’t have to be perfect, but the information behind it should be clear.']} />
            <Photo img="friends" alt="Black and white photo of three friends" className="aspect-[4/3]" />
          </Columns>
        </Block>
        <footer className={GUTTER}>
          <Wordmark className="border-t border-ink py-[.12em] text-center font-serif text-[21vw] leading-none tracking-[-.045em] whitespace-nowrap" />
          <p className="eyebrow flex flex-wrap justify-between gap-2.5 border-t border-ink pt-4 pb-20"><span>© 2026 The Girlss</span><span>Axelle Hertig · Aminatou Diallo · Neus Gumbau</span><a href="#top">Back to top ↑</a></p>
        </footer>
      </div>
    </>
  );
}
