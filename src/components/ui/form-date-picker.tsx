"use client";

import { useState } from "react";
import { format, parseISO } from "date-fns";
import { CalendarIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";

export function FormDatePicker({
  name,
  defaultValue,
  required,
  className,
  placeholder = "Pick a date",
}: {
  name: string;
  defaultValue?: string;
  required?: boolean;
  className?: string;
  placeholder?: string;
}) {
  const [date, setDate] = useState<Date | undefined>(() => {
    if (!defaultValue) return undefined;
    try {
      return parseISO(defaultValue);
    } catch {
      return undefined;
    }
  });
  const [open, setOpen] = useState(false);
  const iso = date ? format(date, "yyyy-MM-dd") : "";

  return (
    <div className={className}>
      <input type="hidden" name={name} value={iso} required={required && !iso} />
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            type="button"
            variant="outline"
            className={cn(
              "h-11 w-full justify-start gap-2 border-border bg-bg px-3 font-normal",
              !date && "text-text-muted",
            )}
          >
            <CalendarIcon className="size-4 shrink-0 opacity-70" aria-hidden />
            {date ? format(date, "MMM d, yyyy") : placeholder}
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0" align="start">
          <Calendar
            mode="single"
            selected={date}
            onSelect={(d) => {
              setDate(d);
              if (d) setOpen(false);
            }}
          />
        </PopoverContent>
      </Popover>
    </div>
  );
}