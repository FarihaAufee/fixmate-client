import { createAuthClient } from "better-auth/react";
import { inferAdditionalFields } from "better-auth/client/plugins";

import { resolveAuthBaseUrl } from "@/lib/auth-base-url";

const baseURL = resolveAuthBaseUrl();

export const authClient = createAuthClient({
  baseURL,
  fetchOptions: {
    credentials: "include",
  },
  plugins: [
    inferAdditionalFields({
      user: {
        role: { type: "string", required: true },
        phone: { type: "string", required: false },
        area: { type: "string", required: false },
        bio: { type: "string", required: false },
      },
    }),
  ],
});

export type AuthClientSession = typeof authClient.$Infer.Session;
