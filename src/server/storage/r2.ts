import "server-only";
import {
  S3Client,
  PutObjectCommand,
  DeleteObjectCommand,
  GetObjectCommand,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { getServerEnv } from "@/lib/env";
import type { StorageDriver, StorageVisibility } from "./types";

function bucketFor(visibility: StorageVisibility, env: ReturnType<typeof getServerEnv>) {
  return visibility === "public"
    ? env.storageBucketPublic
    : env.storageBucketPrivate;
}

export function createR2Driver(): StorageDriver {
  const env = getServerEnv();
  if (!env.s3Endpoint || !env.s3AccessKeyId || !env.s3SecretAccessKey) {
    throw new Error("R2 storage is not fully configured (S3 endpoint/keys)");
  }

  const client = new S3Client({
    region: env.S3_REGION,
    endpoint: env.s3Endpoint,
    credentials: {
      accessKeyId: env.s3AccessKeyId,
      secretAccessKey: env.s3SecretAccessKey,
    },
  });

  return {
    name: "r2",
    async put(key, body, { contentType, visibility }) {
      await client.send(
        new PutObjectCommand({
          Bucket: bucketFor(visibility, env),
          Key: key,
          Body: body,
          ContentType: contentType,
        }),
      );
    },
    async getSignedUrl(key, ttlSeconds) {
      const cmd = new GetObjectCommand({
        Bucket: bucketFor("private", env),
        Key: key,
      });
      return getSignedUrl(client, cmd, { expiresIn: ttlSeconds });
    },
    publicUrl(key) {
      const base = env.STORAGE_PUBLIC_BASE_URL;
      if (!base) return null;
      return `${base.replace(/\/$/, "")}/${key}`;
    },
    async delete(key) {
      await Promise.all(
        (["public", "private"] as const).map((v) =>
          client.send(
            new DeleteObjectCommand({
              Bucket: bucketFor(v, env),
              Key: key,
            }),
          ),
        ),
      );
    },
  };
}