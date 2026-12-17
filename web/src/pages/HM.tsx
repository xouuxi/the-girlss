/* Chapitre 2 : H&M, le trajet d'un T-shirt, la collection Conscious. */
import * as Slider from '@radix-ui/react-slider';
import { useMotionValueEvent, useScroll } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import { cx, serre } from '../outils';
import { Compteur, Lignes, Monte, Photo } from '../ui/Anime';
import { Bloc, Chapitre, Deux, MARGE, Paras } from '../ui/Page';

const REPERES = [
  { fin: 1947, depuis: 1900, texte: 'founded in Sweden' },
  { fin: 4000, suffixe: '+', milliers: true, texte: 'physical stores' },
  { fin: 100, suffixe: 'M+', texte: 'members' },
];

const ETAPES = [['Raw materials', 'It starts with cotton, polyester or recycled fibres. All of them use resources.'], ['Water & chemicals', 'Then comes colour: dyeing and finishing often need water and chemicals.'], ['Production', 'It passes through many stages and many suppliers.'], ['Transport', 'It crosses countries before it reaches the shop.'], ['Wearing', 'Now it is yours. Every wash counts too.'], ['End of life', 'Reused, resold, recycled — or simply thrown away.']];

/** Le trajet du T-shirt : on défile vers le bas, les étapes avancent de côté. */
function Trajet() {
  const section = useRef<HTMLElement>(null);
  const liste = useRef<HTMLOListElement>(null);
  const [total, setTotal] = useState(0);
  const [x, setX] = useState(0);
  const { scrollY } = useScroll();
  const lire = () => {
    const b = section.current?.getBoundingClientRect();
    if (b) setX(-serre((58 - b.top) / Math.max(1, total)) * total);
  };
  useMotionValueEvent(scrollY, 'change', lire);
  useEffect(() => {
    const mesurer = () => setTotal(Math.max(0, (liste.current?.scrollWidth ?? 0) - (liste.current?.parentElement?.clientWidth ?? 0)));
    mesurer();
    document.fonts.ready.then(mesurer);
    addEventListener('resize', mesurer);
    return () => removeEventListener('resize', mesurer);
  }, []);
  useEffect(lire, [total]);
  return (
    <section ref={section} data-name="the real cost" id="cost" className="page" style={{ height: `calc(100svh - 58px + ${total}px)` }}>
      <div className={cx(MARGE, 'sticky top-[58px] flex h-[calc(100svh-58px)] flex-col justify-center overflow-hidden')}>
        <p className="etiquette border-t border-encre pt-6">The journey</p>
        <Lignes texte={'A T-shirt looks simple.\nIts journey is not.'} italique className="my-[clamp(24px,5vh,60px)] text-[clamp(38px,5.6vw,104px)] leading-[1.02] tracking-[-.025em]" />
        <ol ref={liste} className="flex w-max" style={{ translate: `${x}px 0` }}>
          {ETAPES.map(([t, d], i) => (
            <li key={t} className="flex w-[clamp(240px,26vw,430px)] flex-col gap-2 border-t border-encre pt-4 pr-6 transition-colors hover:bg-rose">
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

/** 100 carreaux : la part de matière recyclée, pilotée par le défilement puis à la main. */
function Jauge() {
  const ref = useRef<HTMLDivElement>(null);
  const pris = useRef(false);
  const [v, setV] = useState(5);
  const { scrollY } = useScroll();
  useMotionValueEvent(scrollY, 'change', () => {
    const b = ref.current?.getBoundingClientRect();
    if (b && !pris.current) setV(Math.round(5 + serre((innerHeight * 0.75 - b.top) / (innerHeight * 0.55)) * 55));
  });
  return (
    <div ref={ref}>
      <Deux className="items-center!">
        <div>
          <output className="block font-serif text-[clamp(110px,16vw,280px)] leading-[.9] italic">{v}%</output>
          <Slider.Root min={5} max={60} value={[v]} onValueChange={([n]) => { pris.current = true; setV(n); }} className="relative my-4 flex h-[30px] w-full cursor-ew-resize touch-none items-center">
            <Slider.Track className="h-px grow bg-encre" />
            <Slider.Thumb aria-label="Share of recycled material" className="block size-[30px] bg-encre" />
          </Slider.Root>
          <Paras t={['“Contains recycled material” can mean 5% or 60%. The words are the same; the garment is not. Drag the square to see.']} />
        </div>
        <div aria-hidden="true" className="grid grid-cols-10 border-t border-l border-encre">
          {Array.from({ length: 100 }, (_, i) => <i key={i} className={cx('aspect-square border-r border-b border-encre transition-colors', i < v && 'bg-menthe')} />)}
        </div>
      </Deux>
    </div>
  );
}

export function HM({ ouverte }: { ouverte: boolean }) {
  return (
    <>
      <Chapitre nom="who is H&M?" id="hm" page={4} rubrique="H&M" titre="Who is H&M?" chapo="A Swedish company born in 1947, now one of the giants of fashion. When a giant makes a promise, millions of shoppers hear it." ouverte={ouverte}>
        <Bloc label="03 · The brand" titre="Why H&M?">
          <dl className="grid grid-cols-3 gap-[clamp(16px,2vw,32px)] mobile:grid-cols-1">
            {REPERES.map(({ texte, ...c }) => (
              <div key={texte}>
                <dt className="font-serif text-[clamp(64px,8vw,150px)] leading-none"><Compteur {...c} /></dt>
                <dd className="etiquette mt-2">{texte}</dd>
              </div>
            ))}
          </dl>
          <Deux className="mt-[clamp(40px,7vh,80px)]">
            <Paras t={['Its recipe is fast fashion: follow the trends, refill the racks, keep prices low. There is always a reason to come back.']} />
            <Paras t={['Shein and Zara are criticised too. We chose H&M because it is part of our everyday lives — and with over 100 million members, its choices weigh heavily.']} />
          </Deux>
          <div className="mt-[clamp(40px,7vh,80px)] grid grid-cols-3 items-start gap-[clamp(8px,1.6vw,28px)]">
            <Photo img="hood" alt="Model in a hooded top" className="aspect-[3/4]" />
            <Photo img="market" alt="Model at a market stall" className="aspect-[3/4]" />
            <Photo img="sea" alt="Model by the sea" className="aspect-[3/4]" />
          </div>
        </Bloc>
      </Chapitre>

      <Trajet />

      <Bloc id="conscious" nom="don’t worry" label="04 · The promise" titre="“Don’t worry, I’m conscious.”">
        <Deux>
          <Photo img="crouch" alt="Model crouching" className="aspect-[4/5]" />
          <div>
            <Paras t={[
              'In April 2019, H&M presented its Conscious Collection: organic cotton, recycled polyester, “more sustainable” materials. The message: keep enjoying fashion, you are choosing better.',
              'Norway’s Consumer Authority took a closer look. Its finding: the information was too vague. Shoppers had no way to check the claims.',
            ]} />
            <Monte><p className="mt-10 border-y border-encre py-6 font-serif text-[clamp(30px,3.4vw,60px)] leading-[1.1] italic">Better compared to what?</p></Monte>
          </div>
        </Deux>
        <div className="mt-[clamp(40px,7vh,90px)]">
          <Photo img="conscious" alt="H&M Conscious Exclusive window display" className="aspect-[16/9] mobile:aspect-[4/5]" legende="The Conscious Exclusive window" />
        </div>
      </Bloc>

      <Bloc nom="how much is recycled?" label="The small print" titre="How much is “recycled”?">
        <Jauge />
      </Bloc>

      <section data-name="shoes" aria-label="And the numbers?" className={cx('page flex min-h-[calc(100svh-58px)] flex-col items-center justify-center gap-[3vh] overflow-hidden bg-rose py-[6vh] text-center', MARGE)}>
        <Lignes texte="And the numbers?" italique className="text-[clamp(56px,11vw,210px)] leading-[.95] tracking-[-.035em]" />
        <img src="/img/shoes.webp" alt="A pair of black pointed mules" className="h-[46svh] w-auto" />
        <p className="prose">Words can be vague. Surely figures are clearer?</p>
      </section>
    </>
  );
}
