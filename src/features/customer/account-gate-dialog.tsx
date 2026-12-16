"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { CustomerProfile } from "@/features/customer/use-customer-session";

export function AccountGateDialog({
  open,
  onOpenChange,
  onAuthenticated,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onAuthenticated: (customer: CustomerProfile) => void;
}) {
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const res = await fetch("/api/customer/auth", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        phone,
        password,
        name: name.trim() || undefined,
      }),
    });
    const j = await res.json();
    setLoading(false);
    if (!res.ok) {
      setError(j.error?.message ?? "Could not sign in");
      return;
    }
    const customer = j.data?.customer as CustomerProfile;
    if (!customer?.phone) {
      setError("Unexpected response");
      return;
    }
    onAuthenticated(customer);
    onOpenChange(false);
  }

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/70" />
        <Dialog.Content className="fixed left-1/2 top-1/2 z-50 w-[min(100%-2rem,24rem)] -translate-x-1/2 -translate-y-1/2 rounded-[var(--radius-lg)] border border-border bg-surface p-5 shadow-xl outline-none">
          <Dialog.Title className="font-[family-name:var(--font-heading)] text-lg font-semibold">
            Sign in to order
          </Dialog.Title>
          <Dialog.Description className="mt-1 text-sm text-text-muted">
            Use your phone number and password. New guests create an account in one step.
          </Dialog.Description>
          <form onSubmit={(e) => void submit(e)} className="mt-4 flex flex-col gap-3">
            <label className="text-sm">
              <span className="text-text-muted">Phone</span>
              <Input
                className="mt-1"
                inputMode="tel"
                autoComplete="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+2519…"
                required
              />
            </label>
            <label className="text-sm">
              <span className="text-text-muted">Password</span>
              <Input
                className="mt-1"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                minLength={6}
                required
              />
            </label>
            <label className="text-sm">
              <span className="text-text-muted">Name (first time only)</span>
              <Input
                className="mt-1"
                autoComplete="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Optional if you already have an account"
              />
            </label>
            {error ? (
              <p className="text-sm text-danger" role="alert">
                {error}
              </p>
            ) : null}
            <Button
              type="submit"
              size="lg"
              loading={loading}
              loadingSkeletonClassName="w-36"
            >
              Continue & place order
            </Button>
          </form>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}