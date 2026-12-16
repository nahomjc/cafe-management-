import { cn } from "@/lib/utils";

export function Input({
  className,
  ...props
}: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      className={cn(
        "flex h-11 w-full rounded-[var(--radius-md)] border border-border-strong bg-surface-2 px-3 text-sm text-text placeholder:text-text-subtle",
        "aria-invalid:border-danger",
        className,
      )}
      {...props}
    />
  );
}