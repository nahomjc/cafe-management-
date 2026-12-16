"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import { formatETB } from "@/lib/money";
import { Card, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CustomerHeader } from "@/components/customer/customer-header";
import { Button } from "@/components/ui/button";
import { RefreshCw, Wallet } from "lucide-react";

type WalletPayload = {
  riderName: string;
  commissionPercent: number;
  wallet: {
    pendingSantim: number;
    pendingDeliveries: number;
    todaySantim: number;
    paidOutSantim: number;
  };
  trips: {
    deliveryId: string;
    orderNumber: number;
    deliveredAt: string | null;
    deliveryFeeSantim: number;
    riderEarningSantim: number;
    commissionPercent: number;
    paymentMethod: string;
    payoutStatus: string;
    handoffProofUrl: string | null;
    paymentProofUrl: string | null;
  }[];
  payouts: {
    id: string;
    amountSantim: number;
    deliveriesCount: number;
    status: string;
    paidAt: string | null;
  }[];
};

export function RiderWalletScreen() {
  const [data, setData] = useState<WalletPayload | null>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(() => {
    setLoading(true);
    fetch("/api/rider/wallet")
      .then((r) => r.json())
      .then((j) => {
        if (j.data) setData(j.data as WalletPayload);
      })
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <div className="flex flex-col gap-4 pb-24">
      <CustomerHeader
        title="Wallet"
        backHref="/rider"
        right={
          <Button
            type="button"
            size="icon"
            variant="ghost"
            className="h-9 w-9"
            onClick={load}
            aria-label="Refresh wallet"
          >
            <RefreshCw className="h-4 w-4" />
          </Button>
        }
      />

      <div className="flex flex-col gap-4 px-4">
        {loading && !data ? (
          <p className="text-sm text-text-muted">Loading wallet…</p>
        ) : null}
        {data ? (
          <>
            <Card className="border-accent/25 bg-gradient-to-br from-surface to-surface-2 p-5">
              <div className="flex items-start gap-3">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-accent-soft">
                  <Wallet className="h-5 w-5 text-accent" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-semibold uppercase tracking-wider text-text-subtle">
                    Pending payout
                  </p>
                  <p className="mt-1 text-3xl font-bold tabular-nums text-accent">
                    {formatETB(data.wallet.pendingSantim)}
                  </p>
                  <p className="mt-1 text-xs text-text-muted">
                    {data.wallet.pendingDeliveries} delivered trip
                    {data.wallet.pendingDeliveries === 1 ? "" : "s"} · Your share{" "}
                    <span className="font-semibold text-text">
                      {data.commissionPercent}%
                    </span>{" "}
                    of delivery fee
                  </p>
                </div>
              </div>
              <div className="mt-4 grid grid-cols-2 gap-3 border-t border-border/60 pt-4 text-sm">
                <div>
                  <p className="text-[10px] uppercase text-text-subtle">Today</p>
                  <p className="font-semibold tabular-nums">
                    {formatETB(data.wallet.todaySantim)}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] uppercase text-text-subtle">
                    Paid out
                  </p>
                  <p className="font-semibold tabular-nums">
                    {formatETB(data.wallet.paidOutSantim)}
                  </p>
                </div>
              </div>
            </Card>

            <section>
              <h2 className="mb-2 font-semibold">Recent deliveries</h2>
              <ul className="flex flex-col gap-3">
                {data.trips.map((t) => (
                  <li key={t.deliveryId}>
                    <Card className="p-3">
                      <div className="flex items-start justify-between gap-2">
                        <p className="font-medium">Order #{t.orderNumber}</p>
                        <Badge
                          tone={t.payoutStatus === "pending" ? "preparing" : "muted"}
                        >
                          {t.payoutStatus === "pending" ? "In wallet" : "Batched"}
                        </Badge>
                      </div>
                      <p className="mt-1 text-sm text-text-muted">
                        Earned {formatETB(t.riderEarningSantim)} ·{" "}
                        {t.commissionPercent}% of{" "}
                        {formatETB(t.deliveryFeeSantim)} fee · {t.paymentMethod}
                      </p>
                      <div className="mt-3 grid grid-cols-2 gap-2">
                        <ProofThumb label="Order photo" url={t.handoffProofUrl} />
                        <ProofThumb
                          label="Payment proof"
                          url={t.paymentProofUrl}
                          optional={t.paymentMethod === "cash"}
                        />
                      </div>
                    </Card>
                  </li>
                ))}
              </ul>
            </section>

            {data.payouts.length > 0 ? (
              <section>
                <h2 className="mb-2 font-semibold">Payout history</h2>
                <ul className="flex flex-col gap-2">
                  {data.payouts.map((p) => (
                    <li
                      key={p.id}
                      className="flex items-center justify-between rounded-[var(--radius-md)] border border-border bg-surface px-3 py-2 text-sm"
                    >
                      <span>
                        {formatETB(p.amountSantim)} · {p.deliveriesCount} trips
                      </span>
                      <Badge tone={p.status === "paid" ? "success" : "preparing"}>
                        {p.status}
                      </Badge>
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}
          </>
        ) : null}
      </div>
    </div>
  );
}

function ProofThumb({
  label,
  url,
  optional,
}: {
  label: string;
  url: string | null;
  optional?: boolean;
}) {
  return (
    <div className="overflow-hidden rounded-[var(--radius-md)] border border-border/70 bg-surface-2">
      <p className="border-b border-border/50 px-2 py-1 text-[10px] font-medium text-text-subtle">
        {label}
      </p>
      {url ? (
        <div className="relative aspect-[4/3] w-full">
          <Image
            src={url}
            alt={label}
            fill
            className="object-cover"
            sizes="160px"
            unoptimized
          />
        </div>
      ) : (
        <p className="px-2 py-4 text-center text-[10px] text-text-muted">
          {optional ? "Cash — no screenshot" : "Not uploaded"}
        </p>
      )}
    </div>
  );
}