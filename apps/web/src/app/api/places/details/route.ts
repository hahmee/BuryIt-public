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
  const placeId = searchParams.get('place_id');
  const language = searchParams.get('language') || 'en';

  if (!placeId) {
    return NextResponse.json(
      { error: 'Missing place_id parameter' },
      { status: 400 }
    );
  }

  try {
    // Places API (New) 엔드포인트
    const response = await fetch(
      `https://places.googleapis.com/v1/places/${placeId}?languageCode=${language}`,
      {
        headers: {
          'X-Goog-Api-Key': GOOGLE_PLACES_KEY,
          'X-Goog-FieldMask': 'id,displayName,formattedAddress,location,types'
        }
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
    const result = {
      place_id: data.id,
      name: data.displayName?.text,
      formatted_address: data.formattedAddress,
      geometry: {
        location: {
          lat: data.location?.latitude,
          lng: data.location?.longitude
        }
      },
      types: data.types
    };

    return NextResponse.json({ result });
  } catch (error) {
    console.error('Google Places proxy error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch from Google Places API' },
      { status: 500 }
    );
  }
}
