import { Suspense } from "react";
import { MenuPageSkeleton } from "@/components/ui/loading-skeletons";

export default function MenuLayout({ children }: { children: React.ReactNode }) {
  return <Suspense fallback={<MenuPageSkeleton />}>{children}</Suspense>;
}