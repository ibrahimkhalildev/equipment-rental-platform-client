import { MongoClient, type Db } from "mongodb";

export const MONGODB_DB_NAME =
  process.env.MONGODB_DB_NAME ||
  process.env.DB_NAME ||
  "equipment_rental_db";

declare global {
  var __rentoraMongoClient: MongoClient | undefined;
}

export function getMongoClient(): MongoClient {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error(
      "MONGODB_URI is not set. Add it to .env or your Vercel environment variables."
    );
  }

  if (process.env.NODE_ENV !== "production") {
    if (!globalThis.__rentoraMongoClient) {
      globalThis.__rentoraMongoClient = new MongoClient(uri);
    }
    return globalThis.__rentoraMongoClient;
  }

  if (!globalThis.__rentoraMongoClient) {
    globalThis.__rentoraMongoClient = new MongoClient(uri);
  }
  return globalThis.__rentoraMongoClient;
}

export function getMongoDb(): Db {
  return getMongoClient().db(MONGODB_DB_NAME);
}
