import { CardTitle } from "@/components/ui/card";
import { SubmitButton } from "@/components/ui/submit-button";
import { togglePartnerActiveForm } from "@/features/partners/actions";

export function PartnerCourierRow({
  id,
  name,
  commissionPercent,
  isActive,
}: {
  id: string;
  name: string;
  commissionPercent: string;
  isActive: boolean;
}) {
  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <CardTitle>{name}</CardTitle>
        <form action={togglePartnerActiveForm}>
          <input type="hidden" name="partnerId" value={id} />
          <input type="hidden" name="isActive" value={isActive ? "false" : "true"} />
          <SubmitButton size="sm" variant="outline">
            {isActive ? "Deactivate" : "Activate"}
          </SubmitButton>
        </form>
      </div>
      <p className="text-sm text-text-muted">
        {isActive ? "Active" : "Inactive"} · commission {commissionPercent}%
      </p>
    </div>
  );
}