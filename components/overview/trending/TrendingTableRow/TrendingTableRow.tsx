import Image from 'next/image';
import { steamAppDetailsUrl } from '../utils';
import { LastWeekRank } from './LastWeekRank';
import Platforms from './Platforms';
import Price from './Price';

const MEDALS: Record<number, string> = {
  1: 'bg-gold text-black shadow-[0_0_12px_var(--gold)]',
  2: 'bg-silver text-black',
  3: 'bg-bronze text-black',
};

interface TrendingTableRowProps {
  appid: number;
  name: string;
  header_image: string;
  peak_in_game: number;
  last_week_rank: number;
  rank: number;
  /** Row position, used to stagger the reveal animation. */
  index?: number;
  is_free: boolean;
  price?: string;
  platforms: {
    windows: boolean;
    mac: boolean;
    linux: boolean;
  };
}

export default function TrendingTableRow({
  appid,
  header_image,
  is_free,
  last_week_rank,
  name,
  peak_in_game,
  platforms,
  price,
  rank,
  index = 0,
}: TrendingTableRowProps) {
  const peakInGameFormatted = new Intl.NumberFormat('en-US').format(
    peak_in_game
  );

  return (
    <tr
      className='rise-in group border-t border-border/70 transition-colors hover:bg-foreground/[0.04]'
      style={{ animationDelay: `${index * 35}ms` }}
    >
      <td className='py-2.5'>
        <a
          href={steamAppDetailsUrl(appid.toString())}
          target='_blank'
          rel='noopener noreferrer'
          tabIndex={-1}
          aria-hidden='true'
          className='relative block aspect-[460/215] w-[72px] overflow-hidden rounded-md bg-muted sm:w-[107px]'
        >
          <Image
            src={header_image}
            alt=''
            fill
            sizes='107px'
            className='object-cover'
          />
          <span
            className={`num absolute top-1 left-1 flex h-5 min-w-5 items-center justify-center rounded px-1 text-[0.6875rem] font-bold ${
              MEDALS[rank] ?? 'bg-black/70 text-white'
            }`}
          >
            {rank}
          </span>
        </a>
      </td>
      <td className='py-2.5 pr-2 pl-3'>
        <a
          href={steamAppDetailsUrl(appid.toString())}
          target='_blank'
          rel='noopener noreferrer'
          className='block truncate font-medium text-foreground transition-colors hover:text-primary focus-visible:text-primary'
        >
          <span className='sr-only'>#{rank} </span>
          {name}
        </a>
        <div className='mt-0.5 flex items-center gap-2 text-xs text-muted-foreground'>
          <Platforms platforms={platforms} />
          {(is_free || price) && (
            <>
              <span aria-hidden='true'>·</span>
              <Price is_free={is_free} price={price} />
            </>
          )}
        </div>
      </td>
      <td className='num py-2.5 text-right font-medium text-data'>
        {peakInGameFormatted}
      </td>
      <td className='num hidden py-2.5 pl-2 text-right text-sm sm:table-cell'>
        <LastWeekRank rank={rank} last_week_rank={last_week_rank} />
      </td>
    </tr>
  );
}
