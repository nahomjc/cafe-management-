import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export function SettingsSectionHeader({
  icon: Icon,
  title,
  description,
}: {
  icon?: LucideIcon;
  title: string;
  description?: string;
}) {
  return (
    <div className="border-b border-border/60 px-5 py-4 md:px-6">
      <div className="flex items-start gap-3">
        {Icon ? (
          <span className="flex size-10 shrink-0 items-center justify-center rounded-[var(--radius-md)] bg-accent-soft text-accent">
            <Icon className="size-5" aria-hidden />
          </span>
        ) : null}
        <div className="min-w-0">
          <h2 className="font-[family-name:var(--font-heading)] text-base font-semibold tracking-tight">
            {title}
          </h2>
          {description ? (
            <p className="mt-1 text-sm text-text-muted">{description}</p>
          ) : null}
        </div>
      </div>
    </div>
  );
}

export function SettingsSectionBody({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={cn("flex flex-col gap-4 px-5 py-5 md:px-6", className)}>
      {children}
    </div>
  );
}

export function SettingsField({
  label,
  hint,
  htmlFor,
  children,
}: {
  label: string;
  hint?: string;
  htmlFor?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={htmlFor} className="text-sm font-medium text-text">
        {label}
      </label>
      {hint ? <p className="text-xs leading-relaxed text-text-muted">{hint}</p> : null}
      {children}
    </div>
  );
}

export function SettingsToggle({
  name,
  label,
  description,
  defaultChecked,
}: {
  name: string;
  label: string;
  description?: string;
  defaultChecked?: boolean;
}) {
  return (
    <label className="flex cursor-pointer items-center justify-between gap-4 rounded-[var(--radius-md)] border border-border/70 bg-surface-2/35 px-4 py-3.5 transition-colors hover:border-border-strong hover:bg-surface-2/60">
      <span className="min-w-0">
        <span className="block text-sm font-medium">{label}</span>
        {description ? (
          <span className="mt-0.5 block text-xs leading-relaxed text-text-muted">
            {description}
          </span>
        ) : null}
      </span>
      <span className="relative inline-flex h-7 w-12 shrink-0 items-center">
        <input
          type="checkbox"
          name={name}
          defaultChecked={defaultChecked}
          className="peer sr-only"
        />
        <span
          className={cn(
            "absolute inset-0 rounded-full bg-surface-3 transition-colors",
            "peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent-ring",
            "peer-checked:bg-accent",
          )}
          aria-hidden
        />
        <span
          className={cn(
            "absolute left-0.5 size-6 rounded-full bg-white shadow-sm transition-transform",
            "peer-checked:translate-x-5",
          )}
          aria-hidden
        />
      </span>
    </label>
  );
}