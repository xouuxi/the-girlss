import { Block } from '@/components/layout/Block';
import { Chapter } from '@/components/layout/Chapter';
import { Columns } from '@/components/layout/Columns';
import { NextUp } from '@/components/layout/NextUp';
import { Paras } from '@/components/layout/Paras';
import { Photo } from '@/components/motion/Photo';
import { Fashion } from './Fashion';
import { Recyclable } from './Recyclable';
import { SignCards } from './SignCards';

export function Greenwashing() {
  return (
    <>
      <Chapter
        name="fashion looks good"
        id="greenwashing"
        page={3}
        kicker="Greenwashing"
        title={'Fashion looks good.\nWhat happens behind it?'}
        standfirst="New clothes almost every week, and green tags everywhere. We are told we can love fashion and protect the planet at once. Is it that simple?"
      >
        <Block label="01 · The trick" title="What is greenwashing?">
          <Columns>
            <Paras
              t={[
                'Put simply: it is when a company looks greener than it really is.',
                'It does not always take a lie. A soft green photo, a leaf on a label, a word like “conscious” — and you leave the shop feeling responsible, even if the real impact has barely changed.',
                'Why do it? Because a green image sells. We keep buying just as much, with a lighter conscience.',
                'The term was popularised by John Stauber and Sheldon Rampton.',
              ]}
            />
            <Photo img="braid" alt="Girl with a long braid in a pale green top" className="aspect-[4/5]" />
          </Columns>
          <NextUp a="signs">So how do you catch it?</NextUp>
        </Block>
      </Chapter>

      <Block id="signs" name="7 ways to spot it" label="02 · The test" title="Seven ways to spot it.">
        <Paras
          t={['Turn the cards over. Remember these seven questions: at the end, we put every one of them to H&M.']}
          className="mb-10"
        />
        <SignCards />
      </Block>

      <Recyclable />

      <Fashion />
    </>
  );
}
