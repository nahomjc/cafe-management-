import Image from "next/image";
import { formatETB } from "@/lib/money";
import { AdminTable, AdminTableCard } from "@/components/admin/admin-page";

export type RiderProofRow = {
  deliveryId: string;
  orderNumber: number;
  riderName: string;
  deliveredAt: string | null;
  deliveryFeeSantim: number;
  riderEarningSantim: number;
  commissionPercent: number | null;
  paymentMethod: string;
  handoffProofUrl: string | null;
  paymentProofUrl: string | null;
};

export function RiderDeliveryProofsPanel({ rows }: { rows: RiderProofRow[] }) {
  return (
    <div className="mt-6 flex flex-col gap-4">
      <div className="mb-4">
        <h2 className="font-[family-name:var(--font-heading)] text-lg font-semibold tracking-tight">
          Rider delivery proofs
        </h2>
        <p className="mt-1 text-sm text-text-muted">
          Order handoff photos and payment screenshots — verify transfers and
          commission % before paying out.
        </p>
      </div>
      <AdminTableCard>
        <AdminTable>
          <thead className="bg-surface-2/80 text-xs uppercase tracking-wide text-text-subtle">
            <tr className="border-b border-border">
              <th className="px-4 py-3 text-left">Order</th>
              <th className="px-4 py-3 text-left">Rider &amp; cut</th>
              <th className="px-4 py-3 text-left">Order photo</th>
              <th className="px-4 py-3 text-left">Payment</th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-4 py-10 text-center text-text-muted">
                  No completed deliveries yet.
                </td>
              </tr>
            ) : (
              rows.map((r) => (
                <tr key={r.deliveryId} className="border-b border-border/60 align-top">
                  <td className="px-4 py-4">
                    <p className="font-medium">#{r.orderNumber}</p>
                    <p className="mt-0.5 text-xs text-text-muted">
                      {r.deliveredAt
                        ? new Date(r.deliveredAt).toLocaleString()
                        : "—"}
                    </p>
                    <p className="mt-1 text-xs capitalize text-text-subtle">
                      {r.paymentMethod}
                    </p>
                  </td>
                  <td className="px-4 py-4 text-sm">
                    <p className="font-medium">{r.riderName}</p>
                    <p className="mt-1 text-text-muted">
                      Earned {formatETB(r.riderEarningSantim)}
                      {r.commissionPercent != null ? (
                        <> · {r.commissionPercent}% of fee</>
                      ) : null}
                    </p>
                    <p className="text-xs text-text-subtle">
                      Fee {formatETB(r.deliveryFeeSantim)}
                    </p>
                  </td>
                  <td className="px-4 py-4">
                    <ProofCell url={r.handoffProofUrl} label="Order" />
                  </td>
                  <td className="px-4 py-4">
                    <ProofCell
                      url={r.paymentProofUrl}
                      label="Payment"
                      optional={r.paymentMethod === "cash"}
                    />
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </AdminTable>
      </AdminTableCard>
    </div>
  );
}

function ProofCell({
  url,
  label,
  optional,
}: {
  url: string | null;
  label: string;
  optional?: boolean;
}) {
  if (!url) {
    return (
      <span className="text-xs text-text-muted">
        {optional ? "Cash" : `${label} missing`}
      </span>
    );
  }
  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className="block w-[min(100%,140px)] overflow-hidden rounded-[var(--radius-md)] border border-border"
    >
      <h3 className="sr-only">{label} proof</h3>
      <div className="relative aspect-[4/3] w-full">
        <Image
          src={url}
          alt={`${label} proof`}
          fill
          className="object-cover"
          sizes="140px"
          unoptimized
        />
      </div>
    </a>
  );
}