"use client";

import type { ReactNode } from "react";
import { useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { Plus } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FormSelectField } from "@/components/ui/form-select";
import { ImageDropzone } from "@/components/ui/image-dropzone";
import { Badge } from "@/components/ui/badge";
import { useConfirmDialog } from "@/components/ui/confirm-dialog";
import { Sheet } from "@/components/ui/sheet";
import {
  AdminViewToggle,
  useAdminViewMode,
} from "@/components/admin/admin-view-toggle";
import { AdminPage, AdminTable, AdminTableCard } from "@/components/admin/admin-page";
import { Card, CardTitle } from "@/components/ui/card";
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
  const { confirm, dialog: confirmDialog } = useConfirmDialog();
  const itemsView = useAdminViewMode();

  function confirmDeleteCategory(id: string, name: string, onDone: () => void) {
    confirm({
      title: `Delete category “${name}”?`,
      description: "Items in this category must be moved or deleted first.",
      onConfirm: async () => {
        const fd = new FormData();
        fd.set("id", id);
        await deleteMenuCategory(fd);
        onDone();
        toast.success("Category removed");
      },
    });
  }

  function confirmDeleteItem(id: string, name: string, onDone: () => void) {
    confirm({
      title: `Delete “${name}”?`,
      description: "This removes the item from the customer menu.",
      onConfirm: async () => {
        const fd = new FormData();
        fd.set("id", id);
        await deleteMenuItemAction(fd);
        onDone();
        toast.success("Item removed");
      },
    });
  }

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
          <>
            <AdminViewToggle basePath="/admin/menu" ariaLabel="Menu items layout" />
            <Button size="sm" onClick={() => setDrawer({ kind: "item" })}>
              <Plus className="mr-2 h-4 w-4" />
              Add menu item
            </Button>
          </>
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
        categories.length === 0 ? (
          <p className="rounded-[var(--radius-lg)] border border-border bg-surface px-4 py-8 text-center text-sm text-text-muted">
            No categories yet.
          </p>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((cat) => (
              <Card
                key={cat.id}
                className="flex flex-col gap-2 border-border/80 bg-surface/80 p-4"
              >
                <CardTitle className="text-base">{cat.nameEn}</CardTitle>
                <p className="text-xs text-text-muted">{cat.slug}</p>
                <div className="mt-auto flex justify-end pt-2">
                  <RowActions
                    onEdit={() => setDrawer({ kind: "category", edit: cat })}
                    onDelete={() =>
                      confirmDeleteCategory(cat.id, cat.nameEn, () => undefined)
                    }
                  />
                </div>
              </Card>
            ))}
          </div>
        )
      ) : null}

      {tab === "items" ? (
        <>
          {listChrome}

          {items.length === 0 ? (
            <p className="rounded-[var(--radius-lg)] border border-border bg-surface px-4 py-8 text-center text-sm text-text-muted">
              No menu items match your filters.
            </p>
          ) : itemsView === "compact" ? (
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
                  {items.map((item) => (
                    <MenuItemTableRow
                      key={item.id}
                      item={item}
                      onEdit={() => setDrawer({ kind: "item", edit: item })}
                      onDelete={() =>
                        confirmDeleteItem(item.id, item.nameEn, () => undefined)
                      }
                    />
                  ))}
                </tbody>
              </AdminTable>
            </AdminTableCard>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {items.map((item) => (
                <MenuItemCard
                  key={item.id}
                  item={item}
                  onEdit={() => setDrawer({ kind: "item", edit: item })}
                  onDelete={() =>
                    confirmDeleteItem(item.id, item.nameEn, () => undefined)
                  }
                />
              ))}
            </div>
          )}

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
        onDeleteCategory={(id, name) => confirmDeleteCategory(id, name, closeDrawer)}
        onDeleteItem={(id, name) => confirmDeleteItem(id, name, closeDrawer)}
      />
      {confirmDialog}
    </AdminPage>
  );
}

function MenuItemThumb({ item }: { item: MenuItemRow }) {
  if (item.imageUrl) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={item.imageUrl}
        alt=""
        className="media-cover absolute inset-0"
        loading="lazy"
      />
    );
  }
  return (
    <div className="flex h-full w-full items-center justify-center bg-surface-2 text-sm text-text-subtle">
      No photo
    </div>
  );
}

function MenuItemCard({
  item,
  onEdit,
  onDelete,
}: {
  item: MenuItemRow;
  onEdit: () => void;
  onDelete: () => void;
}) {
  return (
    <Card className="flex flex-col overflow-hidden p-0 border-border/80 bg-surface/90">
      <div className="relative aspect-square w-full overflow-hidden bg-surface-3">
        <MenuItemThumb item={item} />
        <div className="absolute left-2 top-2 flex flex-wrap gap-1">
          <Badge tone={item.isAvailable ? "new" : "muted"}>
            {item.isAvailable ? "Available" : "86'd"}
          </Badge>
          {item.isExample ? <ExampleBadge /> : null}
        </div>
      </div>
      <div className="flex flex-1 flex-col gap-2 p-4">
        <div className="min-w-0">
          <CardTitle className="line-clamp-2 text-base leading-snug">
            {item.nameEn}
          </CardTitle>
          <p className="mt-1 text-xs text-text-muted">
            {item.categoryName ?? "Uncategorized"}
          </p>
        </div>
        <p className="text-lg font-bold tabular-nums text-accent">
          {formatETB(item.priceSantim)}
        </p>
        <Link
          href={`/admin/menu/${item.id}`}
          className="text-xs font-medium text-accent hover:underline"
        >
          Recipe & options
        </Link>
        <div className="mt-auto flex justify-end pt-1">
          <RowActions onEdit={onEdit} onDelete={onDelete} />
        </div>
      </div>
    </Card>
  );
}

function MenuItemTableRow({
  item,
  onEdit,
  onDelete,
}: {
  item: MenuItemRow;
  onEdit: () => void;
  onDelete: () => void;
}) {
  return (
    <tr className="border-b border-border/60 last:border-0">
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
      <td className="px-4 py-3 text-text-muted">{item.categoryName ?? "—"}</td>
      <td className="px-4 py-3 text-text-muted">{formatETB(item.priceSantim)}</td>
      <td className="px-4 py-3">
        <Badge tone={item.isAvailable ? "new" : "muted"}>
          {item.isAvailable ? "Available" : "86'd"}
        </Badge>
      </td>
      <td className="px-4 py-3 text-right">
        <RowActions onEdit={onEdit} onDelete={onDelete} />
      </td>
    </tr>
  );
}

function CategoryItemDrawer({
  open,
  mode,
  categories,
  onClose,
  onSaved,
  onDeleteCategory,
  onDeleteItem,
}: {
  open: boolean;
  mode: DrawerMode;
  categories: MenuCategoryRow[];
  onClose: () => void;
  onSaved: () => void;
  onDeleteCategory: (id: string, name: string) => void;
  onDeleteItem: (id: string, name: string) => void;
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

  const categoryFormId = "menu-category-drawer-form";
  const itemFormId = "menu-item-drawer-form";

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
      footer={
        isCategory ? (
          <>
            <Button type="submit" form={categoryFormId} size="sm" variant="primary">
              Save
            </Button>
            {editCat ? (
              <Button
                type="button"
                size="sm"
                variant="destructive"
                onClick={() => onDeleteCategory(editCat.id, editCat.nameEn)}
              >
                Delete
              </Button>
            ) : null}
          </>
        ) : isItem ? (
          <>
            <Button type="submit" form={itemFormId} size="sm" variant="primary">
              Save
            </Button>
            {editItem ? (
              <Button
                type="button"
                size="sm"
                variant="destructive"
                onClick={() => onDeleteItem(editItem.id, editItem.nameEn)}
              >
                Delete
              </Button>
            ) : null}
          </>
        ) : null
      }
    >
      {isCategory ? (
        <form
          id={categoryFormId}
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
        </form>
      ) : null}

      {isItem ? (
        <form
          id={itemFormId}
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
          <FormSelectField
            label="Category"
            name="categoryId"
            required
            defaultValue={editItem?.categoryId ?? categories[0]?.id ?? ""}
            options={categories.map((c) => ({ value: c.id, label: c.nameEn }))}
          />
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
        </form>
      ) : null}
    </Sheet>
  );
}