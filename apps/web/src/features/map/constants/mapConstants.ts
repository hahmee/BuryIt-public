/**
 * Map Constants
 *
 * 지도 기능에서 사용하는 상수 정의
 */

import type { MapTheme } from '../types';
import type { LucideIcon } from 'lucide-react';
import {
  Globe2,
  Landmark,
  Mountain,
  TreePine,
  Sun,
  Anchor
} from 'lucide-react';

// ============================================
// Mapbox 설정
// ============================================

export const MAPBOX_TOKEN = process.env.NEXT_PUBLIC_MAPBOX_TOKEN || '';
export const MAP_STYLE =
  process.env.NEXT_PUBLIC_MAPBOX_STYLE || 'mapbox://styles/mapbox/standard';

// ============================================
// 코코 (Coco) 색상 팔레트
// ============================================

export const COCO_COLORS = {
  marigold: '#f97316', // 마리골드 오렌지
  marigoldBright: '#fb923c',
  hotPink: '#ec4899', // 핫핑크
  magenta: '#f472b6',
  teal: '#14b8a6', // 청록
  tealBright: '#2dd4bf',
  purple: '#a855f7', // 보라
  purpleBright: '#c084fc'
} as const;

// ============================================
// Burial Style별 색상
// ============================================

export const BURIAL_STYLE_COLORS: Record<
  string,
  { glow: string; core: string }
> = {
  tombstone: { glow: '#6b7280', core: '#9ca3af' }, // 회색 (클래식)
  mummy: { glow: '#d97706', core: '#fbbf24' }, // 금색 (이집트)
  viking: { glow: '#ea580c', core: '#fb923c' }, // 주황 (불)
  'dia-de-muertos': { glow: '#db2777', core: '#f472b6' }, // 핑크 (마리골드)
  'sky-lantern': { glow: '#0891b2', core: '#22d3ee' }, // 시안 (하늘)
  'burial-mound': { glow: '#65a30d', core: '#a3e635' }, // 초록 (자연)
  coffin: { glow: '#7c3aed', core: '#a78bfa' }, // 보라 (고딕)
  urn: { glow: '#b45309', core: '#f59e0b' }, // 호박색 (도자기)
  ghost: { glow: '#8b5cf6', core: '#c4b5fd' } // 연보라 (영혼)
};

// 묘비 색상 맵 (respectCount 기반)
export const TOMBSTONE_COLORS: Record<string, string> = {
  teal: COCO_COLORS.teal,
  marigold: COCO_COLORS.marigold,
  hotPink: COCO_COLORS.hotPink,
  purple: COCO_COLORS.purple,
  ascended: '#fbbf24'
};

// ============================================
// Choropleth (국가별 색상)
// ============================================

export const CHOROPLETH_COLORS = {
  empty: 'rgba(20, 30, 35, 0.15)', // 데이터 없음
  level1: 'rgba(45, 80, 90, 0.2)', // 1-100
  level2: 'rgba(50, 100, 110, 0.25)', // 101-300
  level3: 'rgba(55, 120, 130, 0.3)', // 301-600
  level4: 'rgba(60, 140, 150, 0.35)', // 601-1000
  level5: 'rgba(70, 160, 170, 0.4)', // 1001-1500
  level6: 'rgba(80, 180, 190, 0.45)' // 1500+
} as const;

// ============================================
// 지도 테마
// ============================================

// Note: 아이콘은 컴포넌트에서 동적으로 매핑
export const MAP_THEMES: Record<
  MapTheme,
  { label: string; lightPreset: string }
> = {
  night: { label: 'Night', lightPreset: 'night' },
  dawn: { label: 'Dawn', lightPreset: 'dawn' },
  day: { label: 'Day', lightPreset: 'day' },
  dusk: { label: 'Dusk', lightPreset: 'dusk' }
};

// ============================================
// 장소 타입 아이콘
// ============================================

export const PLACE_TYPE_ICONS: Record<string, string> = {
  tourist_attraction: '📸',
  landmark: '🏛️',
  museum: '🏛️',
  park: '🌳',
  amusement_park: '🎢',
  stadium: '🏟️',
  zoo: '🦁',
  aquarium: '🐠',
  church: '⛪',
  mosque: '🕌',
  synagogue: '🕍',
  hindu_temple: '🛕',
  buddhist_temple: '🛕',
  castle: '🏰',
  monument: '🗽',
  city_hall: '🏛️',
  university: '🎓',
  library: '📚',
  art_gallery: '🎨',
  shopping_mall: '🛍️',
  airport: '✈️',
  train_station: '🚂',
  subway_station: '🚇',
  cafe: '☕',
  restaurant: '🍽️',
  bar: '🍺',
  gym: '💪',
  hospital: '🏥',
  pharmacy: '💊',
  bank: '🏦',
  store: '🏪'
};

// ============================================
// 랜드마크 카테고리
// ============================================

export const LANDMARK_CATEGORY_CONFIG = {
  all: { label: 'All', icon: '🔥', types: [] as string[] },
  attractions: {
    label: 'Attractions',
    icon: '📸',
    types: ['tourist_attraction', 'landmark', 'monument']
  },
  culture: {
    label: 'Culture',
    icon: '🏛️',
    types: ['museum', 'art_gallery', 'library', 'castle']
  },
  nature: { label: 'Nature', icon: '🌳', types: ['park', 'zoo', 'aquarium'] },
  entertainment: {
    label: 'Fun',
    icon: '🎢',
    types: ['amusement_park', 'stadium']
  },
  spiritual: {
    label: 'Spiritual',
    icon: '⛪',
    types: ['church', 'mosque', 'synagogue', 'hindu_temple', 'buddhist_temple']
  },
  education: {
    label: 'Education',
    icon: '🎓',
    types: ['university', 'library']
  },
  transit: {
    label: 'Transit',
    icon: '✈️',
    types: ['airport', 'train_station', 'subway_station']
  }
} as const;

export type LandmarkCategoryKey = keyof typeof LANDMARK_CATEGORY_CONFIG;

// 랜드마크 필터용 타입 목록
export const LANDMARK_FILTER_TYPES = [
  'tourist_attraction',
  'landmark',
  'monument',
  'museum',
  'art_gallery',
  'castle',
  'park',
  'zoo',
  'aquarium',
  'amusement_park',
  'stadium',
  'church',
  'mosque',
  'synagogue',
  'hindu_temple',
  'buddhist_temple',
  'university',
  'airport',
  'train_station'
];

// ============================================
// Region 바로가기 (Jump to Region)
// ============================================

export type RegionType =
  | 'globe'
  | 'europe'
  | 'asia'
  | 'americas'
  | 'africa'
  | 'oceania';

export interface RegionConfig {
  key: RegionType;
  Icon: LucideIcon;
  label: string;
}

export const REGIONS: RegionConfig[] = [
  { key: 'globe', Icon: Globe2, label: 'Globe' },
  { key: 'europe', Icon: Landmark, label: 'Europe' },
  { key: 'asia', Icon: Mountain, label: 'Asia' },
  { key: 'americas', Icon: TreePine, label: 'Americas' },
  { key: 'africa', Icon: Sun, label: 'Africa' },
  { key: 'oceania', Icon: Anchor, label: 'Oceania' }
];

export const REGION_VIEWPORTS: Record<
  RegionType,
  { latitude: number; longitude: number; zoom: number }
> = {
  globe: { latitude: 20, longitude: 0, zoom: 1.5 },
  europe: { latitude: 50, longitude: 10, zoom: 3.5 },
  asia: { latitude: 35, longitude: 105, zoom: 3 },
  americas: { latitude: 20, longitude: -100, zoom: 2.5 },
  africa: { latitude: 5, longitude: 20, zoom: 3 },
  oceania: { latitude: -25, longitude: 140, zoom: 3.5 }
};

// ============================================
// POI 랜드마크 Maki 타입
// ============================================

// Mapbox poi-label에서 필터링할 maki 타입 (관광지/명소만)
export const LANDMARK_MAKI_TYPES = [
  'museum',
  'art-gallery',
  'monument',
  'castle',
  'attraction',
  'viewpoint',
  'theatre',
  'stadium',
  'zoo',
  'aquarium',
  'park',
  'garden',
  'cemetery',
  'place-of-worship',
  'historic'
];

// Maki → 이모지 매핑 (POI 이모지 아이콘용) - 레거시, MAKI_TO_ICON 사용 권장
export const MAKI_TO_EMOJI: Record<string, string> = {
  // 랜드마크
  museum: '🏛️',
  'art-gallery': '🎨',
  monument: '🗽',
  castle: '🏰',
  attraction: '🎡',
  viewpoint: '🔭',
  theatre: '🎭',
  stadium: '🏟️',
  zoo: '🦁',
  aquarium: '🐠',
  park: '🌳',
  garden: '🌷',
  cemetery: '🪦',
  'place-of-worship': '⛪',
  church: '⛪',
  cathedral: '⛪',
  'religious-christian': '⛪',
  'religious-jewish': '🕍',
  'religious-muslim': '🕌',
  'religious-buddhist': '🛕',
  'religious-shinto': '⛩️',
  mosque: '🕌',
  synagogue: '🕍',
  temple: '🛕',
  'buddhist-temple': '🛕',
  'hindu-temple': '🛕',
  historic: '🏛️',
  // 교육
  school: '🏫',
  college: '🎓',
  university: '🏛️',
  // 음식
  cafe: '☕',
  restaurant: '🍽️',
  bar: '🍺',
  // 숙박
  hotel: '🏨',
  lodging: '🏨',
  // 기타
  hospital: '🏥',
  library: '📚',
  cinema: '🎬'
};

// ============================================
// Maki → Phosphor 아이콘 매핑 (POI 아이콘용)
// ============================================

import {
  Bank,
  Palette,
  CastleTurret,
  Ticket,
  Binoculars,
  MaskHappy,
  Trophy,
  PawPrint,
  Fish,
  Flower,
  Park,
  Church,
  Mosque,
  Synagogue,
  FlowerLotus,
  HandsPraying,
  Cross,
  Student,
  GraduationCap,
  Coffee,
  ForkKnife,
  BeerStein,
  Bed,
  Hospital,
  Books,
  FilmSlate,
  Airplane,
  Train,
  Bus,
  Subway,
  Taxi,
  Bicycle,
  Boat,
  Garage,
  GasPump,
  Storefront,
  ShoppingCart,
  Pill,
  FirstAid,
  Barbell,
  SwimmingPool,
  Tent,
  Campfire,
  Lighthouse,
  PoliceCar,
  type Icon as PhosphorIcon
} from '@phosphor-icons/react';

export type MakiIconConfig =
  | { type: 'phosphor'; icon: PhosphorIcon }
  | { type: 'emoji'; emoji: string };

export const MAKI_TO_ICON: Record<string, MakiIconConfig> = {
  // 랜드마크 - Phosphor
  museum: { type: 'phosphor', icon: Bank },
  'art-gallery': { type: 'phosphor', icon: Palette },
  monument: { type: 'phosphor', icon: Bank },
  castle: { type: 'phosphor', icon: CastleTurret },
  attraction: { type: 'phosphor', icon: Ticket },
  viewpoint: { type: 'phosphor', icon: Binoculars },
  theatre: { type: 'phosphor', icon: MaskHappy },
  historic: { type: 'phosphor', icon: Bank },
  stadium: { type: 'phosphor', icon: Trophy },
  lighthouse: { type: 'phosphor', icon: Lighthouse },

  // 자연 - Phosphor
  zoo: { type: 'phosphor', icon: PawPrint },
  aquarium: { type: 'phosphor', icon: Fish },
  park: { type: 'phosphor', icon: Park },
  garden: { type: 'phosphor', icon: Flower },
  campsite: { type: 'phosphor', icon: Tent },
  picnic: { type: 'phosphor', icon: Campfire },

  // 종교 - Phosphor (모두 커버!)
  'place-of-worship': { type: 'phosphor', icon: HandsPraying },
  church: { type: 'phosphor', icon: Church },
  cathedral: { type: 'phosphor', icon: Church },
  'religious-christian': { type: 'phosphor', icon: Church },
  'religious-jewish': { type: 'phosphor', icon: Synagogue },
  'religious-muslim': { type: 'phosphor', icon: Mosque },
  'religious-buddhist': { type: 'phosphor', icon: FlowerLotus },
  'religious-shinto': { type: 'phosphor', icon: HandsPraying },
  mosque: { type: 'phosphor', icon: Mosque },
  synagogue: { type: 'phosphor', icon: Synagogue },
  temple: { type: 'phosphor', icon: HandsPraying },
  'buddhist-temple': { type: 'phosphor', icon: FlowerLotus },
  'hindu-temple': { type: 'phosphor', icon: HandsPraying },

  // 묘지 - Phosphor
  cemetery: { type: 'phosphor', icon: Cross },

  // 교육 - Phosphor
  school: { type: 'phosphor', icon: Student },
  college: { type: 'phosphor', icon: GraduationCap },
  university: { type: 'phosphor', icon: GraduationCap },

  // 음식 - Phosphor
  cafe: { type: 'phosphor', icon: Coffee },
  restaurant: { type: 'phosphor', icon: ForkKnife },
  bar: { type: 'phosphor', icon: BeerStein },

  // 숙박 - Phosphor
  hotel: { type: 'phosphor', icon: Bed },
  lodging: { type: 'phosphor', icon: Bed },

  // 교통 - Phosphor
  airport: { type: 'phosphor', icon: Airplane },
  'train-station': { type: 'phosphor', icon: Train },
  train_station: { type: 'phosphor', icon: Train },
  'bus-station': { type: 'phosphor', icon: Bus },
  bus_station: { type: 'phosphor', icon: Bus },
  'subway-station': { type: 'phosphor', icon: Subway },
  subway_station: { type: 'phosphor', icon: Subway },
  ferry: { type: 'phosphor', icon: Boat },
  taxi: { type: 'phosphor', icon: Taxi },
  bicycle: { type: 'phosphor', icon: Bicycle },
  'bicycle-share': { type: 'phosphor', icon: Bicycle },
  parking: { type: 'phosphor', icon: Garage },
  'parking-garage': { type: 'phosphor', icon: Garage },
  fuel: { type: 'phosphor', icon: GasPump },
  'gas-station': { type: 'phosphor', icon: GasPump },

  // 쇼핑 - Phosphor
  shop: { type: 'phosphor', icon: Storefront },
  store: { type: 'phosphor', icon: Storefront },
  mall: { type: 'phosphor', icon: ShoppingCart },
  marketplace: { type: 'phosphor', icon: Storefront },
  grocery: { type: 'phosphor', icon: ShoppingCart },

  // 의료 - Phosphor
  hospital: { type: 'phosphor', icon: Hospital },
  pharmacy: { type: 'phosphor', icon: Pill },
  dentist: { type: 'phosphor', icon: FirstAid },
  doctor: { type: 'phosphor', icon: FirstAid },
  clinic: { type: 'phosphor', icon: FirstAid },

  // 스포츠/레저 - Phosphor
  gym: { type: 'phosphor', icon: Barbell },
  fitness: { type: 'phosphor', icon: Barbell },
  swimming: { type: 'phosphor', icon: SwimmingPool },
  pool: { type: 'phosphor', icon: SwimmingPool },

  // 공공시설 - Phosphor
  police: { type: 'phosphor', icon: PoliceCar },
  'fire-station': { type: 'phosphor', icon: FirstAid },

  // 기타 - Phosphor
  library: { type: 'phosphor', icon: Books },
  cinema: { type: 'phosphor', icon: FilmSlate }
};
