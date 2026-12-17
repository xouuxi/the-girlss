/* Chapter 2: H&M, the journey of a T-shirt, the Conscious collection. */
import * as Slider from '@radix-ui/react-slider';
import { useMotionValueEvent, useScroll } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import { cx, clamp01 } from '../utils';
import { Counter, Lines, Rise, Photo } from '../ui/Reveal';
import { Block, Chapter, Columns, GUTTER, Paras } from '../ui/Page';

const MILESTONES = [
  { end: 1947, from: 1900, text: 'founded in Sweden' },
  { end: 4000, suffix: '+', thousands: true, text: 'physical stores' },
  { end: 100, suffix: 'M+', text: 'members' },
];

const STEPS = [['Raw materials', 'It starts with cotton, polyester or recycled fibres. All of them use resources.'], ['Water & chemicals', 'Then comes colour: dyeing and finishing often need water and chemicals.'], ['Production', 'It passes through many stages and many suppliers.'], ['Transport', 'It crosses countries before it reaches the shop.'], ['Wearing', 'Now it is yours. Every wash counts too.'], ['End of life', 'Reused, resold, recycled — or simply thrown away.']];

/** The T-shirt journey: scroll down and the steps move sideways. */
function Journey() {
  const section = useRef<HTMLElement>(null);
  const list = useRef<HTMLOListElement>(null);
  const [total, setTotal] = useState(0);
  const [x, setX] = useState(0);
  const { scrollY } = useScroll();
  const read = () => {
    const b = section.current?.getBoundingClientRect();
    if (b) setX(-clamp01((58 - b.top) / Math.max(1, total)) * total);
  };
  useMotionValueEvent(scrollY, 'change', read);
  useEffect(() => {
    const measure = () => setTotal(Math.max(0, (list.current?.scrollWidth ?? 0) - (list.current?.parentElement?.clientWidth ?? 0)));
    measure();
    document.fonts.ready.then(measure);
    addEventListener('resize', measure);
    return () => removeEventListener('resize', measure);
  }, []);
  useEffect(read, [total]);
  return (
    <section ref={section} data-name="the real cost" id="cost" className="page" style={{ height: `calc(100svh - 58px + ${total}px)` }}>
      <div className={cx(GUTTER, 'sticky top-[58px] flex h-[calc(100svh-58px)] flex-col justify-center overflow-hidden')}>
        <p className="eyebrow border-t border-ink pt-6">The journey</p>
        <Lines text={'A T-shirt looks simple.\nIts journey is not.'} italic className="my-[clamp(24px,5vh,60px)] text-[clamp(38px,5.6vw,104px)] leading-[1.02] tracking-[-.025em]" />
        <ol ref={list} className="flex w-max" style={{ translate: `${x}px 0` }}>
          {STEPS.map(([t, d], i) => (
            <li key={t} className="flex w-[clamp(240px,26vw,430px)] flex-col gap-2 border-t border-ink pt-4 pr-6 transition-colors hover:bg-rose">
              <b className="font-serif text-[clamp(48px,5vw,88px)] leading-none font-normal text-olive italic">0{i + 1}</b>
              <h3 className="m-0 text-[clamp(28px,2.6vw,44px)]">{t}</h3>
              <p className="pb-5">{d}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/** 100 squares: the share of recycled material, driven by scrolling, then by hand. */
function Gauge() {
  const ref = useRef<HTMLDivElement>(null);
  const touched = useRef(false);
  const [v, setV] = useState(5);
  const { scrollY } = useScroll();
  useMotionValueEvent(scrollY, 'change', () => {
    const b = ref.current?.getBoundingClientRect();
    if (b && !touched.current) setV(Math.round(5 + clamp01((innerHeight * 0.75 - b.top) / (innerHeight * 0.55)) * 55));
  });
  return (
    <div ref={ref}>
      <Columns className="items-center!">
        <div>
          <output className="block font-serif text-[clamp(110px,16vw,280px)] leading-[.9] italic">{v}%</output>
          <Slider.Root min={5} max={60} value={[v]} onValueChange={([n]) => { touched.current = true; setV(n); }} className="relative my-4 flex h-[30px] w-full cursor-ew-resize touch-none items-center">
            <Slider.Track className="h-px grow bg-ink" />
            <Slider.Thumb aria-label="Share of recycled material" className="block size-[30px] bg-ink" />
          </Slider.Root>
          <Paras t={['“Contains recycled material” can mean 5% or 60%. The words are the same; the garment is not. Drag the square to see.']} />
        </div>
        <div aria-hidden="true" className="grid grid-cols-10 border-t border-l border-ink">
          {Array.from({ length: 100 }, (_, i) => <i key={i} className={cx('aspect-square border-r border-b border-ink transition-colors', i < v && 'bg-mint')} />)}
        </div>
      </Columns>
    </div>
  );
}

export function HM({ opened }: { opened: boolean }) {
  return (
    <>
      <Chapter name="who is H&M?" id="hm" page={4} kicker="H&M" title="Who is H&M?" standfirst="A Swedish company born in 1947, now one of the giants of fashion. When a giant makes a promise, millions of shoppers hear it." opened={opened}>
        <Block label="03 · The brand" title="Why H&M?">
          <dl className="grid grid-cols-3 gap-[clamp(16px,2vw,32px)] mobile:grid-cols-1">
            {MILESTONES.map(({ text, ...c }) => (
              <div key={text}>
                <dt className="font-serif text-[clamp(64px,8vw,150px)] leading-none"><Counter {...c} /></dt>
                <dd className="eyebrow mt-2">{text}</dd>
              </div>
            ))}
          </dl>
          <Columns className="mt-[clamp(40px,7vh,80px)]">
            <Paras t={['Its recipe is fast fashion: follow the trends, refill the racks, keep prices low. There is always a reason to come back.']} />
            <Paras t={['Shein and Zara are criticised too. We chose H&M because it is part of our everyday lives — and with over 100 million members, its choices weigh heavily.']} />
          </Columns>
          <div className="mt-[clamp(40px,7vh,80px)] grid grid-cols-3 items-start gap-[clamp(8px,1.6vw,28px)]">
            <Photo img="hood" alt="Model in a hooded top" className="aspect-[3/4]" />
            <Photo img="market" alt="Model at a market stall" className="aspect-[3/4]" />
            <Photo img="sea" alt="Model by the sea" className="aspect-[3/4]" />
          </div>
        </Block>
      </Chapter>

      <Journey />

      <Block id="conscious" name="don’t worry" label="04 · The promise" title="“Don’t worry, I’m conscious.”">
        <Columns>
          <Photo img="crouch" alt="Model crouching" className="aspect-[4/5]" />
          <div>
            <Paras t={[
              'In April 2019, H&M presented its Conscious Collection: organic cotton, recycled polyester, “more sustainable” materials. The message: keep enjoying fashion, you are choosing better.',
              'Norway’s Consumer Authority took a closer look. Its finding: the information was too vague. Shoppers had no way to check the claims.',
            ]} />
            <Rise><p className="mt-10 border-y border-ink py-6 font-serif text-[clamp(30px,3.4vw,60px)] leading-[1.1] italic">Better compared to what?</p></Rise>
          </div>
        </Columns>
        <div className="mt-[clamp(40px,7vh,90px)]">
          <Photo img="conscious" alt="H&M Conscious Exclusive window display" className="aspect-[16/9] mobile:aspect-[4/5]" caption="The Conscious Exclusive window" />
        </div>
      </Block>

      <Block name="how much is recycled?" label="The small print" title="How much is “recycled”?">
        <Gauge />
      </Block>

      <section data-name="shoes" aria-label="And the numbers?" className={cx('page flex min-h-[calc(100svh-58px)] flex-col items-center justify-center gap-[3vh] overflow-hidden bg-rose py-[6vh] text-center', GUTTER)}>
        <Lines text="And the numbers?" italic className="text-[clamp(56px,11vw,210px)] leading-[.95] tracking-[-.035em]" />
        <img src="/img/shoes.webp" alt="A pair of black pointed mules" className="h-[46svh] w-auto" />
        <p className="prose">Words can be vague. Surely figures are clearer?</p>
      </section>
    </>
  );
}
