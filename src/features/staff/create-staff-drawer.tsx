"use client";

import { StaffInviteDrawer } from "@/features/staff/staff-invite-drawer";

export function CreateStaffDrawer({ className }: { className?: string }) {
  return (
    <StaffInviteDrawer
      className={className}
      triggerLabel="Invite staff"
      title="Invite staff member"
      description="One login for admin, kitchen, or rider app. Phone and a temporary password are created for them."
      successToast="Staff invited"
    />
  );
}