"use client";

import { toast } from "sonner";
import { ImageDropzone } from "@/components/ui/image-dropzone";
import { Input } from "@/components/ui/input";
import { SubmitButton } from "@/components/ui/submit-button";
import { createCafeRider } from "@/features/riders/admin-actions";

export function CreateCafeRiderForm({
  layout = "card",
  onSuccess,
}: {
  layout?: "card" | "drawer";
  onSuccess?: () => void;
}) {
  const inDrawer = layout === "drawer";

  return (
    <form
      action={async (formData) => {
        try {
          await createCafeRider(formData);
          toast.success("Cafe biker added");
          onSuccess?.();
        } catch (e) {
          const msg = e instanceof Error ? e.message : "FAILED";
          if (msg === "INVALID_IMAGE_TYPE") toast.error("Use JPEG, PNG, or WebP");
          else if (msg === "IMAGE_TOO_LARGE") toast.error("Image too large (max 5 MB)");
          else toast.error("Could not add rider");
        }
      }}
      encType="multipart/form-data"
      className={
        inDrawer ? "flex flex-col gap-5" : "rounded-[var(--radius-lg)] border border-border bg-surface/60 p-4"
      }
    >
      {!inDrawer ? (
        <>
          <p className="text-sm font-semibold">Add cafe biker</p>
          <p className="mt-0.5 text-xs text-text-muted">
            Photo helps staff recognize riders at the counter.
          </p>
        </>
      ) : null}
      <div
        className={
          inDrawer
            ? "flex flex-col gap-4"
            : "mt-4 grid gap-4 lg:grid-cols-[minmax(0,200px)_1fr_auto] lg:items-end"
        }
      >
        <ImageDropzone name="avatar" hint="Rider photo" />
        <div>
          <label className="mb-1 block text-xs font-medium text-text-subtle">
            Full name
          </label>
          <Input name="name" placeholder="e.g. Samuel T." required className="h-10" />
        </div>
        {inDrawer ? (
          <SubmitButton className="w-full sm:w-auto">Add biker</SubmitButton>
        ) : (
          <SubmitButton className="lg:mb-0.5">Add biker</SubmitButton>
        )}
      </div>
    </form>
  );
}