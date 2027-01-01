import { betterAuth } from "better-auth";
import { nextCookies } from "better-auth/next-js";
import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { getMongoClient, getMongoDb } from "@/lib/mongodb";

function createAuthInstance() {
  const client = getMongoClient();
  const db = getMongoDb();

  const googleClientId = process.env.GOOGLE_CLIENT_ID;
  const googleClientSecret = process.env.GOOGLE_CLIENT_SECRET;

  return betterAuth({
    appName: "Rentora",
    secret: process.env.BETTER_AUTH_SECRET,
    baseURL: {
      allowedHosts: [
        "localhost:3000",
        "127.0.0.1:3000",
        "rentora-tools.vercel.app",
        "*.vercel.app",
      ],
      fallback: process.env.BETTER_AUTH_URL ?? "http://localhost:3000",
      protocol: "auto",
    },
    trustedOrigins: [
      "http://localhost:3000",
      "http://127.0.0.1:3000",
      "https://rentora-tools.vercel.app",
      "https://*.vercel.app",
      ...(process.env.BETTER_AUTH_URL ? [process.env.BETTER_AUTH_URL] : []),
    ],
    advanced: {
      trustedProxyHeaders: true,
    },
    database: mongodbAdapter(db, {
      client,
      usePlural: true,
    }),
    emailAndPassword: {
      enabled: true,
      minPasswordLength: 6,
      requireEmailVerification: false,
    },
    ...(googleClientId && googleClientSecret
      ? {
          socialProviders: {
            google: {
              clientId: googleClientId,
              clientSecret: googleClientSecret,
              prompt: "select_account",
            },
          },
        }
      : {}),
    user: {
      additionalFields: {
        role: {
          type: "string",
          required: false,
          defaultValue: "customer",
          input: false,
        },
        phone: {
          type: "string",
          required: false,
          defaultValue: "",
        },
        address: {
          type: "string",
          required: false,
          defaultValue: "",
        },
      },
    },
    plugins: [nextCookies()],
  });
}

export type RentoraAuth = ReturnType<typeof createAuthInstance>;

declare global {
  var __rentoraAuth: RentoraAuth | undefined;
}

export function getAuth(): RentoraAuth {
  if (!globalThis.__rentoraAuth) {
    globalThis.__rentoraAuth = createAuthInstance();
  }
  return globalThis.__rentoraAuth;
}
