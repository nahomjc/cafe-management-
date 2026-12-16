import { requireRole } from "@/lib/auth/session";
import { PosPanel } from "@/features/pos/pos-panel";

export default async function AdminPosPage() {
  await requireRole(["owner", "cashier"], "/admin/pos");

  return (
    <div className="flex flex-col gap-4">
      <h1 className="font-[family-name:var(--font-heading)] text-2xl font-bold">
        POS
      </h1>
      <PosPanel />
    </div>
  );
}