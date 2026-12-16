"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ImagePlus, Trash2, Upload } from "lucide-react";
import { cn } from "@/lib/utils";

const DEFAULT_ACCEPT = "image/jpeg,image/png,image/webp,image/gif";

function isAccepted(file: File, accept: string) {
  const parts = accept.split(",").map((s) => s.trim());
  return parts.some((part) => {
    if (part.endsWith("/*")) {
      return file.type.startsWith(part.slice(0, -1));
    }
    return file.type === part;
  });
}

export function ImageDropzone({
  name = "image",
  removeFieldName = "removeImage",
  accept = DEFAULT_ACCEPT,
  maxBytes = 5 * 1024 * 1024,
  existingImageUrl,
  hint = "JPEG, PNG, or WebP · max 5 MB",
  onReject,
}: {
  name?: string;
  /** Hidden form field sent when the saved photo should be deleted on the server. */
  removeFieldName?: string;
  accept?: string;
  maxBytes?: number;
  existingImageUrl?: string | null;
  hint?: string;
  onReject?: (reason: "type" | "size") => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragOver, setDragOver] = useState(false);
  const [pickedPreview, setPickedPreview] = useState<string | null>(null);
  const [fileLabel, setFileLabel] = useState<string | null>(null);
  /** User chose to drop the already-saved image (cleared on save via hidden field). */
  const [savedImageRemoved, setSavedImageRemoved] = useState(false);

  const showSaved =
    Boolean(existingImageUrl) && !savedImageRemoved && !pickedPreview;
  const displayUrl =
    pickedPreview ?? (savedImageRemoved ? null : (existingImageUrl ?? null));

  useEffect(() => {
    setSavedImageRemoved(false);
    setPickedPreview(null);
    setFileLabel(null);
    if (inputRef.current) inputRef.current.value = "";
  }, [existingImageUrl]);

  useEffect(() => {
    return () => {
      if (pickedPreview?.startsWith("blob:")) {
        URL.revokeObjectURL(pickedPreview);
      }
    };
  }, [pickedPreview]);

  const clearFileInput = () => {
    const input = inputRef.current;
    if (input) input.value = "";
  };

  const assignFile = useCallback(
    (file: File) => {
      if (!isAccepted(file, accept)) {
        onReject?.("type");
        return;
      }
      if (file.size > maxBytes) {
        onReject?.("size");
        return;
      }
      const dt = new DataTransfer();
      dt.items.add(file);
      const input = inputRef.current;
      if (input) input.files = dt.files;
      setPickedPreview((prev) => {
        if (prev?.startsWith("blob:")) URL.revokeObjectURL(prev);
        return URL.createObjectURL(file);
      });
      setFileLabel(file.name);
    },
    [accept, maxBytes, onReject],
  );

  function removePhoto(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    if (pickedPreview) {
      clearFileInput();
      setPickedPreview((prev) => {
        if (prev?.startsWith("blob:")) URL.revokeObjectURL(prev);
        return null;
      });
      setFileLabel(null);
      return;
    }
    if (existingImageUrl && !savedImageRemoved) {
      setSavedImageRemoved(true);
      clearFileInput();
    }
  }

  function onDrop(e: React.DragEvent) {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file) assignFile(file);
  }

  const requestRemoveOnSave =
    Boolean(existingImageUrl) && savedImageRemoved && !pickedPreview;

  return (
    <div className="mt-2 space-y-2">
      {requestRemoveOnSave ? (
        <input type="hidden" name={removeFieldName} value="true" />
      ) : null}
      <input
        ref={inputRef}
        type="file"
        name={name}
        accept={accept}
        className="sr-only"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) assignFile(file);
        }}
      />
      <div className="relative">
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          onDragEnter={(e) => {
            e.preventDefault();
            setDragOver(true);
          }}
          onDragOver={(e) => {
            e.preventDefault();
            setDragOver(true);
          }}
          onDragLeave={(e) => {
            e.preventDefault();
            if (e.currentTarget.contains(e.relatedTarget as Node)) return;
            setDragOver(false);
          }}
          onDrop={onDrop}
          className={cn(
            "relative flex min-h-[11rem] w-full flex-col items-center justify-center gap-2 overflow-hidden rounded-[var(--radius-lg)] border-2 border-dashed px-4 py-6 text-center transition-colors",
            dragOver
              ? "border-accent bg-accent-soft/40"
              : "border-border bg-surface-2/50 hover:border-text-subtle hover:bg-surface-2",
          )}
        >
          {displayUrl ? (
            <>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={displayUrl}
                alt=""
                className="absolute inset-0 h-full w-full object-cover opacity-90"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-bg/90 via-bg/40 to-bg/20" />
            </>
          ) : (
            <div className="flex flex-col items-center gap-2 py-2">
              <span className="flex h-12 w-12 items-center justify-center rounded-full bg-surface-3 text-text-muted">
                <Upload className="h-6 w-6" strokeWidth={1.75} />
              </span>
              <p className="text-sm font-medium text-text">Drop photo here</p>
              <p className="text-xs text-text-muted">or click to browse</p>
            </div>
          )}

          {displayUrl ? (
            <div className="relative z-10 flex w-full flex-col items-center gap-2 py-16">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-bg/80 px-3 py-1.5 text-xs font-medium text-text backdrop-blur-sm">
                <ImagePlus className="h-3.5 w-3.5 text-accent" />
                {dragOver ? "Release to upload" : "Drop or click to replace"}
              </span>
              {fileLabel ? (
                <span className="max-w-full truncate px-2 text-xs text-text-muted">
                  {fileLabel}
                </span>
              ) : showSaved ? (
                <span className="text-xs text-text-muted">Current menu photo</span>
              ) : null}
            </div>
          ) : null}
        </button>

        {displayUrl ? (
          <button
            type="button"
            onClick={removePhoto}
            className="absolute right-2 top-2 z-20 flex h-9 w-9 items-center justify-center rounded-full border border-border/80 bg-bg/90 text-text-muted shadow-md backdrop-blur-sm transition-colors hover:border-danger/50 hover:bg-danger/10 hover:text-danger"
            aria-label="Remove photo"
            title="Remove photo"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        ) : null}
      </div>

      {savedImageRemoved && !pickedPreview ? (
        <p className="text-xs text-accent">
          Photo will be removed when you save. Drop a new image or save to confirm.
        </p>
      ) : null}

      <p className="text-xs text-text-subtle">{hint}</p>
    </div>
  );
}