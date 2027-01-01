import { NextResponse } from "next/server";
import { getAuth } from "@/lib/auth";
import { getMongoDb } from "@/lib/mongodb";

interface FavoriteDoc {
  userId: string;
  equipmentIds: string[];
  updatedAt: Date;
}

async function getAuthenticatedUserId(request: Request): Promise<string | null> {
  try {
    const session = await getAuth().api.getSession({
      headers: request.headers,
    });
    return session?.user?.id ?? null;
  } catch {
    return null;
  }
}

export async function GET(request: Request) {
  const userId = await getAuthenticatedUserId(request);
  if (!userId) {
    return NextResponse.json({ favoriteIds: [], authenticated: false });
  }

  try {
    const db = getMongoDb();
    const doc = await db
      .collection<FavoriteDoc>("favorites")
      .findOne({ userId });

    return NextResponse.json({
      favoriteIds: Array.isArray(doc?.equipmentIds) ? doc.equipmentIds : [],
      authenticated: true,
    });
  } catch {
    return NextResponse.json(
      { error: "Could not load favorites from database." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  const userId = await getAuthenticatedUserId(request);
  if (!userId) {
    return NextResponse.json(
      { error: "Sign in to sync favorites." },
      { status: 401 }
    );
  }

  let equipmentId = "";
  try {
    const body = (await request.json()) as { equipmentId?: unknown };
    if (typeof body.equipmentId === "string") {
      equipmentId = body.equipmentId.trim();
    }
  } catch {
    return NextResponse.json(
      { error: "Invalid request payload." },
      { status: 400 }
    );
  }

  if (!equipmentId) {
    return NextResponse.json(
      { error: "equipmentId is required." },
      { status: 400 }
    );
  }

  try {
    const db = getMongoDb();
    const col = db.collection<FavoriteDoc>("favorites");
    const existing = await col.findOne({ userId });
    const currentIds = Array.isArray(existing?.equipmentIds)
      ? existing.equipmentIds
      : [];
    const alreadySaved = currentIds.includes(equipmentId);

    if (alreadySaved) {
      await col.updateOne(
        { userId },
        {
          $pull: { equipmentIds: equipmentId },
          $set: { updatedAt: new Date() },
        },
        { upsert: true }
      );
    } else {
      await col.updateOne(
        { userId },
        {
          $addToSet: { equipmentIds: equipmentId },
          $set: { updatedAt: new Date() },
        },
        { upsert: true }
      );
    }

    const updated = await col.findOne({ userId });
    return NextResponse.json({
      favorited: !alreadySaved,
      favoriteIds: Array.isArray(updated?.equipmentIds)
        ? updated.equipmentIds
        : [],
    });
  } catch {
    return NextResponse.json(
      { error: "Failed to update favorites in MongoDB." },
      { status: 500 }
    );
  }
}
