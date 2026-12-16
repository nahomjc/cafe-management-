import { notFound } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";

export default function StyleguidePage() {
  if (process.env.NODE_ENV === "production") {
    notFound();
  }

  return (
    <div className="mx-auto max-w-4xl space-y-8 p-8">
      <h1 className="font-[family-name:var(--font-heading)] text-2xl font-bold">
        Dev styleguide
      </h1>
      <Card>
        <CardTitle>Buttons</CardTitle>
        <div className="mt-4 flex flex-wrap gap-3">
          <Button>Primary</Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="outline">Outline</Button>
          <Button variant="ghost">Ghost</Button>
          <Button variant="destructive">Destructive</Button>
        </div>
      </Card>
      <Card>
        <CardTitle>Badges</CardTitle>
        <div className="mt-4 flex flex-wrap gap-2">
          <Badge tone="new">New</Badge>
          <Badge tone="preparing">Preparing</Badge>
          <Badge tone="success">Completed</Badge>
          <Badge tone="danger">Rejected</Badge>
        </div>
      </Card>
      <Card>
        <CardTitle>Inputs</CardTitle>
        <Input className="mt-4" placeholder="Placeholder" />
      </Card>
      <Card>
        <CardTitle>Skeleton</CardTitle>
        <Skeleton className="mt-4 h-12 w-full" />
      </Card>
    </div>
  );
}