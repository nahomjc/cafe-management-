import { redirect } from "next/navigation";

type Props = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

/** Short link for printed QR codes (`/scan` → in-café menu). */
export default async function ScanRedirectPage({ searchParams }: Props) {
  const sp = await searchParams;
  const q = new URLSearchParams();
  const table = sp.table ?? sp.t;
  if (typeof table === "string" && table.trim()) {
    q.set("table", table.trim());
  }
  const suffix = q.toString() ? `?${q.toString()}` : "";
  redirect(`/m${suffix}`);
}