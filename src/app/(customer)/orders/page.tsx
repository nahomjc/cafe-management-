"use client";

import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { formatETB } from "@/lib/money";
import { Card, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PasswordInput } from "@/components/ui/password-input";
import { AccountGateDialog } from "@/features/customer/account-gate-dialog";
import { useCustomerSession } from "@/features/customer/use-customer-session";
import { CustomerHeader } from "@/components/customer/customer-header";
import { CardSkeleton } from "@/components/ui/loading-skeletons";
import {
  getOrderTokensServerSnapshot,
  getOrderTokensSnapshot,
  parseOrderTokens,
  subscribeOrderTokens,
} from "@/lib/customer-order-tokens";

type OrderRow = {
  orderNumber: number;
  status: string;
  type: string;
  totalSantim: number;
  publicToken: string;
  createdAt: string;
};

export default function OrdersPage() {
  const { customer, loading, refresh, setCustomer } = useCustomerSession();
  const [accountOpen, setAccountOpen] = useState(false);
  const [orders, setOrders] = useState<OrderRow[]>([]);
  const tokensRaw = useSyncExternalStore(
    subscribeOrderTokens,
    getOrderTokensSnapshot,
    getOrderTokensServerSnapshot,
  );
  const localTokens = useMemo(() => parseOrderTokens(tokensRaw), [tokensRaw]);
  const [phoneLookup, setPhoneLookup] = useState("");
  const [passwordLookup, setPasswordLookup] = useState("");
  const [signingIn, setSigningIn] = useState(false);

  useEffect(() => {
    if (!customer) return;
    let active = true;
    fetch("/api/customer/orders")
      .then((r) => r.json())
      .then((j) => {
        if (!active) return;
        const list = (j.data?.orders ?? []) as OrderRow[];
        setOrders(list);
      })
      .catch(() => {
        if (active) setOrders([]);
      });
    return () => {
      active = false;
    };
  }, [customer]);

  async function signInInline(e: React.FormEvent) {
    e.preventDefault();
    setSigningIn(true);
    const res = await fetch("/api/customer/auth", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ phone: phoneLookup, password: passwordLookup }),
    });
    const j = await res.json();
    if (res.ok && j.data?.customer) {
      setCustomer(j.data.customer);
      void refresh();
    }
    setSigningIn(false);
  }

  return (
    <div className="flex min-h-[calc(100dvh-5rem)] flex-col">
      <CustomerHeader title="Your orders" backHref="/" />
      <div className="flex flex-col gap-4 px-4 py-4">
      <p className="text-sm text-text-muted">
        Sign in with your phone to see every order on any device. This device also
        keeps recent tracking links.
      </p>

      {loading ? (
        <CardSkeleton lines={1} />
      ) : customer ? (
        <Card className="border-accent/30 bg-accent-soft/20">
          <p className="text-sm">
            Signed in as <span className="font-semibold">{customer.name}</span> ·{" "}
            {customer.phone}
          </p>
          <Button
            variant="ghost"
            size="sm"
            className="mt-2"
            onClick={() =>
              void fetch("/api/customer/logout", { method: "POST" }).then(() => {
                setCustomer(null);
                setOrders([]);
                void refresh();
              })
            }
          >
            Sign out
          </Button>
        </Card>
      ) : (
        <Card>
          <CardTitle>Sign in</CardTitle>
          <form onSubmit={(e) => void signInInline(e)} className="mt-3 flex flex-col gap-2">
            <Input
              placeholder="Phone"
              value={phoneLookup}
              onChange={(e) => setPhoneLookup(e.target.value)}
              required
            />
            <Input
              type="password"
              placeholder="Password"
              value={passwordLookup}
              onChange={(e) => setPasswordLookup(e.target.value)}
              required
            />
            <Button type="submit" loading={signingIn}>
              Sign in
            </Button>
            <Button type="button" variant="outline" onClick={() => setAccountOpen(true)}>
              Create account
            </Button>
          </form>
        </Card>
      )}

      {customer && orders.length > 0 ? (
        <div className="flex flex-col gap-3">
          {orders.map((o) => (
            <Card key={o.publicToken}>
              <div className="flex items-start justify-between gap-2">
                <CardTitle>Order #{o.orderNumber}</CardTitle>
                <span className="text-sm capitalize text-text-muted">{o.status}</span>
              </div>
              <p className="mt-1 text-sm text-text-muted">
                {o.type.replace("_", " ")} · {formatETB(o.totalSantim)}
              </p>
              <Button asChild className="mt-3" variant="outline" size="sm">
                <Link href={`/track/${o.publicToken}`}>Track order</Link>
              </Button>
            </Card>
          ))}
        </div>
      ) : null}

      {localTokens.length > 0 ? (
        <>
          <h2 className="text-sm font-semibold text-text-muted">On this device</h2>
          {localTokens.map((t) => (
            <Card key={t}>
              <Button asChild variant="outline" size="sm">
                <Link href={`/track/${t}`}>Open tracking link</Link>
              </Button>
            </Card>
          ))}
        </>
      ) : null}

      <AccountGateDialog
        open={accountOpen}
        onOpenChange={setAccountOpen}
        onAuthenticated={(c) => {
          setCustomer(c);
          void refresh();
        }}
      />
      </div>
    </div>
  );
}