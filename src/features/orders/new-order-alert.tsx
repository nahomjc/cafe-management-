"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  BellRing,
  ChevronRight,
  GripHorizontal,
  X,
  ShoppingBag,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { formatETB } from "@/lib/money";
import { cn } from "@/lib/utils";

const POS_STORAGE = "barachiel.admin.newOrderAlert.pos";
const EXPANDED_STORAGE = "barachiel.admin.newOrderAlert.expanded";

type PendingOrder = {
  id: string;
  orderNumber: number;
  totalSantim: number;
  customerName: string | null;
  type: string;
};

type PanelPos = { x: number; y: number };

function clampPos(
  x: number,
  y: number,
  width: number,
  height: number,
): PanelPos {
  const pad = 8;
  const maxX = Math.max(pad, window.innerWidth - width - pad);
  const maxY = Math.max(pad, window.innerHeight - height - pad);
  return {
    x: Math.min(Math.max(pad, x), maxX),
    y: Math.min(Math.max(pad, y), maxY),
  };
}

function defaultExpandedPos(): PanelPos {
  const w = Math.min(window.innerWidth - 32, 352);
  return clampPos(window.innerWidth - w - 16, window.innerHeight - 380, w, 360);
}

function defaultCollapsedPos(): PanelPos {
  return clampPos(window.innerWidth - 72, window.innerHeight - 88, 56, 56);
}

function useDraggableFloating(
  width: number,
  height: number,
  expanded: boolean,
) {
  const [pos, setPos] = useState<PanelPos | null>(null);
  const drag = useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    originX: number;
    originY: number;
    moved: boolean;
  } | null>(null);

  useEffect(() => {
    try {
      const raw = sessionStorage.getItem(POS_STORAGE);
      if (raw) {
        const parsed = JSON.parse(raw) as PanelPos;
        setPos(clampPos(parsed.x, parsed.y, width, height));
        return;
      }
    } catch {
      /* ignore */
    }
    setPos(expanded ? defaultExpandedPos() : defaultCollapsedPos());
    // eslint-disable-next-line react-hooks/exhaustive-deps -- load stored position once
  }, []);

  useEffect(() => {
    setPos((p) => (p ? clampPos(p.x, p.y, width, height) : p));
  }, [width, height]);

  useEffect(() => {
    if (!pos) return;
    const onResize = () => setPos((p) => (p ? clampPos(p.x, p.y, width, height) : p));
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [width, height, pos]);

  const persist = useCallback((next: PanelPos) => {
    setPos(next);
    try {
      sessionStorage.setItem(POS_STORAGE, JSON.stringify(next));
    } catch {
      /* ignore */
    }
  }, []);

  useEffect(() => {
    const onWindowPointerMove = (e: PointerEvent) => {
      const d = drag.current;
      if (!d || d.pointerId !== e.pointerId) return;
      const dx = e.clientX - d.startX;
      const dy = e.clientY - d.startY;
      if (Math.abs(dx) > 3 || Math.abs(dy) > 3) d.moved = true;
      persist(clampPos(d.originX + dx, d.originY + dy, width, height));
    };

    window.addEventListener("pointermove", onWindowPointerMove);
    return () => {
      window.removeEventListener("pointermove", onWindowPointerMove);
    };
  }, [height, persist, width]);

  const onPointerDown = useCallback(
    (e: ReactPointerEvent<HTMLElement>) => {
      if (e.button !== 0 || !pos) return;
      e.preventDefault();
      e.stopPropagation();
      e.currentTarget.setPointerCapture(e.pointerId);
      drag.current = {
        pointerId: e.pointerId,
        startX: e.clientX,
        startY: e.clientY,
        originX: pos.x,
        originY: pos.y,
        moved: false,
      };
    },
    [pos],
  );

  const onPointerMove = useCallback((e: ReactPointerEvent<HTMLElement>) => {
    const d = drag.current;
    if (!d || d.pointerId !== e.pointerId) return;
    const dx = e.clientX - d.startX;
    const dy = e.clientY - d.startY;
    if (Math.abs(dx) > 3 || Math.abs(dy) > 3) d.moved = true;
    persist(clampPos(d.originX + dx, d.originY + dy, width, height));
  }, [height, persist, width]);

  const onPointerUp = useCallback((e: ReactPointerEvent<HTMLElement>) => {
    const d = drag.current;
    if (d && d.pointerId === e.pointerId) {
      const moved = d.moved;
      drag.current = null;
      try {
        e.currentTarget.releasePointerCapture(e.pointerId);
      } catch {
        /* already released */
      }
      return moved;
    }
    return false;
  }, []);

  return { pos, onPointerDown, onPointerMove, onPointerUp };
}

/** Above admin drawers (z-50) and modal overlays so drag + clicks always work. */
const FLOATING_ORDER_Z = "z-[300]";

function playNewOrderChime() {
  try {
    const ctx = new AudioContext();
    const playTone = (freq: number, start: number, duration: number) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(0.14, start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + duration + 0.05);
    };
    playTone(880, ctx.currentTime, 0.12);
    playTone(1174.66, ctx.currentTime + 0.14, 0.18);
    window.setTimeout(() => void ctx.close(), 500);
  } catch {
    /* autoplay policy */
  }
}

function orderTypeLabel(type: string) {
  return type.replace("_", " ");
}

export function NewOrderAlert() {
  const router = useRouter();
  const seen = useRef<Set<number>>(new Set());
  const initialized = useRef(false);
  const [orders, setOrders] = useState<PendingOrder[]>([]);
  const [expanded, setExpanded] = useState(true);
  const [flash, setFlash] = useState(false);

  useEffect(() => {
    try {
      const v = sessionStorage.getItem(EXPANDED_STORAGE);
      if (v === "0") setExpanded(false);
    } catch {
      /* ignore */
    }
  }, []);

  const setExpandedPersist = useCallback((open: boolean) => {
    setExpanded(open);
    try {
      sessionStorage.setItem(EXPANDED_STORAGE, open ? "1" : "0");
    } catch {
      /* ignore */
    }
  }, []);

  const notifyFresh = useCallback(
    (fresh: PendingOrder[]) => {
      playNewOrderChime();
      setExpandedPersist(true);
      setFlash(true);
      window.setTimeout(() => setFlash(false), 3500);

      for (const o of fresh) {
        toast.custom(
          () => (
            <div className="flex w-full max-w-sm items-start gap-3 rounded-[var(--radius-lg)] border border-accent/50 bg-bg-elevated p-4 shadow-[0_12px_40px_rgba(245,158,11,0.25)]">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-accent text-on-accent shadow-[0_4px_14px_rgba(245,158,11,0.45)]">
                <BellRing className="size-5" aria-hidden />
              </span>
              <div className="min-w-0 flex-1">
                <p className="font-semibold text-text">
                  New order #{o.orderNumber}
                </p>
                <p className="mt-0.5 text-sm text-text-muted">
                  {o.customerName?.trim() || "Customer"} ·{" "}
                  {orderTypeLabel(o.type)}
                </p>
                <p className="mt-1 text-sm font-bold text-accent">
                  {formatETB(o.totalSantim)}
                </p>
                <Button
                  type="button"
                  size="sm"
                  className="mt-3 h-8"
                  onClick={() => {
                    router.push(`/admin/orders?highlight=${o.id}`);
                    toast.dismiss();
                  }}
                >
                  Accept now
                  <ChevronRight className="ml-1 size-4" aria-hidden />
                </Button>
              </div>
            </div>
          ),
          { duration: 14_000, position: "top-right" },
        );
      }
    },
    [router, setExpandedPersist],
  );

  useEffect(() => {
    let cancelled = false;

    async function poll() {
      try {
        const res = await fetch("/api/admin/orders/pending", {
          cache: "no-store",
        });
        if (!res.ok) return;
        const data = (await res.json()) as { orders: PendingOrder[] };
        if (cancelled) return;

        const fresh = data.orders.filter((o) => !seen.current.has(o.orderNumber));
        if (initialized.current && fresh.length > 0) {
          notifyFresh(fresh);
        }
        for (const o of data.orders) {
          seen.current.add(o.orderNumber);
        }
        initialized.current = true;
        setOrders(data.orders);
      } catch {
        /* ignore */
      }
    }

    void poll();
    const id = window.setInterval(poll, 5000);
    return () => {
      cancelled = true;
      window.clearInterval(id);
    };
  }, [notifyFresh]);

  if (orders.length === 0) return null;

  const panelW = expanded ? 352 : 56;
  const panelH = expanded ? 360 : 56;

  return (
    <FloatingOrderWidget
      orders={orders}
      flash={flash}
      expanded={expanded}
      width={panelW}
      height={panelH}
      onHide={() => setExpandedPersist(false)}
      onShow={() => setExpandedPersist(true)}
      onOpen={(orderId) => router.push(`/admin/orders?highlight=${orderId}`)}
    />
  );
}

function FloatingOrderWidget({
  orders,
  flash,
  expanded,
  width,
  height,
  onHide,
  onShow,
  onOpen,
}: {
  orders: PendingOrder[];
  flash: boolean;
  expanded: boolean;
  width: number;
  height: number;
  onHide: () => void;
  onShow: () => void;
  onOpen: (id: string) => void;
}) {
  const { pos, onPointerDown, onPointerMove, onPointerUp } = useDraggableFloating(
    width,
    height,
    expanded,
  );

  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  if (!pos || !mounted) return null;

  if (!expanded) {
    const fab = (
      <button
        type="button"
        className={cn(
          "fixed flex size-14 touch-none items-center justify-center rounded-full border-2 border-accent bg-accent text-on-accent shadow-[0_8px_32px_rgba(245,158,11,0.5)]",
          FLOATING_ORDER_Z,
          "cursor-grab active:cursor-grabbing motion-safe:animate-[new-order-badge-pulse_1.5s_ease-in-out_infinite]",
        )}
        style={{ left: pos.x, top: pos.y }}
        aria-label={`${orders.length} pending orders — drag or tap to open`}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={(e) => {
          const dragged = onPointerUp(e);
          if (!dragged) onShow();
        }}
        onPointerCancel={onPointerUp}
      >
        <BellRing className="size-6 pointer-events-none" aria-hidden />
        <span className="pointer-events-none absolute -right-1 -top-1 flex min-w-6 items-center justify-center rounded-full bg-danger px-1.5 py-0.5 text-xs font-bold text-white shadow-md">
          {orders.length > 9 ? "9+" : orders.length}
        </span>
      </button>
    );
    return createPortal(fab, document.body);
  }

  const panel = (
    <PendingPanel
      orders={orders}
      flash={flash}
      pos={pos}
      width={width}
      onDragStart={onPointerDown}
      onDragMove={onPointerMove}
      onDragEnd={onPointerUp}
      onHide={onHide}
      onOpen={onOpen}
    />
  );
  return createPortal(panel, document.body);
}

function PendingPanel({
  orders,
  flash,
  pos,
  width,
  onDragStart,
  onDragMove,
  onDragEnd,
  onHide,
  onOpen,
}: {
  orders: PendingOrder[];
  flash: boolean;
  pos: PanelPos;
  width: number;
  onDragStart: (e: ReactPointerEvent<HTMLElement>) => void;
  onDragMove: (e: ReactPointerEvent<HTMLElement>) => void;
  onDragEnd: (e: ReactPointerEvent<HTMLElement>) => boolean;
  onHide: () => void;
  onOpen: (id: string) => void;
}) {
  const totalSantim = orders.reduce((s, o) => s + o.totalSantim, 0);

  return (
    <aside
      className={cn(
        "new-order-alert-panel fixed overflow-hidden rounded-[var(--radius-xl)] border-2 border-accent/70 bg-gradient-to-b from-[#1a1608] to-bg-elevated shadow-2xl",
        FLOATING_ORDER_Z,
        flash && "new-order-alert-panel--flash",
      )}
      style={{ left: pos.x, top: pos.y, width }}
      role="alert"
      aria-live="assertive"
    >
      <div
        className="touch-none cursor-grab border-b border-accent/30 bg-accent/10 active:cursor-grabbing"
        onPointerDown={onDragStart}
        onPointerMove={onDragMove}
        onPointerUp={(e) => {
          onDragEnd(e);
        }}
        onPointerCancel={(e) => {
          onDragEnd(e);
        }}
      >
        <div className="relative px-3 pb-2 pt-2">
          <div
            className="flex justify-center py-0.5 text-text-subtle"
            aria-hidden
          >
            <GripHorizontal className="size-5 opacity-60" />
          </div>
          <div
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_20%_0%,rgba(245,158,11,0.35),transparent_55%)]"
            aria-hidden
          />
          <div className="relative flex items-start justify-between gap-2">
            <div className="pointer-events-none flex items-start gap-3">
              <span className="relative flex size-10 shrink-0 items-center justify-center rounded-full bg-accent text-on-accent shadow-[0_6px_20px_rgba(245,158,11,0.45)]">
                <BellRing
                  className={cn("size-5", flash && "motion-safe:animate-bounce")}
                  aria-hidden
                />
                <span className="absolute -right-0.5 -top-0.5 size-2.5 rounded-full bg-danger ring-2 ring-bg-elevated motion-safe:animate-pulse" />
              </span>
              <div>
                <p className="font-[family-name:var(--font-heading)] text-sm font-bold tracking-tight text-text">
                  Pending orders
                </p>
                <p className="text-[11px] text-text-muted">
                  Drag to move · {orders.length} waiting ·{" "}
                  {formatETB(totalSantim)}
                </p>
              </div>
            </div>
            <button
              type="button"
              className="rounded-full p-1.5 text-text-muted transition hover:bg-surface-2 hover:text-text"
              aria-label="Close"
              onPointerDown={(e) => e.stopPropagation()}
              onClick={onHide}
            >
              <X className="size-4" />
            </button>
          </div>
        </div>
      </div>

      <ul className="max-h-[min(40vh,280px)] space-y-2 overflow-y-auto p-3">
        {orders.slice(0, 6).map((o) => (
          <li key={o.id}>
            <button
              type="button"
              className="flex w-full items-center gap-3 rounded-[var(--radius-lg)] border border-border/80 bg-surface/90 px-3 py-2.5 text-left transition hover:border-accent/50 hover:bg-surface-2"
              onClick={() => onOpen(o.id)}
            >
              <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-accent-soft text-accent">
                <ShoppingBag className="size-4" aria-hidden />
              </span>
              <span className="min-w-0 flex-1">
                <span className="flex items-center gap-2">
                  <span className="font-semibold text-text">#{o.orderNumber}</span>
                  <span className="rounded-full bg-surface-3 px-2 py-0.5 text-[10px] font-medium uppercase tracking-wide text-text-subtle">
                    {orderTypeLabel(o.type)}
                  </span>
                </span>
                <span className="mt-0.5 block truncate text-xs text-text-muted">
                  {o.customerName?.trim() || "Walk-in customer"}
                </span>
              </span>
              <span className="shrink-0 text-sm font-bold tabular-nums text-accent">
                {formatETB(o.totalSantim)}
              </span>
            </button>
          </li>
        ))}
      </ul>

      <div className="flex flex-col gap-2 border-t border-border/80 bg-bg/80 p-3">
        <Button asChild size="lg" className="w-full shadow-[0_8px_24px_rgba(245,158,11,0.35)]">
          <Link href="/admin/orders?status=pending">
            Open order queue
            <ChevronRight className="size-4" aria-hidden />
          </Link>
        </Button>
        {orders.length > 6 ? (
          <p className="text-center text-[10px] text-text-subtle">
            +{orders.length - 6} more in queue
          </p>
        ) : null}
      </div>
    </aside>
  );
}