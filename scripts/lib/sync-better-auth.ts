import { hashPassword } from "better-auth/crypto";
import { and, eq } from "drizzle-orm";
import { nanoid } from "nanoid";
import type { scriptDb } from "./db";
import { account, user } from "../../src/db/schema/auth-schema";

type Db = ReturnType<typeof scriptDb>["db"];

/** Keeps Better Auth `user` / `account` in sync with seed staff passwords (no HTTP). */
export async function syncBetterAuthStaff(
  db: Db,
  email: string,
  password: string,
  name: string,
) {
  const hashed = await hashPassword(password);
  const [existing] = await db
    .select({ id: user.id })
    .from(user)
    .where(eq(user.email, email))
    .limit(1);

  if (existing) {
    const [cred] = await db
      .select({ id: account.id })
      .from(account)
      .where(
        and(
          eq(account.userId, existing.id),
          eq(account.providerId, "credential"),
        ),
      )
      .limit(1);
    if (cred) {
      await db
        .update(account)
        .set({ password: hashed, updatedAt: new Date() })
        .where(eq(account.id, cred.id));
    } else {
      await db.insert(account).values({
        id: nanoid(),
        userId: existing.id,
        accountId: existing.id,
        providerId: "credential",
        password: hashed,
      });
    }
    await db
      .update(user)
      .set({ name, updatedAt: new Date() })
      .where(eq(user.id, existing.id));
    return;
  }

  const userId = nanoid();
  await db.insert(user).values({
    id: userId,
    name,
    email,
    emailVerified: false,
  });
  await db.insert(account).values({
    id: nanoid(),
    userId,
    accountId: userId,
    providerId: "credential",
    password: hashed,
  });
}