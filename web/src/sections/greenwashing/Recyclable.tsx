import { CONDITIONS } from '@/content/greenwashing';
import { Block } from '@/components/layout/Block';
import { Paras } from '@/components/layout/Paras';
import { Photo } from '@/components/motion/Photo';
import { Rise } from '@/components/motion/Rise';

export function Recyclable() {
  return (
    <Block id="labels" name="real labels" label="One word to watch" title="“Recyclable” is not a promise.">
      <Paras
        t={[
          'Take one word you see everywhere. Under the standard ISO 14021:2016, “recyclable” only counts if the product can really get a second life. That takes three steps.',
        ]}
      />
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
      <Photo
        img="metro"
        alt="Model in the London underground"
        className="aspect-[2/1] mobile:aspect-[4/3]"
        caption="If one step is missing, the word means very little."
      />
    </Block>
  );
}
