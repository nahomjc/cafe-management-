"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { LocateFixed } from "lucide-react";
import { formatETB } from "@/lib/money";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useCartStore } from "@/features/cart/store";
import { createIdempotencyKey } from "@/lib/tokens";
import { toast } from "sonner";
import { CheckoutPinMap } from "@/components/map/checkout-pin-map";
import { AccountGateDialog } from "@/features/customer/account-gate-dialog";
import { useCustomerSession } from "@/features/customer/use-customer-session";
import { CustomerHeader } from "@/components/customer/customer-header";
import { CustomerActionPanel } from "@/components/customer/customer-action-panel";
import { CustomerPageColumns } from "@/components/customer/customer-page-columns";
import {
  CUSTOMER_PAGE_ACTION_BOTTOM_PAD,
  CUSTOMER_PAGE_MIN_H,
} from "@/lib/customer-page-shell";
import { cn } from "@/lib/utils";
import { appendOrderToken } from "@/lib/customer-order-tokens";
import {
  CourierOption,
  FulfillmentOption,
} from "@/components/customer/fulfillment-option";
import {
  CAFE_ORIGIN_LAT,
  CAFE_ORIGIN_LNG,
} from "@/lib/geo/cafe-origin";
import { readPortalOrderContext } from "@/lib/portal-order-context";

type OrderType = "dine_in" | "takeaway" | "delivery";
type Step = "fulfillment" | "courier" | "details";

export function CheckoutFlow() {
  const router = useRouter();
  const lines = useCartStore((s) => s.lines);
  const clear = useCartStore((s) => s.clear);
  const subtotal = useCartStore((s) => s.subtotalSantim());

  const [step, setStep] = useState<Step>("fulfillment");
  const [type, setType] = useState<OrderType>("takeaway");
  const [tableNumber, setTableNumber] = useState("");
  const [fromPortal, setFromPortal] = useState(false);
  const [name, setName] = useState("");
  const [payment, setPayment] = useState<"cash" | "telebirr" | "cbe">("cash");
  const [landmark, setLandmark] = useState("");
  const [lat, setLat] = useState(CAFE_ORIGIN_LAT);
  const [lng, setLng] = useState(CAFE_ORIGIN_LNG);
  const [fee, setFee] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [locating, setLocating] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const { customer, setCustomer, refresh } = useCustomerSession();
  const [dispatchPref, setDispatchPref] = useState<
    "cafe_first" | "partner_only"
  >("cafe_first");
  const [capacity, setCapacity] = useState({
    partnerCouriersEnabled: false,
    cafeRidersAvailable: 0,
    riderStaleMinutes: 5,
  });

  useEffect(() => {
    const portal = readPortalOrderContext();
    if (portal?.source === "qr_menu") {
      setFromPortal(true);
      setType(portal.orderType);
      if (portal.tableNumber) setTableNumber(portal.tableNumber);
      setStep("details");
    }
  }, []);

  useEffect(() => {
    fetch("/api/delivery/capacity")
      .then((r) => r.json())
      .then((j) => {
        if (j.data) {
          setCapacity({
            partnerCouriersEnabled: Boolean(j.data.partnerCouriersEnabled),
            cafeRidersAvailable: Number(j.data.cafeRidersAvailable ?? 0),
            riderStaleMinutes: Number(j.data.riderStaleMinutes ?? 5),
          });
        }
      })
      .catch(() => undefined);
  }, []);

  useEffect(() => {
    if (!customer) return;
    void fetch("/api/customer/profile")
      .then((r) => (r.ok ? r.json() : null))
      .then((j) => {
        const addr = j?.data?.address;
        if (!addr) return;
        if (addr.landmarkNote && !landmark) setLandmark(addr.landmarkNote);
        if (addr.lat && addr.lng) {
          const la = Number(addr.lat);
          const lo = Number(addr.lng);
          if (Number.isFinite(la) && Number.isFinite(lo)) {
            setLat(la);
            setLng(lo);
            void quoteDelivery(la, lo);
          }
        }
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- prefill once when customer available
  }, [customer]);

  const quoteDelivery = useCallback(async (newLat: number, newLng: number) => {
    const res = await fetch("/api/delivery/quote", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ lat: newLat, lng: newLng }),
    });
    const j = await res.json();
    if (j.data?.deliverable) setFee(j.data.feeSantim);
    else setFee(null);
  }, []);

  function useCurrentLocation() {
    if (!navigator.geolocation) {
      toast.error("Location is not supported on this device.");
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const la = pos.coords.latitude;
        const lo = pos.coords.longitude;
        setLat(la);
        setLng(lo);
        void quoteDelivery(la, lo);
        setLocating(false);
        toast.success("Delivery pin set to your current location");
      },
      (err) => {
        setLocating(false);
        if (err.code === err.PERMISSION_DENIED) {
          toast.error("Allow location access in your browser to use this.");
        } else if (err.code === err.POSITION_UNAVAILABLE) {
          toast.error("Could not read your location. Try again or set the pin manually.");
        } else {
          toast.error("Location request timed out. Try again.");
        }
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 60_000 },
    );
  }

  async function placeOrder(withCustomer?: { name: string; phone: string }) {
    const orderName = withCustomer?.name ?? customer?.name ?? name;
    const orderPhone = withCustomer?.phone ?? customer?.phone ?? "";
    if (!orderPhone || orderPhone.length < 9) {
      toast.error("Sign in with your phone to place an order");
      setAccountOpen(true);
      return;
    }
    if (type === "delivery" && !landmark.trim()) {
      toast.error("Add landmark directions for delivery");
      return;
    }
    setLoading(true);
    const idem = createIdempotencyKey();
    const payload = {
      type,
      customerName: orderName || "Guest",
      customerPhone: orderPhone,
      tableNumber:
        type === "dine_in" && tableNumber.trim()
          ? tableNumber.trim()
          : undefined,
      paymentIntent: payment,
      lines: lines.map((l) => ({
        menuItemId: l.menuItemId,
        quantity: l.quantity,
        optionIds: l.optionIds,
        notes: l.notes,
      })),
      delivery:
        type === "delivery"
          ? { lat, lng, landmarkNote: landmark }
          : undefined,
      dispatchPreference:
        type === "delivery" ? dispatchPref : undefined,
    };
    const res = await fetch("/api/checkout", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Idempotency-Key": idem,
      },
      body: JSON.stringify(payload),
    });
    const j = await res.json();
    setLoading(false);
    if (!res.ok) {
      toast.error(j.error?.message ?? "Checkout failed");
      return;
    }
    const token = j.data.token as string;
    appendOrderToken(token);
    clear();
    router.push(`/track/${token}`);
  }

  function continueFromFulfillment() {
    if (type === "delivery") {
      void quoteDelivery(lat, lng);
      setStep("courier");
    } else {
      setStep("details");
    }
  }

  function goBack() {
    if (step === "details") {
      if (fromPortal && type !== "delivery") {
        router.push("/m");
        return;
      }
      setStep(type === "delivery" ? "courier" : "fulfillment");
    } else if (step === "courier") {
      setStep("fulfillment");
    }
  }

  const stepTitle =
    step === "fulfillment"
      ? "Fulfillment"
      : step === "courier"
        ? "Choose delivery"
        : "Review & pay";

  const total = subtotal + (type === "delivery" && fee ? fee : 0);

  const stepCta =
    step === "fulfillment" ? (
      <Button className="w-full" size="lg" onClick={continueFromFulfillment}>
        Continue
      </Button>
    ) : step === "courier" ? (
      <Button className="w-full" size="lg" onClick={() => setStep("details")}>
        Continue
      </Button>
    ) : (
      <Button
        className="w-full"
        size="lg"
        loading={loading}
        disabled={lines.length === 0}
        loadingSkeletonClassName="w-28"
        onClick={() => {
          if (customer) void placeOrder();
          else setAccountOpen(true);
        }}
      >
        Place order
      </Button>
    );

  const stepLabel = stepTitle.replace(/\s*&\s*/g, " and ");

  const checkoutSummary = (
    <>
      <p className="mb-3 hidden text-sm font-semibold lg:block">Checkout</p>
      <p className="mb-3 text-xs text-text-muted">
        {stepLabel} · {lines.length} item
        {lines.length === 1 ? "" : "s"}
      </p>
      {lines.length > 0 ? (
        <ul className="mb-4 hidden max-h-40 space-y-2 overflow-y-auto border-b border-border pb-4 lg:block">
          {lines.map((line) => (
            <li
              key={line.key}
              className="flex justify-between gap-3 text-sm"
            >
              <span className="min-w-0 truncate text-text-muted">
                {line.quantity}× {line.name}
              </span>
              <span className="shrink-0 tabular-nums text-text">
                {formatETB(line.unitPriceSantim * line.quantity)}
              </span>
            </li>
          ))}
        </ul>
      ) : null}
      <div className="mb-4 space-y-1 text-sm">
        <div className="flex justify-between gap-2">
          <span className="text-text-muted">Subtotal</span>
          <span className="tabular-nums">{formatETB(subtotal)}</span>
        </div>
        {type === "delivery" && fee != null ? (
          <div className="flex justify-between gap-2">
            <span className="text-text-muted">Delivery</span>
            <span className="tabular-nums">{formatETB(fee)}</span>
          </div>
        ) : null}
        <div className="flex justify-between gap-2 pt-2 text-base font-semibold text-accent">
          <span>Total</span>
          <span className="tabular-nums">{formatETB(total)}</span>
        </div>
      </div>
      {stepCta}
    </>
  );

  return (
    <div className={cn("flex flex-col", CUSTOMER_PAGE_MIN_H, CUSTOMER_PAGE_ACTION_BOTTOM_PAD)}>
      <CustomerHeader
        title={stepTitle}
        backHref={fromPortal ? "/m" : "/cart"}
        onBack={step === "fulfillment" ? undefined : goBack}
      />

      <CustomerPageColumns
        className="w-full px-4 py-4 lg:px-0 lg:py-6"
        main={
          <div
            className={cn(
              "flex flex-col gap-4 lg:gap-5",
              step === "details" && "lg:max-w-2xl",
            )}
          >
            {step === "fulfillment" ? (
              <>
                <p className="text-sm text-text-muted lg:text-base">
                  How would you like your order?
                </p>
                <div className="flex flex-col gap-3 lg:grid lg:grid-cols-3 lg:gap-4">
                  {(["dine_in", "takeaway", "delivery"] as const).map((t) => (
                    <FulfillmentOption
                      key={t}
                      type={t}
                      selected={type === t}
                      deliveryFeeSantim={t === "delivery" ? fee : null}
                      onSelect={() => {
                        setType(t);
                        if (t === "delivery") void quoteDelivery(lat, lng);
                      }}
                    />
                  ))}
                </div>
              </>
            ) : null}

            {step === "courier" ? (
              <>
                <p className="text-sm text-text-muted">Who should deliver?</p>
                <div className="flex flex-col gap-3 lg:grid lg:grid-cols-2 lg:gap-4">
                  <CourierOption
                    title="Our cafe bikes"
                    subtitle={
                      capacity.cafeRidersAvailable > 0
                        ? `${capacity.cafeRidersAvailable} available · ETA ~10 min`
                        : `0 on duty now · rider must go online (refreshes every ${capacity.riderStaleMinutes} min)`
                    }
                    selected={dispatchPref === "cafe_first"}
                    onSelect={() => setDispatchPref("cafe_first")}
                  />
                  {capacity.partnerCouriersEnabled ? (
                    <CourierOption
                      title="Partner bike courier"
                      subtitle="ETA ~15 min"
                      selected={dispatchPref === "partner_only"}
                      onSelect={() => setDispatchPref("partner_only")}
                    />
                  ) : null}
                </div>
              </>
            ) : null}

            {step === "details" ? (
              <>
                {fromPortal && type === "dine_in" && tableNumber ? (
                  <p className="rounded-[var(--radius-md)] border border-accent/25 bg-accent-soft px-3 py-2.5 text-sm lg:px-4 lg:py-3">
                    Dine-in ·{" "}
                    <span className="font-semibold text-accent">
                      Table {tableNumber}
                    </span>
                  </p>
                ) : null}
                {fromPortal && type === "takeaway" ? (
                  <p className="rounded-[var(--radius-md)] border border-border/60 bg-surface px-3 py-2.5 text-sm lg:px-4 lg:py-3">
                    Takeaway · pick up at the counter when ready
                  </p>
                ) : null}
                {customer ? (
                  <p className="rounded-[var(--radius-md)] border border-border/60 bg-surface px-3 py-2.5 text-sm lg:px-4 lg:py-3">
                    Ordering as <span className="font-semibold">{customer.name}</span>
                  </p>
                ) : (
                  <Card className="space-y-3 p-4 lg:p-5">
                    <p className="text-sm text-text-muted">
                      You&apos;ll sign in with phone + password when you place the order.
                    </p>
                    <Input
                      placeholder="Display name (optional)"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                    />
                  </Card>
                )}
                {type === "delivery" ? (
                  <Card className="space-y-4 p-4 text-sm lg:p-5">
                    <div>
                      <p className="font-medium text-text">Delivery location</p>
                      <p className="mt-1 text-xs text-text-muted">
                        Tap the map, drag the pin, or use your current location.
                      </p>
                    </div>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="w-full sm:w-auto"
                      loading={locating}
                      loadingSkeletonClassName="w-36"
                      onClick={useCurrentLocation}
                    >
                      <LocateFixed className="mr-2 h-4 w-4" aria-hidden />
                      Use current location
                    </Button>
                    <div
                      className={cn(
                        "checkout-delivery-map overflow-hidden rounded-[var(--radius-md)] border border-border",
                        "[&_.leaflet-container]:min-h-[220px] lg:[&_.leaflet-container]:min-h-[280px]",
                        accountOpen && "pointer-events-none",
                      )}
                      aria-hidden={accountOpen}
                    >
                      {accountOpen ? (
                        <div
                          className="flex h-[220px] items-center justify-center bg-surface-2 text-xs text-text-muted lg:h-[280px]"
                          role="presentation"
                        >
                          Map paused while you sign in
                        </div>
                      ) : (
                        <CheckoutPinMap
                          lat={lat}
                          lng={lng}
                          onPick={(la, lo) => {
                            setLat(la);
                            setLng(lo);
                            void quoteDelivery(la, lo);
                          }}
                        />
                      )}
                    </div>
                    <Input
                      placeholder="Landmark / directions"
                      value={landmark}
                      onChange={(e) => setLandmark(e.target.value)}
                    />
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-text-muted">
                      <span className="font-mono tabular-nums">
                        {lat.toFixed(5)}, {lng.toFixed(5)}
                      </span>
                      {fee != null ? (
                        <span className="font-medium text-text">
                          Delivery {formatETB(fee)}
                        </span>
                      ) : (
                        <span className="text-[var(--warning)]">
                          Outside delivery zone
                        </span>
                      )}
                    </div>
                  </Card>
                ) : null}
                <Card className="p-4 lg:p-5">
                  <CheckoutPaymentSection
                    orderType={type}
                    payment={payment}
                    onPayment={setPayment}
                  />
                </Card>
                <div className="mt-2 rounded-[var(--radius-md)] border border-border bg-surface p-3 text-sm lg:hidden">
                  <div className="flex justify-between">
                    <span className="text-text-muted">Subtotal</span>
                    <span>{formatETB(subtotal)}</span>
                  </div>
                  {type === "delivery" && fee != null ? (
                    <div className="mt-1 flex justify-between">
                      <span className="text-text-muted">Delivery</span>
                      <span>{formatETB(fee)}</span>
                    </div>
                  ) : null}
                  <div className="mt-2 flex justify-between font-semibold text-accent">
                    <span>Total</span>
                    <span>{formatETB(total)}</span>
                  </div>
                </div>
              </>
            ) : null}
          </div>
        }
        aside={
          <CustomerActionPanel
            mobileDockClassName="bottom-0"
            desktopClassName="lg:top-24"
          >
            {checkoutSummary}
          </CustomerActionPanel>
        }
      />

      <AccountGateDialog
        open={accountOpen}
        onOpenChange={setAccountOpen}
        onAuthenticated={(c) => {
          setCustomer(c);
          void refresh();
          void placeOrder({ name: c.name, phone: c.phone });
        }}
      />
    </div>
  );
}

function CheckoutPaymentSection({
  orderType,
  payment,
  onPayment,
}: {
  orderType: OrderType;
  payment: "cash" | "telebirr" | "cbe";
  onPayment: (p: "cash" | "telebirr" | "cbe") => void;
}) {
  return (
    <div>
      <p className="text-xs font-semibold uppercase tracking-wide text-text-subtle">
        Payment on {orderType === "delivery" ? "delivery" : "pickup"}
      </p>
      <div className="mt-3 grid grid-cols-3 gap-2 sm:max-w-md lg:max-w-none">
        {(["cash", "telebirr", "cbe"] as const).map((p) => (
          <Button
            key={p}
            size="sm"
            className="w-full capitalize lg:h-10"
            variant={payment === p ? "primary" : "outline"}
            onClick={() => onPayment(p)}
          >
            {p}
          </Button>
        ))}
      </div>
    </div>
  );
}