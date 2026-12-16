export type StorageVisibility = "public" | "private";

export interface StorageDriver {
  readonly name: string;
  put(
    key: string,
    body: Buffer | Uint8Array,
    opts: { contentType: string; visibility: StorageVisibility },
  ): Promise<void>;
  getSignedUrl(key: string, ttlSeconds: number): Promise<string>;
  publicUrl(key: string): string | null;
  delete(key: string): Promise<void>;
}