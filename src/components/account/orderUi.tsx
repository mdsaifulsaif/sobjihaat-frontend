"use client";

import { useEffect, useState } from "react";
import { toast } from "react-hot-toast";
import { useCancelOrderMutation } from "@/redux/api/orderApi";

// অর্ডার status এর রং — design এর badge palette
const STATUS: Record<string, { bg: string; fg: string; label: string; note: string }> = {
  pending: { bg: "#F6EBD0", fg: "#8A5A12", label: "Pending", note: "Waiting for confirmation" },
  confirmed: { bg: "var(--mm-sage)", fg: "var(--mm-green)", label: "Confirmed", note: "Order confirmed" },
  assigned: { bg: "var(--mm-sage)", fg: "var(--mm-green)", label: "Rider assigned", note: "A rider has been assigned" },
  processing: { bg: "var(--mm-sage)", fg: "var(--mm-green)", label: "Packing", note: "Your items are being packed" },
  shipped: { bg: "var(--mm-sage)", fg: "var(--mm-green)", label: "Packing", note: "Your items are being packed" },
  out_for_delivery: { bg: "var(--mm-sage-2)", fg: "var(--mm-green)", label: "On the way", note: "Out for delivery" },
  delivered: { bg: "var(--mm-green)", fg: "var(--mm-cream)", label: "Delivered", note: "Delivered" },
  cancelled: { bg: "#F8EBE5", fg: "#9A3F1B", label: "Cancelled", note: "This order was cancelled" },
  returned: { bg: "#F1EEE5", fg: "#3E4A41", label: "Returned", note: "This order was returned" },
};

export const statusInfo = (s?: string) =>
  STATUS[s || ""] || { bg: "#F1EEE5", fg: "#3E4A41", label: (s || "Unknown").replace(/_/g, " "), note: "" };

export function StatusBadge({ status }: { status?: string }) {
  const st = statusInfo(status);
  return (
    <span className="mm-st-badge" style={{ background: st.bg, color: st.fg }}>
      {st.label}
    </span>
  );
}

const PAY_LABEL: Record<string, string> = { cod: "COD", online: "Online", bkash: "bKash", nagad: "Nagad", card: "Card" };

export function PaymentBadge({ method, status }: { method?: string; status?: string }) {
  const paid = status === "paid";
  return (
    <span className="mm-st-badge" style={{ background: paid ? "var(--mm-sage)" : "#F1EEE5", color: paid ? "var(--mm-green)" : "#3E4A41" }}>
      {PAY_LABEL[method || ""] || (method || "COD").toUpperCase()} · {(status || "unpaid").replace(/_/g, " ").replace(/^\w/, (c) => c.toUpperCase())}
    </span>
  );
}

export const canCancel = (status?: string) => status === "pending" || status === "confirmed";

const REASONS = [
  "Changed my mind",
  "Ordered wrong product",
  "Found better price elsewhere",
  "Delivery time is too long",
  "Need to change delivery address",
  "Other",
];

type CancelProps = {
  order: { _id: string; orderNumber?: string; paymentStatus?: string; totalAmount?: number } | null;
  onClose: () => void;
  onDone: () => void;
};

// My orders আর Order details — দুই জায়গায় একই cancel modal
export function CancelOrderModal({ order, onClose, onDone }: CancelProps) {
  const [reason, setReason] = useState("");
  const [custom, setCustom] = useState("");
  const [cancelOrder, { isLoading }] = useCancelOrderMutation();

  useEffect(() => {
    if (!order) return;
    setReason("");
    setCustom("");
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [order, onClose]);

  if (!order) return null;

  const submit = async () => {
    const finalReason = (reason === "Other" ? custom : reason).trim();
    if (!finalReason) {
      toast.error("Please choose a reason");
      return;
    }
    try {
      await cancelOrder({ id: order._id, reason: finalReason }).unwrap();
      toast.success("Order cancelled");
      onDone();
    } catch (err: any) {
      toast.error(err?.data?.message || err?.message || "Could not cancel the order");
    }
  };

  return (
    <div className="mm-overlay" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div role="dialog" aria-modal="true" aria-labelledby="cancel-title" className="mm-dialog" style={{ maxWidth: 480, padding: 28, marginTop: 64 }}>
        <h2 id="cancel-title" className="mm-serif" style={{ fontSize: 24, fontWeight: 600, margin: 0 }}>
          Cancel order #{order.orderNumber}?
        </h2>
        {order.paymentStatus === "paid" && (
          <p style={{ margin: "8px 0 0", fontSize: 15, color: "var(--mm-green)" }}>
            Your paid amount of ৳{order.totalAmount} will be refunded.
          </p>
        )}
        <div className="mm-label" style={{ marginTop: 20 }}>Why are you cancelling?</div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
          {REASONS.map((r) => (
            <button key={r} type="button" className="mm-opt" aria-pressed={reason === r} onClick={() => setReason(r)} style={{ fontSize: 14 }}>
              {r}
            </button>
          ))}
        </div>
        {reason === "Other" && (
          <textarea
            className="mm-field"
            rows={2}
            style={{ marginTop: 12 }}
            placeholder="Tell us the reason"
            value={custom}
            onChange={(e) => setCustom(e.target.value)}
          />
        )}
        <div style={{ display: "flex", justifyContent: "flex-end", gap: 10, marginTop: 24, flexWrap: "wrap" }}>
          <button type="button" className="mm-ob" onClick={onClose} disabled={isLoading}>Keep order</button>
          <button type="button" className="mm-ob dng" onClick={submit} disabled={isLoading}>
            {isLoading ? "Cancelling…" : "Cancel order"}
          </button>
        </div>
      </div>
    </div>
  );
}
