import { countryToLabel } from '../utils/converters';
import type { CountryFilter } from '../types';

interface FeedStatsProps {
  totalCount: number;
  fetching: boolean;
  selectedCountry: CountryFilter;
  selectedHashtag: string | null;
  searchQuery: string | null;
}

export function FeedStats({
  totalCount,
  fetching,
  selectedCountry,
  selectedHashtag,
  searchQuery
}: FeedStatsProps) {
  return (
    <div className='border-b border-zinc-800/50 px-4 py-3'>
      <p className='text-sm text-zinc-500'>
        {fetching ? (
          'Loading...'
        ) : searchQuery ? (
          <>
            {totalCount} result{totalCount !== 1 ? 's' : ''} for "{searchQuery}"
          </>
        ) : (
          <>
            {totalCount} souls resting
            {selectedCountry !== 'all' &&
              ` in ${countryToLabel(selectedCountry)}`}
            {selectedHashtag && ` tagged #${selectedHashtag}`}
          </>
        )}
      </p>
    </div>
  );
}
