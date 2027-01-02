import { NextResponse } from "next/server";
import { getAuth } from "@/lib/auth";
import { RENTORA_JWT_COOKIE } from "@/lib/api-config";
import { exchangeSessionForJwt } from "@/lib/server-auth";

export async function POST(request: Request) {
  let email: string | undefined;
  let password: string | undefined;

  try {
    const body = (await request.json()) as {
      email?: unknown;
      password?: unknown;
    };
    if (typeof body.email === "string" && body.email.trim()) {
      email = body.email.trim().toLowerCase();
    }
    if (typeof body.password === "string" && body.password) {
      password = body.password;
    }
  } catch {
    // Empty body is valid when exchanging via BetterAuth session cookie
  }

  let sessionToken: string | null = null;
  try {
    const session = await getAuth().api.getSession({
      headers: request.headers,
    });
    sessionToken = session?.session?.token ?? null;
  } catch {
    sessionToken = null;
  }

  const exchange = await exchangeSessionForJwt({
    sessionToken,
    rawCookieHeader: request.headers.get("cookie"),
    email,
    password,
  });

  if (!exchange.ok || !exchange.token) {
    return NextResponse.json(
      {
        ok: false,
        error: exchange.error ?? "Failed to issue backend JWT access token.",
      },
      { status: exchange.status >= 400 ? exchange.status : 401 }
    );
  }

  const response = NextResponse.json({
    ok: true,
    user: exchange.user,
  });

  response.cookies.set(RENTORA_JWT_COOKIE, exchange.token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 7, // 7 days
  });

  return response;
}
