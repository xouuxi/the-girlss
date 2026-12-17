import { Block } from '@/components/layout/Block';
import { Chapter } from '@/components/layout/Chapter';
import { NextUp } from '@/components/layout/NextUp';
import { Paras } from '@/components/layout/Paras';
import { CourtCase } from './CourtCase';
import { FlipSign } from './FlipSign';
import { Progress } from './Progress';
import { Verdict } from './Verdict';

export function Investigation({ opened }: { opened: boolean }) {
  return (
    <>
      <Chapter
        name="the Higg Index"
        id="proof"
        page={5}
        kicker="Data & court"
        title="When data tells another story."
        standfirst="The Higg Index estimates the impact of clothing: water, greenhouse gases. H&M used this kind of data to inform shoppers. In 2022, it became a scandal."
        opened={opened}
      >
        <Block label="05 · The numbers" title="One sign changes everything.">
          <Paras
            t={[
              'In July 2022, the news site Quartz examined H&M’s product pages. One dress showed “−20%” for water. In the source data, that meant the opposite: 20% more water than average. On the website, it was reportedly presented as 20% less. Click the number.',
            ]}
            className="mb-10"
          />
          <FlipSign />
          <NextUp a="court">Someone took it to court.</NextUp>
        </Block>
      </Chapter>

      <CourtCase />
      <Progress />
      <Verdict />
    </>
  );
}
