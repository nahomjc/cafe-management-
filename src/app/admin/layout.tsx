import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { BrandLockup } from "@/components/brand/brand-lockup";
import { AdminNav } from "@/components/app/admin-nav";
import { requireStaffSession } from "@/lib/auth/session";
import { Bike } from "lucide-react";
import { NewOrderAlert } from "@/features/orders/new-order-alert";
import { AdminPresenceHeartbeat } from "@/features/admin/admin-presence-heartbeat";
import { TeamPresencePanel } from "@/features/admin/team-presence-panel";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const staff = await requireStaffSession();
  const t = await getTranslations("brand");

  return (
    <div className="flex h-dvh max-h-dvh w-full overflow-hidden bg-bg">
      <AdminPresenceHeartbeat />
      <aside className="hidden h-full max-h-dvh w-[272px] shrink-0 flex-col overflow-hidden border-r border-border bg-[#121214] lg:flex">
        <div className="shrink-0 border-b border-border p-5">
          <BrandLockup
            href="/admin"
            wordmarkVisibility="always"
            ariaLabel={`${t("name")} — admin dashboard`}
          />
          <p className="mt-3 text-[11px] uppercase tracking-wide text-text-subtle">
            Admin
          </p>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
          <AdminNav role={staff.role} />
        </div>
        {staff.role === "owner" || staff.role === "cashier" ? (
          <div className="max-h-[min(40vh,320px)] shrink-0 overflow-y-auto overscroll-contain">
            <TeamPresencePanel variant="sidebar" />
          </div>
        ) : null}
        <div className="mt-auto shrink-0 border-t border-border p-4">
          <Link
            href="/admin/profile"
            className="block rounded-[var(--radius-md)] p-1 transition hover:bg-surface-2"
          >
            <p className="truncate text-sm font-medium">{staff.name}</p>
            <p className="text-xs capitalize text-text-muted">{staff.role}</p>
            <p className="mt-1 text-[10px] text-accent">Edit profile photo</p>
          </Link>
          {staff.role === "rider" ? (
            <Link
              href="/rider"
              className="mt-2 flex items-center gap-2 rounded-[var(--radius-md)] border border-border/80 bg-surface-2/80 px-2 py-2 text-xs font-medium text-accent transition hover:bg-surface-2"
            >
              <Bike className="size-4 shrink-0" aria-hidden />
              My dashboard
            </Link>
          ) : null}
        </div>
      </aside>
      <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
        <header className="flex h-14 shrink-0 items-center border-b border-border bg-bg-elevated/80 px-4 backdrop-blur lg:hidden">
          <span className="font-semibold">{t("name")}</span>
        </header>
        <main className="min-h-0 flex-1 overflow-y-auto overscroll-contain bg-gradient-to-b from-bg to-[#0c0c0d] p-4 md:p-6 lg:p-8">
          {children}
        </main>
        {(staff.role === "owner" || staff.role === "cashier") && (
          <NewOrderAlert />
        )}
      </div>
    </div>
  );
}