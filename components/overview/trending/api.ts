import { getStoreListItems } from '@/components/game-details/api';
import { storeAssetUrl } from '@/components/game-details/utils';
import { STEAM_MOST_PLAYED_API } from '@/shared/constants/api';
import { Game, GetMostPlayedGames } from './types';

const FALLBACK_IMAGE = '/no-image.svg';

/**
 * Steam's most played games by daily peak (up to 100), with store data for
 * each. Store data comes in one batched request rather than one per game.
 */
export async function getTrendingGames(limit = 10): Promise<Game[]> {
  try {
    // Not stored; the pages are. See components/game-details/api.ts.
    const res = await fetch(STEAM_MOST_PLAYED_API, { cache: "no-store" });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);

    const data: GetMostPlayedGames = await res.json();
    const ranks = data.response.ranks.slice(0, limit);
    const items = new Map(
      (await getStoreListItems(ranks.map((r) => r.appid))).map((item) => [
        item.id,
        item,
      ])
    );

    return ranks.flatMap((rank): Game[] => {
      const info = items.get(rank.appid);
      if (!info) return [];

      return [
        {
          appid: rank.appid,
          rank: rank.rank,
          name: info.name,
          header_image:
            storeAssetUrl(info.assets, 'header') ?? FALLBACK_IMAGE,
          peak_in_game: rank.peak_in_game,
          last_week_rank: rank.last_week_rank,
          is_free: !!info.is_free,
          price_overview: info.best_purchase_option?.formatted_final_price
            ? { final_formatted: info.best_purchase_option.formatted_final_price }
            : undefined,
          platforms: {
            windows: !!info.platforms?.windows,
            mac: !!info.platforms?.mac,
            linux: !!info.platforms?.steamos_linux,
          },
        },
      ];
    });
  } catch (error) {
    console.error('Error occured getTrendingGames:', error);
    return [];
  }
}
