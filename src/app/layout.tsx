import type { Metadata, Viewport } from "next";
import {
  Fraunces,
  Inter,
  Plus_Jakarta_Sans,
  Noto_Sans_Ethiopic,
} from "next/font/google";
import { NextIntlClientProvider } from "next-intl";
import { getLocale, getMessages } from "next-intl/server";
import NextTopLoader from "nextjs-toploader";
import { Toaster } from "sonner";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  variable: "--font-jakarta",
  display: "swap",
});

const ethiopic = Noto_Sans_Ethiopic({
  subsets: ["ethiopic"],
  weight: ["400", "500", "600"],
  variable: "--font-ethiopic",
  display: "swap",
});

const fraunces = Fraunces({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-fraunces",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Barachiel Coffee",
  description: "Good Food · Great Coffee · Better Moments",
  applicationName: "Barachiel Coffee",
  appleWebApp: {
    capable: true,
    title: "Barachiel",
    statusBarStyle: "black-translucent",
  },
  icons: {
    icon: [
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [{ url: "/apple-icon.png", sizes: "180x180", type: "image/png" }],
  },
  manifest: "/manifest.webmanifest",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#0f0f10",
};

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const locale = await getLocale();
  const messages = await getMessages();

  return (
    <html
      lang={locale}
      className={`${inter.variable} ${jakarta.variable} ${ethiopic.variable} ${fraunces.variable} h-full`}
    >
      <body className="flex min-h-full min-w-0 flex-col antialiased overflow-x-clip">
        <NextTopLoader
          color="#f59e0b"
          height={3}
          showSpinner={false}
          easing="ease"
          speed={200}
          shadow="0 0 12px rgba(245,158,11,0.55)"
          zIndex={1600}
        />
        <NextIntlClientProvider messages={messages} locale={locale}>
          {children}
          <Toaster position="top-right" theme="dark" richColors />
        </NextIntlClientProvider>
      </body>
    </html>
  );
}