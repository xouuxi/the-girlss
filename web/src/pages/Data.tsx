/* Chapter 3: the Higg Index, the court case, the T-shirt in figures, the verdict. */
import * as Toggle from '@radix-ui/react-toggle';
import { AnimatePresence, motion, useInView } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import { EASE } from '../utils';
import { Ink, Rise, Photo } from '../ui/Reveal';
import { Block, Chapter, Columns, Paras, NextUp } from '../ui/Page';

/** −20% or +20%? Flips by itself once, then on demand. */
function FlipSign() {
  const ref = useRef<HTMLButtonElement>(null);
  const touche = useRef(false);
  const [real, setReal] = useState(false);
  const seen = useInView(ref, { once: true, amount: 0.8 });
  useEffect(() => {
    if (!seen) return;
    const t = setTimeout(() => { if (!touche.current) setReal(true); }, 1800);
    return () => clearTimeout(t);
  }, [seen]);
  return (
    <Toggle.Root ref={ref} pressed={real} onPressedChange={v => { touche.current = true; setReal(v); }} className="block w-full border-y border-ink bg-rose px-6 py-[30px] text-left">
      <span className="eyebrow inline-block bg-ink px-[9px] py-[3px] text-paper">{real ? 'What the data really meant' : 'As presented on the website — click to read the data'}</span>
      <AnimatePresence mode="wait" initial={false}>
        <motion.span key={String(real)} className="flex flex-wrap items-baseline gap-x-[.2em] font-serif text-[clamp(100px,18vw,330px)] leading-[.9]" initial={{ clipPath: 'inset(50% 0)' }} animate={{ clipPath: 'inset(0% 0)' }} exit={{ clipPath: 'inset(50% 0)' }} transition={{ duration: 0.4, ease: EASE }}>
          <span>{real ? '+20%' : '−20%'}</span>
          <span className="text-[.28em] italic">{real ? 'more water' : 'less water'}</span>
        </motion.span>
      </AnimatePresence>
    </Toggle.Root>
  );
}

const DATES = [
  ['July 2022', 'Chelsea Commodore, a shopper from New York, takes H&M to court in a class action.'],
  ['Her accusation', 'Misleading green claims, used to justify higher prices.'],
  ['December 2023', 'The case closes. No ruling on the allegations, no admission of wrongdoing.'],
];

/* the figures from the 2025 report, each shown once */
const STEPS: [string, [string, string][]][] = [
  ['Making it', [['−22.8%', 'freshwater at wet-processing suppliers, since 2022'], ['32%', 'of materials from recycled sources in 2025'], ['−108', 'suppliers with coal boilers, 2022–2025']]],
  ['Moving it', [['−41%', 'emissions from its own operations, since 2019'], ['−34.6%', 'emissions across the supply chain, since 2019']]],
  ['After we buy it', [['26', 'markets with second-hand resale'], ['0.8%', 'of turnover comes from resale']]],
];

const VERDICTS = [
  ['Look beyond the product', 'Partially documented', 'There are real initiatives, but the Conscious Collection carried much of the green message. One collection is not the whole business.'],
  ['Ask for numbers', 'Evidence found', 'Targets are published and can be measured. Still check the starting year, what is counted and how.'],
  ['Watch the words', 'Criticised', '“Conscious” and “sustainable” were criticised as too vague, without clear information behind them.'],
  ['Look at the whole company', 'Partially documented', 'Progress in several areas, yet the business still relies on making and selling a lot of new clothes.'],
  ['Check the supply chain', 'Partially documented', 'Water, materials and emissions are reported. Transport does not appear on its own.'],
  ['Who is responsible?', 'Not established', 'As shoppers, we could not easily see who decides, or who answers for it.'],
  ['When criticised?', 'Evidence found', 'Criticism followed the Conscious Collection and the Higg Index. The lawsuit ended without a ruling.'],
];

export function DataChapter({ opened }: { opened: boolean }) {
  return (
    <>
      <Chapter name="the Higg Index" id="proof" page={5} kicker="Data & court" title="When data tells another story." standfirst="The Higg Index estimates the impact of clothing: water, greenhouse gases. H&M used this kind of data to inform shoppers. In 2022, it became a scandal." opened={opened}>
        <Block label="05 · The numbers" title="One sign changes everything.">
          <Paras t={['In July 2022, the news site Quartz examined H&M’s product pages. One dress showed “−20%” for water. In the source data, that meant the opposite: 20% more water than average. On the website, it was reportedly presented as 20% less. Click the number.']} className="mb-10" />
          <FlipSign />
          <NextUp a="court">Someone took it to court.</NextUp>
        </Block>
      </Chapter>

      <Block id="court" name="going to court" label="The court case" title="Greenwashing goes to court.">
        <Columns>
          <div>
            <ol>
              {DATES.map(([when, what]) => (
                <li key={when}><Rise className="border-t border-ink py-5"><time className="eyebrow">{when}</time><p className="prose mt-2">{what}</p></Rise></li>
              ))}
            </ol>
            <p className="border-y border-ink py-6 font-serif text-[clamp(32px,3.6vw,62px)] leading-[1.05] italic">An accusation is not a conviction.</p>
          </div>
          <Photo img="glasses" alt="Model in black sunglasses" className="aspect-[3/4]" />
        </Columns>
        <NextUp a="tshirt">To be fair: what has H&M actually done?</NextUp>
      </Block>

      <Block id="tshirt" name="by the numbers" label="06 · The progress" title="What has really changed?">
        <Paras t={['H&M is not doing nothing. Its 2025 report shows real progress. Let’s follow our T-shirt again.']} className="mb-10" />
        {STEPS.map(([step, figures], i) => (
          <Rise key={step} className="grid grid-cols-[1fr_3fr] gap-6 border-t border-ink py-[clamp(24px,4vh,44px)] mobile:grid-cols-1 mobile:gap-3">
            <h3 className="m-0"><span className="eyebrow mb-2 block">0{i + 1}</span>{step}</h3>
            <dl className="grid grid-cols-3 gap-5 mobile:grid-cols-2">
              {figures.map(([n, t]) => (
                <div key={t}><dt className="font-serif text-[clamp(44px,5.4vw,100px)] leading-none">{n}</dt><dd className="mt-2 text-[15px] leading-[1.4]">{t}</dd></div>
              ))}
            </dl>
          </Rise>
        ))}
        <p className="prose max-w-[34em] border-t border-ink pt-6">The catch: this progress covers parts of the chain. It does not tell you the impact of the T-shirt in your hands, and the business still runs on selling lots of new clothes.</p>
        <p className="eyebrow mt-6">Source: H&M Group, Annual and Sustainability Report 2025</p>
        <NextUp a="balance">So, what is the answer?</NextUp>
      </Block>

      <Block id="balance" name="really green?" label="07 · The verdict" title="So, is H&M really green?">
        <Paras t={['Remember the seven questions? Here is how H&M answers them. Open each one.']} className="mb-10" />
        <div className="border-t border-ink">
          {VERDICTS.map(([t, v, text], i) => (
            <details key={t} name="verdict" className="group border-b border-ink" open={i === 0}>
              <summary className="grid cursor-pointer list-none grid-cols-[60px_1fr_auto] items-center gap-4 py-5 transition-colors hover:bg-rose mobile:grid-cols-[30px_1fr_auto] mobile:gap-3">
                <b className="eyebrow">0{i + 1}</b>
                <span className="font-serif text-[clamp(23px,2.8vw,48px)] leading-[1.1]">{t}</span>
                <em className="text-right text-[clamp(16px,1.4vw,24px)] leading-[1.2] mobile:max-w-[6em]">{v}</em>
              </summary>
              <p className="prose max-w-[36em] pb-6 pl-[76px] mobile:pl-0">{text}</p>
            </details>
          ))}
        </div>
        <Ink className="mt-[clamp(50px,9vh,110px)] max-w-[20em] font-serif text-[clamp(34px,4.4vw,76px)] leading-[1.1]">H&M has made real efforts. The question is whether they change the business — or mostly change how we see it.</Ink>
        <NextUp a="shop">And you? What can you do?</NextUp>
      </Block>
    </>
  );
}
