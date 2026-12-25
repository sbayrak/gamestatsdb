import { gameDetailsPath } from './gameDetailsPath';

describe('gameDetailsPath', () => {
  it('builds the internal game page route from a numeric or string id', () => {
    expect(gameDetailsPath(1245620)).toBe('/game/1245620');
    expect(gameDetailsPath('570')).toBe('/game/570');
  });
});
