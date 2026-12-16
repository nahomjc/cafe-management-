"use server";

import { revalidatePath } from "next/cache";
import { nanoid } from "nanoid";
import { requireRole } from "@/lib/auth/session";
import {
  attachPaymentProof,
  getProofSignedUrl,
  PaymentProofRequiredError,
  rejectTransferPayment,
  staffCompleteOrderPayment,
  verifyTransferPayment,
} from "@/server/services/payments";
import { getStorage } from "@/server/storage";

export async function verifyPayment(orderId: string) {
  const staff = await requireRole(["owner", "cashier"]);
  await verifyTransferPayment(orderId, staff.userId);
  revalidatePath("/admin/payments");
}

export async function rejectPayment(orderId: string, reason: string) {
  const staff = await requireRole(["owner", "cashier"]);
  await rejectTransferPayment(orderId, staff.userId, reason);
  revalidatePath("/admin/payments");
}

export async function uploadOrderProof(orderId: string, formData: FormData) {
  const staff = await requireRole(["owner", "cashier"]);
  const file = formData.get("file");
  if (!(file instanceof File) || file.size === 0) {
    throw new Error("NO_FILE");
  }
  const buf = Buffer.from(await file.arrayBuffer());
  const ext = file.type.includes("png") ? "png" : "jpg";
  const key = `payment-proofs/${orderId}/${nanoid(12)}.${ext}`;
  await getStorage().put(key, buf, {
    contentType: file.type || "image/jpeg",
    visibility: "private",
  });
  await attachPaymentProof(orderId, key, staff.userId);
  revalidatePath("/admin/payments");
  revalidatePath("/admin/orders");
  return { ok: true as const };
}

export async function completeOrderWithPayment(
  orderId: string,
  method: "cash" | "telebirr" | "cbe",
  collectedAmountSantim?: number,
) {
  const staff = await requireRole(["owner", "cashier"]);
  try {
    await staffCompleteOrderPayment(orderId, {
      method,
      collectedAmountSantim,
      userId: staff.userId,
    });
  } catch (e) {
    if (e instanceof PaymentProofRequiredError) {
      throw new Error("PAYMENT_PROOF_REQUIRED");
    }
    throw e;
  }
  revalidatePath("/admin/orders");
  revalidatePath("/admin/payments");
}

export async function fetchProofUrl(proofPhotoKey: string) {
  await requireRole(["owner", "cashier"]);
  return getProofSignedUrl(proofPhotoKey);
}