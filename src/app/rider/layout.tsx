import { redirect } from "next/navigation";
import { getRiderSession } from "@/lib/auth/rider-session";
import { RiderTabBar } from "@/components/app/rider-tab-bar";
import { MobileAppShell } from "@/components/mobile/mobile-app-shell";

export default async function RiderLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const session = await getRiderSession();
  if (!session) {
    redirect("/login?callbackUrl=/rider");
  }
  return (
    <MobileAppShell>
      {children}
      <RiderTabBar />
    </MobileAppShell>
  );
}