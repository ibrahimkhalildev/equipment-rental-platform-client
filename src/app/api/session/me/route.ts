import { NextResponse } from "next/server";
import { RENTORA_JWT_COOKIE } from "@/lib/api-config";
import {
  fetchMyFavoritesServer,
  getServerAuthContext,
} from "@/lib/server-auth";

export async function GET() {
  const ctx = await getServerAuthContext();

  if (!ctx.authenticated || !ctx.user) {
    const res = NextResponse.json({
      authenticated: false,
      user: null,
      favoriteIds: [],
    });
    return res;
  }

  const favs = await fetchMyFavoritesServer(ctx.token);

  const response = NextResponse.json({
    authenticated: true,
    user: ctx.user,
    favoriteIds: favs.ids,
    backendAuthError: ctx.backendAuthError ?? null,
  });

  if (ctx.needsJwtCookieSync && ctx.token) {
    response.cookies.set(RENTORA_JWT_COOKIE, ctx.token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });
  }

  return response;
}
