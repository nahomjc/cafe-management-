"use client";

import { StaffInviteDrawer } from "@/features/staff/staff-invite-drawer";

export function InviteCafeBikerDrawer({ className }: { className?: string }) {
  return (
    <StaffInviteDrawer
      className={className}
      variant="outline"
      fixedRole="rider"
      triggerLabel="Invite cafe biker"
      title="Invite cafe biker"
      description="Creates staff login + linked fleet rider. They use My dashboard after sign-in at /login."
      successToast="Cafe biker invited"
    />
  );
}