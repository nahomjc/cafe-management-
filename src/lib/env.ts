import { z } from "zod";

const serverSchema = z.object({
  NODE_ENV: z
    .enum(["development", "test", "production"])
    .default("development"),
  LOG_LEVEL: z.enum(["debug", "info", "warn", "error"]).default("info"),
  DATABASE_URL: z.string().min(1, "DATABASE_URL is required"),
  DATABASE_URL_DIRECT: z.string().optional(),
  TEST_DATABASE_URL: z.string().optional(),
  BETTER_AUTH_SECRET: z.string().min(32, "BETTER_AUTH_SECRET must be at least 32 characters"),
  BETTER_AUTH_URL: z.string().url().optional(),
  STORAGE_DRIVER: z.enum(["local", "r2", "supabase"]).default("local"),
  STORAGE_BUCKET_PUBLIC: z.string().default("barachiel-public"),
  STORAGE_BUCKET_PRIVATE: z.string().default("barachiel-private"),
  STORAGE_PUBLIC_BASE_URL: z.string().optional(),
  S3_ENDPOINT: z.string().optional(),
  S3_REGION: z.string().default("auto"),
  S3_ACCESS_KEY_ID: z.string().optional(),
  S3_SECRET_ACCESS_KEY: z.string().optional(),
  ACCOUNT_ID: z.string().optional(),
  ACCESS_KEY_ID: z.string().optional(),
  SECRET_ACCESS_KEY: z.string().optional(),
  BUCKET_NAME: z.string().optional(),
  REGION: z.string().optional(),
  S3_ACCOUNT_ID: z.string().optional(),
  S3_BUCKET_NAME: z.string().optional(),
  TELEGRAM_DRIVER: z.enum(["fake", "real"]).default("fake"),
  TELEGRAM_BOT_TOKEN: z.string().optional(),
  TELEGRAM_WEBHOOK_SECRET: z.string().optional(),
  TELEGRAM_STAFF_CHAT_ID: z.string().optional(),
  SMS_PROVIDER: z.enum(["console", "ethiosms"]).default("console"),
  CRON_SECRET: z.string().optional(),
  SEED_OWNER_PASSWORD: z.string().optional(),
  SEED_STAFF_PIN: z.string().optional(),
});

const clientSchema = z.object({
  NEXT_PUBLIC_APP_URL: z.string().url().default("http://localhost:3000"),
  NEXT_PUBLIC_MAP_TILE_URL: z
    .string()
    .default("https://tile.openstreetmap.org/{z}/{x}/{y}.png"),
  NEXT_PUBLIC_MAP_TILE_ATTRIBUTION: z.string().optional(),
  NEXT_PUBLIC_MAP_MAX_ZOOM: z.coerce.number().default(19),
  NEXT_PUBLIC_MAP_DARK_FILTER: z
    .enum(["true", "false"])
    .default("true")
    .transform((v) => v === "true"),
});

export type ServerEnv = z.infer<typeof serverSchema> & {
  /** Resolved direct URL for migrations (non-pooled). */
  migrationDatabaseUrl: string;
  /** R2 / S3 credentials (supports legacy .env names). */
  s3AccessKeyId: string | undefined;
  s3SecretAccessKey: string | undefined;
  s3Endpoint: string | undefined;
  storageBucketPublic: string;
  storageBucketPrivate: string;
  betterAuthUrl: string;
};

function formatEnvErrors(error: z.ZodError): string {
  return error.issues
    .map((i) => `  - ${i.path.join(".")}: ${i.message}`)
    .join("\n");
}

function resolveStorage(env: z.infer<typeof serverSchema>) {
  const accountId = env.S3_ACCOUNT_ID ?? env.ACCOUNT_ID;
  const accessKey = env.S3_ACCESS_KEY_ID ?? env.ACCESS_KEY_ID;
  const secret = env.S3_SECRET_ACCESS_KEY ?? env.SECRET_ACCESS_KEY;
  const bucketFromLegacy = env.S3_BUCKET_NAME ?? env.BUCKET_NAME;
  const endpoint =
    env.S3_ENDPOINT ??
    (accountId
      ? `https://${accountId}.r2.cloudflarestorage.com`
      : undefined);
  const bucket = bucketFromLegacy;
  return {
    s3AccessKeyId: accessKey,
    s3SecretAccessKey: secret,
    s3Endpoint: endpoint,
    storageBucketPublic:
      env.STORAGE_BUCKET_PUBLIC || bucket || "barachiel-public",
    storageBucketPrivate:
      env.STORAGE_BUCKET_PRIVATE || bucket || "barachiel-private",
  };
}

export function getServerEnv(): ServerEnv {
  const parsed = serverSchema.safeParse(process.env);
  if (!parsed.success) {
    throw new Error(
      `Invalid server environment:\n${formatEnvErrors(parsed.error)}`,
    );
  }
  const storage = resolveStorage(parsed.data);
  const client = getClientEnv();
  const direct =
    parsed.data.DATABASE_URL_DIRECT ?? parsed.data.DATABASE_URL;
  return {
    ...parsed.data,
    ...storage,
    migrationDatabaseUrl: direct,
    betterAuthUrl:
      parsed.data.BETTER_AUTH_URL ?? client.NEXT_PUBLIC_APP_URL,
  };
}

export function getClientEnv() {
  const parsed = clientSchema.safeParse({
    NEXT_PUBLIC_APP_URL: process.env.NEXT_PUBLIC_APP_URL,
    NEXT_PUBLIC_MAP_TILE_URL: process.env.NEXT_PUBLIC_MAP_TILE_URL,
    NEXT_PUBLIC_MAP_TILE_ATTRIBUTION:
      process.env.NEXT_PUBLIC_MAP_TILE_ATTRIBUTION,
    NEXT_PUBLIC_MAP_MAX_ZOOM: process.env.NEXT_PUBLIC_MAP_MAX_ZOOM,
    NEXT_PUBLIC_MAP_DARK_FILTER: process.env.NEXT_PUBLIC_MAP_DARK_FILTER,
  });
  if (!parsed.success) {
    throw new Error(
      `Invalid client environment:\n${formatEnvErrors(parsed.error)}`,
    );
  }
  return parsed.data;
}