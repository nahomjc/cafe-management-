import type { Metadata } from "next";
import { Suspense } from "react";
import { PortalMenuPage } from "@/features/portal/portal-menu-page";
import { MenuPageSkeleton } from "@/components/ui/loading-skeletons";

export const metadata: Metadata = {
  title: "Table menu · Barachiel Coffee",
  description: "Scan the QR code to browse the menu and order from your table.",
};

export default function PortalMenuRoute() {
  return (
    <Suspense fallback={<MenuPageSkeleton />}>
      <PortalMenuPage />
    </Suspense>
  );
}