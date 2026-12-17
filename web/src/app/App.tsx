import { MotionConfig } from 'motion/react';
import { Dot } from '@/components/Dot';
import { TRANSITIONS } from '@/content/transitions';
import { reducedMotion } from '@/lib/dom';
import { EndOfPress } from '@/press/EndOfPress';
import { Passage } from '@/press/Passage';
import { PressView } from '@/press/PressView';
import { ArrivalSheet, ExitSheet } from '@/press/Sheet';
import { useOpening } from '@/press/useOpening';
import { Company } from '@/sections/company/Company';
import { Finale } from '@/sections/finale/Finale';
import { Contents } from '@/sections/front/Contents';
import { Cover } from '@/sections/front/Cover';
import { Editorial } from '@/sections/front/Editorial';
import { FrontPage } from '@/sections/front/FrontPage';
import { Greenwashing } from '@/sections/greenwashing/Greenwashing';
import { Investigation } from '@/sections/investigation/Investigation';
import { NavBar } from '@/sections/navigation/NavBar';
import { usePageReady } from './usePageReady';

function Transition({ side, exit, arrival }: (typeof TRANSITIONS)[keyof typeof TRANSITIONS]) {
  return (
    <Passage
      side={side}
      exit={{ page: exit.page, kicker: 'To be continued', content: <ExitSheet quote={exit.quote} next={arrival.page} /> }}
      arrival={{
        page: arrival.page,
        kicker: arrival.kicker,
        content: <ArrivalSheet title={arrival.title} image={arrival.image} standfirst={arrival.standfirst} />,
      }}
    />
  );
}

export function App() {
  useOpening(usePageReady());
  /* the passages through the press are left out when motion is reduced */
  const passages = !reducedMotion;
  return (
    <MotionConfig reducedMotion="user">
      <NavBar />
      <main id="top">
        <FrontPage />
        <Cover />
        <Editorial />
        <Contents />
        <Greenwashing />
        {passages && <Transition {...TRANSITIONS.toCompany} />}
        <Company opened={passages} />
        {passages && <Transition {...TRANSITIONS.toData} />}
        <Investigation opened={passages} />
        <Finale />
      </main>
      {passages && <EndOfPress />}
      <PressView />
      <Dot />
    </MotionConfig>
  );
}
