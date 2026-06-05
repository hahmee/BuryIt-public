import { NextRequest, NextResponse } from 'next/server';

/**
 * Nominatim (OpenStreetMap) 검색 API
 * 자연지형 검색에 특화
 */

// 자연지형 관련 OSM 클래스
const NATURAL_CLASSES = ['natural', 'waterway', 'landuse', 'geological'];

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const query = searchParams.get('q');
  const limit = searchParams.get('limit') || '5';

  if (!query || query.length < 2) {
    return NextResponse.json({ results: [] });
  }

  try {
    // Nominatim Search API
    const response = await fetch(
      `https://nominatim.openstreetmap.org/search?` +
        new URLSearchParams({
          q: query,
          format: 'json',
          limit,
          addressdetails: '1',
          extratags: '1',
          namedetails: '1',
          'accept-language': 'ko,en'
        }),
      {
        headers: {
          'User-Agent': 'BuryIt/1.0 (https://buryit.space)'
        }
      }
    );

    if (!response.ok) {
      throw new Error('Nominatim API failed');
    }

    const data = await response.json();

    // 자연지형만 필터링
    const naturalFeatures = data
      .filter((item: any) => {
        const itemClass = item.class;
        const itemType = item.type;

        // 자연지형 클래스 체크
        if (NATURAL_CLASSES.includes(itemClass)) return true;

        // 특정 타입 체크 (mountain, river, lake 등)
        if (
          [
            'peak',
            'mountain',
            'river',
            'stream',
            'lake',
            'sea',
            'ocean',
            'beach',
            'bay',
            'glacier',
            'wetland'
          ].includes(itemType)
        ) {
          return true;
        }

        return false;
      })
      .map((item: any) => ({
        placeId: `osm:${item.osm_type}:${item.osm_id}`,
        name:
          item.namedetails?.['name:ko'] ||
          item.namedetails?.name ||
          item.display_name.split(',')[0],
        nameEn: item.namedetails?.['name:en'],
        displayName: item.display_name,
        lat: parseFloat(item.lat),
        lng: parseFloat(item.lon),
        type: item.type,
        class: item.class,
        importance: item.importance
      }));

    return NextResponse.json({ results: naturalFeatures });
  } catch (error) {
    console.error('Nominatim search error:', error);
    return NextResponse.json({ results: [] });
  }
}
