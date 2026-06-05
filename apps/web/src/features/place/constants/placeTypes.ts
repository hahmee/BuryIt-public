import {
  Mountains,
  Coffee,
  Train,
  Buildings,
  ShoppingBag,
  ForkKnife,
  type Icon as PhosphorIcon
} from '@phosphor-icons/react';

export interface PlaceTypeConfig {
  icon: PhosphorIcon;
  label: string;
  color: string;
}

// OCP: 새 장소 타입 추가 시 이 맵에만 항목을 추가하면 UI가 자동 반영
export const PLACE_TYPES: Record<string, PlaceTypeConfig> = {
  landmark: {
    icon: Mountains,
    label: 'Landmark',
    color: 'text-amber-400 bg-amber-400/10'
  },
  cafe: {
    icon: Coffee,
    label: 'Cafe',
    color: 'text-orange-400 bg-orange-400/10'
  },
  station: {
    icon: Train,
    label: 'Station',
    color: 'text-blue-400 bg-blue-400/10'
  },
  mall: {
    icon: ShoppingBag,
    label: 'Mall',
    color: 'text-pink-400 bg-pink-400/10'
  },
  restaurant: {
    icon: ForkKnife,
    label: 'Restaurant',
    color: 'text-green-400 bg-green-400/10'
  },
  office: {
    icon: Buildings,
    label: 'Office',
    color: 'text-zinc-400 bg-zinc-400/10'
  }
};
