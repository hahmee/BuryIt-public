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
  const input = searchParams.get('input');
  const language = searchParams.get('language') || 'en';
  const lat = searchParams.get('lat');
  const lng = searchParams.get('lng');

  if (!input) {
    return NextResponse.json(
      { error: 'Missing input parameter' },
      { status: 400 }
    );
  }

  // Places API (New) 요청 본문
  const requestBody: any = {
    input,
    languageCode: language
  };

  // 위치 기반 검색 (근처 결과 우선)
  if (lat && lng) {
    requestBody.locationBias = {
      circle: {
        center: {
          latitude: parseFloat(lat),
          longitude: parseFloat(lng)
        },
        radius: 50000 // 50km
      }
    };
  }

  try {
    // Places API (New) 엔드포인트
    const response = await fetch(
      'https://places.googleapis.com/v1/places:autocomplete',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Goog-Api-Key': GOOGLE_PLACES_KEY
        },
        body: JSON.stringify(requestBody)
      }
    );

    const data = await response.json();

    if (data.error) {
      console.error('Google Places API error:', data.error);
      return NextResponse.json(
        { error: 'API request denied', message: data.error.message },
        { status: 403 }
      );
    }

    // 새 API 응답을 기존 형식으로 변환
    const predictions = (data.suggestions || []).map((s: any) => ({
      place_id: s.placePrediction?.placeId,
      description: s.placePrediction?.text?.text,
      structured_formatting: {
        main_text: s.placePrediction?.structuredFormat?.mainText?.text,
        secondary_text: s.placePrediction?.structuredFormat?.secondaryText?.text
      }
    }));

    return NextResponse.json({ predictions });
  } catch (error) {
    console.error('Google Places proxy error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch from Google Places API' },
      { status: 500 }
    );
  }
}
