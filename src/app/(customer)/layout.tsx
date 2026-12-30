import { CustomerTabBar } from "@/components/app/customer-tab-bar";
import { CustomerAppChrome } from "@/components/customer/customer-app-chrome";
import { CustomerDesktopHeader } from "@/components/customer/customer-desktop-header";
import { CustomerMain } from "@/components/customer/customer-main";
import { MobileAppShell } from "@/components/mobile/mobile-app-shell";
import { TelegramMiniAppBootstrap } from "@/components/telegram/telegram-mini-app";

export default function CustomerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <MobileAppShell className="customer-theme">
      <TelegramMiniAppBootstrap />
      <CustomerAppChrome />
      <CustomerDesktopHeader />
      <CustomerMain>{children}</CustomerMain>
      <CustomerTabBar />
    </MobileAppShell>
  );
}