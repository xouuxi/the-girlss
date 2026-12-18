import { Fragment, type ReactNode } from 'react';

/** Words starting with W, V or Y leave a visual hole after the space: pull them back. */
export const KERNED = /^[“"‘']?[WVYwvy]/;
export const KERN_CLASS = '-ml-[.07em]';

/** Splits a string into words, tightening the ones that start with W / V / Y. */
export function kern(text: string): ReactNode[] {
  return text.split(/(\s+)/).map((part, i) =>
    KERNED.test(part) ? (
      <span key={i} className={KERN_CLASS}>
        {part}
      </span>
    ) : (
      <Fragment key={i}>{part}</Fragment>
    ),
  );
}
