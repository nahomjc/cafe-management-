"use client";

import { useCallback, useEffect, useState } from "react";

export type CustomerProfile = {
  id: string;
  name: string;
  phone: string;
  avatarUrl?: string | null;
};

export function useCustomerSession() {
  const [customer, setCustomer] = useState<CustomerProfile | null>(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    const res = await fetch("/api/customer/session");
    const j = (await res.json()) as { data?: { customer: CustomerProfile | null } };
    setCustomer(j.data?.customer ?? null);
    setLoading(false);
  }, []);

  useEffect(() => {
    let active = true;
    void (async () => {
      const res = await fetch("/api/customer/session");
      const j = (await res.json()) as { data?: { customer: CustomerProfile | null } };
      if (active) {
        setCustomer(j.data?.customer ?? null);
        setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  return { customer, loading, refresh, setCustomer };
}