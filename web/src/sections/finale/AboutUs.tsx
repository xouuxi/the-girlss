import { GUTTER } from '@/components/layout/classes';
import { Block } from '@/components/layout/Block';
import { Columns } from '@/components/layout/Columns';
import { Paras } from '@/components/layout/Paras';
import { Photo } from '@/components/motion/Photo';
import { Wordmark } from '@/components/Wordmark';

/** The team, and the footer. */
export function AboutUs() {
  return (
    <div data-name="about us" className="page">
      <Block label="About us" title="Three girls, one magazine.">
        <Columns>
          <Paras
            t={[
              'The Girlss was created for our TIP school project, to combine our studies with what we love: fashion, design and creativity.',
              'The best green label? One you actually understand. Fashion doesn’t have to be perfect, but the information behind it should be clear.',
            ]}
          />
          <Photo img="friends" alt="Black and white photo of three friends" className="aspect-[4/3]" />
        </Columns>
      </Block>
      <footer className={GUTTER}>
        <Wordmark className="border-t border-ink py-[.12em] text-center font-serif text-[21vw] leading-none tracking-[-.045em] whitespace-nowrap" />
        <p className="eyebrow flex flex-wrap justify-between gap-2.5 border-t border-ink pt-4 pb-20">
          <span>© 2026 The Girlss</span>
          <span>Axelle Hertig · Aminatou Diallo · Neus Gumbau</span>
          <a href="#top">Back to top ↑</a>
        </p>
      </footer>
    </div>
  );
}
