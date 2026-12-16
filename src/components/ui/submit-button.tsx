"use client";

import { useFormStatus } from "react-dom";
import { Button, type ButtonProps } from "@/components/ui/button";

/** Submit control that reflects pending state from the parent `<form action={...}>`. */
export function SubmitButton({
  loading: _manualLoading,
  ...props
}: ButtonProps) {
  const { pending } = useFormStatus();
  return <Button type="submit" loading={pending} {...props} />;
}