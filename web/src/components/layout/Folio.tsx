import { cx } from '@/lib/cx';

/** The newspaper header: the name, the colour bar, the page. */
export function Folio({ page, kicker, className }: { page: number; kicker: string; className?: string }) {
  return (
    <header
      className={cx('mx-(--gutter) flex items-center justify-between gap-4 border-t-[6px] border-b border-ink py-2 text-ink', className)}
    >
      <b className="font-serif text-[28px] leading-[34px] font-normal mobile:text-[22px]">
        The <em>Girlss</em>
      </b>
      <span className="flex mobile:hidden">
        {['bg-rose-bright', 'bg-rose', 'bg-mint', 'bg-olive', 'bg-ink'].map(c => (
          <i key={c} className={cx('h-2 w-[22px]', c)} />
        ))}
      </span>
      <span className="eyebrow flex-1 text-right leading-4">
        Page {page} · {kicker}
      </span>
    </header>
  );
}
