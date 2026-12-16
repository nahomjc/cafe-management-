import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";
import { RingLoader } from "@/components/ui/ring-loader";

export const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 rounded-[var(--radius-md)] font-medium transition-[background,box-shadow,transform] duration-150 ease-out disabled:pointer-events-none disabled:opacity-50 [&_svg]:size-5",
  {
    variants: {
      variant: {
        primary:
          "bg-accent text-on-accent shadow-[0_6px_20px_rgba(245,158,11,0.25)] hover:bg-accent-hover active:bg-accent-press",
        outline:
          "border border-border-strong bg-transparent text-text hover:border-accent hover:text-accent",
        secondary: "bg-surface-2 text-text hover:bg-surface-3",
        ghost: "text-text-muted hover:bg-surface-2 hover:text-text",
        destructive:
          "bg-danger text-white hover:opacity-90",
      },
      size: {
        sm: "h-9 px-3 text-sm",
        md: "h-11 px-4 text-sm",
        lg: "h-[52px] px-6 text-base",
        pos: "h-16 px-8 text-lg",
        icon: "size-11",
      },
    },
    defaultVariants: { variant: "primary", size: "md" },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
  /** Shows a ring loader inside the button and disables the control. */
  loading?: boolean;
  /** @deprecated Loader is a ring; prop kept for call sites — applied to the loader wrapper. */
  loadingSkeletonClassName?: string;
}

export function Button({
  className,
  variant,
  size,
  asChild = false,
  loading = false,
  loadingSkeletonClassName,
  disabled,
  children,
  ...props
}: ButtonProps) {
  const Comp = asChild ? Slot : "button";
  const busy = loading && !asChild;
  const ringSize =
    size === "lg" || size === "pos"
      ? "lg"
      : size === "sm" || size === "icon"
        ? "sm"
        : "md";

  return (
    <Comp
      className={cn(buttonVariants({ variant, size }), className)}
      disabled={disabled || busy}
      aria-busy={busy || undefined}
      {...props}
    >
      {busy ? (
        <span
          className={cn(
            "relative inline-flex min-h-[1em] items-center justify-center",
            size === "icon" ? "min-w-[1em]" : "gap-2",
            loadingSkeletonClassName,
          )}
        >
          {children != null && children !== false ? (
            <span className="invisible inline-flex items-center gap-2">
              {children}
            </span>
          ) : null}
          <RingLoader
            size={ringSize}
            className={cn(
              children != null && children !== false ? "absolute" : undefined,
              "opacity-90",
              variant === "primary" && "text-on-accent",
              variant === "destructive" && "text-white",
            )}
          />
        </span>
      ) : (
        children
      )}
    </Comp>
  );
}