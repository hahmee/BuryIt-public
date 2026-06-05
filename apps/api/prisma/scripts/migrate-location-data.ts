/**
 * 기존 Tombstone 데이터의 위치 정보를 Mapbox reverse geocoding으로 업데이트
 * 전세계 행정구역 레벨 표준화
 *
 * 레벨 정의:
 * - state: 1차 행정구역 (도, 주, 광역시, Prefecture, State)
 * - city: 2차 행정구역 - 도시/군 (시, 군, City, Municipality)
 *         광역시/특별시는 city를 null로 (state가 곧 city)
 * - district: 3차 행정구역 (구, 읍, 면, 동, District, Ward, Neighborhood)
 *
 * 실행: npx ts-node prisma/scripts/migrate-location-data.ts
 */

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// Mapbox API 토큰 (환경변수 필수)
const MAPBOX_TOKEN = process.env.MAPBOX_TOKEN;

if (!MAPBOX_TOKEN) {
  console.error('Error: MAPBOX_TOKEN environment variable is required');
  console.error('Usage: MAPBOX_TOKEN=pk.xxx npx ts-node prisma/scripts/migrate-location-data.ts');
  process.exit(1);
}

// Country code to continent mapping
const COUNTRY_TO_CONTINENT: Record<string, string> = {
  // Asia (AS)
  KR: 'AS', JP: 'AS', CN: 'AS', TW: 'AS', HK: 'AS', SG: 'AS', TH: 'AS', VN: 'AS',
  ID: 'AS', MY: 'AS', PH: 'AS', IN: 'AS', PK: 'AS', BD: 'AS', NP: 'AS', LK: 'AS',
  MM: 'AS', KH: 'AS', LA: 'AS', MN: 'AS', KZ: 'AS', UZ: 'AS', AE: 'AS', SA: 'AS',
  IL: 'AS', TR: 'AS', IQ: 'AS', IR: 'AS', AF: 'AS', QA: 'AS', KW: 'AS', BH: 'AS',
  // Europe (EU)
  GB: 'EU', DE: 'EU', FR: 'EU', IT: 'EU', ES: 'EU', PT: 'EU', NL: 'EU', BE: 'EU',
  AT: 'EU', CH: 'EU', SE: 'EU', NO: 'EU', DK: 'EU', FI: 'EU', IE: 'EU', PL: 'EU',
  CZ: 'EU', HU: 'EU', RO: 'EU', BG: 'EU', GR: 'EU', UA: 'EU', RU: 'EU', BY: 'EU',
  SK: 'EU', HR: 'EU', RS: 'EU', SI: 'EU', LT: 'EU', LV: 'EU', EE: 'EU', IS: 'EU',
  // North America (NA)
  US: 'NA', CA: 'NA', MX: 'NA', GT: 'NA', HN: 'NA', SV: 'NA', NI: 'NA', CR: 'NA',
  PA: 'NA', CU: 'NA', DO: 'NA', HT: 'NA', JM: 'NA', PR: 'NA', TT: 'NA', BS: 'NA',
  // South America (SA)
  BR: 'SA', AR: 'SA', CL: 'SA', CO: 'SA', PE: 'SA', VE: 'SA', EC: 'SA', BO: 'SA',
  PY: 'SA', UY: 'SA', GY: 'SA', SR: 'SA',
  // Africa (AF)
  ZA: 'AF', EG: 'AF', NG: 'AF', KE: 'AF', ET: 'AF', GH: 'AF', TZ: 'AF', MA: 'AF',
  DZ: 'AF', TN: 'AF', UG: 'AF', SN: 'AF', CI: 'AF', CM: 'AF', ZW: 'AF', AO: 'AF',
  // Oceania (OC)
  AU: 'OC', NZ: 'OC', FJ: 'OC', PG: 'OC', WS: 'OC', TO: 'OC', VU: 'OC', SB: 'OC',
};

// 광역시/특별시 패턴 (state가 곧 city인 경우)
const METROPOLITAN_PATTERNS: Record<string, RegExp[]> = {
  KR: [
    /특별시$/,      // 서울특별시
    /광역시$/,      // 부산광역시, 인천광역시 등
    /특별자치시$/,  // 세종특별자치시
  ],
  JP: [
    /^東京都$/,     // 도쿄
    /^Tokyo$/i,
  ],
  CN: [
    /^北京市$/,     // 베이징
    /^上海市$/,     // 상하이
    /^天津市$/,     // 톈진
    /^重庆市$/,     // 충칭
    /^Beijing$/i,
    /^Shanghai$/i,
  ],
};

// 싱가포르, 홍콩 등 도시국가
const CITY_STATES = ['SG', 'HK', 'MC', 'VA'];

interface ExtractedLocation {
  continent?: string;
  country?: string;
  state?: string;
  city?: string;
  district?: string;
  postcode?: string;
  address?: string;
}

interface MapboxContext {
  id: string;
  text: string;
  short_code?: string;
}

interface MapboxFeature {
  place_type?: string[];
  text?: string;
  place_name?: string;
  context?: MapboxContext[];
  properties?: {
    short_code?: string;
  };
}

function isMetropolitan(country: string, stateName: string): boolean {
  const patterns = METROPOLITAN_PATTERNS[country];
  if (!patterns) return false;
  return patterns.some(pattern => pattern.test(stateName));
}

async function reverseGeocode(lat: number, lng: number): Promise<ExtractedLocation> {
  const url = `https://api.mapbox.com/geocoding/v5/mapbox.places/${lng},${lat}.json?access_token=${MAPBOX_TOKEN}&types=address,postcode,neighborhood,locality,place,district,region,country&language=ko,en`;

  try {
    const response = await fetch(url);
    const data = await response.json();

    const raw: {
      country?: string;
      region?: string;      // state level
      district?: string;    // sometimes second-level admin
      place?: string;       // city level
      locality?: string;    // sub-city
      neighborhood?: string; // neighborhood
      postcode?: string;
      address?: string;
    } = {};

    const features: MapboxFeature[] = data.features || [];

    // Extract all available data from Mapbox response
    for (const feature of features) {
      const context = feature.context || [];

      // Extract from context array
      for (const ctx of context) {
        const id = ctx.id || '';
        if (id.startsWith('country.')) {
          raw.country = ctx.short_code?.toUpperCase();
        } else if (id.startsWith('region.')) {
          raw.region = ctx.text;
        } else if (id.startsWith('district.')) {
          raw.district = ctx.text;
        } else if (id.startsWith('place.')) {
          raw.place = ctx.text;
        } else if (id.startsWith('locality.')) {
          raw.locality = ctx.text;
        } else if (id.startsWith('neighborhood.')) {
          raw.neighborhood = ctx.text;
        } else if (id.startsWith('postcode.')) {
          raw.postcode = ctx.text;
        }
      }

      // Extract from feature itself based on place_type
      const placeType = feature.place_type?.[0];
      if (placeType === 'country') {
        raw.country = feature.properties?.short_code?.toUpperCase();
      } else if (placeType === 'region') {
        raw.region = feature.text;
      } else if (placeType === 'district') {
        raw.district = feature.text;
      } else if (placeType === 'place') {
        raw.place = feature.text;
      } else if (placeType === 'locality') {
        raw.locality = feature.text;
      } else if (placeType === 'neighborhood') {
        raw.neighborhood = feature.text;
      } else if (placeType === 'postcode') {
        raw.postcode = feature.text;
      } else if (placeType === 'address') {
        raw.address = feature.place_name || feature.text;
      }
    }

    // Now normalize to our standard hierarchy
    const result: ExtractedLocation = {
      country: raw.country,
      postcode: raw.postcode,
      address: raw.address,
    };

    // Derive continent from country code
    if (raw.country) {
      result.continent = COUNTRY_TO_CONTINENT[raw.country] || undefined;
    }

    // Handle city-states (Singapore, Hong Kong, etc.)
    if (raw.country && CITY_STATES.includes(raw.country)) {
      result.state = raw.region || raw.place;
      result.city = null; // City-state, no separate city level
      result.district = raw.locality || raw.neighborhood || raw.district;
      return result;
    }

    // Set state (first-level admin)
    result.state = raw.region;

    // Determine if this is a metropolitan area (state = city)
    const isMetro = raw.country && raw.region && isMetropolitan(raw.country, raw.region);

    if (isMetro) {
      // Metropolitan city: state is the city, no intermediate city level
      result.city = null;
      // District is the sub-division (구, ward)
      result.district = raw.locality || raw.neighborhood || raw.place;

      // Special case: if place equals region, use locality/neighborhood as district
      if (raw.place === raw.region) {
        result.district = raw.locality || raw.neighborhood;
      }
    } else {
      // Regular hierarchy: state > city > district
      result.city = raw.place || raw.district;
      result.district = raw.locality || raw.neighborhood;

      // If city equals state (some Mapbox quirks), try to find actual city
      if (result.city === result.state) {
        result.city = raw.locality || raw.district;
        result.district = raw.neighborhood;
      }
    }

    return result;
  } catch (error) {
    console.error(`Failed to reverse geocode (${lat}, ${lng}):`, error);
    return {};
  }
}

async function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function main() {
  console.log('Starting location data migration (v2 - normalized hierarchy)...\n');

  // Get all tombstones with coordinates
  const tombstones = await prisma.tombstone.findMany({
    where: {
      latitude: { not: null },
      longitude: { not: null },
    },
    select: {
      id: true,
      locationName: true,
      latitude: true,
      longitude: true,
    },
  });

  console.log(`Found ${tombstones.length} tombstones to update.\n`);

  let updated = 0;
  let failed = 0;

  for (const tombstone of tombstones) {
    const { id, latitude, longitude, locationName } = tombstone;

    console.log(`Processing: ${locationName || id} (${latitude}, ${longitude})`);

    try {
      const locationData = await reverseGeocode(latitude!, longitude!);

      if (locationData.country) {
        await prisma.tombstone.update({
          where: { id },
          data: {
            continent: locationData.continent,
            country: locationData.country,
            state: locationData.state,
            city: locationData.city,
            district: locationData.district,
            postcode: locationData.postcode,
            address: locationData.address,
          },
        });

        const cityDisplay = locationData.city || '(metro)';
        console.log(`  ✓ ${locationData.country} > ${locationData.state} > ${cityDisplay} > ${locationData.district || '-'}`);
        updated++;
      } else {
        console.log('  ✗ No location data found');
        failed++;
      }
    } catch (error) {
      console.error(`  ✗ Error:`, error);
      failed++;
    }

    // Rate limiting: 10 requests per second for Mapbox
    await sleep(100);
  }

  console.log('\n--- Migration Complete ---');
  console.log(`Updated: ${updated}`);
  console.log(`Failed: ${failed}`);
  console.log(`Total: ${tombstones.length}`);

  // Show sample of Korean data
  console.log('\n--- Korean Data Sample ---');
  const koreanData = await prisma.tombstone.findMany({
    where: { country: 'KR' },
    select: {
      locationName: true,
      state: true,
      city: true,
      district: true,
    },
  });
  console.log(JSON.stringify(koreanData, null, 2));
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
