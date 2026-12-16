"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Sheet } from "@/components/ui/sheet";
import { createPartnerCourier } from "@/features/partners/actions";

const FORM_ID = "partner-courier-form";

export function CreatePartnerCourierDrawer({ className }: { className?: string }) {
  const [open, setOpen] = useState(false);
  const [formKey, setFormKey] = useState(0);
  const router = useRouter();

  function close() {
    setOpen(false);
    setFormKey((k) => k + 1);
  }

  return (
    <>
      <Button
        type="button"
        size="sm"
        className={className}
        onClick={() => setOpen(true)}
      >
        <Plus className="mr-2 size-4" aria-hidden />
        Add partner
      </Button>
      <Sheet
        open={open}
        onOpenChange={(next) => (next ? setOpen(true) : close())}
        title="Add partner courier"
        description="Third-party fleet used when cafe bikers are unavailable. New partners start inactive until you enable them."
        footer={
          <Button type="submit" form={FORM_ID} size="sm" variant="primary">
            Save
          </Button>
        }
      >
        <form
          id={FORM_ID}
          key={formKey}
          action={async (formData) => {
            try {
              await createPartnerCourier(formData);
              toast.success("Partner added");
              close();
              router.refresh();
            } catch {
              toast.error("Could not add partner");
            }
          }}
          className="flex flex-col gap-4"
        >
          <div>
            <label className="mb-1 block text-xs font-medium text-text-subtle">
              Company name
            </label>
            <Input name="name" placeholder="e.g. City Riders PLC" required className="h-10" />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-text-subtle">
              Commission %
            </label>
            <Input
              name="commissionPercent"
              placeholder="10"
              defaultValue="10"
              inputMode="decimal"
              className="h-10"
            />
          </div>
        </form>
      </Sheet>
    </>
  );
}