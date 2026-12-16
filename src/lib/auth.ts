import "server-only";
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { getDb } from "@/db/client";
import * as authSchema from "@/db/schema/auth-schema";
import { getServerEnv } from "@/lib/env";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
let instance: any;

export function getAuth() {
  if (!instance) {
    const env = getServerEnv();
    instance = betterAuth({
      secret: env.BETTER_AUTH_SECRET,
      baseURL: env.betterAuthUrl,
      database: drizzleAdapter(getDb(), {
        provider: "pg",
        schema: authSchema,
      }),
      emailAndPassword: {
        enabled: true,
        minPasswordLength: 8,
      },
      session: {
        expiresIn: 60 * 60 * 12,
        updateAge: 60 * 60,
      },
      trustedOrigins: [
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        env.betterAuthUrl,
      ],
    });
  }
  return instance as ReturnType<typeof betterAuth>;
}