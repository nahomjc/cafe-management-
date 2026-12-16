import type { StaffRole } from "@/lib/auth/permissions";

export type StaffAdminRow = {
  id: string;
  name: string;
  username: string;
  role: StaffRole;
  isActive: boolean;
  avatarUrl: string | null;
  phone: string;
  telegramUserId: string;
};