import { NextRequest, NextResponse } from 'next/server';

const BE = process.env.BACKEND_URL!;

const SEND_MAGIC_LINK_MUT = `
  mutation SendMagicLink($email: String!) {
    sendMagicLink(email: $email) {
      success
    }
  }
`;

/**
 * Send magic link email to the user
 */
export async function POST(req: NextRequest) {
  try {
    const { email } = await req.json();

    if (!email || typeof email !== 'string') {
      return NextResponse.json({ error: 'Email is required' }, { status: 400 });
    }

    const beRes = await fetch(`${BE}/graphql`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        query: SEND_MAGIC_LINK_MUT,
        variables: { email }
      }),
      cache: 'no-store'
    });

    const beJson: any = await beRes.json().catch(() => ({}));

    if (!beRes.ok || beJson?.errors?.length) {
      const errorMessage =
        beJson?.errors?.[0]?.message || 'Failed to send magic link';
      return NextResponse.json({ error: errorMessage }, { status: 400 });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Magic link send error:', error);
    return NextResponse.json(
      { error: 'Failed to send magic link' },
      { status: 500 }
    );
  }
}
