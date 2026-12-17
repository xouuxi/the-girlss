import { useQuery } from '@tanstack/react-query';
import { MotionConfig } from 'motion/react';
import { calme } from './outils';
import { Point } from './ui/Souris';
import { Barre, Couverture, Edito, Sommaire, Une } from './pages/Ouverture';
import { Greenwashing } from './pages/Greenwashing';
import { HM } from './pages/HM';
import { Donnees } from './pages/Donnees';
import { Fin } from './pages/Fin';
import { useOuverture } from './press/Depart';
import { BoutDePresse, Passage } from './press/Passage';
import { Arrivee, Sortie } from './press/Planche';
import { VuePresse } from './press/VuePresse';

const POLICES = ['400 100px "Instrument Serif"', 'italic 400 100px "Instrument Serif"', '400 18px "Newsreader"', 'italic 400 18px "Newsreader"', '400 12px "DM Mono"'];

/** La presse photographie la page : les polices et les premières images doivent être là. */
async function chargerPage() {
  await Promise.all(POLICES.map(f => document.fonts.load(f)));
  await document.fonts.ready;
  await Promise.all([...document.querySelectorAll('img')].slice(0, 3).map(i => i.decode().catch(() => {})));
  await new Promise(r => setTimeout(r, 60));
  return true;
}

export function App() {
  const { data, isError } = useQuery({ queryKey: ['page-prete'], queryFn: chargerPage, staleTime: Infinity, retry: false });
  useOuverture(!!data || isError);
  const passages = !calme;
  return (
    <MotionConfig reducedMotion="user">
      <Barre />
      <main id="top">
        <Une />
        <Couverture />
        <Edito />
        <Sommaire />
        <Greenwashing />
        {passages && (
          <Passage cote={-1}
            sortie={{ page: 3, rubrique: 'To be continued', contenu: <Sortie suite={4} citation="Now let’s put one very famous label to the test." /> }}
            arrivee={{ page: 4, rubrique: 'H&M', contenu: <Arrivee titre="Who is H&M?" image="runway" chapo="A Swedish company born in 1947, now one of the giants of fashion. When a giant makes a promise, millions of shoppers hear it." /> }} />
        )}
        <HM ouverte={passages} />
        {passages && (
          <Passage cote={1}
            sortie={{ page: 4, rubrique: 'To be continued', contenu: <Sortie suite={5} citation="Words can be vague. Surely numbers don’t lie?" /> }}
            arrivee={{ page: 5, rubrique: 'Data & court', contenu: <Arrivee titre="When data tells another story." image="studio" chapo="The Higg Index, built by the Sustainable Apparel Coalition, estimates the impact of clothing: water, greenhouse gases. H&M used this kind of data to inform shoppers. In 2022, it became a scandal." /> }} />
        )}
        <Donnees ouverte={passages} />
        <Fin />
      </main>
      {passages && <BoutDePresse />}
      <VuePresse />
      <Point />
    </MotionConfig>
  );
}
