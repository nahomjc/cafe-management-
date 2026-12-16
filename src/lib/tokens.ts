import { nanoid } from "nanoid";

export function createPublicOrderToken(): string {
  return nanoid(32);
}

export function createIdempotencyKey(): string {
  return nanoid(24);
}

export function createTraccarToken(): string {
  return nanoid(32);
}