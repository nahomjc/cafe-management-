"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet } from "@/components/ui/sheet";
import { CreateCafeRiderForm } from "@/features/riders/create-cafe-rider-form";

export function CreateCafeRiderDrawer({ className }: { className?: string }) {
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
        Add biker
      </Button>
      <Sheet
        open={open}
        onOpenChange={(next) => (next ? setOpen(true) : close())}
        title="Add cafe biker"
        description="Creates a cafe fleet rider. Add a photo so staff can recognize them at the counter."
        footer={
          <Button type="submit" form="create-cafe-rider-form" size="sm" variant="primary">
            Save
          </Button>
        }
      >
        <CreateCafeRiderForm
          key={formKey}
          layout="drawer"
          formId="create-cafe-rider-form"
          onSuccess={() => {
            close();
            router.refresh();
          }}
        />
      </Sheet>
    </>
  );
}