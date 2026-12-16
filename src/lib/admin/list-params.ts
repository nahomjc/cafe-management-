export const DEFAULT_PAGE_SIZE = 20;

export type AdminListParams = {
  q: string;
  page: number;
  pageSize: number;
  sort: string;
  filters: Record<string, string>;
};

export type SortOption = { value: string; label: string };

function one(sp: Record<string, string | string[] | undefined>, key: string): string {
  const v = sp[key];
  if (Array.isArray(v)) return v[0] ?? "";
  return v ?? "";
}

export function parseAdminListParams(
  sp: Record<string, string | string[] | undefined>,
  opts?: {
    defaultSort?: string;
    pageSize?: number;
    filterKeys?: string[];
  },
): AdminListParams {
  const pageSize = opts?.pageSize ?? DEFAULT_PAGE_SIZE;
  const pageRaw = Number(one(sp, "page"));
  const page = Number.isFinite(pageRaw) && pageRaw > 0 ? Math.floor(pageRaw) : 1;
  const filters: Record<string, string> = {};
  for (const key of opts?.filterKeys ?? []) {
    const v = one(sp, key);
    if (v) filters[key] = v;
  }
  return {
    q: one(sp, "q").trim(),
    page,
    pageSize,
    sort: one(sp, "sort") || opts?.defaultSort || "createdAt:desc",
    filters,
  };
}

export function listOffset(params: AdminListParams) {
  return (params.page - 1) * params.pageSize;
}

export function buildListQueryString(
  base: AdminListParams,
  patch: Partial<AdminListParams> & { page?: number },
  extras?: Record<string, string>,
): string {
  const next: AdminListParams = {
    ...base,
    ...patch,
    filters: { ...base.filters, ...patch.filters },
    page: patch.page ?? base.page,
  };
  const p = new URLSearchParams();
  if (extras) {
    for (const [k, v] of Object.entries(extras)) {
      if (v) p.set(k, v);
    }
  }
  if (next.q) p.set("q", next.q);
  if (next.page > 1) p.set("page", String(next.page));
  if (next.sort) p.set("sort", next.sort);
  for (const [k, v] of Object.entries(next.filters)) {
    if (v) p.set(k, v);
  }
  const s = p.toString();
  return s ? `?${s}` : "";
}

export function parseSort(
  sort: string,
  allowed: Record<string, readonly string[]>,
  fallback: { field: string; dir: "asc" | "desc" },
): { field: string; dir: "asc" | "desc" } {
  const [field, dirRaw] = sort.split(":");
  const dir = dirRaw === "asc" ? "asc" : dirRaw === "desc" ? "desc" : fallback.dir;
  const fields = allowed[field ?? ""];
  if (!field || !fields || !fields.includes(dir)) return fallback;
  return { field, dir };
}