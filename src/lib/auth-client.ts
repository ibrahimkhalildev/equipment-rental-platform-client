import { createAuthClient } from "better-auth/react";
import { inferAdditionalFields } from "better-auth/client/plugins";
import type { RentoraAuth } from "@/lib/auth";

export const authClient = createAuthClient({
  plugins: [inferAdditionalFields<RentoraAuth>()],
});
