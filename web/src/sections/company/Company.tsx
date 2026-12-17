import { MILESTONES } from '@/content/company';
import { Block } from '@/components/layout/Block';
import { Chapter } from '@/components/layout/Chapter';
import { Columns } from '@/components/layout/Columns';
import { Paras } from '@/components/layout/Paras';
import { Counter } from '@/components/motion/Counter';
import { Photo } from '@/components/motion/Photo';
import { Conscious } from './Conscious';
import { Journey } from './Journey';
import { NumbersTeaser } from './NumbersTeaser';
import { RecycledGauge } from './RecycledGauge';

export function Company({ opened }: { opened: boolean }) {
  return (
    <>
      <Chapter
        name="who is H&M?"
        id="hm"
        page={4}
        kicker="H&M"
        title="Who is H&M?"
        standfirst="A Swedish company born in 1947, now one of the giants of fashion. When a giant makes a promise, millions of shoppers hear it."
        opened={opened}
      >
        <Block label="03 · The brand" title="Why H&M?">
          <dl className="grid grid-cols-3 gap-[clamp(16px,2vw,32px)] mobile:grid-cols-1">
            {MILESTONES.map(({ text, ...c }) => (
              <div key={text}>
                <dt className="font-serif text-[clamp(64px,8vw,150px)] leading-none">
                  <Counter {...c} />
                </dt>
                <dd className="eyebrow mt-2">{text}</dd>
              </div>
            ))}
          </dl>
          <Columns className="mt-[clamp(40px,7vh,80px)]">
            <Paras
              t={[
                'Its recipe is fast fashion: follow the trends, refill the racks, keep prices low. There is always a reason to come back.',
              ]}
            />
            <Paras
              t={[
                'Shein and Zara are criticised too. We chose H&M because it is part of our everyday lives — and with over 100 million members, its choices weigh heavily.',
              ]}
            />
          </Columns>
          <div className="mt-[clamp(40px,7vh,80px)] grid grid-cols-3 items-start gap-[clamp(8px,1.6vw,28px)]">
            <Photo img="hood" alt="Model in a hooded top" className="aspect-[3/4]" />
            <Photo img="market" alt="Model at a market stall" className="aspect-[3/4]" />
            <Photo img="sea" alt="Model by the sea" className="aspect-[3/4]" />
          </div>
        </Block>
      </Chapter>

      <Journey />

      <Conscious />

      <Block name="how much is recycled?" label="The small print" title="How much is “recycled”?">
        <RecycledGauge />
      </Block>

      <NumbersTeaser />
    </>
  );
}
