import React from 'react';
import { MoveRight, TrendingUp, TrendingDown } from 'lucide-react';

function trendingColor(rank: number, last_week_rank: number) {
  if (rank === last_week_rank) {
    return 'text-muted-foreground';
  } else if (rank < last_week_rank) {
    return 'text-positive';
  } else {
    return 'text-negative';
  }
}

type LastWeekRankIconProps = {
  rank: number;
  last_week_rank: number;
};

export const LastWeekRank = ({
  rank,
  last_week_rank,
}: LastWeekRankIconProps) => {
  const color = trendingColor(rank, last_week_rank);

  return (
    <div className='flex justify-end items-center gap-1.5'>
      <div>
        {rank === last_week_rank ? (
          <MoveRight className={color} size={16} aria-hidden='true' />
        ) : rank < last_week_rank ? (
          <TrendingUp className={color} size={16} aria-label='Up' />
        ) : (
          <TrendingDown className={color} size={16} aria-label='Down' />
        )}
      </div>
      <span className={trendingColor(rank, last_week_rank)}>
        {last_week_rank}
      </span>
    </div>
  );
};
