import { useQuery } from '@tanstack/react-query';
import { MotionConfig } from 'motion/react';
import { calm } from './utils';
import { Dot } from './ui/Cursor';
import { NavBar, Cover, Editorial, Contents, FrontPage } from './pages/Front';
import { Greenwashing } from './pages/Greenwashing';
import { HM } from './pages/HM';
import { DataChapter } from './pages/Data';
import { Finale } from './pages/Finale';
import { useOpening } from './press/Opening';
import { EndOfPress, Passage } from './press/Passage';
import { Arrival, Exit } from './press/Sheet';
import { PressView } from './press/PressView';

const FONTS = ['400 100px "Instrument Serif"', 'italic 400 100px "Instrument Serif"', '400 18px "Newsreader"', 'italic 400 18px "Newsreader"', '400 12px "DM Mono"'];

/** The press photographs the page: the fonts and the first images must be there. */
async function loadPage() {
  await Promise.all(FONTS.map(f => document.fonts.load(f)));
  await document.fonts.ready;
  await Promise.all([...document.querySelectorAll('img')].slice(0, 3).map(i => i.decode().catch(() => {})));
  await new Promise(r => setTimeout(r, 60));
  return true;
}

export function App() {
  const { data, isError } = useQuery({ queryKey: ['page-ready'], queryFn: loadPage, staleTime: Infinity, retry: false });
  useOpening(!!data || isError);
  const passages = !calm;
  return (
    <MotionConfig reducedMotion="user">
      <NavBar />
      <main id="top">
        <FrontPage />
        <Cover />
        <Editorial />
        <Contents />
        <Greenwashing />
        {passages && (
          <Passage side={-1}
            exit={{ page: 3, kicker: 'To be continued', content: <Exit next={4} quote="Now let’s put one very famous label to the test." /> }}
            arrival={{ page: 4, kicker: 'H&M', content: <Arrival title="Who is H&M?" image="runway" standfirst="A Swedish company born in 1947, now one of the giants of fashion. When a giant makes a promise, millions of shoppers hear it." /> }} />
        )}
        <HM opened={passages} />
        {passages && (
          <Passage side={1}
            exit={{ page: 4, kicker: 'To be continued', content: <Exit next={5} quote="Words can be vague. Surely numbers don’t lie?" /> }}
            arrival={{ page: 5, kicker: 'Data & court', content: <Arrival title="When data tells another story." image="studio" standfirst="The Higg Index, built by the Sustainable Apparel Coalition, estimates the impact of clothing: water, greenhouse gases. H&M used this kind of data to inform shoppers. In 2022, it became a scandal." /> }} />
        )}
        <DataChapter opened={passages} />
        <Finale />
      </main>
      {passages && <EndOfPress />}
      <PressView />
      <Dot />
    </MotionConfig>
  );
}
