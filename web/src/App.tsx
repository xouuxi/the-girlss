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
            sortie={{ page: 3, rubrique: 'To be continued', contenu: <Sortie suite={4} citation="The question is therefore not simply whether H&M has made environmental efforts." /> }}
            arrivee={{ page: 4, rubrique: 'H&M', contenu: <Arrivee titre="Who is H&M?" image="runway" chapo="A Swedish multinational founded in 1947, now one of the giants of the global textile industry. And giants have weight." /> }} />
        )}
        <HM ouverte={passages} />
        {passages && (
          <Passage cote={1}
            sortie={{ page: 4, rubrique: 'To be continued', contenu: <Sortie suite={5} citation="When data tells another story." /> }}
            arrivee={{ page: 5, rubrique: 'Data & court', contenu: <Arrivee titre="When data tells another story." image="studio" chapo="The Higg Index is a tool developed by the Sustainable Apparel Coalition to assess the environmental impact of clothing production. It takes factors such as water consumption and greenhouse gas emissions into account." /> }} />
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
