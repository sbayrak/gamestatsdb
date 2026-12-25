import { gameDetailsPath, gameSlug } from './gameDetailsPath';

describe('gameDetailsPath', () => {
  it('builds the internal game page route from a numeric or string id', () => {
    expect(gameDetailsPath(1245620)).toBe('/game/1245620');
    expect(gameDetailsPath('570')).toBe('/game/570');
  });

  it('adds the name slug when a name is given', () => {
    expect(gameDetailsPath(730, 'Counter-Strike 2')).toBe(
      '/game/730/counter-strike-2'
    );
  });

  it('leaves the slug out when the name has no Latin characters', () => {
    expect(gameDetailsPath(1, '原神')).toBe('/game/1');
  });
});

describe('gameSlug', () => {
  it.each([
    ["Tom Clancy's Rainbow Six® Siege", 'tom-clancys-rainbow-six-siege'],
    ['ELDEN RING NIGHTREIGN', 'elden-ring-nightreign'],
    ['Battlefield™ 6', 'battlefield-6'],
    ['EA SPORTS FC™ 26', 'ea-sports-fc-26'],
    ['Pokémon & Friends: Édition', 'pokemon-and-friends-edition'],
    ['  --Dota 2--  ', 'dota-2'],
    ['', ''],
  ])('%s -> %s', (name, slug) => {
    expect(gameSlug(name)).toBe(slug);
  });

  it('caps the slug at 80 characters without a trailing dash', () => {
    const slug = gameSlug('word '.repeat(40));
    expect(slug.length).toBeLessThanOrEqual(80);
    expect(slug.endsWith('-')).toBe(false);
  });
});
