import { Block } from '@/components/layout/Block';
import { Paras } from '@/components/layout/Paras';

export function Editorial() {
  return (
    <Block label="Editor’s note" title="Dear reader,">
      <Paras
        t={[
          'We are three girls who love fashion. And lately, fashion keeps telling us it loves the planet: green tags, recycled fabrics, “conscious” collections.',
          'So we asked a simple question. When a brand says a product is better for the planet, what does that actually mean?',
          'Read this issue like an investigation: each answer opens the next question.',
        ]}
      />
      <p className="eyebrow mt-8">Axelle · Aminatou · Neus</p>
    </Block>
  );
}
