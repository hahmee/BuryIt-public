import { NextRequest, NextResponse } from 'next/server';

/**
 * Overpass API를 사용해서 좌표가 포함된 자연지형 찾기
 * - 강, 호수, 바다 등 면적 자연지형 (is_in)
 * - 산 정상 등 점 자연지형 (around)
 */

// 제외할 자연지형 타입 (너무 큰 것들)
const EXCLUDED_TYPES = ['peninsula', 'continent', 'coastline'];

// 우선순위가 높은 자연지형 타입
const PRIORITY_TYPES = [
  'water',
  'peak',
  'lake',
  'river',
  'bay',
  'beach',
  'wetland',
  'glacier'
];

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const lat = searchParams.get('lat');
  const lng = searchParams.get('lng');

  if (!lat || !lng) {
    return NextResponse.json(
      { error: 'Missing lat/lng parameters' },
      { status: 400 }
    );
  }

  try {
    // 1. 면적 자연지형 검색 (is_in) - 강, 호수, 바다 등
    const areaQuery = `
      [out:json][timeout:10];
      is_in(${lat},${lng});
      area._[natural];
      out tags;
    `;

    const areaResponse = await fetch(
      'https://overpass-api.de/api/interpreter',
      {
        method: 'POST',
        body: areaQuery,
        headers: { 'Content-Type': 'text/plain' }
      }
    );

    if (!areaResponse.ok) {
      throw new Error('Overpass API area query failed');
    }

    const areaData = await areaResponse.json();

    // 면적 자연지형에서 적합한 것 찾기
    const areaFeatures = (areaData.elements || [])
      .filter((el: any) => {
        const naturalType = el.tags?.natural;
        // 제외 타입 필터
        if (EXCLUDED_TYPES.includes(naturalType)) return false;
        // 이름이 있어야 함
        if (!el.tags?.name && !el.tags?.['name:en'] && !el.tags?.['name:ko'])
          return false;
        return true;
      })
      .map((el: any) => ({
        id: el.id,
        type: el.tags?.natural,
        waterType: el.tags?.water,
        name: el.tags?.['name:ko'] || el.tags?.name || el.tags?.['name:en'],
        nameEn: el.tags?.['name:en'],
        nameKo: el.tags?.['name:ko'],
        wikidata: el.tags?.wikidata
      }))
      .sort((a: any, b: any) => {
        // 우선순위 정렬
        const aIdx = PRIORITY_TYPES.indexOf(a.type);
        const bIdx = PRIORITY_TYPES.indexOf(b.type);
        return (aIdx === -1 ? 999 : aIdx) - (bIdx === -1 ? 999 : bIdx);
      });

    if (areaFeatures.length > 0) {
      const feature = areaFeatures[0];
      return NextResponse.json({
        found: true,
        feature: {
          name: feature.name,
          nameEn: feature.nameEn,
          nameKo: feature.nameKo,
          type: feature.type,
          waterType: feature.waterType,
          placeId: `osm:${feature.type}:${feature.id}`
        }
      });
    }

    // 2. 점 자연지형 검색 (around) - 산 정상 등 (1km 반경)
    const peakQuery = `
      [out:json][timeout:10];
      node(around:1000,${lat},${lng})[natural=peak];
      out tags;
    `;

    const peakResponse = await fetch(
      'https://overpass-api.de/api/interpreter',
      {
        method: 'POST',
        body: peakQuery,
        headers: { 'Content-Type': 'text/plain' }
      }
    );

    if (!peakResponse.ok) {
      throw new Error('Overpass API peak query failed');
    }

    const peakData = await peakResponse.json();

    // 산 정상에서 가장 가까운 것 찾기 (이름 있는 것만)
    const peakFeatures = (peakData.elements || [])
      .filter(
        (el: any) =>
          el.tags?.name || el.tags?.['name:en'] || el.tags?.['name:ko']
      )
      .map((el: any) => ({
        id: el.id,
        type: 'peak',
        name: el.tags?.['name:ko'] || el.tags?.name || el.tags?.['name:en'],
        nameEn: el.tags?.['name:en'],
        nameKo: el.tags?.['name:ko'],
        ele: el.tags?.ele, // 해발고도
        wikidata: el.tags?.wikidata,
        lat: el.lat,
        lng: el.lon
      }));

    if (peakFeatures.length > 0) {
      // 가장 가까운 산 정상 반환
      const feature = peakFeatures[0];
      return NextResponse.json({
        found: true,
        feature: {
          name: feature.name,
          nameEn: feature.nameEn,
          nameKo: feature.nameKo,
          type: 'peak',
          elevation: feature.ele,
          placeId: `osm:peak:${feature.id}`
        }
      });
    }

    // 자연지형 없음
    return NextResponse.json({ found: false });
  } catch (error) {
    console.error('Natural feature search error:', error);
    return NextResponse.json(
      { error: 'Failed to search natural features' },
      { status: 500 }
    );
  }
}
