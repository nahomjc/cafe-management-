"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  retryNotification,
  sendTestSms,
  sendTestStaffTelegram,
} from "@/features/notifications/actions";

export function SendTestPanel() {
  const [msg, setMsg] = useState("Barachiel test alert");
  const [phone, setPhone] = useState("+251900000099");
  const [pending, start] = useTransition();

  return (
    <div className="flex flex-col gap-2 rounded-[var(--radius-md)] border border-border p-3">
      <Input value={msg} onChange={(e) => setMsg(e.target.value)} />
      <Button
        type="button"
        loading={pending}
        onClick={() =>
          start(async () => {
            try {
              await sendTestStaffTelegram(msg);
              toast.success("Telegram test queued");
            } catch {
              toast.error("Could not send");
            }
          })
        }
      >
        Send staff Telegram test
      </Button>
      <Input value={phone} onChange={(e) => setPhone(e.target.value)} />
      <Button
        type="button"
        variant="outline"
        loading={pending}
        onClick={() =>
          start(async () => {
            try {
              await sendTestSms(phone, msg);
              toast.success("SMS test sent (console)");
            } catch {
              toast.error("Could not send SMS");
            }
          })
        }
      >
        Send SMS test
      </Button>
    </div>
  );
}

export function RetryButton({ id }: { id: string }) {
  const [pending, start] = useTransition();
  return (
    <Button
      size="sm"
      variant="ghost"
      loading={pending}
      onClick={() =>
        start(async () => {
          await retryNotification(id);
          toast.success("Retried");
        })
      }
    >
      Retry
    </Button>
  );
}