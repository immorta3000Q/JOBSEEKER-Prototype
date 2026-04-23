import { NextResponse } from 'next/server';

export async function POST() {
  const DAILY_API_KEY = process.env.DAILY_API_KEY;

  if (!DAILY_API_KEY) {
    return NextResponse.json(
      { error: 'Daily API key is not set in environment variables.' },
      { status: 500 }
    );
  }

  try {
    const response = await fetch('https://api.daily.co/v1/rooms', {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
        Authorization: `Bearer ${DAILY_API_KEY}`,
      },
      body: JSON.stringify({
        properties: {
          exp: Math.round(Date.now() / 1000) + 3600, // Room expires in 1 hour
          enable_chat: true,
        },
      }),
    });

    if (!response.ok) {
        const errorData = await response.json();
        return NextResponse.json({ error: 'Failed to create Daily room', details: errorData }, { status: response.status });
    }

    const room = await response.json();
    return NextResponse.json(room);
  } catch (error) {
    console.error('Error creating Daily room:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
