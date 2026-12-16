"use client";

import { toast } from "sonner";
import { ImageDropzone } from "@/components/ui/image-dropzone";
import { SubmitButton } from "@/components/ui/submit-button";
import { UserAvatar } from "@/components/profile/user-avatar";
import { uploadStaffAvatar } from "@/features/staff/actions";

export function StaffAvatarForm({
  userId,
  name,
  avatarUrl,
}: {
  userId: string;
  name: string;
  avatarUrl: string | null;
}) {
  return (
    <form
      action={async (formData) => {
        try {
          await uploadStaffAvatar(formData);
          toast.success("Staff photo saved");
        } catch (e) {
          const msg = e instanceof Error ? e.message : "FAILED";
          if (msg === "INVALID_IMAGE_TYPE") toast.error("Invalid image type");
          else if (msg === "IMAGE_TOO_LARGE") toast.error("Image too large");
          else toast.error("Upload failed");
        }
      }}
      encType="multipart/form-data"
      className="flex max-w-xs flex-col gap-2"
    >
      <input type="hidden" name="userId" value={userId} />
      <div className="flex items-center gap-3">
        <UserAvatar name={name} imageUrl={avatarUrl} size="md" />
        <div className="min-w-0 flex-1">
          <ImageDropzone name="avatar" hint="New photo" />
        </div>
      </div>
      <SubmitButton size="sm" variant="outline" className="w-fit">
        Save photo
      </SubmitButton>
    </form>
  );
}