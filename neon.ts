import { defineConfig } from "@neon/config/v1";

/** Postgres only — staff auth is self-managed Better Auth (not Neon Auth). */
export default defineConfig({
  branch: (branch) => ({
    protected: branch.name === "production",
  }),
});