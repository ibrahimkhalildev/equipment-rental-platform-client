import { NextResponse } from "next/server";
import { toNextJsHandler } from "better-auth/next-js";
import { getAuth } from "@/lib/auth";

async function normalizeServerErrorResponse(
  response: Response
): Promise<Response> {
  if (response.status < 500) {
    return response;
  }

  const text = await response.clone().text().catch(() => "");
  if (text.trim().length > 0) {
    return response;
  }

  return NextResponse.json(
    {
      code: "INTERNAL_SERVER_ERROR",
      message:
        "Authentication server error (500). Please check MongoDB connection, Atlas IP access list (0.0.0.0/0), and Vercel environment variables.",
    },
    { status: response.status }
  );
}

export async function GET(request: Request) {
  try {
    const { GET: handleGet } = toNextJsHandler(getAuth());
    const response = await handleGet(request);
    return normalizeServerErrorResponse(response);
  } catch (error) {
    console.error("[Auth GET] Unhandled error:", error);
    return NextResponse.json(
      {
        code: "INTERNAL_SERVER_ERROR",
        message:
          "Authentication server error (500). Please check database connection and environment variables.",
      },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const { POST: handlePost } = toNextJsHandler(getAuth());
    const response = await handlePost(request);
    return normalizeServerErrorResponse(response);
  } catch (error) {
    console.error("[Auth POST] Unhandled error:", error);
    return NextResponse.json(
      {
        code: "INTERNAL_SERVER_ERROR",
        message:
          "Authentication server error (500). Please check database connection and environment variables.",
      },
      { status: 500 }
    );
  }
}
