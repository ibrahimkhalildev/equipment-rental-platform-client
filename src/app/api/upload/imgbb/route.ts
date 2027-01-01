import { NextResponse } from "next/server";

const MAX_FILE_BYTES = 5 * 1024 * 1024; // 5 MB
const ALLOWED_MIME_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
]);

interface ImgbbSuccessPayload {
  success: boolean;
  data?: {
    url?: string;
    display_url?: string;
    thumb?: { url?: string };
  };
  error?: {
    message?: string;
  };
}

export async function POST(request: Request) {
  const apiKey = process.env.IMAGE_BB_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { error: "Image upload service is not configured on the server." },
      { status: 500 }
    );
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json(
      { error: "Invalid multipart form data payload." },
      { status: 400 }
    );
  }

  const file = formData.get("image");
  if (!(file instanceof File)) {
    return NextResponse.json(
      { error: "Please attach an image file to upload." },
      { status: 400 }
    );
  }

  if (!ALLOWED_MIME_TYPES.has(file.type)) {
    return NextResponse.json(
      { error: "Only JPG, PNG, WebP, or GIF images are supported." },
      { status: 400 }
    );
  }

  if (file.size === 0 || file.size > MAX_FILE_BYTES) {
    return NextResponse.json(
      { error: "Image must be smaller than 5 MB." },
      { status: 400 }
    );
  }

  try {
    const arrayBuffer = await file.arrayBuffer();
    const base64Image = Buffer.from(arrayBuffer).toString("base64");

    const body = new URLSearchParams();
    body.set("image", base64Image);

    const imgbbRes = await fetch(
      `https://api.imgbb.com/1/upload?key=${encodeURIComponent(apiKey)}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: body.toString(),
      }
    );

    const payload = (await imgbbRes.json()) as ImgbbSuccessPayload;

    if (!imgbbRes.ok || !payload.success || !payload.data) {
      return NextResponse.json(
        {
          error:
            payload.error?.message ??
            "imgbb rejected the upload. Please try another photo or paste a direct URL.",
        },
        { status: 502 }
      );
    }

    const hostedUrl = payload.data.display_url ?? payload.data.url;
    if (!hostedUrl) {
      return NextResponse.json(
        { error: "Upload succeeded but no image URL was returned." },
        { status: 502 }
      );
    }

    return NextResponse.json({
      url: hostedUrl,
      thumbUrl: payload.data.thumb?.url ?? hostedUrl,
    });
  } catch {
    return NextResponse.json(
      { error: "Could not reach imgbb right now. Try pasting a direct photo URL." },
      { status: 502 }
    );
  }
}
