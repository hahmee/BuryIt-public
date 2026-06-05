// app/api/auth/signup/route.ts
import { NextRequest, NextResponse } from 'next/server';

const BE = process.env.BACKEND_URL!;

// GraphQL response type for signup mutation
interface GraphQLResponse {
  data?: {
    signup?: {
      user?: {
        id: string;
        email: string;
        nickname?: string;
        role: string;
      };
    };
  };
  errors?: Array<{ message: string }>;
}

const SIGNUP_MUT = `
  mutation Signup($data: SignupInput!) {
    signup(data: $data) {
      user { id email nickname role }
    }
  }
`;

/**
 * User registration endpoint.
 *
 * Creates a new user account via backend GraphQL signup mutation.
 * Note: This endpoint intentionally does NOT set authentication cookies.
 * Users must login after signup to receive auth tokens.
 *
 * Flow:
 * 1. Extract email and password from request body
 * 2. Call backend GraphQL signup mutation (email is lowercased)
 * 3. Return user data on success (without setting auth cookies)
 * 4. Return error details on failure
 *
 * Request body:
 * ```json
 * {
 *   "email": "user@example.com",
 *   "password": "password123",
 *   "nickname": "Optional Nickname"
 * }
 * ```
 *
 * Response on success:
 * ```json
 * {
 *   "success": true,
 *   "user": { "id": "...", "email": "...", "nickname": "...", ... }
 * }
 * ```
 *
 * @param req - The incoming signup request with email/password
 * @returns NextResponse with created user data on success, error on failure
 */
export async function POST(req: NextRequest) {
  const { email, password, nickname } = await req.json();

  const r = await fetch(`${BE}/graphql`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({
      query: SIGNUP_MUT,
      variables: {
        data: {
          email: String(email).toLowerCase(),
          password,
          ...(nickname ? { nickname } : {})
        }
      }
    }),
    cache: 'no-store'
  });

  if (!r.ok) {
    const detail = await r.text().catch(() => '');
    return NextResponse.json(
      { message: 'GraphQL HTTP error', detail },
      { status: r.status }
    );
  }

  const payload: GraphQLResponse = await r.json().catch(() => ({}));
  if (payload?.errors?.length) {
    return NextResponse.json(
      {
        success: false,
        message: payload.errors[0]?.message ?? 'GraphQL error',
        errors: payload.errors
      },
      { status: 400 }
    );
  }

  // 토큰을 받더라도 여기서는 쿠키를 "세팅하지 않음"
  const user = payload?.data?.signup?.user ?? null;
  return NextResponse.json({ success: true, user });
}
