"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PasswordInput } from "@/components/ui/password-input";
import { cn } from "@/lib/utils";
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
        <Dialog.Overlay className="fixed inset-0 z-[8000] bg-black/75 backdrop-blur-[2px]" />
        <Dialog.Content
          className={cn(
            "fixed z-[8001] flex max-h-[min(92dvh,640px)] w-full flex-col outline-none",
            "inset-x-0 bottom-0 rounded-t-[var(--radius-xl)] border border-border bg-surface p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] shadow-[0_-24px_64px_rgba(0,0,0,0.55)]",
            "sm:inset-x-auto sm:bottom-auto sm:left-1/2 sm:top-1/2 sm:max-w-sm sm:-translate-x-1/2 sm:-translate-y-1/2 sm:rounded-[var(--radius-lg)] sm:pb-5 sm:shadow-xl",
          )}
        >
          <Dialog.Title className="font-[family-name:var(--font-heading)] text-lg font-semibold">
            Sign in to order
          </Dialog.Title>
          <Dialog.Description className="mt-1 text-sm text-text-muted">
            Use your phone number and password. New guests create an account in one step.
          </Dialog.Description>
          <form
            onSubmit={(e) => void submit(e)}
            className="mt-4 flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto"
          >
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