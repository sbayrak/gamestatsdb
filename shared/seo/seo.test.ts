import { breadcrumbJsonLd, itemListJsonLd } from './json-ld';
import { clampDescription, pageMetadata } from './metadata';

describe('pageMetadata', () => {
  it('sets canonical, social cards and the fallback share image', () => {
    const meta = pageMetadata({
      title: 'Deals',
      description: 'Games on sale',
      path: '/deals',
    });
    expect(meta.title).toBe('Deals');
    expect(meta.alternates?.canonical).toBe('/deals');
    expect(meta.openGraph).toMatchObject({
      title: 'Deals | GamestatsDB',
      url: '/deals',
      siteName: 'GamestatsDB',
      images: [{ url: '/og.png', width: 1200, height: 630 }],
    });
    expect(meta.twitter).toMatchObject({ card: 'summary_large_image' });
  });

  it('skips the title template when absoluteTitle is set', () => {
    const meta = pageMetadata({
      title: 'Home title',
      description: 'd',
      path: '/',
      absoluteTitle: true,
    });
    expect(meta.title).toEqual({ absolute: 'Home title' });
    expect(meta.openGraph?.title).toBe('Home title');
  });
});

describe('clampDescription', () => {
  it('keeps short text and cuts long text on a word boundary', () => {
    expect(clampDescription('  short   text ')).toBe('short text');
    const long = clampDescription('word '.repeat(60), 50);
    expect(long.length).toBeLessThanOrEqual(50);
    expect(long.endsWith('word…')).toBe(true);
  });
});

describe('JSON-LD builders', () => {
  it('builds absolute breadcrumb URLs and leaves the current page bare', () => {
    const data = breadcrumbJsonLd([
      { name: 'Home', href: '/' },
      { name: 'Dota 2' },
    ]);
    expect(data.itemListElement).toEqual([
      {
        '@type': 'ListItem',
        position: 1,
        name: 'Home',
        item: 'https://www.gamestatsdb.com/',
      },
      { '@type': 'ListItem', position: 2, name: 'Dota 2' },
    ]);
  });

  it('numbers item list entries from 1', () => {
    const data = itemListJsonLd('Top', [
      { name: 'A', href: '/game/1/a' },
      { name: 'B', href: '/game/2/b' },
    ]);
    expect(data.numberOfItems).toBe(2);
    expect(data.itemListElement).toEqual([
      expect.objectContaining({ position: 1, url: 'https://www.gamestatsdb.com/game/1/a' }),
      expect.objectContaining({ position: 2, url: 'https://www.gamestatsdb.com/game/2/b' }),
    ]);
  });
});
