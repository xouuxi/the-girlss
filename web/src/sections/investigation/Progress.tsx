import { PROGRESS } from '@/content/investigation';
import { Block } from '@/components/layout/Block';
import { NextUp } from '@/components/layout/NextUp';
import { Paras } from '@/components/layout/Paras';
import { Rise } from '@/components/motion/Rise';

export function Progress() {
  return (
    <Block id="tshirt" name="by the numbers" label="06 · The progress" title="What has really changed?">
      <Paras t={['H&M is not doing nothing. Its 2025 report shows real progress. Let’s follow our T-shirt again.']} className="mb-10" />
      {PROGRESS.map(([step, figures], i) => (
        <Rise
          key={step}
          className="grid grid-cols-[1fr_3fr] gap-6 border-t border-ink py-[clamp(24px,4vh,44px)] mobile:grid-cols-1 mobile:gap-3"
        >
          <h3 className="m-0">
            <span className="eyebrow mb-2 block">0{i + 1}</span>
            {step}
          </h3>
          <dl className="grid grid-cols-3 gap-5 mobile:grid-cols-2">
            {figures.map(([n, t]) => (
              <div key={t}>
                <dt className="font-serif text-[clamp(44px,5.4vw,100px)] leading-none">{n}</dt>
                <dd className="mt-2 text-[15px] leading-[1.4]">{t}</dd>
              </div>
            ))}
          </dl>
        </Rise>
      ))}
      <p className="prose max-w-[34em] border-t border-ink pt-6">
        The catch: this progress covers parts of the chain. It does not tell you the impact of the T-shirt in your hands, and the business
        still runs on selling lots of new clothes.
      </p>
      <p className="eyebrow mt-6">Source: H&M Group, Annual and Sustainability Report 2025</p>
      <NextUp a="balance">So, what is the answer?</NextUp>
    </Block>
  );
}
