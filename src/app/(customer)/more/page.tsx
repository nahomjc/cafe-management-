import Link from "next/link";
import { Card, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default function MorePage() {
  return (
    <div className="flex flex-col gap-4 px-4 py-6 lg:grid lg:max-w-3xl lg:grid-cols-2 lg:gap-6 lg:px-0 lg:py-8">
      <h1 className="font-[family-name:var(--font-heading)] text-2xl font-bold">
        More
      </h1>
      <Card>
        <CardTitle>Staff</CardTitle>
        <p className="mt-2 text-sm text-text-muted">
          Admin login for owners, cashiers, and kitchen.
        </p>
        <Button asChild className="mt-3" variant="outline">
          <Link href="/login">Staff login</Link>
        </Button>
      </Card>
      <Card>
        <CardTitle>Barachiel Coffee</CardTitle>
        <p className="mt-2 text-sm text-text-muted">
          Good Food · Great Coffee · Better Moments
        </p>
      </Card>
    </div>
  );
}