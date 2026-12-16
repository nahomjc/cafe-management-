import { Coffee } from "lucide-react";
import { cn } from "@/lib/utils";

export function MenuItemThumb({
  name,
  imageUrl,
  className,
}: {
  name: string;
  imageUrl?: string | null;
  className?: string;
}) {
  if (imageUrl) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={imageUrl}
        alt={name}
        className={cn(
          "h-[72px] w-[72px] shrink-0 rounded-[var(--radius-md)] object-cover bg-surface-2",
          className,
        )}
        loading="lazy"
      />
    );
  }

  const hue = name.length % 3;
  const gradients = [
    "from-amber-900/80 via-amber-950 to-[#0f0f10]",
    "from-orange-900/60 via-stone-900 to-[#0f0f10]",
    "from-yellow-900/50 via-neutral-900 to-[#0f0f10]",
  ];
  return (
    <div
      className={cn(
        "relative flex h-[72px] w-[72px] shrink-0 overflow-hidden rounded-[var(--radius-md)] bg-surface-2",
        className,
      )}
    >
      <div
        className={cn(
          "absolute inset-0 bg-gradient-to-br",
          gradients[hue],
        )}
      />
      <Coffee className="relative m-auto h-7 w-7 text-accent/90" strokeWidth={1.5} />
    </div>
  );
}