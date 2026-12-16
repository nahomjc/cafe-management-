import { redirect } from "next/navigation";
import { getRiderSession } from "@/lib/auth/rider-session";
import { getStaffSession } from "@/lib/auth/session";
import { staffHomePath } from "@/lib/auth/permissions";
import { RiderTabBar } from "@/components/app/rider-tab-bar";
import { MobileAppShell } from "@/components/mobile/mobile-app-shell";

export default async function RiderLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const session = await getRiderSession();
  if (!session) {
    const staff = await getStaffSession();
    if (staff) {
      if (staff.role !== "rider") {
        redirect(staffHomePath(staff.role));
      }
      redirect("/login?callbackUrl=/rider&error=rider_profile");
    }
    redirect("/login?callbackUrl=/rider");
  }
  return (
    <MobileAppShell>
      {children}
      <RiderTabBar />
    </MobileAppShell>
  );
}