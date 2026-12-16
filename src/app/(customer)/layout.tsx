import { CustomerTabBar } from "@/components/app/customer-tab-bar";
import { CustomerAccountMenu } from "@/components/customer/customer-account-menu";
import { MobileAppShell } from "@/components/mobile/mobile-app-shell";
import { TelegramMiniAppBootstrap } from "@/components/telegram/telegram-mini-app";

export default function CustomerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <MobileAppShell>
      <TelegramMiniAppBootstrap />
      <div data-customer-chrome className="pointer-events-none fixed inset-x-0 top-0 z-50">
        <div className="pointer-events-auto mx-auto flex max-w-[480px] justify-end px-4 pt-3">
          <CustomerAccountMenu />
        </div>
      </div>
      {children}
      <CustomerTabBar />
    </MobileAppShell>
  );
}