import Image from "next/image";
import { cn } from "@/lib/utils";

function initials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return (parts[0]![0]! + parts[1]![0]!).toUpperCase();
  }
  return (parts[0]?.slice(0, 2) ?? "?").toUpperCase();
}

const SIZES = {
  sm: "h-8 w-8 text-[10px]",
  md: "h-10 w-10 text-xs",
  lg: "h-16 w-16 text-sm",
  xl: "h-24 w-24 text-lg",
} as const;

export function UserAvatar({
  name,
  imageUrl,
  size = "md",
  className,
}: {
  name: string;
  imageUrl?: string | null;
  size?: keyof typeof SIZES;
  className?: string;
}) {
  const dim = SIZES[size];
  if (imageUrl) {
    return (
      <span
        className={cn(
          "relative inline-flex shrink-0 overflow-hidden rounded-full border border-border/80 bg-surface-2",
          dim,
          className,
        )}
      >
        <Image
          src={imageUrl}
          alt=""
          fill
          className="object-cover"
          sizes="96px"
          unoptimized
        />
      </span>
    );
  }
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-full border border-border/80 bg-gradient-to-br from-surface-2 to-surface-3 font-semibold text-accent",
        dim,
        className,
      )}
      aria-hidden
    >
      {initials(name)}
    </span>
  );
}