import { DATES } from '@/content/investigation';
import { Block } from '@/components/layout/Block';
import { Columns } from '@/components/layout/Columns';
import { NextUp } from '@/components/layout/NextUp';
import { Photo } from '@/components/motion/Photo';
import { Rise } from '@/components/motion/Rise';

export function CourtCase() {
  return (
    <Block id="court" name="going to court" label="The court case" title="Greenwashing goes to court.">
      <Columns>
        <div>
          <ol>
            {DATES.map(([when, what]) => (
              <li key={when}>
                <Rise className="border-t border-ink py-5">
                  <time className="eyebrow">{when}</time>
                  <p className="prose mt-2">{what}</p>
                </Rise>
              </li>
            ))}
          </ol>
          <p className="border-y border-ink py-6 font-serif text-[clamp(32px,3.6vw,62px)] leading-[1.05] italic">
            An accusation is not a conviction.
          </p>
        </div>
        <Photo img="glasses" alt="Model in black sunglasses" className="aspect-[3/4]" />
      </Columns>
      <NextUp a="tshirt">To be fair: what has H&M actually done?</NextUp>
    </Block>
  );
}
