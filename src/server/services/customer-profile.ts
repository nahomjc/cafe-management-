import "server-only";
import { eq } from "drizzle-orm";
import { getDb } from "@/db/client";
import { customerAddresses, customers } from "@/db/schema/identity";

export type CustomerAddressRow = {
  landmarkNote: string;
  lat: string | null;
  lng: string | null;
  label: string | null;
};

export async function getCustomerAddress(
  customerId: string,
): Promise<CustomerAddressRow | null> {
  const [row] = await getDb()
    .select({
      landmarkNote: customerAddresses.landmarkNote,
      lat: customerAddresses.lat,
      lng: customerAddresses.lng,
      label: customerAddresses.label,
    })
    .from(customerAddresses)
    .where(eq(customerAddresses.customerId, customerId))
    .limit(1);
  return row ?? null;
}

export async function saveCustomerProfile(
  customerId: string,
  input: {
    name: string;
    landmarkNote?: string;
    lat?: number;
    lng?: number;
  },
) {
  const name = input.name.trim();
  if (!name) throw new Error("VALIDATION");

  await getDb()
    .update(customers)
    .set({ name, updatedAt: new Date() })
    .where(eq(customers.id, customerId));

  const landmark = input.landmarkNote?.trim();
  const hasCoords =
    input.lat != null &&
    input.lng != null &&
    Number.isFinite(input.lat) &&
    Number.isFinite(input.lng);

  if (landmark || hasCoords) {
    const note = landmark || "Saved location";
    const lat = hasCoords ? String(input.lat) : null;
    const lng = hasCoords ? String(input.lng) : null;

    const [existing] = await getDb()
      .select({ id: customerAddresses.id })
      .from(customerAddresses)
      .where(eq(customerAddresses.customerId, customerId))
      .limit(1);

    if (existing) {
      await getDb()
        .update(customerAddresses)
        .set({
          landmarkNote: note,
          lat,
          lng,
          isDefault: true,
          updatedAt: new Date(),
        })
        .where(eq(customerAddresses.id, existing.id));
    } else {
      await getDb().insert(customerAddresses).values({
        customerId,
        landmarkNote: note,
        lat,
        lng,
        isDefault: true,
        label: "Home",
      });
    }
  }
}