"use client";

import { useState } from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";

const EMPTY_VALUE = "__form_select_empty__";

export type FormSelectOption = { value: string; label: string };

export function FormSelect({
  name,
  options,
  defaultValue = "",
  placeholder = "Select…",
  allowEmpty,
  emptyLabel = "All",
  required,
  className,
  triggerClassName,
}: {
  name: string;
  options: FormSelectOption[];
  defaultValue?: string;
  placeholder?: string;
  allowEmpty?: boolean;
  emptyLabel?: string;
  required?: boolean;
  className?: string;
  triggerClassName?: string;
}) {
  const initial = defaultValue || (allowEmpty ? EMPTY_VALUE : options[0]?.value ?? "");
  const [value, setValue] = useState(initial);

  const submitted = value === EMPTY_VALUE ? "" : value;

  return (
    <div className={className}>
      <input
        type="hidden"
        name={name}
        value={submitted}
        required={required && !submitted}
      />
      <Select
        value={value}
        onValueChange={setValue}
        required={required && !allowEmpty}
      >
        <SelectTrigger className={triggerClassName}>
          <SelectValue placeholder={placeholder} />
        </SelectTrigger>
        <SelectContent>
          {allowEmpty ? (
            <SelectItem value={EMPTY_VALUE}>{emptyLabel}</SelectItem>
          ) : null}
          {options.map((o) => (
            <SelectItem key={o.value} value={o.value}>
              {o.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}

export function FormSelectField({
  label,
  className,
  ...props
}: React.ComponentProps<typeof FormSelect> & { label: string }) {
  return (
    <label className={cn("block text-sm", className)}>
      <span className="text-text-muted">{label}</span>
      <FormSelect className="mt-1" {...props} />
    </label>
  );
}