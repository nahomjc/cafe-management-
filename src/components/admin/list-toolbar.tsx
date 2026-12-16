import Link from "next/link";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import type { AdminListParams, SortOption } from "@/lib/admin/list-params";
import { buildListQueryString } from "@/lib/admin/list-params";

export type FilterDef = {
  key: string;
  label: string;
  options: { value: string; label: string }[];
};

export function AdminListToolbar({
  basePath,
  params,
  sortOptions,
  filters = [],
  searchPlaceholder = "Search…",
  queryExtras,
}: {
  basePath: string;
  params: AdminListParams;
  sortOptions: SortOption[];
  filters?: FilterDef[];
  searchPlaceholder?: string;
  queryExtras?: Record<string, string>;
}) {
  const clearHref =
    queryExtras && Object.keys(queryExtras).length > 0
      ? `${basePath}${buildListQueryString(params, { q: "", page: 1, filters: {} }, queryExtras)}`
      : basePath;
  return (
    <form
      method="get"
      action={basePath}
      className="flex flex-col gap-3 rounded-[var(--radius-lg)] border border-border bg-surface/80 p-4"
    >
      {queryExtras
        ? Object.entries(queryExtras).map(([k, v]) => (
            <input key={k} type="hidden" name={k} value={v} />
          ))
        : null}
      <div className="flex flex-wrap items-end gap-2">
        <label className="min-w-[200px] flex-1 text-sm">
          <span className="text-text-muted">Search</span>
          <Input
            className="mt-1"
            name="q"
            defaultValue={params.q}
            placeholder={searchPlaceholder}
          />
        </label>
        {filters.map((f) => (
          <label key={f.key} className="text-sm">
            <span className="text-text-muted">{f.label}</span>
            <select
              name={f.key}
              defaultValue={params.filters[f.key] ?? ""}
              className="mt-1 block rounded-[var(--radius-md)] border border-border bg-bg px-3 py-2 text-sm"
            >
              <option value="">All</option>
              {f.options.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </label>
        ))}
        <label className="text-sm">
          <span className="text-text-muted">Sort</span>
          <select
            name="sort"
            defaultValue={params.sort}
            className="mt-1 block rounded-[var(--radius-md)] border border-border bg-bg px-3 py-2 text-sm"
          >
            {sortOptions.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </label>
        <input type="hidden" name="page" value="1" />
        <Button type="submit" size="sm">
          Apply
        </Button>
        {params.q || Object.values(params.filters).some(Boolean) ? (
          <Button asChild type="button" size="sm" variant="ghost">
            <Link href={clearHref}>Clear</Link>
          </Button>
        ) : null}
      </div>
    </form>
  );
}

export function AdminListMeta({
  total,
  params,
}: {
  total: number;
  params: AdminListParams;
}) {
  const from = total === 0 ? 0 : (params.page - 1) * params.pageSize + 1;
  const to = Math.min(total, params.page * params.pageSize);
  return (
    <p className="text-sm text-text-muted">
      Showing {from}–{to} of {total}
      {params.q ? ` · search “${params.q}”` : ""}
    </p>
  );
}

export function AdminPagination({
  basePath,
  params,
  total,
  queryExtras,
}: {
  basePath: string;
  params: AdminListParams;
  total: number;
  queryExtras?: Record<string, string>;
}) {
  const pages = Math.max(1, Math.ceil(total / params.pageSize));
  if (pages <= 1) return null;
  const prev = params.page > 1 ? params.page - 1 : null;
  const next = params.page < pages ? params.page + 1 : null;
  return (
    <nav className="flex flex-wrap items-center justify-center gap-2 py-2">
      {prev ? (
        <Button asChild size="sm" variant="outline">
          <Link
            href={`${basePath}${buildListQueryString(params, { page: prev }, queryExtras)}`}
          >
            Previous
          </Link>
        </Button>
      ) : null}
      <span className="px-2 text-sm text-text-muted">
        Page {params.page} / {pages}
      </span>
      {next ? (
        <Button asChild size="sm" variant="outline">
          <Link
            href={`${basePath}${buildListQueryString(params, { page: next }, queryExtras)}`}
          >
            Next
          </Link>
        </Button>
      ) : null}
    </nav>
  );
}