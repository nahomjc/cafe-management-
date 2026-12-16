import { requireRole } from "@/lib/auth/session";
import { Card, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { AdminPage, AdminTable, AdminTableCard } from "@/components/admin/admin-page";
import {
  AdminListMeta,
  AdminListToolbar,
  AdminPagination,
} from "@/components/admin/list-toolbar";
import { parseAdminListParams } from "@/lib/admin/list-params";
import { queryAdminNotifications } from "@/server/admin/queries/notifications";
import {
  RetryButton,
  SendTestPanel,
} from "@/features/notifications/send-test-panel";

export const dynamic = "force-dynamic";

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export default async function AdminNotificationsPage({ searchParams }: Props) {
  await requireRole(["owner"], "/admin/notifications");
  const params = parseAdminListParams(await searchParams, {
    defaultSort: "createdAt:desc",
    filterKeys: ["status", "channel"],
  });
  const { rows, total } = await queryAdminNotifications(params);

  return (
    <AdminPage
      title="Notifications"
      description="Outbound message log with server-side search and filters."
    >
      <Card>
        <CardTitle>Send test</CardTitle>
        <div className="mt-3">
          <SendTestPanel />
        </div>
      </Card>
      <AdminListToolbar
        basePath="/admin/notifications"
        params={params}
        searchPlaceholder="Recipient…"
        sortOptions={[{ value: "createdAt:desc", label: "Newest first" }]}
        filters={[
          {
            key: "status",
            label: "Status",
            options: [
              { value: "queued", label: "Queued" },
              { value: "sent", label: "Sent" },
              { value: "failed", label: "Failed" },
              { value: "skipped", label: "Skipped" },
            ],
          },
          {
            key: "channel",
            label: "Channel",
            options: [
              { value: "sms", label: "SMS" },
              { value: "telegram_staff", label: "Telegram staff" },
              { value: "telegram_rider", label: "Telegram rider" },
              { value: "in_app", label: "In app" },
            ],
          },
        ]}
      />
      <AdminListMeta total={total} params={params} />
      <AdminTableCard>
        <AdminTable>
          <thead className="bg-surface-2/80 text-xs uppercase text-text-subtle">
            <tr className="border-b border-border">
              <th className="px-4 py-3">Template</th>
              <th className="px-4 py-3">Recipient</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 w-24" />
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-4 py-6 text-text-muted">
                  No notifications match your filters.
                </td>
              </tr>
            ) : (
              rows.map((n) => (
                <tr key={n.id} className="border-b border-border/60">
                  <td className="px-4 py-3">
                    <p className="font-medium text-sm">{n.templateKey}</p>
                    <p className="text-xs text-text-muted">{n.channel}</p>
                    {n.lastError ? (
                      <p className="text-xs text-red-600">{n.lastError}</p>
                    ) : null}
                  </td>
                  <td className="px-4 py-3 text-sm text-text-muted">{n.recipient}</td>
                  <td className="px-4 py-3">
                    <Badge tone="muted">{n.status}</Badge>
                  </td>
                  <td className="px-4 py-3 text-right">
                    {n.status === "failed" ? <RetryButton id={n.id} /> : null}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </AdminTable>
      </AdminTableCard>
      <AdminPagination
        basePath="/admin/notifications"
        params={params}
        total={total}
      />
    </AdminPage>
  );
}