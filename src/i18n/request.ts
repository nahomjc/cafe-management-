import { cookies } from "next/headers";
import { getRequestConfig } from "next-intl/server";

export default getRequestConfig(async () => {
  const jar = await cookies();
  const locale = jar.get("locale")?.value === "am" ? "am" : "en";
  const messages = (await import(`../../messages/${locale}.json`)).default;
  return { locale, messages };
});