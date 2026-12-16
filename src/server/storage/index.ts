import "server-only";
import { getServerEnv } from "@/lib/env";
import { localStorageDriver } from "./local";
import { createR2Driver } from "./r2";
import type { StorageDriver } from "./types";

let driver: StorageDriver | null = null;

export function getStorage(): StorageDriver {
  if (driver) return driver;
  const { STORAGE_DRIVER } = getServerEnv();
  if (STORAGE_DRIVER === "r2") {
    driver = createR2Driver();
  } else {
    driver = localStorageDriver;
  }
  return driver;
}

export type { StorageDriver, StorageVisibility } from "./types";