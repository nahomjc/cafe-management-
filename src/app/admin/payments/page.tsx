import { requireRole } from "@/lib/auth/session";
import { getProofSignedUrl } from "@/server/services/payments";
import { formatETB } from "@/lib/money";
import { Card, CardTitle } from "@/components/ui/card";
import { AdminPage } from "@/components/admin/admin-page";
import {
  AdminListMeta,
  AdminListToolbar,
  AdminPagination,
} from "@/components/admin/list-toolbar";
import { parseAdminListParams } from "@/lib/admin/list-params";
import { queryAdminPendingPayments } from "@/server/admin/queries/payments";
import { TransferReviewButtons } from "@/features/payments/transfer-review-buttons";

export const dynamic = "force-dynamic";

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export default async function AdminPaymentsPage({ searchParams }: Props) {
  await requireRole(["owner", "cashier"], "/admin/payments");
  const params = parseAdminListParams(await searchParams, {
    defaultSort: "proofUploadedAt:desc",
    filterKeys: ["method"],
  });
  const { rows, total } = await queryAdminPendingPayments(params);

  const withUrls = await Promise.all(
    rows.map(async (r) => ({
      ...r,
      proofUrl: r.payment.proofPhotoKey
        ? await getProofSignedUrl(r.payment.proofPhotoKey)
        : null,
    })),
  );

  return (
    <AdminPage
      title="Unverified transfers"
      description="Review Telebirr and CBE proofs. Search and paging run on the server."
    >
      <AdminListToolbar
        basePath="/admin/payments"
        params={params}
        searchPlaceholder="Customer or order #…"
        sortOptions={[
          { value: "proofUploadedAt:desc", label: "Latest proof" },
          { value: "orderNumber:desc", label: "Order # high → low" },
        ]}
        filters={[
          {
            key: "method",
            label: "Method",
            options: [
              { value: "telebirr", label: "Telebirr" },
              { value: "cbe", label: "CBE" },
            ],
          },
        ]}
      />
      <AdminListMeta total={total} params={params} />
      {withUrls.length === 0 ? (
        <p className="text-text-muted">No transfers waiting for review.</p>
      ) : (
        <div className="flex flex-col gap-4">
          {withUrls.map(({ payment, order, proofUrl }) => (
            <Card key={payment.id} className="flex flex-col gap-3">
              <CardTitle>
                Order #{order.orderNumber} · {payment.method}
              </CardTitle>
              <p className="text-sm">
                {formatETB(order.totalSantim)} · {order.customerName ?? "Customer"}
              </p>
              {proofUrl ? (
                <a
                  href={proofUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="text-sm text-accent underline"
                >
                  View proof
                </a>
              ) : (
                <p className="text-sm text-danger">No proof on file</p>
              )}
              <TransferReviewButtons orderId={order.id} />
            </Card>
          ))}
        </div>
      )}
      <AdminPagination basePath="/admin/payments" params={params} total={total} />
    </AdminPage>
  );
}