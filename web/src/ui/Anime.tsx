/* Les apparitions : titres ligne à ligne, montées, images qui se découvrent, texte qui s'encre. */
import { animate, motion, useInView, useMotionValueEvent, useScroll } from 'motion/react';
import { Fragment, useEffect, useRef, useState, type ReactNode } from 'react';
import { calme, cx, DOUX, serre } from '../outils';

const VU = { once: true, margin: '0px 0px -14% 0px' } as const;

/** Un titre dont les mots montent l'un après l'autre. `italique` : les deux derniers mots. */
export function Lignes({ texte, className, italique, as: Tag = 'h2' }: { texte: string; className?: string; italique?: boolean; as?: 'h2' | 'h3' | 'p' }) {
  const ref = useRef<HTMLHeadingElement>(null);
  const vu = useInView(ref, VU);
  const lignes = texte.split('\n').map(l => l.split(' '));
  const total = lignes.flat().length;
  let i = 0;
  return (
    <Tag ref={ref} className={className} aria-label={texte.replace('\n', ' ')}>
      {lignes.map((mots, l) => (
        <Fragment key={l}>
          {l > 0 && <br />}
          {mots.map((mot, m) => {
            const k = i++;
            return (
              <Fragment key={m}>
                <span aria-hidden="true" className={cx('-m-[.04em_.08em_.16em] inline-block overflow-hidden p-[.04em_.08em_.16em] align-top', italique && k >= total - 2 && 'italic')}>
                  <motion.span data-etat className="inline-block" initial={{ y: '112%' }} animate={{ y: vu ? '0%' : '112%' }} transition={{ duration: 1.1, ease: DOUX, delay: k * 0.07 }}>
                    {mot}
                  </motion.span>
                </span>{' '}
              </Fragment>
            );
          })}
        </Fragment>
      ))}
    </Tag>
  );
}

export function Monte({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <motion.div data-etat className={className} initial={{ opacity: 0, y: 44 }} whileInView={{ opacity: 1, y: 0 }} viewport={VU} transition={{ duration: 0.9, ease: DOUX }}>
      {children}
    </motion.div>
  );
}

/** Une photo sans cadre, découverte de haut en bas. */
export function Photo({ img, alt = '', ext = 'jpg', className, legende }: { img: string; alt?: string; ext?: string; className?: string; legende?: string }) {
  const ref = useRef<HTMLElement>(null);
  const vu = useInView(ref, VU);
  return (
    <figure ref={ref} className="min-w-0">
      <div className={cx('overflow-hidden', className)}>
        <motion.img data-etat src={`/img/${img}.${ext}`} alt={alt} className="size-full object-cover" initial={{ clipPath: 'inset(0 0 100% 0)' }} animate={{ clipPath: vu ? 'inset(0 0 0% 0)' : 'inset(0 0 100% 0)' }} transition={{ duration: 1.3, ease: DOUX }} />
      </div>
      {legende && <figcaption className="etiquette pt-2">{legende}</figcaption>}
    </figure>
  );
}

/** Un texte qui passe du gris à l'encre au fil du défilement. */
export function Encre({ children, className }: { children: string; className?: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const { scrollY } = useScroll();
  const [n, setN] = useState(0);
  const mots = children.split(' ');
  const lire = () => {
    if (ref.current) setN(Math.ceil(serre((innerHeight * 0.92 - ref.current.getBoundingClientRect().top) / (innerHeight * 0.45)) * mots.length));
  };
  useMotionValueEvent(scrollY, 'change', lire);
  useEffect(lire, []);
  return (
    <p ref={ref} className={className}>
      {mots.map((m, i) => (
        <Fragment key={i}>
          <span data-mot className={cx('transition-colors duration-300', i >= n && 'text-[color-mix(in_srgb,var(--encre)_14%,transparent)]')}>
            {m}
          </span>{' '}
        </Fragment>
      ))}
    </p>
  );
}

/** Un nombre qui monte jusqu'à sa valeur. */
export function Compteur({ fin, depuis = 0, suffixe = '', milliers }: { fin: number; depuis?: number; suffixe?: string; milliers?: boolean }) {
  const ref = useRef<HTMLSpanElement>(null);
  const vu = useInView(ref, VU);
  const ecrire = (v: number) => (milliers ? Math.round(v).toLocaleString('en-US') : String(Math.round(v))) + suffixe;
  useEffect(() => {
    if (!vu || calme) return;
    const a = animate(depuis, fin, { duration: 1.8, ease: [0.16, 1, 0.3, 1], onUpdate: v => { if (ref.current) ref.current.textContent = ecrire(v); } });
    return () => a.stop();
  }, [vu]);
  return <span ref={ref}>{ecrire(fin)}</span>;
}
