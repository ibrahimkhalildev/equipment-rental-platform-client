import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { RENTORA_JWT_COOKIE } from "@/lib/api-config";
import { serverApiFetch } from "@/lib/api-server";

export async function POST() {
  const cookieStore = await cookies();
  const token = cookieStore.get(RENTORA_JWT_COOKIE)?.value ?? null;

  try {
    await serverApiFetch("/api/auth/logout", {
      method: "POST",
      token,
    });
  } catch {
    // Always clear the first-party JWT cookie even if backend logout fails
  }

  const response = NextResponse.json({ ok: true });
  response.cookies.set(RENTORA_JWT_COOKIE, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });

  return response;
}
