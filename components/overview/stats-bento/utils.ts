import type { Game } from '../trending/types';
import type { TopSellersItems } from '../top-sellers/types';

/** Sum of daily peak players across the given games. */
export function totalPeak(games: Pick<Game, 'peak_in_game'>[]): number {
  return games.reduce((sum, game) => sum + (game.peak_in_game || 0), 0);
}

/**
 * Game that gained the most places since last week, or undefined if none rose.
 * A last_week_rank of 0 means "not ranked last week" and is ignored.
 */
export function biggestClimber<
  T extends Pick<Game, 'rank' | 'last_week_rank'>,
>(games: T[]): { game: T; places: number } | undefined {
  let best: { game: T; places: number } | undefined;

  for (const game of games) {
    if (!game.last_week_rank) continue;
    const places = game.last_week_rank - game.rank;
    if (places > 0 && (!best || places > best.places)) {
      best = { game, places };
    }
  }

  return best;
}

/** Special with the highest discount, or undefined when there are none. */
export function deepestDeal(
  specials: TopSellersItems[] | undefined,
): TopSellersItems | undefined {
  return specials?.reduce<TopSellersItems | undefined>(
    (best, item) =>
      item.discount_percent > (best?.discount_percent ?? 0) ? item : best,
    undefined,
  );
}
