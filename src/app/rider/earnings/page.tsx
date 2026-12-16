import { CustomerHeader } from "@/components/customer/customer-header";

export default function RiderEarningsPage() {
  return (
    <div className="flex flex-col">
      <CustomerHeader title="Earnings" backHref="/rider" />
      <p className="px-4 py-6 text-text-muted">
        Today&apos;s earnings and payout history will appear here.
      </p>
    </div>
  );
}