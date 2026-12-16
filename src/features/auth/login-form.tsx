"use client";

import { useEffect, useState } from "react";
import { usernameFromStaffEmail } from "@/lib/auth/staff-email";
import { useRouter, useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { authClient } from "@/lib/auth-client";
import { staffEmailFromUsername } from "@/lib/auth/staff-email";
import { staffHomePath, type StaffRole } from "@/lib/auth/permissions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PasswordInput } from "@/components/ui/password-input";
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
  const [hint, setHint] = useState<string | null>(null);

  useEffect(() => {
    const err = search.get("error");
    if (err === "rider_profile") {
      setHint(
        "This account is a rider but has no fleet profile. Ask the owner to re-invite you from Admin → Riders.",
      );
    }
  }, [search]);

  useEffect(() => {
    void (async () => {
      const { data } = await authClient.getSession();
      const email = data?.user?.email;
      if (!email || !usernameFromStaffEmail(email)) return;
      const callback = search.get("callbackUrl");
      let dest = "/admin";
      if (callback?.startsWith("/") && !callback.startsWith("//")) {
        dest = callback;
      } else {
        const res = await fetch("/api/staff/session", { cache: "no-store" });
        const j = await res.json();
        const role = j.data?.staff?.role as StaffRole | undefined;
        if (role) dest = staffHomePath(role);
      }
      router.replace(dest);
    })();
  }, [router, search]);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setHint(null);
    let email = staffEmailFromUsername(username);
    const resolveRes = await fetch("/api/staff/resolve-login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ identifier: username }),
    });
    if (resolveRes.ok) {
      const j = (await resolveRes.json()) as { data?: { email?: string } };
      if (j.data?.email) email = j.data.email;
    }
    const res = await authClient.signIn.email({ email, password });
    setLoading(false);
    if (res.error) {
      const digits = username.replace(/\D/g, "");
      const looksLikePhone = digits.length >= 9 && /^[\d+\s\-()]+$/.test(username.trim());
      if (looksLikePhone) {
        setError(
          "Wrong phone or password — or use your @username from the invite (not phone).",
        );
      } else {
        setError(tLogin("error"));
      }
      return;
    }
    const callback = search.get("callbackUrl");
    let dest = "/admin";
    if (callback?.startsWith("/") && !callback.startsWith("//")) {
      dest = callback;
    } else {
      const res = await fetch("/api/staff/session", { cache: "no-store" });
      const j = await res.json();
      const role = j.data?.staff?.role as StaffRole | undefined;
      if (role) dest = staffHomePath(role);
    }
    router.push(dest);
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
            placeholder="e.g. samuel_rider"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
          />
          <p className="mt-1 text-[11px] text-text-subtle">
            Use the <span className="font-medium">username</span> from your invite (@name),
            or the phone number on your staff record.
          </p>
        </label>
        <label className="flex flex-col gap-1 text-sm">
          <span className="text-text-muted">{t("password")}</span>
          <PasswordInput
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </label>
        {hint ? (
          <p className="text-sm text-accent" role="status">
            {hint}
          </p>
        ) : null}
        {error ? (
          <p className="text-sm text-danger" role="alert">
            {error}
          </p>
        ) : null}
        <Button
          type="submit"
          size="lg"
          loading={loading}
          loadingSkeletonClassName="w-20"
        >
          {t("signIn")}
        </Button>
      </form>
    </Card>
  );
}
