"use client";

import type { ReactNode } from "react";
import { useState, useTransition } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { Plus } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { SubmitButton } from "@/components/ui/submit-button";
import { Input } from "@/components/ui/input";
import { ImageDropzone } from "@/components/ui/image-dropzone";
import { Badge } from "@/components/ui/badge";
import { Sheet } from "@/components/ui/sheet";
import { AdminPage, AdminTable, AdminTableCard } from "@/components/admin/admin-page";
import { RowActions } from "@/components/admin/row-actions";
import { ExampleBadge } from "@/components/ui/example-badge";
import { formatETB } from "@/lib/money";
import {
  addMenuCategory,
  addMenuItem,
  deleteMenuCategory,
  deleteMenuItemAction,
  saveMenuCategory,
  saveMenuItem,
} from "@/features/menu/admin-actions";

export type MenuCategoryRow = {
  id: string;
  nameEn: string;
  slug: string;
};

export type MenuItemRow = {
  id: string;
  categoryId: string;
  categoryName?: string;
  nameEn: string;
  priceSantim: number;
  isAvailable: boolean;
  isExample: boolean;
  imageKey: string | null;
  imageUrl: string | null;
};

type DrawerMode =
  | { kind: "closed" }
  | { kind: "category"; edit?: MenuCategoryRow }
  | { kind: "item"; edit?: MenuItemRow };

type MenuAdminTab = "categories" | "items";

const MENU_TABS: { id: MenuAdminTab; label: string }[] = [
  { id: "items", label: "Menu items" },
  { id: "categories", label: "Categories" },
];

function menuTabHref(tab: MenuAdminTab, itemsTabQuery: string) {
  if (tab === "categories") return "/admin/menu?tab=categories";
  return `/admin/menu?${itemsTabQuery}`;
}

export function MenuAdminPanel({
  categories,
  items,
  activeTab,
  itemsTabQuery,
  listChrome,
  listFooter,
}: {
  categories: MenuCategoryRow[];
  items: MenuItemRow[];
  activeTab: MenuAdminTab;
  /** Serialized search params for the items tab (includes `tab=items`). */
  itemsTabQuery: string;
  listChrome?: ReactNode;
  listFooter?: ReactNode;
}) {
  const [drawer, setDrawer] = useState<DrawerMode>({ kind: "closed" });
  const [, startTransition] = useTransition();

  function closeDrawer() {
    setDrawer({ kind: "closed" });
  }

  const tab = activeTab;

  return (
    <AdminPage
      title="Menu"
      description={
        tab === "categories"
          ? "Group items for the customer menu. Slugs appear in URLs."
          : "Items shown on the customer app. Use the drawer to add or edit."
      }
      actions={
        tab === "categories" ? (
          <Button
            size="sm"
            variant="outline"
            onClick={() => setDrawer({ kind: "category" })}
          >
            <Plus className="mr-2 h-4 w-4" />
            Add category
          </Button>
        ) : (
          <Button size="sm" onClick={() => setDrawer({ kind: "item" })}>
            <Plus className="mr-2 h-4 w-4" />
            Add menu item
          </Button>
        )
      }
    >
      <div
        className="flex gap-1 border-b border-border pb-px"
        role="tablist"
        aria-label="Menu admin sections"
      >
        {MENU_TABS.map((t) => {
          const selected = tab === t.id;
          return (
            <Link
              key={t.id}
              href={menuTabHref(t.id, itemsTabQuery)}
              role="tab"
              aria-selected={selected}
              className={cn(
                "rounded-t-[var(--radius-md)] px-4 py-2.5 text-sm font-medium transition-colors",
                selected
                  ? "border border-b-0 border-border bg-surface text-text"
                  : "text-text-muted hover:bg-surface-2/60 hover:text-text",
              )}
            >
              {t.label}
            </Link>
          );
        })}
      </div>

      {tab === "categories" ? (
        <AdminTableCard className="rounded-t-none border-t-0">
          <AdminTable>
            <thead className="text-xs uppercase tracking-wide text-text-subtle">
              <tr className="border-b border-border">
                <th className="px-4 py-3 font-medium">Name</th>
                <th className="px-4 py-3 font-medium">Slug</th>
                <th className="w-12 px-4 py-3" />
              </tr>
            </thead>
            <tbody>
              {categories.length === 0 ? (
                <tr>
                  <td colSpan={3} className="px-4 py-6 text-text-muted">
                    No categories yet.
                  </td>
                </tr>
              ) : (
                categories.map((cat) => (
                  <tr key={cat.id} className="border-b border-border/60 last:border-0">
                    <td className="px-4 py-3 font-medium">{cat.nameEn}</td>
                    <td className="px-4 py-3 text-text-muted">{cat.slug}</td>
                    <td className="px-4 py-3 text-right">
                      <RowActions
                        onEdit={() => setDrawer({ kind: "category", edit: cat })}
                        onDelete={() =>
                          startTransition(async () => {
                            const fd = new FormData();
                            fd.set("id", cat.id);
                            await deleteMenuCategory(fd);
                            toast.success("Category removed");
                          })
                        }
                      />
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </AdminTable>
        </AdminTableCard>
      ) : null}

      {tab === "items" ? (
        <>
          {listChrome}

          <AdminTableCard className="rounded-t-none border-t-0">
            <AdminTable>
          <thead className="text-xs uppercase tracking-wide text-text-subtle">
            <tr className="border-b border-border">
              <th className="w-14 px-4 py-3 font-medium" />
              <th className="px-4 py-3 font-medium">Item</th>
              <th className="px-4 py-3 font-medium">Category</th>
              <th className="px-4 py-3 font-medium">Price</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="w-12 px-4 py-3" />
            </tr>
          </thead>
          <tbody>
            {items.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-6 text-text-muted">
                  No menu items match your filters.
                </td>
              </tr>
            ) : (
              items.map((item) => (
                <tr key={item.id} className="border-b border-border/60 last:border-0">
                  <td className="px-4 py-3">
                    {item.imageUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={item.imageUrl}
                        alt=""
                        className="h-11 w-11 rounded-[var(--radius-md)] object-cover"
                      />
                    ) : (
                      <span className="flex h-11 w-11 items-center justify-center rounded-[var(--radius-md)] bg-surface-2 text-xs text-text-subtle">
                        —
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <span className="flex items-center gap-2 font-medium">
                      {item.nameEn}
                      {item.isExample ? <ExampleBadge /> : null}
                    </span>
                    <Link
                      href={`/admin/menu/${item.id}`}
                      className="text-xs text-accent hover:underline"
                    >
                      Recipe & options
                    </Link>
                  </td>
                  <td className="px-4 py-3 text-text-muted">
                    {item.categoryName ?? "—"}
                  </td>
                  <td className="px-4 py-3 text-text-muted">
                    {formatETB(item.priceSantim)}
                  </td>
                  <td className="px-4 py-3">
                    <Badge tone={item.isAvailable ? "new" : "muted"}>
                      {item.isAvailable ? "Available" : "86'd"}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <RowActions
                      onEdit={() => setDrawer({ kind: "item", edit: item })}
                      onDelete={() =>
                        startTransition(async () => {
                          const fd = new FormData();
                          fd.set("id", item.id);
                          await deleteMenuItemAction(fd);
                          toast.success("Item removed");
                        })
                      }
                    />
                  </td>
                </tr>
              ))
            )}
          </tbody>
            </AdminTable>
          </AdminTableCard>

          {listFooter}
        </>
      ) : null}

      <CategoryItemDrawer
        open={drawer.kind !== "closed"}
        mode={drawer}
        categories={categories}
        onClose={closeDrawer}
        onSaved={() => {
          closeDrawer();
          toast.success("Saved");
        }}
      />
    </AdminPage>
  );
}

function CategoryItemDrawer({
  open,
  mode,
  categories,
  onClose,
  onSaved,
}: {
  open: boolean;
  mode: DrawerMode;
  categories: MenuCategoryRow[];
  onClose: () => void;
  onSaved: () => void;
}) {
  const isCategory = mode.kind === "category";
  const isItem = mode.kind === "item";
  const editCat = isCategory ? mode.edit : undefined;
  const editItem = isItem ? mode.edit : undefined;

  const title = isCategory
    ? editCat
      ? "Edit category"
      : "Add category"
    : editItem
      ? "Edit menu item"
      : "Add menu item";

  return (
    <Sheet
      open={open}
      onOpenChange={(o) => !o && onClose()}
      title={title}
      description={
        isItem
          ? "Prices are in ETB. Customers see changes after a short cache refresh."
          : undefined
      }
    >
      {isCategory ? (
        <form
          className="flex flex-col gap-4"
          action={async (fd) => {
            if (editCat) {
              fd.set("id", editCat.id);
              await saveMenuCategory(fd);
            } else {
              await addMenuCategory(fd);
            }
            onSaved();
          }}
        >
          <label className="text-sm">
            <span className="text-text-muted">Name</span>
            <Input
              className="mt-1"
              name="nameEn"
              defaultValue={editCat?.nameEn}
              required
            />
          </label>
          <label className="text-sm">
            <span className="text-text-muted">Slug</span>
            <Input
              className="mt-1"
              name="slug"
              defaultValue={editCat?.slug}
              placeholder="auto from name"
            />
          </label>
          <SubmitButton>Save category</SubmitButton>
        </form>
      ) : null}

      {isItem ? (
        <form
          encType="multipart/form-data"
          className="flex flex-col gap-4"
          action={async (fd) => {
            try {
              if (editItem) {
                fd.set("id", editItem.id);
                const avail = fd.get("isAvailable");
                fd.set(
                  "isAvailable",
                  avail === "on" || avail === "true" ? "true" : "false",
                );
                await saveMenuItem(fd);
              } else {
                await addMenuItem(fd);
              }
              onSaved();
            } catch (e) {
              const msg = e instanceof Error ? e.message : "SAVE_FAILED";
              if (msg === "INVALID_IMAGE_TYPE") {
                toast.error("Use JPG, PNG, or WebP for the photo.");
              } else if (msg === "IMAGE_TOO_LARGE") {
                toast.error("Image must be 5 MB or smaller.");
              } else if (msg.includes("R2 storage")) {
                toast.error("Storage not configured — check R2 env vars.");
              } else {
                toast.error("Could not save item.");
              }
            }
          }}
        >
          <label className="text-sm">
            <span className="text-text-muted">Category</span>
            <select
              name="categoryId"
              defaultValue={editItem?.categoryId ?? categories[0]?.id}
              required
              className="mt-1 w-full rounded-[var(--radius-md)] border border-border bg-bg px-3 py-2 text-sm"
            >
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.nameEn}
                </option>
              ))}
            </select>
          </label>
          <label className="text-sm">
            <span className="text-text-muted">Item name</span>
            <Input
              className="mt-1"
              name="nameEn"
              defaultValue={editItem?.nameEn}
              required
            />
          </label>
          <label className="text-sm">
            <span className="text-text-muted">Price (ETB)</span>
            <Input
              className="mt-1"
              name="priceEtb"
              type="number"
              step="0.01"
              defaultValue={
                editItem ? (editItem.priceSantim / 100).toFixed(2) : undefined
              }
              required
            />
          </label>
          <div className="text-sm">
            <span className="text-text-muted">Photo (portal menu)</span>
            <ImageDropzone
              name="image"
              existingImageUrl={editItem?.imageUrl}
              hint="Uploaded to your public bucket (R2). Shown on the customer menu."
              onReject={(reason) => {
                if (reason === "type") {
                  toast.error("Use JPG, PNG, or WebP for the photo.");
                } else {
                  toast.error("Image must be 5 MB or smaller.");
                }
              }}
            />
          </div>
          {editItem ? (
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                name="isAvailable"
                defaultChecked={editItem.isAvailable}
              />
              Available for ordering
            </label>
          ) : null}
          <SubmitButton loadingSkeletonClassName="w-20">Save item</SubmitButton>
        </form>
      ) : null}
    </Sheet>
  );
}