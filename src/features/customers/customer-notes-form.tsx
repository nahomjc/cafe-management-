"use client";

import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { SubmitButton } from "@/components/ui/submit-button";
import { updateCustomerNotes } from "@/features/customers/admin-actions";

export function CustomerNotesForm({
  customerId,
  defaultNotes,
}: {
  customerId: string;
  defaultNotes: string;
}) {
  const router = useRouter();

  return (
    <form
      action={async (formData) => {
        formData.set("customerId", customerId);
        try {
          await updateCustomerNotes(formData);
          toast.success("Notes saved");
          router.refresh();
        } catch {
          toast.error("Could not save notes");
        }
      }}
      className="flex flex-col gap-2 sm:flex-row sm:items-end"
    >
      <div className="min-w-0 flex-1">
        <label className="mb-1 block text-xs font-medium text-text-subtle">
          Internal notes
        </label>
        <Input name="notes" defaultValue={defaultNotes} placeholder="Staff-only notes" />
      </div>
      <SubmitButton size="sm" variant="outline" className="shrink-0">
        Save notes
      </SubmitButton>
    </form>
  );
}