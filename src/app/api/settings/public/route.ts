import { getAllSettings } from "@/lib/settings/get-setting";
import { SETTINGS_DEFAULTS } from "@/lib/settings/defaults";
import { jsonOk } from "@/lib/api/response";

export const dynamic = "force-dynamic";

export async function GET() {
  let s = SETTINGS_DEFAULTS;
  try {
    s = await getAllSettings();
  } catch {
    /* DB unavailable at build or migrate pending — serve defaults */
  }
  return jsonOk({
    cafeName: s.cafe_name,
    cafePhone: s.cafe_phone,
    cafeAddress: s.cafe_address,
    cafeLandmark: s.cafe_landmark,
    cafeLat: s.cafe_lat,
    cafeLng: s.cafe_lng,
    orderingPaused: s.ordering_paused,
    openingHours: s.opening_hours,
    minOrderSantim: s.min_order_santim,
    paymentMethods: s.payment_methods_enabled,
    telebirrDisplay: s.telebirr_account_display,
    cbeDisplay: s.cbe_account_display,
    partnerCouriersEnabled: s.partner_couriers_enabled,
    heroImageUrl: s.hero_image_url,
    mapTileUrl: process.env.NEXT_PUBLIC_MAP_TILE_URL,
    mapAttribution: process.env.NEXT_PUBLIC_MAP_TILE_ATTRIBUTION,
  });
}