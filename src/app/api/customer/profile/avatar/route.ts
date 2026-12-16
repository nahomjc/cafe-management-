import { jsonError, jsonOk } from "@/lib/api/response";
import { getCustomerSession } from "@/lib/customer-auth/session";
import { publicAssetUrl } from "@/lib/storage/public-asset-url";
import { persistAvatarImage } from "@/server/services/avatar-images";

export async function POST(request: Request) {
  const session = await getCustomerSession();
  if (!session) {
    return jsonError("UNAUTHORIZED", "Sign in required", 401);
  }
  const form = await request.formData();
  const file = form.get("file");
  if (!(file instanceof File) || file.size === 0) {
    return jsonError("VALIDATION", "No image file", 400);
  }
  try {
    const key = await persistAvatarImage("customers", session.id, file);
    return jsonOk({ avatarUrl: publicAssetUrl(key) });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "UPLOAD_FAILED";
    if (msg === "INVALID_IMAGE_TYPE") {
      return jsonError("VALIDATION", "Use JPEG, PNG, or WebP", 400);
    }
    if (msg === "IMAGE_TOO_LARGE") {
      return jsonError("VALIDATION", "Image too large (max 5 MB)", 400);
    }
    return jsonError("UPLOAD_FAILED", "Could not save photo", 500);
  }
}