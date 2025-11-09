import { NextResponse } from 'next/server';

// Handle Slack events (URL verification and other events)
export async function POST(request) {
  try {
    const body = await request.json();

    // Handle URL verification challenge
    if (body.type === 'url_verification') {
      return NextResponse.json({ challenge: body.challenge });
    }

    // Handle other events
    if (body.event) {
      const { type, user, text, channel } = body.event;

      // Handle app mentions
      if (type === 'app_mention') {
        console.log('App mentioned by:', user, 'with text:', text);
      }

      // Handle direct messages
      if (type === 'message' && channel.startsWith('D')) {
        console.log('Direct message from:', user, 'with text:', text);
      }
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error('Error handling Slack event:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function GET() {
  return NextResponse.json({ message: 'Slack events endpoint' });
}
