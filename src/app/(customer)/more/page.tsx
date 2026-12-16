import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { Card, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { getStaffSession } from "@/lib/auth/session";

export default async function MorePage() {
  const staff = await getStaffSession();
  const t = await getTranslations("brand");

  return (
    <div className="flex w-full min-w-0 flex-col px-4 py-6 lg:px-0 lg:py-8">
      <header>
        <h1 className="font-[family-name:var(--font-heading)] text-2xl font-bold tracking-tight lg:text-3xl">
          More
        </h1>
        <p className="mt-1 text-sm text-text-muted">
          Staff tools, delivery tracking, and café info.
        </p>
      </header>

      <div className="mt-6 grid w-full gap-4 sm:grid-cols-2 lg:mt-8 lg:max-w-3xl lg:gap-5">
        <Card className="flex h-full flex-col border-border/80 bg-surface/80">
          <CardTitle>Staff</CardTitle>
          <p className="mt-2 flex-1 text-sm leading-relaxed text-text-muted">
            {staff
              ? "You’re signed in to the admin portal."
              : "Admin login for owners, cashiers, and kitchen."}
          </p>
          {staff ? (
            <div className="mt-4 flex flex-col gap-2">
              <p className="text-xs text-text-subtle">
                Signed in as{" "}
                <span className="font-medium text-text">{staff.name}</span>
                <span className="capitalize"> · {staff.role}</span>
              </p>
              <Button asChild className="w-full sm:w-auto">
                <Link href="/admin">Open admin dashboard</Link>
              </Button>
            </div>
          ) : (
            <Button asChild className="mt-4 w-full sm:w-auto" variant="outline">
              <Link href="/login?callbackUrl=/admin">Staff login</Link>
            </Button>
          )}
        </Card>

        <Card className="flex h-full flex-col border-border/80 bg-surface/80">
          <CardTitle>{t("name")}</CardTitle>
          <p className="mt-2 flex-1 text-sm leading-relaxed text-text-muted">
            {t("tagline")}
          </p>
          <Button asChild className="mt-4 w-full sm:w-auto" variant="ghost">
            <Link href="/menu">Browse menu</Link>
          </Button>
        </Card>
      </div>
    </div>
  );
}