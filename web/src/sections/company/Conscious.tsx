import { Block } from '@/components/layout/Block';
import { Columns } from '@/components/layout/Columns';
import { Paras } from '@/components/layout/Paras';
import { Photo } from '@/components/motion/Photo';
import { Rise } from '@/components/motion/Rise';

export function Conscious() {
  return (
    <Block id="conscious" name="don’t worry" label="04 · The promise" title="“Don’t worry, I’m conscious.”">
      <Columns>
        <Photo img="crouch" alt="Model crouching" className="aspect-[4/5]" />
        <div>
          <Paras
            t={[
              'In April 2019, H&M presented its Conscious Collection: organic cotton, recycled polyester, “more sustainable” materials. The message: keep enjoying fashion, you are choosing better.',
              'Norway’s Consumer Authority took a closer look. Its finding: the information was too vague. Shoppers had no way to check the claims.',
            ]}
          />
          <Rise>
            <p className="mt-10 border-y border-ink py-6 font-serif text-[clamp(30px,3.4vw,60px)] leading-[1.1] italic">
              Better compared to what?
            </p>
          </Rise>
        </div>
      </Columns>
      <div className="mt-[clamp(40px,7vh,90px)]">
        <Photo
          img="conscious"
          alt="H&M Conscious Exclusive window display"
          className="aspect-[16/9] mobile:aspect-[4/5]"
          caption="The Conscious Exclusive window"
        />
      </div>
    </Block>
  );
}
