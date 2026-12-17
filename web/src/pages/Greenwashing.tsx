/* Chapitre 1 : la définition, les sept signes, un mot à surveiller, et une respiration. */
import { motion, useInView } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import { calme, cx, DOUX } from '../outils';
import { Monte, Photo } from '../ui/Anime';
import { Bloc, Chapitre, Deux, Paras } from '../ui/Page';

const SIGNES: [string, string][] = [
  ['Look beyond the product', 'Does the environmental initiative actually affect the company’s main business, or is it limited to a small collection or campaign?'],
  ['Ask for numbers', 'Are the company’s environmental goals precise, measurable and linked to a clear deadline?'],
  ['Watch the words', 'Be careful with vague words such as “green”, “natural”, “sustainable” or “eco-friendly” when there is no clear explanation.'],
  ['Look at the whole company', 'Is the environmental approach applied across the company, or only to a few products?'],
  ['Check the supply chain', 'Can you find information about where products are made, how they are produced and how they are transported?'],
  ['Who is responsible?', 'Are environmental issues actually part of the company’s decision-making at the highest level?'],
  ['What happens when they are criticised?', 'Does the company acknowledge credible criticism and explain what it is doing to improve?'],
];

/** Un jeu de cartes à retourner ; elles se montrent une fois toutes seules. */
function Cartes() {
  const ref = useRef<HTMLDivElement>(null);
  const vu = useInView(ref, { once: true, margin: '0px 0px -14% 0px' });
  const [tournees, setTournees] = useState<boolean[]>(Array(7).fill(false));
  const tourner = (i: number, v?: boolean) => setTournees(t => t.map((x, k) => (k === i ? v ?? !x : x)));
  useEffect(() => {
    if (!vu || calme) return;
    const t = SIGNES.flatMap((_, i) => [setTimeout(() => tourner(i, true), 700 + i * 160), setTimeout(() => tourner(i, false), 2300 + i * 160)]);
    return () => t.forEach(clearTimeout);
  }, [vu]);
  const face = 'absolute inset-0 flex flex-col justify-between p-[18px] [backface-visibility:hidden]';
  return (
    <div ref={ref} className="grid grid-cols-4 border-t border-l border-encre [perspective:1400px] mobile:grid-cols-2">
      {SIGNES.map(([t, d], i) => (
        <motion.button key={t} type="button" onClick={() => tourner(i)} className="relative aspect-[3/4] self-stretch border-r border-b border-encre text-left [transform-style:preserve-3d]" animate={{ rotateY: tournees[i] ? 180 : 0 }} transition={{ duration: 0.9, ease: DOUX }}>
          <span className={cx(face, 'bg-fond')}>
            <b className="font-serif text-[clamp(60px,7vw,130px)] leading-none font-normal text-olive italic">0{i + 1}</b>
            <strong className="font-serif text-[clamp(22px,2.2vw,36px)] leading-[1.08] font-normal">{t}</strong>
          </span>
          <span className={cx(face, 'rotate-y-180', i % 2 ? 'bg-rose' : 'bg-menthe')}>
            <small className="font-mono text-[11px] uppercase">0{i + 1} — {t}</small>
            <span className="text-[clamp(15px,1.3vw,21px)] leading-[1.45]">{d}</span>
          </span>
        </motion.button>
      ))}
      <div className="flex aspect-[3/4] flex-col justify-between self-stretch border-r border-b border-encre bg-rose p-[18px]">
        <b className="font-serif text-[clamp(60px,7vw,130px)] leading-none font-normal italic">✳</b>
        <strong className="font-serif text-[clamp(17px,1.6vw,28px)] leading-[1.1] font-normal">The golden rule: If a claim sounds impressive but you cannot understand exactly what it means, look closer.</strong>
      </div>
    </div>
  );
}

const CONDITIONS = [['Collected', 'A system exists to collect and sort it.'], ['Processed', 'A facility can actually treat the material.'], ['Recycled', 'In practice, the product really is recycled.']];

/** Le mot seul, étiré aux bords de l'écran : noir sur blanc. */
function Fashion() {
  const ref = useRef<HTMLElement>(null);
  const vu = useInView(ref, { once: true, amount: 0.3 });
  return (
    <section ref={ref} data-name="fashion" className="page flex h-[calc(100svh-58px)] items-center bg-white px-[1.2vw] py-[3vh] mobile:h-auto mobile:py-[6vh]">
      <h2 className="m-0 size-full">
        <motion.svg data-etat role="img" aria-label="Fashion" viewBox="15 -752 2458 768" preserveAspectRatio="none" className="block size-full origin-bottom fill-[#0b0b0b] mobile:h-[38svh]" initial={{ scaleY: calme ? 1 : 0.08 }} animate={{ scaleY: vu || calme ? 1 : 0.08 }} transition={{ duration: 1.2, ease: DOUX }}>
          <text x="0" y="0" className="font-serif" style={{ fontSize: 1000, letterSpacing: -30 }}>Fashion</text>
        </motion.svg>
      </h2>
    </section>
  );
}

export function Greenwashing() {
  return (
    <>
      <Chapitre nom="fashion looks good" id="greenwashing" page={3} rubrique="Greenwashing" titre={'Fashion looks good.\nWhat happens behind it?'} chapo="New collections, new campaigns, new trends almost every week. And now, everywhere, green labels.">
        <Bloc label="The definition" titre="What is greenwashing?">
          <Deux>
            <Paras t={[
              'A marketing practice that gives an organisation a misleading image of environmental responsibility.',
              'The term was popularised by John Stauber and Sheldon Rampton. It lets us feel we chose responsibly, while consumption stays just as high.',
            ]} />
            <Photo img="braid" alt="Girl with a long braid in a pale green top" className="aspect-[4/5]" />
          </Deux>
        </Bloc>
      </Chapitre>

      <Bloc id="signs" nom="7 ways to spot it" label="The checklist" titre="Seven ways to spot it.">
        <Cartes />
      </Bloc>

      <Bloc id="labels" nom="real labels" label="One word to watch" titre="“Recyclable” is not a promise.">
        <Paras t={['Under the standard ISO 14021:2016, a product can only be called recyclable if three things are true.']} />
        <ol className="my-[clamp(32px,6vh,64px)] grid grid-cols-3 gap-[clamp(16px,2vw,32px)] mobile:grid-cols-1">
          {CONDITIONS.map(([t, d], i) => (
            <li key={t}>
              <Monte className="border-t border-encre pt-3">
                <b className="block font-serif text-[clamp(48px,6vw,104px)] leading-none font-normal text-olive italic">{i + 1}</b>
                <strong className="mt-2 block font-serif text-[clamp(24px,2.2vw,36px)] font-normal">{t}</strong>
                <p>{d}</p>
              </Monte>
            </li>
          ))}
        </ol>
        <Photo img="metro" alt="Model in the London underground" className="aspect-[2/1] mobile:aspect-[4/3]" legende="Technically recyclable is not enough." />
      </Bloc>

      <Fashion />
    </>
  );
}
