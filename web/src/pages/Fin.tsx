/* Acheter mieux, réduire, l'équipe. */
import * as Checkbox from '@radix-ui/react-checkbox';
import { useMotionValueEvent, useScroll } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import { calme, cx, serre } from '../outils';
import { useGirlss } from '../store';
import { Photo } from '../ui/Anime';
import { Bloc, Chapitre, Deux, MARGE, Paras } from '../ui/Page';
import { Nom } from '../ui/Souris';

const GESTES = [
  ['Question the label', '“Green” and “sustainable” sound good. Meaning what?'],
  ['Look for numbers', '“Made with recycled materials”: how much?'],
  ['Check the source', 'Is there a certification or a clear method?'],
  ['Think about the whole product', 'Production, transport, use and end of life.'],
  ['Buy less, wear longer', 'Keep the clothes you already own going.'],
  ['Second-hand counts', 'Buy, resell, reuse.'],
];

function confettis(depuis: DOMRect) {
  for (let i = 0; i < 70; i++) {
    const c = document.createElement('i');
    c.style.cssText = `position:fixed;z-index:60;width:18px;height:18px;pointer-events:none;left:${depuis.left}px;top:${depuis.top}px;background:${['#e39db1', '#bce3a4', '#838f58', '#f1d1d9'][i % 4]}`;
    document.body.append(c);
    const x = (Math.random() - 0.25) * 800, y = -100 - Math.random() * 300;
    c.animate([{ translate: '0 0' }, { translate: `${x * 0.6}px ${y}px`, offset: 0.4 }, { translate: `${x}px ${y + 600}px`, rotate: '500deg', opacity: 0 }], { duration: 1500 + Math.random() * 900, easing: 'cubic-bezier(.3,.6,.6,1)' }).onfinish = () => c.remove();
  }
}

function Acheter() {
  const { coches, cocher } = useGirlss();
  const score = useRef<HTMLElement>(null);
  const n = coches.filter(Boolean).length;
  useEffect(() => {
    if (n === 6 && !calme && score.current) confettis(score.current.getBoundingClientRect());
  }, [n]);
  return (
    <Chapitre nom="shop smarter" id="shop" page={6} rubrique="Shop smarter" titre="How to shop smarter." chapo="A green image is not a green impact. You don’t need to be a perfect shopper, just a curious one.">
      <Bloc label="08 · Your turn" titre="Next time a tag says “green”.">
        <div className="grid grid-cols-[2fr_1fr] items-start gap-[clamp(24px,4vw,70px)] mobile:grid-cols-1">
          <ul className="border-b border-encre">
            {GESTES.map(([t, d], i) => (
              <li key={t} className="border-t border-encre">
                <label className={cx('grid cursor-pointer grid-cols-[28px_1fr] items-center gap-[22px] bg-linear-to-r from-menthe to-menthe bg-left bg-no-repeat px-3 py-5 transition-[background-size] duration-500 hover:bg-[length:100%_100%]', coches[i] ? 'bg-[length:100%_100%]' : 'bg-[length:0_100%]')}>
                  <Checkbox.Root checked={coches[i]} onCheckedChange={v => cocher(i, v === true)} className="grid size-7 place-items-center border border-encre">
                    <Checkbox.Indicator className="block size-4 bg-encre" />
                  </Checkbox.Root>
                  <span><b className="block font-serif text-[clamp(24px,2.4vw,40px)] leading-[1.15] font-normal">{t}</b>{d}</span>
                </label>
              </li>
            ))}
          </ul>
          <p className="sticky top-[90px] text-center font-serif text-[clamp(90px,11vw,200px)] leading-none italic mobile:static" aria-live="polite"><b ref={score} className="font-normal">{n}</b>/6</p>
        </div>
      </Bloc>
    </Chapitre>
  );
}

/** Reduce, reuse… : les mots arrivent de chaque côté. */
function Reduire() {
  const ref = useRef<HTMLUListElement>(null);
  const { scrollY } = useScroll();
  const [r, setR] = useState(calme ? 1 : 0);
  useMotionValueEvent(scrollY, 'change', () => {
    const b = ref.current?.getBoundingClientRect();
    if (b && !calme) setR(serre((innerHeight - b.top) / (innerHeight * 0.8)));
  });
  return (
    <section data-name="reduce, reuse" className="page overflow-hidden bg-rose py-[5vh]">
      <ul ref={ref}>
        {['Reduce.', 'Reuse.', 'Recycle.', 'Rewear.'].map((m, i) => (
          <li key={m} data-etat className={cx('text-center font-serif text-[min(15vw,19vh)] mobile:text-[18vw] leading-[.98] tracking-[-.035em] whitespace-nowrap', i % 2 === 1 && 'italic')} style={{ translate: `${(1 - r) ** 2 * (i % 2 ? 45 : -45)}vw 0` }}>
            {m}
          </li>
        ))}
      </ul>
    </section>
  );
}

export function Fin() {
  return (
    <>
      <Acheter />
      <Reduire />
      <div data-name="about us" className="page">
        <Bloc label="About us" titre="Three girls, one magazine.">
          <Deux>
            <Paras t={['The Girlss was created for our TIP school project, to combine our studies with what we love: fashion, design and creativity.', 'The best green label? One you actually understand. Fashion doesn’t have to be perfect, but the information behind it should be clear.']} />
            <Photo img="friends" alt="Black and white photo of three friends" className="aspect-[4/3]" />
          </Deux>
        </Bloc>
        <footer className={MARGE}>
          <Nom className="border-t border-encre py-[.12em] text-center font-serif text-[21vw] leading-none tracking-[-.045em] whitespace-nowrap" />
          <p className="etiquette flex flex-wrap justify-between gap-2.5 border-t border-encre pt-4 pb-20"><span>© 2026 The Girlss</span><span>Axelle Hertig · Aminatou Diallo · Neus Gumbau</span><a href="#top">Back to top ↑</a></p>
        </footer>
      </div>
    </>
  );
}
