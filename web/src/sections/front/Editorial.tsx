import { Block } from '@/components/layout/Block';
import { Paras } from '@/components/layout/Paras';
import { Photo } from '@/components/motion/Photo';

export function Editorial() {
  return (
    <Block label="Editor’s note" title="Dear reader,">
      <div className="grid grid-cols-2 items-start gap-[clamp(24px,4vw,70px)] mobile:grid-cols-1">
        <div>
          <Paras
            t={[
              'We are three girls who love fashion. And lately, fashion keeps telling us it loves the planet: green tags, recycled fabrics, “conscious” collections.',
              'So we asked a simple question. When a brand says a product is better for the planet, what does that actually mean?',
              'Read this issue like an investigation: each answer opens the next question.',
            ]}
          />
          <p className="eyebrow mt-8">Axelle · Aminatou · Neus</p>
        </div>
        <Photo img="selfie" alt="The three authors seen from below" className="aspect-[4/5]" />
      </div>
    </Block>
  );
}
