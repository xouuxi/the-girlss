/* Chapter 1: the definition, the seven signs, a word to watch, and a breather. */
import { motion, useInView } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import { calm, cx, EASE } from '../utils';
import { Rise, Photo } from '../ui/Reveal';
import { Block, Chapter, Columns, Paras, NextUp } from '../ui/Page';

const SIGNS: [string, string][] = [
  ['Look beyond the product', 'Does the environmental initiative actually affect the company’s main business, or is it limited to a small collection or campaign?'],
  ['Ask for numbers', 'Are the company’s environmental goals precise, measurable and linked to a clear deadline?'],
  ['Watch the words', 'Be careful with vague words such as “green”, “natural”, “sustainable” or “eco-friendly” when there is no clear explanation.'],
  ['Look at the whole company', 'Is the environmental approach applied across the company, or only to a few products?'],
  ['Check the supply chain', 'Can you find information about where products are made, how they are produced and how they are transported?'],
  ['Who is responsible?', 'Are environmental issues actually part of the company’s decision-making at the highest level?'],
  ['What happens when they are criticised?', 'Does the company acknowledge credible criticism and explain what it is doing to improve?'],
];

/** A deck of cards to turn over; they show themselves once on their own. */
function Cards() {
  const ref = useRef<HTMLDivElement>(null);
  const seen = useInView(ref, { once: true, margin: '0px 0px -14% 0px' });
  const [flipped, setFlipped] = useState<boolean[]>(Array(7).fill(false));
  const flip = (i: number, v?: boolean) => setFlipped(t => t.map((x, k) => (k === i ? v ?? !x : x)));
  useEffect(() => {
    if (!seen || calm) return;
    const t = SIGNS.flatMap((_, i) => [setTimeout(() => flip(i, true), 700 + i * 160), setTimeout(() => flip(i, false), 2300 + i * 160)]);
    return () => t.forEach(clearTimeout);
  }, [seen]);
  const face = 'absolute inset-0 flex flex-col justify-between p-[18px] [backface-visibility:hidden]';
  return (
    <div ref={ref} className="grid grid-cols-4 border-t border-l border-ink [perspective:1400px] mobile:grid-cols-2">
      {SIGNS.map(([t, d], i) => (
        <motion.button key={t} type="button" onClick={() => flip(i)} className="relative aspect-[3/4] self-stretch border-r border-b border-ink text-left [transform-style:preserve-3d]" animate={{ rotateY: flipped[i] ? 180 : 0 }} transition={{ duration: 0.9, ease: EASE }}>
          <span className={cx(face, 'bg-paper')}>
            <b className="font-serif text-[clamp(60px,7vw,130px)] leading-none font-normal text-olive italic">0{i + 1}</b>
            <strong className="font-serif text-[clamp(22px,2.2vw,36px)] leading-[1.08] font-normal">{t}</strong>
          </span>
          <span className={cx(face, 'rotate-y-180', i % 2 ? 'bg-rose' : 'bg-mint')}>
            <small className="font-mono text-[11px] uppercase">0{i + 1} — {t}</small>
            <span className="text-[clamp(15px,1.3vw,21px)] leading-[1.45]">{d}</span>
          </span>
        </motion.button>
      ))}
      <div className="flex aspect-[3/4] flex-col justify-between self-stretch border-r border-b border-ink bg-rose p-[18px]">
        <b className="font-serif text-[clamp(60px,7vw,130px)] leading-none font-normal italic">✳</b>
        <strong className="font-serif text-[clamp(17px,1.6vw,28px)] leading-[1.1] font-normal">The golden rule: If a claim sounds impressive but you cannot understand exactly what it means, look closer.</strong>
      </div>
    </div>
  );
}

const CONDITIONS = [['Collected', 'A system exists to collect and sort it.'], ['Processed', 'A facility can actually treat the material.'], ['Recycled', 'In practice, the product really is recycled.']];

/** The word alone, stretched to the edges of the screen: black on white. */
function Fashion() {
  const ref = useRef<HTMLElement>(null);
  const seen = useInView(ref, { once: true, amount: 0.3 });
  return (
    <section ref={ref} data-name="fashion" className="page flex h-[calc(100svh-58px)] items-center bg-white px-[1.2vw] py-[3vh] mobile:h-auto mobile:py-[6vh]">
      <h2 className="m-0 size-full">
        <motion.svg data-reveal role="img" aria-label="Fashion" viewBox="15 -752 2458 768" preserveAspectRatio="none" className="block size-full origin-bottom fill-[#0b0b0b] mobile:h-[38svh]" initial={{ scaleY: calm ? 1 : 0.08 }} animate={{ scaleY: seen || calm ? 1 : 0.08 }} transition={{ duration: 1.2, ease: EASE }}>
          <text x="0" y="0" className="font-serif" style={{ fontSize: 1000, letterSpacing: -30 }}>Fashion</text>
        </motion.svg>
      </h2>
    </section>
  );
}

export function Greenwashing() {
  return (
    <>
      <Chapter name="fashion looks good" id="greenwashing" page={3} kicker="Greenwashing" title={'Fashion looks good.\nWhat happens behind it?'} standfirst="New clothes almost every week, and green tags everywhere. We are told we can love fashion and protect the planet at once. Is it that simple?">
        <Block label="01 · The trick" title="What is greenwashing?">
          <Columns>
            <Paras t={[
              'Put simply: it is when a company looks greener than it really is.',
              'It does not always take a lie. A soft green photo, a leaf on a label, a word like “conscious” — and you leave the shop feeling responsible, even if the real impact has barely changed.',
              'Why do it? Because a green image sells. We keep buying just as much, with a lighter conscience.',
              'The term was popularised by John Stauber and Sheldon Rampton.',
            ]} />
            <Photo img="braid" alt="Girl with a long braid in a pale green top" className="aspect-[4/5]" />
          </Columns>
          <NextUp a="signs">So how do you catch it?</NextUp>
        </Block>
      </Chapter>

      <Block id="signs" name="7 ways to spot it" label="02 · The test" title="Seven ways to spot it.">
        <Paras t={['Turn the cards over. Remember these seven questions: at the end, we put every one of them to H&M.']} className="mb-10" />
        <Cards />
      </Block>

      <Block id="labels" name="real labels" label="One word to watch" title="“Recyclable” is not a promise.">
        <Paras t={['Take one word you see everywhere. Under the standard ISO 14021:2016, “recyclable” only counts if the product can really get a second life. That takes three steps.']} />
        <ol className="my-[clamp(32px,6vh,64px)] grid grid-cols-3 gap-[clamp(16px,2vw,32px)] mobile:grid-cols-1">
          {CONDITIONS.map(([t, d], i) => (
            <li key={t}>
              <Rise className="border-t border-ink pt-3">
                <b className="block font-serif text-[clamp(48px,6vw,104px)] leading-none font-normal text-olive italic">{i + 1}</b>
                <strong className="mt-2 block font-serif text-[clamp(24px,2.2vw,36px)] font-normal">{t}</strong>
                <p>{d}</p>
              </Rise>
            </li>
          ))}
        </ol>
        <Photo img="metro" alt="Model in the London underground" className="aspect-[2/1] mobile:aspect-[4/3]" caption="If one step is missing, the word means very little." />
      </Block>

      <Fashion />
    </>
  );
}
