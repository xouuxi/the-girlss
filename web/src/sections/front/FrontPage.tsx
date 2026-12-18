import { INSIDE } from '@/content/navigation';
import { cx } from '@/lib/cx';

const date = (() => {
  const d = new Date();
  return `${d.toLocaleDateString('en-GB', { weekday: 'long' })} ${d.getDate()} ${d.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })}`;
})();

export function FrontPage() {
  const column = 'min-w-0 border-l border-ink px-[22px] pt-4 mobile:border-0 mobile:px-0';
  return (
    <div data-name="cover" className="page">
      <section className="hero flex min-h-svh flex-col px-(--gutter) pt-[68px] pb-[30px] mobile:pt-[66px] mobile:pb-5">
        <div className="flex flex-col mobile:flex-1">
          <div className="grid grid-cols-[1fr_auto_1fr] items-end gap-5 pb-1.5 mobile:grid-cols-1 mobile:justify-items-center">
            <p className="mobile:hidden">
              <span className="eyebrow leading-4">Edition</span>
              <b className="block font-serif text-[clamp(26px,2.8vw,46px)] leading-[1.1] font-normal">No.1</b>
            </p>
            <p className="font-serif text-[clamp(52px,8.6vw,150px)] leading-none tracking-[-.03em] whitespace-nowrap mobile:text-[19vw]">
              The <em>Girlss</em>
            </p>
            <p className="text-right mobile:hidden">
              <span className="eyebrow leading-4">School project</span>
              <b className="block font-serif text-[clamp(26px,2.8vw,46px)] leading-[1.1] font-normal">TIP</b>
            </p>
          </div>
          <p className="eyebrow flex justify-between gap-4 border-t-[3px] border-b border-ink py-[7px] leading-4 mobile:justify-center">
            <span>{date}</span>
            <span className="mobile:hidden">H&M and the Greenwashing</span>
            <span className="mobile:hidden">Axelle Hertig · Aminatou Diallo · Neus Gumbau</span>
          </p>
          <h1 className="mt-3.5 mb-4 text-center text-[clamp(40px,6.6vw,124px)] leading-none tracking-[-.028em] mobile:text-[11.5vw]">
            <span className="block">Green on the surface:</span>
            <span className="mt-1.5 block bg-rose px-2.5 pt-0.5 pb-3 text-[.86em] italic">when the “eco” T-shirt isn’t so clean.</span>
          </h1>
          <div className="grid grid-cols-[5fr_4fr_3fr] border-t border-ink mobile:flex mobile:flex-1 mobile:flex-col">
            <figure className={cx(column, 'border-l-0 pl-0 mobile:flex mobile:min-h-[28svh] mobile:flex-1 mobile:flex-col mobile:pt-3')}>
              <img
                src="/img/cover.jpg"
                alt="A girl lying on a mountain of clothes"
                className="h-[clamp(220px,34vh,460px)] w-full object-cover mobile:min-h-0 mobile:flex-1"
              />
              <figcaption className="eyebrow pt-1.5 leading-4">Fig. 01 — Cover story</figcaption>
            </figure>
            <div className={column}>
              <p className="eyebrow mb-2.5 inline-block bg-ink px-2 py-0.5 leading-4 text-paper">Cover story</p>
              <p className="text-[clamp(16px,1.3vw,22px)] leading-[1.45]">
                You pick up a T-shirt. The tag says “conscious”. It costs little, and you feel you made a good choice. But did you? We
                followed that green tag through H&M’s promises, its numbers and a court case to find out.
              </p>
              <p>
                <a className="mt-5 inline-block font-serif text-2xl leading-[30px] italic hover:text-olive" href="#contents">
                  Read the issue ↘︎
                </a>
              </p>
            </div>
            <nav className={cx(column, 'pr-0 mobile:pb-2')}>
              <p className="eyebrow mb-2.5 inline-block bg-ink px-2 py-0.5 leading-4 text-paper">Inside</p>
              {INSIDE.map(([id, t, n]) => (
                <a
                  key={id}
                  href={`#${id}`}
                  className="flex items-center justify-between gap-2.5 border-b border-ink py-[9px] font-serif text-[clamp(20px,1.8vw,30px)] leading-[1.1] hover:bg-rose"
                >
                  <span>{t}</span>
                  <b className="eyebrow">{n}</b>
                </a>
              ))}
            </nav>
          </div>
        </div>
      </section>
    </div>
  );
}
