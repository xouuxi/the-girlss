/** The end of a block: the question that leads to the next one. */
export function NextUp({ a, children }: { a: string; children: string }) {
  return (
    <a
      href={`#${a}`}
      className="group mt-[clamp(40px,7vh,80px)] flex items-center justify-between gap-6 border-y border-ink px-1 py-4 font-serif text-[clamp(24px,2.6vw,44px)] leading-[1.15] italic transition-colors hover:bg-rose"
    >
      <span>{children}</span>
      <span
        aria-hidden="true"
        className="grid size-[1.7em] shrink-0 place-items-center rounded-full border border-ink transition-colors duration-500 ease-glide group-hover:bg-ink group-hover:text-paper"
      >
        <svg
          viewBox="0 0 24 24"
          className="size-[.8em] transition-[translate] duration-500 ease-glide group-hover:translate-y-0.5"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.2"
          strokeLinecap="square"
        >
          <path d="M12 4v16M5.5 13.5 12 20l6.5-6.5" />
        </svg>
      </span>
    </a>
  );
}
