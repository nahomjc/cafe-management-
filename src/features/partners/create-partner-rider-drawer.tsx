"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { UserPlus } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { ImageDropzone } from "@/components/ui/image-dropzone";
import { Input } from "@/components/ui/input";
import { Sheet } from "@/components/ui/sheet";
import { createPartnerRider } from "@/features/partners/actions";

const FORM_ID = "partner-rider-form";

export function CreatePartnerRiderDrawer({
  partnerId,
  partnerName,
}: {
  partnerId: string;
  partnerName: string;
}) {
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
        variant="outline"
        onClick={() => setOpen(true)}
      >
        <UserPlus className="mr-2 size-4" aria-hidden />
        Add rider
      </Button>
      <Sheet
        open={open}
        onOpenChange={(next) => (next ? setOpen(true) : close())}
        title="Add partner rider"
        description={`Rider under ${partnerName}. Photo helps staff recognize them at handoff.`}
        footer={
          <Button type="submit" form={FORM_ID} size="sm" variant="primary">
            Save
          </Button>
        }
      >
        <form
          id={FORM_ID}
          key={formKey}
          encType="multipart/form-data"
          action={async (formData) => {
            try {
              formData.set("partnerCourierId", partnerId);
              await createPartnerRider(formData);
              toast.success("Partner rider added");
              close();
              router.refresh();
            } catch {
              toast.error("Could not add rider");
            }
          }}
          className="flex flex-col gap-4"
        >
          <ImageDropzone name="avatar" hint="Rider photo" />
          <div>
            <label className="mb-1 block text-xs font-medium text-text-subtle">
              Full name
            </label>
            <Input name="name" placeholder="Partner rider name" required className="h-10" />
          </div>
        </form>
      </Sheet>
    </>
  );
}