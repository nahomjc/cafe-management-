/**
 * Smoke-test Postgres, R2 storage, and Better Auth env (outside Next server-only).
 */
import "dotenv/config";
import { sql } from "drizzle-orm";
import {
  S3Client,
  PutObjectCommand,
  DeleteObjectCommand,
  GetObjectCommand,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { scriptDb } from "./lib/db";

function r2Client() {
  const accountId = process.env.S3_ACCOUNT_ID ?? process.env.ACCOUNT_ID;
  const endpoint =
    process.env.S3_ENDPOINT ??
    (accountId ? `https://${accountId}.r2.cloudflarestorage.com` : undefined);
  const accessKeyId =
    process.env.S3_ACCESS_KEY_ID ?? process.env.ACCESS_KEY_ID;
  const secretAccessKey =
    process.env.S3_SECRET_ACCESS_KEY ?? process.env.SECRET_ACCESS_KEY;
  if (!endpoint || !accessKeyId || !secretAccessKey) {
    throw new Error("R2 credentials missing");
  }
  return new S3Client({
    region: process.env.S3_REGION ?? "auto",
    endpoint,
    credentials: { accessKeyId, secretAccessKey },
  });
}

async function testDb() {
  const { sql: pg, db } = scriptDb();
  await db.execute(sql`select 1`);
  await pg.end();
  console.log("OK  Postgres");
}

async function testStorage() {
  const driver = process.env.STORAGE_DRIVER ?? "local";
  if (driver === "r2") {
    const bucket =
      process.env.STORAGE_BUCKET_PRIVATE ??
      process.env.BUCKET_NAME ??
      "barachiel-private";
    const client = r2Client();
    const key = `healthchecks/script-${Date.now()}.txt`;
    await client.send(
      new PutObjectCommand({
        Bucket: bucket,
        Key: key,
        Body: "ok",
        ContentType: "text/plain",
      }),
    );
    await getSignedUrl(
      client,
      new GetObjectCommand({ Bucket: bucket, Key: key }),
      { expiresIn: 30 },
    );
    await client.send(
      new DeleteObjectCommand({ Bucket: bucket, Key: key }),
    );
    console.log("OK  Storage (r2)");
    return;
  }
  console.log("OK  Storage (skipped — set STORAGE_DRIVER=r2 to test R2)");
}

async function testAuthEnv() {
  if (
    !process.env.BETTER_AUTH_SECRET ||
    process.env.BETTER_AUTH_SECRET.length < 32
  ) {
    throw new Error("BETTER_AUTH_SECRET missing or too short");
  }
  console.log("OK  Better Auth env");
}

async function main() {
  await testDb();
  await testStorage();
  await testAuthEnv();
}

main().catch((e) => {
  console.error("FAIL", e);
  process.exit(1);
});