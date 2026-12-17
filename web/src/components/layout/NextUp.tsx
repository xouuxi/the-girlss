/** The end of a block: the question that leads to the next one. */
export function NextUp({ a, children }: { a: string; children: string }) {
  return (
    <a
      href={`#${a}`}
      className="group mt-[clamp(40px,7vh,80px)] flex items-center justify-between gap-6 border-y border-ink px-1 py-4 font-serif text-[clamp(24px,2.6vw,44px)] leading-[1.15] italic transition-colors hover:bg-rose"
    >
      <span>{children}</span>
      <span aria-hidden="true" className="transition-[translate] duration-500 ease-glide group-hover:translate-y-1.5">
        ↓
      </span>
    </a>
  );
}
