/* La barre, la une, la couverture, l'édito et le sommaire. */
import { AnimatePresence, motion, useMotionValue, useMotionValueEvent, useScroll, useSpring } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import { calme, cx, serre } from '../outils';
import { Monte, Photo } from '../ui/Anime';
import { Bloc, MARGE, Paras } from '../ui/Page';

const LIENS = [['top', 'Cover'], ['contents', 'Contents'], ['greenwashing', 'Greenwashing'], ['hm', 'H&M'], ['proof', 'Data'], ['balance', 'Verdict'], ['shop', 'Shop smarter']];

export function Barre() {
  const { scrollY, scrollYProgress } = useScroll();
  const [ici, setIci] = useState('top');
  useMotionValueEvent(scrollY, 'change', () => {
    let v = 'top';
    for (const [id] of LIENS) if ((document.getElementById(id)?.getBoundingClientRect().top ?? Infinity) < innerHeight / 2) v = id;
    setIci(v);
  });
  return (
    <header className="bar fixed inset-x-0 top-0 z-50 h-[58px] border-b border-encre bg-fond">
      <nav className="flex h-full items-center justify-between px-(--bord) [scrollbar-width:none] mobile:justify-start mobile:gap-5 mobile:overflow-x-auto">
        {LIENS.map(([id, nom], i) => (
          <a key={id} href={`#${id}`} className={cx('etiquette leading-[14px] whitespace-nowrap', ici === id && 'border-b-2 border-encre')}>
            <i className={cx('mr-2 inline-block h-[11px] w-[22px]', i % 2 ? 'bg-olive' : 'bg-rose-vif')} />
            {nom}
          </a>
        ))}
      </nav>
      <motion.b className="absolute -bottom-px left-0 h-0.5 w-full origin-left bg-olive" style={{ scaleX: scrollYProgress }} />
    </header>
  );
}

const date = (() => {
  const d = new Date();
  return `${d.toLocaleDateString('en-GB', { weekday: 'long' })} ${d.getDate()} ${d.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })}`;
})();

export function Une() {
  const colonne = 'min-w-0 border-l border-encre px-[22px] pt-4 mobile:border-0 mobile:px-0';
  return (
    <div data-name="cover" className="page">
      <section className="hero min-h-svh px-(--bord) pt-[68px] pb-[30px] mobile:pt-[66px]">
        <div className="flex flex-col">
          <div className="grid grid-cols-[1fr_auto_1fr] items-end gap-5 pb-1.5 mobile:grid-cols-1 mobile:justify-items-center">
            <p className="mobile:hidden"><span className="etiquette leading-4">Edition</span><b className="block font-serif text-[clamp(26px,2.8vw,46px)] leading-[1.1] font-normal">No.1</b></p>
            <p className="font-serif text-[clamp(52px,8.6vw,150px)] leading-none tracking-[-.03em] whitespace-nowrap mobile:text-[19vw]">The <em>Girlss</em></p>
            <p className="text-right mobile:hidden"><span className="etiquette leading-4">School project</span><b className="block font-serif text-[clamp(26px,2.8vw,46px)] leading-[1.1] font-normal">TIP</b></p>
          </div>
          <p className="etiquette flex justify-between gap-4 border-t-[3px] border-b border-encre py-[7px] leading-4 mobile:justify-center">
            <span>{date}</span><span className="mobile:hidden">H&M and the Greenwashing</span><span className="mobile:hidden">Axelle Hertig · Aminatou Diallo · Neus Gumbau</span>
          </p>
          <h1 className="mt-3.5 mb-4 text-center text-[clamp(40px,6.6vw,124px)] leading-none tracking-[-.028em] mobile:text-[11.5vw]">
            <span className="block">Green on the surface:</span>
            <span className="mt-1.5 block bg-rose px-2.5 pt-0.5 pb-3 text-[.86em] italic">when the “eco” T-shirt isn’t so clean.</span>
          </h1>
          <div className="grid grid-cols-[5fr_4fr_3fr] border-t border-encre mobile:grid-cols-1">
            <figure className={cx(colonne, 'border-l-0 pl-0')}>
              <img src="/img/cover.jpg" alt="A girl lying on a mountain of clothes" className="h-[clamp(220px,34vh,460px)] w-full object-cover mobile:h-[34vh]" />
              <figcaption className="etiquette pt-1.5 leading-4">Fig. 01 — Cover story</figcaption>
            </figure>
            <div className={colonne}>
              <p className="etiquette mb-2.5 inline-block bg-encre px-2 py-0.5 leading-4 text-fond">Cover story</p>
              <p className="text-[clamp(16px,1.3vw,22px)] leading-[1.45]">H&M is often presented as a more sustainable choice in fast fashion, with recycled materials and “eco-friendly” collections. But behind these green promises, the reality may be more complicated. How much of H&M’s sustainability image is genuine, and how much is greenwashing?</p>
              <p><a className="mt-5 inline-block font-serif text-2xl leading-[30px] italic hover:text-olive" href="#contents">Read the issue ↘</a></p>
            </div>
            <nav className={cx(colonne, 'pr-0 mobile:pb-[60px]')}>
              <p className="etiquette mb-2.5 inline-block bg-encre px-2 py-0.5 leading-4 text-fond">Inside</p>
              {([['greenwashing', 'Greenwashing', 3], ['hm', 'Who is H&M?', 4], ['proof', 'Data & court', 5], ['shop', 'Shop smarter', 6]] as const).map(([id, t, n]) => (
                <a key={id} href={`#${id}`} className="flex items-center justify-between gap-2.5 border-b border-encre py-[9px] font-serif text-[clamp(20px,1.8vw,30px)] leading-[1.1] hover:bg-rose">
                  <span>{t}</span><b className="etiquette">{n}</b>
                </a>
              ))}
            </nav>
          </div>
        </div>
      </section>
    </div>
  );
}

const DEFILE = ['walk', 'glasses', 'jeans', 'green', 'crouch', 'runway', 'cover'];

/** Le nom en géant et la fenêtre qui s'ouvre, où les photos défilent. */
export function Couverture() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollY } = useScroll();
  const [k, setK] = useState(0);
  const [tour, setTour] = useState(0);
  const lire = () => {
    const b = ref.current?.getBoundingClientRect();
    if (b && b.bottom > 0 && b.top < innerHeight) setK(serre((58 - b.top) / (b.height - innerHeight)));
  };
  useMotionValueEvent(scrollY, 'change', lire);
  useEffect(() => {
    lire();
    if (calme) return;
    const t = setInterval(() => setTour(v => v + 1), 700);
    return () => clearInterval(t);
  }, []);
  const ouvert = serre(k * 1.3) ** 2;
  const petit = Math.min(innerWidth, innerHeight) * 0.42;
  const photo = k > 0.6 ? DEFILE[0] : DEFILE[tour % DEFILE.length];
  return (
    <div ref={ref} data-name="cover story" className="page h-[220svh]">
      <div className="sticky top-[58px] h-[calc(100svh-58px)] overflow-hidden">
        <p aria-hidden="true" className="absolute inset-x-0 -bottom-[.16em] text-center font-serif text-[36vw] leading-none tracking-[-.04em] whitespace-nowrap italic" style={{ translate: `${(k - 0.3) * -12}vw 0` }}>girlss</p>
        <figure className="absolute top-1/2 left-1/2 -translate-1/2 overflow-hidden" style={{ width: petit + (innerWidth - petit) * ouvert, height: petit + (innerHeight - 58 - petit) * ouvert }}>
          <img src={`/img/${photo}.jpg`} alt="A girl lying on a mountain of clothes" className="size-full object-cover" />
          <figcaption className="etiquette absolute inset-x-0 bottom-0 flex justify-between gap-4 bg-fond px-(--bord) py-3" style={{ opacity: serre((ouvert - 0.9) * 10) }}>
            <span>Fig. 02 — The wardrobe</span><span className="mobile:hidden">Scroll to open the issue</span>
          </figcaption>
        </figure>
      </div>
    </div>
  );
}

export function Edito() {
  return (
    <Bloc label="Editor’s note" titre="Dear reader,">
      <div className="grid grid-cols-2 items-end gap-[clamp(24px,4vw,70px)] mobile:grid-cols-1">
        <div>
          <Paras t={[
            'The Girlss began as a school project. We are three girls who love fashion, design and image, and we wanted to make a real magazine, not just an assignment.',
            'For this first issue we looked behind one of the biggest names in fashion, and asked how green its green story really is.',
            'Happy reading — and stay critical.',
          ]} />
          <p className="etiquette mt-8">Axelle · Aminatou · Neus</p>
        </div>
        <Photo img="selfie" alt="The three authors seen from below" className="aspect-[4/5]" />
      </div>
    </Bloc>
  );
}

const SOMMAIRE = [
  ['greenwashing', 'What is greenwashing?', 'braid'],
  ['signs', 'Seven ways to spot it', 'studio'],
  ['hm', 'Who is H&M?', 'runway'],
  ['conscious', '“I’m conscious.”', 'crouch'],
  ['proof', 'Data & court', 'glasses'],
  ['tshirt', 'Follow the T-shirt', 'jeans'],
  ['balance', 'Is H&M really green?', 'green'],
  ['shop', 'Shop smarter', 'friperie'],
];

/** Une liste ; au survol d'une ligne, son image suit la souris. */
export function Sommaire() {
  const [vue, setVue] = useState<string | null>(null);
  const x = useMotionValue(0), y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 260, damping: 30 }), sy = useSpring(y, { stiffness: 260, damping: 30 });
  const placer = (e: { clientX: number; clientY: number }) => [Math.min(e.clientX + 36, innerWidth - 280), Math.max(70, Math.min(e.clientY - 170, innerHeight - 350))] as const;
  return (
    <div data-name="contents" className="page">
      <section id="contents" aria-label="Contents" className={`${MARGE} flex min-h-[calc(100svh-58px)] flex-col justify-center py-[clamp(24px,4vh,70px)]`}>
        <p className="etiquette border-t-[6px] border-b border-encre py-2">Contents</p>
        <ol onPointerMove={e => { const [a, b] = placer(e); x.set(a); y.set(b); }} onPointerLeave={() => setVue(null)}>
          {SOMMAIRE.map(([id, titre, image], i) => (
            <li key={id} className="border-b border-encre">
              <Monte>
                <a href={`#${id}`} onPointerEnter={e => { if (e.pointerType !== 'mouse') return; if (!vue) { const [a, b] = placer(e); sx.jump(a); sy.jump(b); } setVue(image); }} className="group grid grid-cols-[minmax(40px,1fr)_8fr_3fr] items-center gap-4 py-[clamp(6px,1vh,16px)] transition-colors hover:bg-rose mobile:grid-cols-[30px_1fr_56px]">
                  <b className="etiquette pl-1">0{i + 1}</b>
                  <span className="font-serif text-[clamp(28px,min(4.2vw,5.4vh),70px)] leading-[1.05] tracking-[-.02em] transition-[translate] duration-500 ease-doux group-hover:translate-x-6 group-hover:italic mobile:text-[29px]">{titre}</span>
                  <span className="etiquette justify-self-end pr-1 mobile:hidden">Read ↗</span>
                  <img src={`/img/${image}.jpg`} alt="" className="hidden aspect-square w-14 object-cover mobile:block" />
                </a>
              </Monte>
            </li>
          ))}
        </ol>
      </section>
      <AnimatePresence>
        {vue && (
          <motion.div aria-hidden="true" className="pointer-events-none fixed top-0 left-0 z-45 h-[340px] w-[260px] overflow-hidden mobile:hidden" style={{ x: sx, y: sy }} initial={{ clipPath: 'inset(100% 0 0 0)' }} animate={{ clipPath: 'inset(0% 0 0 0)' }} exit={{ clipPath: 'inset(100% 0 0 0)' }} transition={{ duration: 0.45, ease: [0.76, 0, 0.18, 1] }}>
            <img src={`/img/${vue}.jpg`} alt="" className="size-full object-cover" />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
