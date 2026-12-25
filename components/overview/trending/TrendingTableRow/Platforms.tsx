import { Apple, Bird, Grid2X2 } from 'lucide-react';
import { Game } from '../types';

type PlatformsProps = Pick<Game, 'platforms'>;

export default function Platforms({ platforms }: PlatformsProps) {
  return (
    <div className='flex items-center gap-1.5'>
      {platforms.windows && <Grid2X2 width={13} height={13} aria-label='Windows' />}
      {platforms.mac && <Apple width={13} height={13} aria-label='macOS' />}
      {platforms.linux && <Bird width={13} height={13} aria-label='Linux' />}
    </div>
  );
}
