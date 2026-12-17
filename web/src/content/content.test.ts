import { describe, expect, it } from 'vitest';
import { SIGNS } from './greenwashing';
import { VERDICTS } from './investigation';
import { CONTENTS, INSIDE, LINKS } from './navigation';

const sources = Object.values(import.meta.glob<string>('../sections/**/*.tsx', { query: '?raw', import: 'default', eager: true })).join(
  '\n',
);

describe('content', () => {
  it('only links to sections that exist', () => {
    const ids = [...LINKS, ...CONTENTS, ...INSIDE].map(([id]) => id).filter(id => id !== 'top');
    expect(ids.filter(id => !sources.includes(`id="${id}"`))).toEqual([]);
  });

  it('answers each of the seven signs in the verdict', () => {
    expect(VERDICTS).toHaveLength(SIGNS.length);
  });

  it('has a photo for every question of the table of contents', () => {
    const photos = Object.keys(import.meta.glob('../../public/img/*'));
    const missing = CONTENTS.filter(([, , image]) => !photos.some(path => path.endsWith(`/${image}.jpg`)));
    expect(missing).toEqual([]);
  });
});
