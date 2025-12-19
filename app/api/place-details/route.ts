import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const { placeId } = await request.json();
    
    // Try both NEXT_PUBLIC_ and regular env variable
    const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || process.env.GOOGLE_MAPS_API_KEY;
    if (!apiKey || apiKey === 'your_api_key_here') {
      console.error('Google Maps API key not configured. Please set NEXT_PUBLIC_GOOGLE_MAPS_API_KEY in .env.local');
      // Return error status instead of 500 to prevent breaking the app
      return NextResponse.json({
        status: 'REQUEST_DENIED',
        error_message: 'API key not configured'
      });
    }

    const baseUrl = 'https://maps.googleapis.com/maps/api/place/details/json';
    const params = new URLSearchParams({
      place_id: placeId,
      fields: 'name,rating,formatted_phone_number,formatted_address,opening_hours,photos,reviews,website,types,geometry',
      key: apiKey,
    });

    const response = await fetch(`${baseUrl}?${params}`);
    
    if (!response.ok) {
      console.error('Google Places API HTTP error:', response.status, response.statusText);
      return NextResponse.json(
        { error: `Google Places API error: ${response.status} ${response.statusText}`, status: 'ERROR' },
        { status: response.status }
      );
    }

    const data = await response.json();

    // Return the data even if status is not OK, so the client can handle it
    return NextResponse.json(data);
  } catch (error) {
    console.error('Error fetching place details:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return NextResponse.json(
      { error: `Internal server error: ${errorMessage}`, status: 'ERROR' },
      { status: 500 }
    );
  }
}

