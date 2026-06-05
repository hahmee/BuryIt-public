import { NextRequest, NextResponse } from 'next/server';

const GOOGLE_PLACES_KEY = process.env.GOOGLE_PLACES_KEY;

export async function GET(request: NextRequest) {
  if (!GOOGLE_PLACES_KEY) {
    return NextResponse.json(
      { error: 'Google Places API key not configured' },
      { status: 500 }
    );
  }

  const searchParams = request.nextUrl.searchParams;
  const lat = searchParams.get('lat');
  const lng = searchParams.get('lng');
  const radius = searchParams.get('radius') || '1000'; // 기본 1km
  const language = searchParams.get('language') || 'en';

  if (!lat || !lng) {
    return NextResponse.json(
      { error: 'Missing lat/lng parameters' },
      { status: 400 }
    );
  }

  // Places API (New) Nearby Search 요청 본문
  const requestBody = {
    includedTypes: [
      'cafe',
      'restaurant',
      'subway_station',
      'transit_station',
      'shopping_mall',
      'tourist_attraction',
      'park'
    ],
    maxResultCount: 10,
    locationRestriction: {
      circle: {
        center: {
          latitude: parseFloat(lat),
          longitude: parseFloat(lng)
        },
        radius: parseFloat(radius)
      }
    },
    languageCode: language
  };

  try {
    const response = await fetch(
      'https://places.googleapis.com/v1/places:searchNearby',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Goog-Api-Key': GOOGLE_PLACES_KEY,
          'X-Goog-FieldMask':
            'places.id,places.displayName,places.formattedAddress,places.location,places.types,places.primaryType'
        },
        body: JSON.stringify(requestBody)
      }
    );

    const data = await response.json();

    if (!response.ok || data.error) {
      console.error('Google Places Nearby API error:', {
        status: response.status,
        error: data.error,
        message: data.error?.message
      });
      // Nearby Search API가 비활성화되었거나 API 키 문제일 수 있음
      // 빈 배열 반환하여 UI가 정상 작동하도록 함
      return NextResponse.json({ places: [] });
    }

    // 응답 변환 - placeId 형식 통일 (places/ 접두사 제거)
    const places = (data.places || []).map((p: any) => ({
      placeId: p.id?.replace('places/', '') || p.id,
      name: p.displayName?.text || 'Unknown',
      address: p.formattedAddress || '',
      lat: p.location?.latitude,
      lng: p.location?.longitude,
      types: p.types || [],
      primaryType: p.primaryType
    }));

    return NextResponse.json({ places });
  } catch (error) {
    console.error('Google Places Nearby proxy error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch from Google Places API' },
      { status: 500 }
    );
  }
}
