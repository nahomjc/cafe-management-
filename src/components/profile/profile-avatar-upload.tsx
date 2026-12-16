"use client";

import { useRef, useState } from "react";
import { Camera } from "lucide-react";
import { toast } from "sonner";
import { UserAvatar } from "@/components/profile/user-avatar";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function ProfileAvatarUpload({
  name,
  avatarUrl,
  uploadUrl,
  size = "xl",
  layout = "center",
  onUpdated,
  className,
}: {
  name: string;
  avatarUrl?: string | null;
  uploadUrl: string;
  size?: "lg" | "xl";
  layout?: "center" | "inline";
  onUpdated?: (url: string | null) => void;
  className?: string;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [url, setUrl] = useState(avatarUrl ?? null);
  const [uploading, setUploading] = useState(false);

  async function onPick(file: File) {
    setUploading(true);
    const fd = new FormData();
    fd.set("file", file);
    try {
      const res = await fetch(uploadUrl, { method: "POST", body: fd });
      const j = await res.json();
      if (!res.ok) {
        toast.error(j.error?.message ?? "Upload failed");
        return;
      }
      const next = (j.data?.avatarUrl as string | null) ?? null;
      setUrl(next);
      onUpdated?.(next);
      toast.success("Photo updated");
    } catch {
      toast.error("Upload failed");
    } finally {
      setUploading(false);
    }
  }

  const fileInput = (
    <input
      ref={inputRef}
      type="file"
      accept="image/jpeg,image/png,image/webp,image/gif"
      capture="user"
      className="hidden"
      onChange={(e) => {
        const f = e.target.files?.[0];
        if (f) void onPick(f);
        e.target.value = "";
      }}
    />
  );

  const avatarBlock = (
    <div className="relative shrink-0">
      <UserAvatar name={name} imageUrl={url} size={size} />
      <button
        type="button"
        disabled={uploading}
        onClick={() => inputRef.current?.click()}
        className="absolute -bottom-1 -right-1 flex h-9 w-9 items-center justify-center rounded-full border border-border bg-accent text-on-accent shadow-lg transition hover:brightness-110 disabled:opacity-60"
        aria-label="Change photo"
      >
        <Camera className="h-4 w-4" />
      </button>
    </div>
  );

  const actions = (
    <div
      className={cn(
        "w-full min-w-0",
        layout === "center"
          ? "flex flex-col items-stretch gap-2"
          : "flex flex-col gap-2 sm:flex-row sm:flex-wrap",
      )}
    >
      <Button
        type="button"
        variant="outline"
        size="sm"
        className={layout === "center" ? "w-full" : undefined}
        loading={uploading}
        onClick={() => inputRef.current?.click()}
      >
        {url ? "Change photo" : "Upload photo"}
      </Button>
      <p
        className={cn(
          "text-[11px] leading-relaxed text-text-subtle",
          layout === "center" ? "text-center" : "sm:max-w-md",
        )}
      >
        JPEG or PNG · max 5 MB · cropped to a square automatically
      </p>
    </div>
  );

  if (layout === "inline") {
    return (
      <div className={cn("flex flex-col gap-5 sm:flex-row sm:items-center", className)}>
        {fileInput}
        {avatarBlock}
        <div className="min-w-0 flex-1 space-y-3">{actions}</div>
      </div>
    );
  }

  return (
    <div className={cn("flex w-full min-w-0 flex-col items-center gap-3", className)}>
      {fileInput}
      {avatarBlock}
      {actions}
    </div>
  );
}