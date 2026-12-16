"use client";

import { useCallback, useEffect, useState } from "react";
import type { StaffRole } from "@/lib/auth/permissions";

export type ClientStaffSession = {
  userId: string;
  username: string;
  name: string;
  role: StaffRole;
  mustChangePassword: boolean;
};

export function useStaffSession() {
  const [staff, setStaff] = useState<ClientStaffSession | null>(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/staff/session", { cache: "no-store" });
      const j = await res.json();
      setStaff(j.data?.staff ?? null);
    } catch {
      setStaff(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  return { staff, loading, refresh };
}