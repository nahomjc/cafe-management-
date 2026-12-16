import { jsonError, jsonOk } from "@/lib/api/response";
import { requireRiderApi } from "@/lib/api/rider-auth";
import { publicAssetUrl } from "@/lib/storage/public-asset-url";
import { persistAvatarImage } from "@/server/services/avatar-images";

export async function POST(request: Request) {
  const auth = await requireRiderApi();
  if (!auth.ok) return auth.response;
  const form = await request.formData();
  const file = form.get("file");
  if (!(file instanceof File) || file.size === 0) {
    return jsonError("VALIDATION", "No image file", 400);
  }
  try {
    const key = await persistAvatarImage("riders", auth.session.rider.id, file);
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