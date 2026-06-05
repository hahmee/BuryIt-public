/**
 * Location Constants
 *
 * 위치 관련 상수 정의
 * Single Responsibility: 상수만 담당
 */

// Country code to continent code mapping
export const COUNTRY_TO_CONTINENT: Record<string, string> = {
  // Asia (AS)
  KR: 'AS',
  JP: 'AS',
  CN: 'AS',
  TW: 'AS',
  HK: 'AS',
  SG: 'AS',
  TH: 'AS',
  VN: 'AS',
  ID: 'AS',
  MY: 'AS',
  PH: 'AS',
  IN: 'AS',
  PK: 'AS',
  BD: 'AS',
  NP: 'AS',
  LK: 'AS',
  MM: 'AS',
  KH: 'AS',
  LA: 'AS',
  MN: 'AS',
  KZ: 'AS',
  UZ: 'AS',
  AE: 'AS',
  SA: 'AS',
  IL: 'AS',
  TR: 'AS',
  IQ: 'AS',
  IR: 'AS',
  AF: 'AS',
  QA: 'AS',
  KW: 'AS',
  BH: 'AS',
  // Europe (EU)
  GB: 'EU',
  DE: 'EU',
  FR: 'EU',
  IT: 'EU',
  ES: 'EU',
  PT: 'EU',
  NL: 'EU',
  BE: 'EU',
  AT: 'EU',
  CH: 'EU',
  SE: 'EU',
  NO: 'EU',
  DK: 'EU',
  FI: 'EU',
  IE: 'EU',
  PL: 'EU',
  CZ: 'EU',
  HU: 'EU',
  RO: 'EU',
  BG: 'EU',
  GR: 'EU',
  UA: 'EU',
  RU: 'EU',
  BY: 'EU',
  SK: 'EU',
  HR: 'EU',
  RS: 'EU',
  SI: 'EU',
  LT: 'EU',
  LV: 'EU',
  EE: 'EU',
  IS: 'EU',
  // North America (NA)
  US: 'NA',
  CA: 'NA',
  MX: 'NA',
  GT: 'NA',
  HN: 'NA',
  SV: 'NA',
  NI: 'NA',
  CR: 'NA',
  PA: 'NA',
  CU: 'NA',
  DO: 'NA',
  HT: 'NA',
  JM: 'NA',
  PR: 'NA',
  TT: 'NA',
  BS: 'NA',
  // South America (SA)
  BR: 'SA',
  AR: 'SA',
  CL: 'SA',
  CO: 'SA',
  PE: 'SA',
  VE: 'SA',
  EC: 'SA',
  BO: 'SA',
  PY: 'SA',
  UY: 'SA',
  GY: 'SA',
  SR: 'SA',
  // Africa (AF)
  ZA: 'AF',
  EG: 'AF',
  NG: 'AF',
  KE: 'AF',
  ET: 'AF',
  GH: 'AF',
  TZ: 'AF',
  MA: 'AF',
  DZ: 'AF',
  TN: 'AF',
  UG: 'AF',
  SN: 'AF',
  CI: 'AF',
  CM: 'AF',
  ZW: 'AF',
  AO: 'AF',
  // Oceania (OC)
  AU: 'OC',
  NZ: 'OC',
  FJ: 'OC',
  PG: 'OC',
  WS: 'OC',
  TO: 'OC',
  VU: 'OC',
  SB: 'OC'
};

// Popular burial locations (BuryIt 인기 장소) - Global
export interface PopularPlace {
  name: string;
  displayCity: string;
  lat: number;
  lng: number;
  icon: string;
  burialCount: number;
  continent: string;
  country: string;
  state: string;
  city: string;
  district: string;
}

export const POPULAR_PLACES: PopularPlace[] = [
  // North America
  {
    name: 'Times Square',
    displayCity: 'NYC',
    lat: 40.758,
    lng: -73.9855,
    icon: '🗽',
    burialCount: 3421,
    continent: 'NA',
    country: 'US',
    state: 'New York',
    city: 'New York City',
    district: 'Midtown'
  },
  {
    name: 'Hollywood Sign',
    displayCity: 'LA',
    lat: 34.1341,
    lng: -118.3215,
    icon: '🎬',
    burialCount: 2156,
    continent: 'NA',
    country: 'US',
    state: 'California',
    city: 'Los Angeles',
    district: 'Hollywood'
  },
  {
    name: 'Golden Gate Bridge',
    displayCity: 'SF',
    lat: 37.8199,
    lng: -122.4783,
    icon: '🌉',
    burialCount: 1834,
    continent: 'NA',
    country: 'US',
    state: 'California',
    city: 'San Francisco',
    district: 'Presidio'
  },
  // Europe
  {
    name: 'Eiffel Tower',
    displayCity: 'Paris',
    lat: 48.8584,
    lng: 2.2945,
    icon: '🗼',
    burialCount: 2987,
    continent: 'EU',
    country: 'FR',
    state: 'Île-de-France',
    city: 'Paris',
    district: 'Champ de Mars'
  },
  {
    name: 'Big Ben',
    displayCity: 'London',
    lat: 51.5007,
    lng: -0.1246,
    icon: '🕰️',
    burialCount: 2543,
    continent: 'EU',
    country: 'GB',
    state: 'England',
    city: 'London',
    district: 'Westminster'
  },
  {
    name: 'Colosseum',
    displayCity: 'Rome',
    lat: 41.8902,
    lng: 12.4922,
    icon: '🏛️',
    burialCount: 1876,
    continent: 'EU',
    country: 'IT',
    state: 'Lazio',
    city: 'Rome',
    district: 'Centro Storico'
  },
  // Asia
  {
    name: 'Shibuya Crossing',
    displayCity: 'Tokyo',
    lat: 35.6595,
    lng: 139.7004,
    icon: '🚶',
    burialCount: 2134,
    continent: 'AS',
    country: 'JP',
    state: 'Tokyo',
    city: 'Tokyo',
    district: 'Shibuya'
  },
  {
    name: 'N Seoul Tower',
    displayCity: 'Seoul',
    lat: 37.5512,
    lng: 126.9882,
    icon: '📡',
    burialCount: 1847,
    continent: 'AS',
    country: 'KR',
    state: 'Seoul',
    city: 'Seoul',
    district: 'Namsan'
  }
];

export const MAPBOX_TOKEN = process.env.NEXT_PUBLIC_MAPBOX_TOKEN || '';
