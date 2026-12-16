"use client";

import { useCallback, useEffect, useState } from "react";
import { AlertTriangle, Bike, RefreshCw, Users } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  formatLastSeenAgo,
  STAFF_ROLE_LABELS,
} from "@/lib/staff/online";
import type { TeamPresenceSnapshot } from "@/lib/team-presence-types";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

const POLL_MS = 20_000;

function PresenceDot({ online }: { online: boolean }) {
  return (
    <span className="relative flex h-2.5 w-2.5 shrink-0" aria-hidden>
      {online ? (
        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-success opacity-40" />
      ) : null}
      <span
        className={cn(
          "relative inline-flex h-2.5 w-2.5 rounded-full",
          online ? "bg-success" : "bg-text-subtle",
        )}
      />
    </span>
  );
}

function useTeamPresence() {
  const [data, setData] = useState<TeamPresenceSnapshot | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const refresh = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/presence", { cache: "no-store" });
      const j = await res.json();
      if (!res.ok) throw new Error("fetch failed");
      setData(j.data);
      setError(false);
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
    const id = window.setInterval(() => void refresh(), POLL_MS);
    return () => window.clearInterval(id);
  }, [refresh]);

  return { data, loading, error, refresh };
}

function StaffRow({
  name,
  role,
  online,
  lastSeenAt,
  compact,
}: {
  name: string;
  role: string;
  online: boolean;
  lastSeenAt: string | null;
  compact?: boolean;
}) {
  const seen = lastSeenAt ? new Date(lastSeenAt) : null;
  return (
    <li
      className={cn(
        "flex items-center gap-2.5",
        compact ? "py-1.5" : "py-2",
      )}
    >
      <PresenceDot online={online} />
      <div className="min-w-0 flex-1">
        <p className={cn("truncate font-medium", compact ? "text-xs" : "text-sm")}>
          {name}
        </p>
        <p className="text-[10px] capitalize text-text-subtle">
          {STAFF_ROLE_LABELS[role] ?? role}
        </p>
      </div>
      <span
        className={cn(
          "shrink-0 text-right text-[10px] font-medium",
          online ? "text-success" : "text-text-muted",
        )}
      >
        {online ? "Online" : formatLastSeenAgo(seen)}
      </span>
    </li>
  );
}

function RiderRow({
  name,
  type,
  presence,
  online,
  dispatchReady,
  lastSeenAt,
  compact,
}: {
  name: string;
  type: string;
  presence: string;
  online: boolean;
  dispatchReady: boolean;
  lastSeenAt: string | null;
  compact?: boolean;
}) {
  const seen = lastSeenAt ? new Date(lastSeenAt) : null;
  const status = dispatchReady
    ? "Ready"
    : presence === "on_delivery"
      ? "Delivering"
      : online
        ? "On app"
        : formatLastSeenAgo(seen);

  return (
    <li
      className={cn(
        "flex items-center gap-2.5",
        compact ? "py-1.5" : "py-2",
      )}
    >
      <PresenceDot online={dispatchReady || presence === "on_delivery"} />
      <div className="min-w-0 flex-1">
        <p className={cn("truncate font-medium", compact ? "text-xs" : "text-sm")}>
          {name}
        </p>
        <p className="text-[10px] capitalize text-text-subtle">
          {type === "partner" ? "Partner bike" : "Cafe bike"}
        </p>
      </div>
      <span
        className={cn(
          "shrink-0 text-right text-[10px] font-medium",
          dispatchReady ? "text-success" : "text-text-muted",
        )}
      >
        {status}
      </span>
    </li>
  );
}

export function TeamPresencePanel({
  variant = "dashboard",
}: {
  variant?: "dashboard" | "sidebar";
}) {
  const { data, loading, error, refresh } = useTeamPresence();
  const compact = variant === "sidebar";

  const allStaffOnline =
    data != null &&
    data.summary.staffTotal > 0 &&
    data.summary.staffOnline === data.summary.staffTotal;
  const anyRiderReady = (data?.summary.ridersOnline ?? 0) > 0;

  const body = loading ? (
    <p className="text-xs text-text-muted">Checking team…</p>
  ) : error || !data ? (
    <p className="text-xs text-danger">Could not load presence</p>
  ) : (
    <>
      {!allStaffOnline || !anyRiderReady ? (
        <div
          className={cn(
            "mb-3 flex gap-2 rounded-[var(--radius-md)] border border-[var(--warning)]/35 bg-[var(--warning)]/10 px-3 py-2 text-[11px] text-text-muted",
            compact && "mb-2 py-1.5",
          )}
        >
          <AlertTriangle
            className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--warning)]"
            aria-hidden
          />
          <span>
            {!allStaffOnline
              ? "Some staff tabs are offline — check power or internet (loadshedding)."
              : "No riders ready for delivery — confirm bikes are online."}
          </span>
        </div>
      ) : null}

      <div className={cn(compact ? "space-y-3" : "grid gap-6 md:grid-cols-2")}>
        <section>
          <p className="mb-1.5 flex items-center gap-2 text-[10px] font-semibold uppercase tracking-wider text-text-subtle">
            <Users className="h-3.5 w-3.5" />
            Staff · {data.summary.staffOnline}/{data.summary.staffTotal} online
          </p>
          <ul className="divide-y divide-border/50">
            {data.staff.map((s) => (
              <StaffRow key={s.id} {...s} compact={compact} />
            ))}
          </ul>
        </section>

        <section>
          <p className="mb-1.5 flex items-center gap-2 text-[10px] font-semibold uppercase tracking-wider text-text-subtle">
            <Bike className="h-3.5 w-3.5" />
            Riders · {data.summary.ridersOnline}/{data.summary.ridersTotal} ready
          </p>
          <ul className="divide-y divide-border/50">
            {data.riders.length === 0 ? (
              <li className="py-2 text-xs text-text-muted">No active riders</li>
            ) : (
              data.riders.map((r) => (
                <RiderRow key={r.id} {...r} compact={compact} />
              ))
            )}
          </ul>
        </section>
      </div>

      <p className="mt-2 text-[10px] text-text-subtle">
        Staff ping every ~{data.staffStaleMinutes} min · Riders{" "}
        {data.riderStaleMinutes} min
      </p>
    </>
  );

  if (variant === "sidebar") {
    return (
      <div className="border-t border-border px-4 py-3">
        <div className="mb-2 flex items-center justify-between gap-2">
          <p className="text-[10px] font-semibold uppercase tracking-wide text-text-subtle">
            Team online
          </p>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="h-7 w-7"
            onClick={() => void refresh()}
            aria-label="Refresh team presence"
          >
            <RefreshCw className="h-3.5 w-3.5" />
          </Button>
        </div>
        {body}
      </div>
    );
  }

  return (
    <Card className="border-border/80 bg-surface/80 p-4 md:p-5">
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="font-[family-name:var(--font-heading)] text-lg font-semibold">
            Team presence
          </h2>
          <p className="mt-1 text-sm text-text-muted">
            Who is online right now — useful during power or network outages.
          </p>
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="gap-2"
          onClick={() => void refresh()}
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Refresh
        </Button>
      </div>
      {body}
    </Card>
  );
}