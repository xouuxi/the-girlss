import { useQuery } from '@tanstack/react-query';

const FONTS = [
  '400 100px "Instrument Serif"',
  'italic 400 100px "Instrument Serif"',
  '400 18px "Newsreader"',
  'italic 400 18px "Newsreader"',
  '400 12px "DM Mono"',
];

/** The press photographs the page: the fonts and the first images must be there. */
async function loadPage() {
  await Promise.all(FONTS.map(f => document.fonts.load(f)));
  await document.fonts.ready;
  await Promise.all([...document.querySelectorAll('img')].slice(0, 3).map(i => i.decode().catch(() => {})));
  await new Promise(r => setTimeout(r, 60));
  return true;
}

/** True once the page can be photographed (or if loading failed: the site must show anyway). */
export function usePageReady() {
  const { data, isError } = useQuery({ queryKey: ['page-ready'], queryFn: loadPage, staleTime: Infinity, retry: false });
  return !!data || isError;
}
