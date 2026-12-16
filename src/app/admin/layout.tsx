import Link from "next/link";
import { Coffee } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { AdminNav } from "@/components/app/admin-nav";
import { requireStaffSession } from "@/lib/auth/session";
import { NewOrderAlert } from "@/features/orders/new-order-alert";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const staff = await requireStaffSession();
  const t = await getTranslations("brand");

  return (
    <div className="flex min-h-dvh bg-bg">
      <aside className="hidden w-[272px] shrink-0 flex-col border-r border-border bg-[#121214] lg:flex">
        <div className="border-b border-border p-5">
          <Link href="/admin" className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-[var(--radius-md)] bg-accent text-on-accent">
              <Coffee className="h-5 w-5" />
            </span>
            <span>
              <p className="font-[family-name:var(--font-heading)] text-base font-bold leading-tight">
                {t("name")}
              </p>
              <p className="text-[11px] uppercase tracking-wide text-text-subtle">
                Admin
              </p>
            </span>
          </Link>
        </div>
        <AdminNav role={staff.role} />
        <div className="mt-auto border-t border-border p-4">
          <p className="truncate text-sm font-medium">{staff.name}</p>
          <p className="text-xs capitalize text-text-muted">{staff.role}</p>
        </div>
      </aside>
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-14 items-center border-b border-border bg-bg-elevated/80 px-4 backdrop-blur lg:hidden">
          <span className="font-semibold">{t("name")}</span>
        </header>
        <main className="flex-1 bg-gradient-to-b from-bg to-[#0c0c0d] p-4 md:p-6 lg:p-8">
          {children}
        </main>
        {(staff.role === "owner" || staff.role === "cashier") && (
          <NewOrderAlert />
        )}
      </div>
    </div>
  );
}