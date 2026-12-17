import { VERDICTS } from '@/content/investigation';
import { Block } from '@/components/layout/Block';
import { NextUp } from '@/components/layout/NextUp';
import { Paras } from '@/components/layout/Paras';
import { Ink } from '@/components/motion/Ink';

export function Verdict() {
  return (
    <Block id="balance" name="really green?" label="07 · The verdict" title="So, is H&M really green?">
      <Paras t={['Remember the seven questions? Here is how H&M answers them. Open each one.']} className="mb-10" />
      <div className="border-t border-ink">
        {VERDICTS.map(([t, v, text], i) => (
          <details key={t} name="verdict" className="group border-b border-ink" open={i === 0}>
            <summary className="grid cursor-pointer list-none grid-cols-[60px_1fr_auto] items-center gap-4 py-5 transition-colors hover:bg-rose mobile:grid-cols-[30px_1fr_auto] mobile:gap-3">
              <b className="eyebrow">0{i + 1}</b>
              <span className="font-serif text-[clamp(23px,2.8vw,48px)] leading-[1.1]">{t}</span>
              <em className="text-right text-[clamp(16px,1.4vw,24px)] leading-[1.2] mobile:max-w-[6em]">{v}</em>
            </summary>
            <p className="prose max-w-[36em] pb-6 pl-[76px] mobile:pl-0">{text}</p>
          </details>
        ))}
      </div>
      <Ink className="mt-[clamp(50px,9vh,110px)] max-w-[20em] font-serif text-[clamp(34px,4.4vw,76px)] leading-[1.1]">
        H&M has made real efforts. The question is whether they change the business — or mostly change how we see it.
      </Ink>
      <NextUp a="shop">And you? What can you do?</NextUp>
    </Block>
  );
}
