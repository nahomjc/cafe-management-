"use client";

import { useEffect } from "react";

const HEARTBEAT_MS = 45_000;

/** Keeps `users.last_seen_at` fresh while a staff tab is open (admin / kitchen). */
export function AdminPresenceHeartbeat() {
  useEffect(() => {
    function ping() {
      if (typeof document !== "undefined" && document.visibilityState === "hidden") {
        return;
      }
      void fetch("/api/admin/presence/heartbeat", { method: "POST" }).catch(
        () => undefined,
      );
    }

    ping();
    const interval = window.setInterval(ping, HEARTBEAT_MS);
    window.addEventListener("focus", ping);
    document.addEventListener("visibilitychange", ping);

    return () => {
      window.clearInterval(interval);
      window.removeEventListener("focus", ping);
      document.removeEventListener("visibilitychange", ping);
    };
  }, []);

  return null;
}