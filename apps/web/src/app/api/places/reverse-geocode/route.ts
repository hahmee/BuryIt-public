import { NextRequest, NextResponse } from 'next/server';

const GOOGLE_PLACES_KEY = process.env.GOOGLE_PLACES_KEY;

// 원하는 지역 레벨 타입 (우선순위 순)
const PREFERRED_TYPES = [
  'sublocality_level_1', // 구 (강남구, Shibuya)
  'sublocality',
  'locality', // 시 (서울, Tokyo)
  'administrative_area_level_2',
  'administrative_area_level_1' // 도/주 (California)
];

export async function GET(request: NextRequest) {
  if (!GOOGLE_PLACES_KEY) {
    return NextResponse.json(
      { error: 'Google API key not configured' },
      { status: 500 }
    );
  }

  const searchParams = request.nextUrl.searchParams;
  const lat = searchParams.get('lat');
  const lng = searchParams.get('lng');
  const language = searchParams.get('language') || 'en';

  if (!lat || !lng) {
    return NextResponse.json(
      { error: 'Missing lat/lng parameters' },
      { status: 400 }
    );
  }

  try {
    // Google Geocoding API (역지오코딩)
    const response = await fetch(
      `https://maps.googleapis.com/maps/api/geocode/json?latlng=${lat},${lng}&key=${GOOGLE_PLACES_KEY}&language=${language}`
    );

    const data = await response.json();

    if (data.status !== 'OK' || !data.results?.length) {
      return NextResponse.json({
        address: null,
        placeId: null,
        placeName: null,
        addressComponents: null
      });
    }

    // 원하는 레벨의 result 찾기 (구 > 시 순)
    let targetResult = null;
    for (const preferredType of PREFERRED_TYPES) {
      targetResult = data.results.find((r: any) =>
        r.types?.includes(preferredType)
      );
      if (targetResult) break;
    }

    // 못 찾으면 가장 상세한 결과 사용
    if (!targetResult) {
      targetResult = data.results[0];
    }

    // 가장 상세한 결과 (주소 컴포넌트 파싱용)
    const detailResult = data.results[0];
    const components = detailResult.address_components || [];

    const getComponent = (types: string[]) => {
      const comp = components.find((c: any) =>
        types.some((t) => c.types.includes(t))
      );
      return comp?.long_name || null;
    };

    // 동/구/시 단위 추출
    const neighborhood = getComponent(['sublocality_level_2', 'neighborhood']); // 동
    const district = getComponent(['sublocality_level_1', 'sublocality']); // 구
    const city = getComponent(['locality', 'administrative_area_level_1']); // 시
    const country = getComponent(['country']); // 국가

    // 표시용 짧은 주소 (구 > 시 순)
    const shortAddress =
      district ||
      city ||
      neighborhood ||
      targetResult.formatted_address?.split(',')[0] ||
      '';

    // Google의 실제 place_id 반환!
    const googlePlaceId = targetResult.place_id;

    return NextResponse.json({
      address: detailResult.formatted_address,
      shortAddress,
      placeId: googlePlaceId, // Google의 실제 place_id!
      placeName: shortAddress,
      placeType: 'region',
      addressComponents: {
        neighborhood,
        district,
        city,
        country
      },
      // 해당 지역의 대표 좌표
      location: targetResult.geometry?.location
    });
  } catch (error) {
    console.error('Reverse geocoding error:', error);
    return NextResponse.json(
      { error: 'Failed to reverse geocode' },
      { status: 500 }
    );
  }
}
