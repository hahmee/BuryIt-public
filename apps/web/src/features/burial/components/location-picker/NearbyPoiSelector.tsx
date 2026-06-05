/**
 * NearbyPoiSelector Component
 *
 * 주변 POI 선택 칩 컴포넌트
 * Single Responsibility: POI 선택 UI만 담당
 */

'use client';

import { Loader2, X } from 'lucide-react';
import { ToggleChip } from '@/components/ui/chip';
import {
  getPlaceIcon,
  formatDistance,
  type PlaceResult
} from '@/lib/googlePlaces';

interface NearbyPoiSelectorProps {
  pois: PlaceResult[];
  selectedPoi: PlaceResult | null;
  isLoading: boolean;
  onSelect: (poi: PlaceResult | null) => void;
}

export function NearbyPoiSelector({
  pois,
  selectedPoi,
  isLoading,
  onSelect
}: NearbyPoiSelectorProps) {
  if (pois.length === 0 && !isLoading) {
    return null;
  }

  return (
    <div className='rounded-lg border border-zinc-700 bg-zinc-800/50 p-3'>
      <p className='mb-2 text-xs font-medium text-zinc-400'>
        📍 Tag a place (optional)
      </p>
      {isLoading ? (
        <div className='flex items-center gap-2 py-2'>
          <Loader2 className='h-4 w-4 animate-spin text-zinc-400' />
          <span className='text-sm text-zinc-400'>
            Searching nearby places...
          </span>
        </div>
      ) : (
        <div className='flex flex-wrap gap-2'>
          {pois.map((poi) => {
            const PoiIcon = getPlaceIcon(poi.primaryType);
            return (
              <ToggleChip
                key={poi.placeId}
                variant='hashtag'
                size='sm'
                active={selectedPoi?.placeId === poi.placeId}
                onClick={() => onSelect(poi)}
                icon={<PoiIcon className='h-4 w-4' weight='light' />}
              >
                <span className='max-w-[120px] truncate'>{poi.name}</span>
                {poi.distance && (
                  <span className='text-xs text-zinc-500'>
                    {formatDistance(poi.distance)}
                  </span>
                )}
              </ToggleChip>
            );
          })}
          {/* Skip 버튼 */}
          <ToggleChip
            variant='default'
            size='sm'
            active={selectedPoi === null}
            onClick={() => onSelect(null)}
            icon={<X className='h-3 w-3' />}
          >
            Skip
          </ToggleChip>
        </div>
      )}
    </div>
  );
}
