/* Chapitre 3 : le Higg Index, le tribunal, le T-shirt en chiffres, le verdict. */
import * as Toggle from '@radix-ui/react-toggle';
import { AnimatePresence, motion, useInView } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import { DOUX } from '../outils';
import { Encre, Monte, Photo } from '../ui/Anime';
import { Bloc, Chapitre, Deux, Paras } from '../ui/Page';

/** −20 % ou +20 % ? Se retourne tout seul une fois, puis à la demande. */
function Bascule() {
  const ref = useRef<HTMLButtonElement>(null);
  const touche = useRef(false);
  const [vrai, setVrai] = useState(false);
  const vu = useInView(ref, { once: true, amount: 0.8 });
  useEffect(() => {
    if (!vu) return;
    const t = setTimeout(() => { if (!touche.current) setVrai(true); }, 1800);
    return () => clearTimeout(t);
  }, [vu]);
  return (
    <Toggle.Root ref={ref} pressed={vrai} onPressedChange={v => { touche.current = true; setVrai(v); }} className="block w-full border-y border-encre bg-rose px-6 py-[30px] text-left">
      <span className="etiquette inline-block bg-encre px-[9px] py-[3px] text-fond">{vrai ? 'What the data really meant' : 'As presented on the website — click to read the data'}</span>
      <AnimatePresence mode="wait" initial={false}>
        <motion.span key={String(vrai)} className="flex flex-wrap items-baseline gap-x-[.2em] font-serif text-[clamp(100px,18vw,330px)] leading-[.9]" initial={{ clipPath: 'inset(50% 0)' }} animate={{ clipPath: 'inset(0% 0)' }} exit={{ clipPath: 'inset(50% 0)' }} transition={{ duration: 0.4, ease: DOUX }}>
          <span>{vrai ? '+20%' : '−20%'}</span>
          <span className="text-[.28em] italic">{vrai ? 'more water' : 'less water'}</span>
        </motion.span>
      </AnimatePresence>
    </Toggle.Root>
  );
}

const DATES = [
  ['July 2022', 'Chelsea Commodore, a shopper from New York, files a class action against H&M.'],
  ['The claim', 'Misleading environmental claims, used to justify higher prices.'],
  ['December 2023', 'The case closes. No ruling on the allegations, no admission of wrongdoing.'],
];

/* les chiffres du rapport 2025, une seule fois chacun */
const ETAPES: [string, [string, string][]][] = [
  ['Making it', [['−22.8%', 'freshwater at wet-processing suppliers, since 2022'], ['32%', 'of materials from recycled sources in 2025'], ['−108', 'suppliers with coal boilers, 2022–2025']]],
  ['Moving it', [['−41%', 'emissions from its own operations, since 2019'], ['−34.6%', 'emissions across the supply chain, since 2019']]],
  ['After we buy it', [['26', 'markets with second-hand resale'], ['0.8%', 'of turnover comes from resale']]],
];

const VERDICTS = [
  ['Look beyond the product', 'Partially documented', 'Initiatives exist, but the Conscious Collection carried much of the message. They do not show that the whole business model changed.'],
  ['Ask for numbers', 'Evidence found', 'Targets are published and measurable. Reference years, scope and method still matter.'],
  ['Watch the words', 'Criticised', '“Conscious” and “sustainable” were criticised as too vague without clear information.'],
  ['Look at the whole company', 'Partially documented', 'Progress in several areas, while the business still relies on producing and selling new clothes.'],
  ['Check the supply chain', 'Partially documented', 'Water, materials and emissions are reported; transport is not shown separately.'],
  ['Who is responsible?', 'Not established', 'For shoppers, it is not easy to see how decisions are made or who is held accountable.'],
  ['When criticised?', 'Evidence found', 'Criticism followed the Conscious Collection and the Higg Index. The lawsuit ended without a ruling.'],
];

export function Donnees({ ouverte }: { ouverte: boolean }) {
  return (
    <>
      <Chapitre nom="the Higg Index" id="proof" page={5} rubrique="Data & court" titre="When data tells another story." chapo="The Higg Index measures the impact of clothing: water, greenhouse gases. In 2022, its numbers became a scandal." ouverte={ouverte}>
        <Bloc label="The Higg Index · 2022" titre="One sign changes everything.">
          <Paras t={['Quartz found a dress showing “−20%” water. In the data, it used 20% more than average. The website reportedly presented it as 20% less.']} className="mb-10" />
          <Bascule />
        </Bloc>
      </Chapitre>

      <Bloc id="court" nom="going to court" label="In court" titre="Greenwashing goes to court.">
        <Deux>
          <div>
            <ol>
              {DATES.map(([quand, quoi]) => (
                <li key={quand}><Monte className="border-t border-encre py-5"><time className="etiquette">{quand}</time><p className="prose mt-2">{quoi}</p></Monte></li>
              ))}
            </ol>
            <p className="border-y border-encre py-6 font-serif text-[clamp(32px,3.6vw,62px)] leading-[1.05] italic">An accusation is not a conviction.</p>
          </div>
          <Photo img="glasses" alt="Model in black sunglasses" className="aspect-[3/4]" />
        </Deux>
      </Bloc>

      <Bloc id="tshirt" nom="by the numbers" label="H&M’s 2025 report" titre="Follow the T-shirt.">
        {ETAPES.map(([etape, chiffres], i) => (
          <Monte key={etape} className="grid grid-cols-[1fr_3fr] gap-6 border-t border-encre py-[clamp(24px,4vh,44px)] mobile:grid-cols-1 mobile:gap-3">
            <h3 className="m-0"><span className="etiquette mb-2 block">0{i + 1}</span>{etape}</h3>
            <dl className="grid grid-cols-3 gap-5 mobile:grid-cols-2">
              {chiffres.map(([n, t]) => (
                <div key={t}><dt className="font-serif text-[clamp(44px,5.4vw,100px)] leading-none">{n}</dt><dd className="mt-2 text-[15px] leading-[1.4]">{t}</dd></div>
              ))}
            </dl>
          </Monte>
        ))}
        <p className="prose max-w-[34em] border-t border-encre pt-6">Real progress — but on parts of the chain. It does not describe the impact of each garment, or make the whole model sustainable.</p>
        <p className="etiquette mt-6">Source: H&M Group, Annual and Sustainability Report 2025</p>
      </Bloc>

      <Bloc id="balance" nom="really green?" label="The verdict" titre="So, is H&M really green?">
        <div className="border-t border-encre">
          {VERDICTS.map(([t, v, texte], i) => (
            <details key={t} name="verdict" className="group border-b border-encre" open={i === 0}>
              <summary className="grid cursor-pointer list-none grid-cols-[60px_1fr_auto] items-center gap-4 py-5 transition-colors hover:bg-rose mobile:grid-cols-[30px_1fr_auto] mobile:gap-3">
                <b className="etiquette">0{i + 1}</b>
                <span className="font-serif text-[clamp(23px,2.8vw,48px)] leading-[1.1]">{t}</span>
                <em className="text-right text-[clamp(16px,1.4vw,24px)] leading-[1.2] mobile:max-w-[6em]">{v}</em>
              </summary>
              <p className="prose max-w-[36em] pb-6 pl-[76px] mobile:pl-0">{texte}</p>
            </details>
          ))}
        </div>
        <Encre className="mt-[clamp(50px,9vh,110px)] max-w-[20em] font-serif text-[clamp(34px,4.4vw,76px)] leading-[1.1]">The question is not whether H&M has made efforts. It is whether they are enough.</Encre>
      </Bloc>
    </>
  );
}
