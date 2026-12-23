"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import Image from "next/image";
import { format } from "date-fns";
import { toast } from "react-hot-toast";
import { useSocket } from "@/lib/socket";
import { CancelOrderModal, PaymentBadge, StatusBadge, canCancel } from "@/components/account/orderUi";
import { intlNumber, useStoreSettings } from "@/components/providers/StoreSettingsProvider";

// অর্ডার কোন ধাপে আছে
const STEPS = [
  { key: "pending", label: "Order placed" },
  { key: "confirmed", label: "Confirmed" },
  { key: "assigned", label: "Rider assigned" },
  { key: "processing", label: "Packing" },
  { key: "out_for_delivery", label: "On the way" },
  { key: "delivered", label: "Delivered" },
];

// প্রতিটা status এ customer কে কী বলা হবে
const NOTICE: Record<string, { title: string; text: string; bg: string; line: string; fg: string }> = {
  pending: { title: "Waiting for confirmation.", text: "We will notify you as soon as your order is confirmed.", bg: "#FBF4E2", line: "#F0E2BC", fg: "#6E4A10" },
  confirmed: { title: "Order confirmed.", text: "We are getting a rider ready for your order.", bg: "var(--mm-sage)", line: "var(--mm-sage-3)", fg: "var(--mm-green)" },
  assigned: { title: "Rider assigned.", text: "Your rider will pick up the order soon.", bg: "var(--mm-sage)", line: "var(--mm-sage-3)", fg: "var(--mm-green)" },
  processing: { title: "Packing your items.", text: "Your order will leave the store shortly.", bg: "var(--mm-sage)", line: "var(--mm-sage-3)", fg: "var(--mm-green)" },
  shipped: { title: "Packing your items.", text: "Your order will leave the store shortly.", bg: "var(--mm-sage)", line: "var(--mm-sage-3)", fg: "var(--mm-green)" },
  out_for_delivery: { title: "On the way.", text: "Keep your phone close, the rider may call you.", bg: "var(--mm-sage)", line: "var(--mm-sage-3)", fg: "var(--mm-green)" },
  delivered: { title: "Delivered.", text: "Thank you for shopping with us.", bg: "var(--mm-sage)", line: "var(--mm-sage-3)", fg: "var(--mm-green)" },
  cancelled: { title: "This order was cancelled.", text: "", bg: "#F8EBE5", line: "#E3C9BD", fg: "#9A3F1B" },
  returned: { title: "This order was returned.", text: "", bg: "#F1EEE5", line: "#E3DFD3", fg: "#3E4A41" },
};

const money = (n: number) => `৳${Number(n || 0).toLocaleString("en-US")}`;

type Props = {
  order: any;
  refetch: () => void;
  /** header এর ছোট লেখা — "Order details" / "Live tracking" */
  eyebrow?: string;
  backHref?: string;
  /** header এর ডান পাশের button গুলো */
  actions?: ReactNode;
  allowCancel?: boolean;
};

/** Order এর পুরো অবস্থা — my-orders/[id] আর track-order দুই জায়গায় একই design */
export default function OrderDetailView({ order, refetch, eyebrow = "Order details", backHref, actions, allowCancel = false }: Props) {
  const store = useStoreSettings();
  const [cancelOpen, setCancelOpen] = useState(false);
  const { socket } = useSocket();

  // status বদলালে socket দিয়ে সাথে সাথে আপডেট
  useEffect(() => {
    if (!socket || !order?._id) return;
    const room = `order-${order._id}`;
    socket.emit("join-room", room);
    const onUpdate = (payload: any) => {
      toast.success(payload?.message || "Order status updated");
      refetch();
    };
    socket.on("order-status-update", onUpdate);
    return () => {
      socket.off("order-status-update", onUpdate);
      socket.emit("leave-room", room);
    };
  }, [socket, order?._id, refetch]);

  const items = order.items || [];
  const timeline: any[] = order.statusTimeline || [];
  const isTerminal = order.status === "cancelled" || order.status === "returned";
  const current = order.status === "shipped" ? 3 : STEPS.findIndex((s) => s.key === order.status);
  const notice = NOTICE[order.status];
  const addr = order.deliveryAddress || {};
  const addressLine = [
    addr.houseNo && `House ${addr.houseNo}`,
    addr.road && `Road ${addr.road}`,
    addr.block && `Block ${addr.block}`,
    addr.area?.name,
    addr.city,
  ]
    .filter(Boolean)
    .join(", ");
  const itemLabel = `${items.length} item${items.length === 1 ? "" : "s"}`;

  return (
    <>
        <div className="mm-card" style={{ marginTop: 20, padding: 24, display: "flex", flexWrap: "wrap", gap: 16, justifyContent: "space-between", alignItems: "center" }}>
          <div style={{ display: "flex", gap: 16, alignItems: "center" }}>
            {backHref && (
              <Link href={backHref} className="mm-ic" aria-label="Back" style={{ border: "1px solid var(--mm-line)" }}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M15 18l-6-6 6-6" /></svg>
              </Link>
            )}
            <div>
              <div className="mm-cap">{eyebrow}</div>
              <h1 className="mm-serif" style={{ fontSize: 28, lineHeight: 1.3, fontWeight: 700, margin: "2px 0 0" }}>#{order.orderNumber}</h1>
              <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "8px 12px", marginTop: 10 }}>
                <StatusBadge status={order.status} />
                <PaymentBadge method={order.paymentMethod} status={order.paymentStatus} />
                <span className="mm-cap" style={{ fontSize: 14 }}>
                  Placed on {order.createdAt ? format(new Date(order.createdAt), "dd MMM yyyy, h:mm a") : "—"} · {itemLabel}
                </span>
              </div>
            </div>
          </div>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center" }}>
            {allowCancel && canCancel(order.status) && (
              <button type="button" className="mm-ob dng" onClick={() => setCancelOpen(true)}>Cancel order</button>
            )}
            {actions}
          </div>
        </div>

        <div style={{ display: "flex", flexWrap: "wrap", gap: 24, marginTop: 24, alignItems: "flex-start" }}>
          <div style={{ flex: "1 1 600px", minWidth: 0, display: "flex", flexDirection: "column", gap: 24 }}>
            <section className="mm-card" style={{ padding: "24px 24px 28px" }} aria-label="Order progress">
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 12 }}>
                <h2 className="mm-serif" style={{ fontSize: 20, fontWeight: 600, margin: 0 }}>Order progress</h2>
                {!isTerminal && (
                  <span className="mm-cap" style={{ display: "flex", alignItems: "center", gap: 6 }}>
                    <span style={{ width: 8, height: 8, borderRadius: "50%", background: "var(--mm-green)" }} />
                    Live updates
                  </span>
                )}
              </div>
              {notice && (
                <div style={{ marginTop: 16, background: notice.bg, border: `1px solid ${notice.line}`, borderRadius: "var(--mm-r)", padding: "12px 16px", fontSize: 15, color: notice.fg, lineHeight: 1.5 }}>
                  <strong>{notice.title}</strong> {notice.text}
                  {order.status === "cancelled" && order.cancelReason && <> Reason: {order.cancelReason}.</>}
                  {order.paymentStatus === "refunded" && <> Your payment of {money(order.totalAmount)} has been refunded.</>}
                </div>
              )}
              {!isTerminal && (
                <div className="mm-stp" style={{ marginTop: 28 }}>
                  <ol>
                    {STEPS.map((s, i) => {
                      const done = i < current || order.status === "delivered";
                      const active = i === current && order.status !== "delivered";
                      const at = timeline.find((t) => t.status === s.key)?.changedAt;
                      return (
                        <li key={s.key} style={{ ["--ln" as string]: i <= current ? "var(--mm-green)" : "var(--mm-line)" }}>
                          <div
                            className="dot"
                            style={{
                              background: done ? "var(--mm-green)" : active ? "#fff" : "var(--mm-sand)",
                              color: done ? "var(--mm-cream)" : active ? "var(--mm-green)" : "var(--mm-muted)",
                              border: active ? "2px solid var(--mm-green)" : 0,
                            }}
                            aria-current={active ? "step" : undefined}
                          >
                            {done ? "✓" : i + 1}
                          </div>
                          <div style={{ marginTop: 12, fontSize: 14, fontWeight: 600, color: i <= current ? "var(--mm-ink)" : "var(--mm-muted)", padding: "0 4px" }}>{s.label}</div>
                          <div className="mm-cap" style={{ fontSize: 12, marginTop: 2 }}>{at ? format(new Date(at), "dd MMM, h:mm a") : ""}</div>
                        </li>
                      );
                    })}
                  </ol>
                </div>
              )}
            </section>

            {order.assignedRider && (
              <section className="mm-card" style={{ padding: "20px 24px", display: "flex", gap: 16, alignItems: "center", flexWrap: "wrap" }}>
                <span style={{ width: 48, height: 48, borderRadius: "50%", background: "var(--mm-sage)", color: "var(--mm-green)", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, fontSize: 18, flex: "none" }}>
                  {order.assignedRider.fullName?.charAt(0) || "R"}
                </span>
                <div style={{ flex: "1 1 200px" }}>
                  <div className="mm-cap">Your rider</div>
                  <div style={{ fontWeight: 600, fontSize: 16 }}>{order.assignedRider.fullName}</div>
                  <div className="mm-cap">
                    {order.assignedRider.vehicleType?.replace("_", " ") || "Delivery rider"}
                    {order.assignedRider.vehicleNumber && ` · ${order.assignedRider.vehicleNumber}`}
                  </div>
                </div>
                {order.assignedRider.phone && (
                  <a href={`tel:${order.assignedRider.phone}`} className="mm-ob">Call rider</a>
                )}
              </section>
            )}

            <section className="mm-card" aria-label="Items">
              <div style={{ padding: "20px 24px", borderBottom: "1px solid #EFEBDF" }}>
                <h2 className="mm-serif" style={{ fontSize: 20, fontWeight: 600, margin: 0 }}>Order items ({items.length})</h2>
              </div>
              {items.map((it: any, i: number) => {
                const img = it.thumbnail || it.productID?.thumbnail;
                const unitPrice = it.salePrice || it.unitPrice;
                return (
                  <div key={i} style={{ display: "flex", alignItems: "center", gap: 16, padding: "20px 24px", flexWrap: "wrap", borderTop: i ? "1px solid #EFEBDF" : 0 }}>
                    <div style={{ position: "relative", width: 72, height: 72, borderRadius: "var(--mm-r)", background: "var(--mm-sage)", border: "1px solid var(--mm-line-soft)", overflow: "hidden", flex: "none" }}>
                      {img && <Image src={img} alt="" fill sizes="72px" className="object-cover" />}
                    </div>
                    <div style={{ flex: "1 1 160px", minWidth: 0 }}>
                      <div style={{ fontWeight: 600, fontSize: 16 }}>{it.productName}</div>
                      <div className="mm-cap" style={{ marginTop: 2 }}>
                        {money(unitPrice)} per {it.unit || "pcs"}
                        {it.weightOrVolume ? ` · ${it.weightOrVolume} ${it.unit || ""}` : ""}
                      </div>
                    </div>
                    <div style={{ fontSize: 15, width: 64, textAlign: "center", color: "#3E4A41" }}>
                      {it.quantity} {it.unit || "pcs"}
                    </div>
                    <div className="mm-serif" style={{ fontSize: 18, fontWeight: 700, width: 80, textAlign: "right" }}>{money(it.totalPrice)}</div>
                  </div>
                );
              })}
              <div style={{ background: "#FAF8F2", borderTop: "1px solid #EFEBDF", borderRadius: "0 0 var(--mm-r) var(--mm-r)", padding: "16px 24px" }}>
                <div className="mm-row" style={{ color: "#3E4A41" }}><span>Subtotal ({itemLabel})</span><span>{money(order.subtotal)}</span></div>
                {order.couponCode && (
                  <div className="mm-row" style={{ color: "var(--mm-green)" }}><span>Coupon ({order.couponCode})</span><span>−{money(order.couponDiscount)}</span></div>
                )}
                <div className="mm-row" style={{ color: "#3E4A41" }}>
                  <span>Delivery fee</span>
                  <span>{order.shippingCharge === 0 ? "Free" : money(order.shippingCharge)}</span>
                </div>
                <div className="mm-row" style={{ borderTop: "1px solid var(--mm-line-soft)", marginTop: 8, paddingTop: 14, fontWeight: 700, fontSize: 17, alignItems: "baseline" }}>
                  <span>{order.paymentStatus === "paid" ? "Total paid" : "Total to pay"}</span>
                  <span className="mm-serif" style={{ fontSize: 26 }}>{money(order.totalAmount)}</span>
                </div>
              </div>
            </section>
          </div>

          <aside style={{ flex: "1 1 300px", maxWidth: 400, minWidth: 0, display: "flex", flexDirection: "column", gap: 24 }}>
            <section className="mm-card" style={{ padding: "22px 24px" }}>
              <h2 className="mm-serif" style={{ fontSize: 20, fontWeight: 600, margin: "0 0 10px" }}>Order summary</h2>
              <div className="mm-row"><span className="mm-cap" style={{ fontSize: 15 }}>Order number</span><span style={{ fontWeight: 600, fontSize: 14 }}>{order.orderNumber}</span></div>
              <div className="mm-row"><span className="mm-cap" style={{ fontSize: 15 }}>Order date</span><span style={{ fontWeight: 600 }}>{order.createdAt ? format(new Date(order.createdAt), "dd MMM yyyy") : "—"}</span></div>
              <div className="mm-row"><span className="mm-cap" style={{ fontSize: 15 }}>Items</span><span style={{ fontWeight: 600 }}>{itemLabel}</span></div>
              <div className="mm-row"><span className="mm-cap" style={{ fontSize: 15 }}>Payment</span><span style={{ fontWeight: 600 }}>{order.paymentMethod === "cod" ? "Cash on delivery" : "Online"}</span></div>
              <div className="mm-row" style={{ borderTop: "1px solid #EFEBDF", marginTop: 6, paddingTop: 12, fontWeight: 700 }}><span>Total amount</span><span>{money(order.totalAmount)}</span></div>
            </section>

            <section className="mm-card" style={{ padding: "22px 24px" }}>
              <h2 className="mm-serif" style={{ fontSize: 20, fontWeight: 600, margin: "0 0 14px" }}>Delivery address</h2>
              <div style={{ fontWeight: 600, fontSize: 16 }}>{addr.name}</div>
              {addr.phone && <div style={{ marginTop: 10, color: "#3E4A41", fontSize: 15 }}>{addr.phone}</div>}
              {addressLine && <div style={{ marginTop: 8, color: "#3E4A41", fontSize: 15, lineHeight: 1.5 }}>{addressLine}</div>}
              {addr.deliveryNotes && <div className="mm-cap" style={{ marginTop: 10, fontSize: 14 }}>Note: {addr.deliveryNotes}</div>}
            </section>

            <section style={{ background: "var(--mm-sage)", borderRadius: "var(--mm-r)", padding: "22px 24px" }}>
              <div className="mm-serif" style={{ fontSize: 18, fontWeight: 600 }}>Need help with this order?</div>
              <p style={{ margin: "6px 0 16px", fontSize: 15, lineHeight: 1.55, color: "#3E4A41" }}>Call or WhatsApp us and we will sort it out quickly.</p>
              <a href={`tel:+${intlNumber(store.phone)}`} className="mm-ob" style={{ background: "#fff" }}>Call {store.phone}</a>
            </section>
          </aside>
        </div>

        <CancelOrderModal
          order={cancelOpen ? order : null}
          onClose={() => setCancelOpen(false)}
          onDone={() => {
            setCancelOpen(false);
            refetch();
          }}
        />
    </>
  );
}
