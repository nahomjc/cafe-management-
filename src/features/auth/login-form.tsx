"use client";

import { useEffect, useState } from "react";
import { usernameFromStaffEmail } from "@/lib/auth/staff-email";
import { useRouter, useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { authClient } from "@/lib/auth-client";
import { staffEmailFromUsername } from "@/lib/auth/staff-email";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardTitle } from "@/components/ui/card";

export function LoginForm() {
  const t = useTranslations("auth");
  const tLogin = useTranslations("login");
  const router = useRouter();
  const search = useSearchParams();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    void authClient.getSession().then(({ data }) => {
      const email = data?.user?.email;
      if (!email || !usernameFromStaffEmail(email)) return;
      const next = search.get("callbackUrl") ?? "/admin";
      if (next.startsWith("/") && !next.startsWith("//")) {
        router.replace(next);
      } else {
        router.replace("/admin");
      }
    });
  }, [router, search]);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const email = staffEmailFromUsername(username);
    const res = await authClient.signIn.email({ email, password });
    setLoading(false);
    if (res.error) {
      setError(tLogin("error"));
      return;
    }
    const next = search.get("callbackUrl") ?? "/admin";
    router.push(next);
    router.refresh();
  }

  return (
    <Card className="mx-auto w-full max-w-md">
      <CardTitle>{t("staffOnly")}</CardTitle>
      <form onSubmit={onSubmit} className="mt-6 flex flex-col gap-4">
        <label className="flex flex-col gap-1 text-sm">
          <span className="text-text-muted">{t("username")}</span>
          <Input
            autoComplete="username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
          />
        </label>
        <label className="flex flex-col gap-1 text-sm">
          <span className="text-text-muted">{t("password")}</span>
          <Input
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </label>
        {error ? (
          <p className="text-sm text-danger" role="alert">
            {error}
          </p>
        ) : null}
        <Button type="submit" size="lg" loading={loading} loadingSkeletonClassName="w-20">
          {t("signIn")}
        </Button>
      </form>
    </Card>
  );
}