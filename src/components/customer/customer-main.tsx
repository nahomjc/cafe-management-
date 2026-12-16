import { CUSTOMER_DESKTOP_CONTENT } from "@/lib/customer-layout";
import { cn } from "@/lib/utils";

export function CustomerMain({
  children,
  className,
  narrow,
}: {
  children: React.ReactNode;
  className?: string;
  /** Checkout / track — centered narrow column on desktop. */
  narrow?: boolean;
}) {
  return (
    <main
      className={cn(
        "mx-auto w-full min-w-0 flex-1",
        narrow ? "lg:max-w-2xl lg:px-6" : cn(CUSTOMER_DESKTOP_CONTENT, "lg:px-8"),
        className,
      )}
    >
      {children}
    </main>
  );
}