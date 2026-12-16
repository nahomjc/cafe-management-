import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { LoginForm } from "@/features/auth/login-form";
import { getStaffSession } from "@/lib/auth/session";

function safeCallbackUrl(raw: string | undefined): string {
  if (!raw || !raw.startsWith("/") || raw.startsWith("//")) return "/admin";
  return raw;
}

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ callbackUrl?: string }>;
}) {
  const staff = await getStaffSession();
  const { callbackUrl } = await searchParams;
  if (staff) {
    redirect(safeCallbackUrl(callbackUrl));
  }

  const t = await getTranslations("brand");

  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-8 px-4 py-16">
      <div className="text-center">
        <h1 className="font-[family-name:var(--font-heading)] text-3xl font-bold">
          {t("name")}
        </h1>
        <p className="mt-2 text-text-muted">{t("tagline")}</p>
      </div>
      <Suspense fallback={null}>
        <LoginForm />
      </Suspense>
    </div>
  );
}