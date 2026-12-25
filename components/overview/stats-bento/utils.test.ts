import { biggestClimber, deepestDeal, totalPeak } from './utils';
import type { TopSellersItems } from '../top-sellers/types';

describe('stats-bento utils', () => {
  it('totalPeak sums peaks', () => {
    expect(totalPeak([{ peak_in_game: 10 }, { peak_in_game: 5 }])).toBe(15);
  });

  it('biggestClimber picks the largest rise and ignores unranked games', () => {
    const games = [
      { rank: 1, last_week_rank: 1 },
      { rank: 3, last_week_rank: 4 },
      { rank: 5, last_week_rank: 9 },
      { rank: 6, last_week_rank: 0 },
    ];
    expect(biggestClimber(games)).toEqual({ game: games[2], places: 4 });
  });

  it('biggestClimber returns undefined when nothing rose', () => {
    expect(biggestClimber([{ rank: 2, last_week_rank: 1 }])).toBeUndefined();
  });

  it('deepestDeal picks the highest discount', () => {
    const items = [
      { id: 1, discount_percent: 20 },
      { id: 2, discount_percent: 75 },
      { id: 3, discount_percent: 50 },
    ] as TopSellersItems[];
    expect(deepestDeal(items)?.id).toBe(2);
    expect(deepestDeal(undefined)).toBeUndefined();
  });
});
