import Link from "next/link";
import { cn } from "@/lib/utils";
import {
  buildListQueryString,
  type AdminListParams,
} from "@/lib/admin/list-params";

export type RidersAdminTab = "riders" | "partners" | "payouts" | "proofs";

const TABS: { id: RidersAdminTab; label: string }[] = [
  { id: "riders", label: "Fleet" },
  { id: "partners", label: "Partner couriers" },
  { id: "payouts", label: "Payouts" },
  { id: "proofs", label: "Delivery proofs" },
];

export function ridersAdminTabHref(
  tab: RidersAdminTab,
  listParams: AdminListParams,
) {
  if (tab === "riders") {
    return `/admin/riders${buildListQueryString(listParams, { page: 1 }, { tab: "riders" })}`;
  }
  return `/admin/riders?tab=${tab}`;
}

export function RidersAdminTabs({
  active,
  listParams,
}: {
  active: RidersAdminTab;
  listParams: AdminListParams;
}) {
  return (
    <div
      className="flex gap-1 overflow-x-auto border-b border-border pb-px [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      role="tablist"
      aria-label="Riders admin sections"
    >
      {TABS.map((t) => {
        const selected = active === t.id;
        return (
          <Link
            key={t.id}
            href={ridersAdminTabHref(t.id, listParams)}
            role="tab"
            aria-selected={selected}
            className={cn(
              "shrink-0 rounded-t-[var(--radius-md)] px-4 py-2.5 text-sm font-medium transition-colors",
              selected
                ? "border border-b-0 border-border bg-surface text-text"
                : "text-text-muted hover:bg-surface-2/60 hover:text-text",
            )}
          >
            {t.label}
          </Link>
        );
      })}
    </div>
  );
}