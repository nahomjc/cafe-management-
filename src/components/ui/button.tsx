import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";
import { SkeletonButtonLabel } from "@/components/ui/loading-skeletons";

const buttonVariants = cva(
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
  /** Shows a skeleton label and disables the control (use with useTransition pending too). */
  loading?: boolean;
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
  return (
    <Comp
      className={cn(
        buttonVariants({ variant, size }),
        busy && "min-w-[5.5rem]",
        className,
      )}
      disabled={disabled || busy}
      aria-busy={busy || undefined}
      {...props}
    >
      {busy ? (
        <SkeletonButtonLabel
          className={cn(
            variant === "primary" ? "bg-on-accent/20" : "bg-surface-2/80",
            loadingSkeletonClassName,
          )}
        />
      ) : (
        children
      )}
    </Comp>
  );
}