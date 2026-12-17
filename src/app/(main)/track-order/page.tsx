"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useSession } from "next-auth/react";
import { toast } from "react-hot-toast";
import { useGetMyOrdersQuery, useTrackOrderQuery } from "@/redux/api/orderApi";
import OrderDetailView from "@/components/account/OrderDetailView";

const errorMessage = (error: unknown) =>
  (error as { data?: { message?: string } })?.data?.message ||
  "We couldn't find an order with that number. Please check it and try again.";

function TrackOrderContent() {
  const params = useSearchParams();
  const router = useRouter();
  const { status } = useSession();

  const initial = params.get("orderNumber") || params.get("id") || "";
  const [orderInput, setOrderInput] = useState(initial);
  // phone শুধু এই page এর state এ — URL এ রাখা হয় না
  const [phoneInput, setPhoneInput] = useState("");
  const [query, setQuery] = useState({ orderNumber: initial, phone: "" });

  const { data, isLoading, isFetching, error, refetch } = useTrackOrderQuery(
    { orderNumber: query.orderNumber, phone: query.phone || undefined },
    { skip: !query.orderNumber },
  );
  const order = data?.data;

  // লগইন থাকলে সাম্প্রতিক order এক চাপে track
  const { data: myOrders } = useGetMyOrdersQuery({ page: 1, limit: 5 }, { skip: status !== "authenticated" });
  const recent: { _id: string; orderNumber?: string; totalAmount?: number }[] = myOrders?.data?.orders || [];
  const mine = order && recent.some((r) => r._id === order._id);

  const track = (orderNumber: string, phone = "") => {
    setQuery({ orderNumber, phone });
    router.replace(`/track-order?orderNumber=${encodeURIComponent(orderNumber)}`, { scroll: false });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const value = orderInput.trim();
    if (!value) {
      toast.error("Please enter your order number");
      return;
    }
    track(value, phoneInput.trim());
  };

  const busy = isLoading || isFetching;

  return (
    <main className="mm-wrap" style={{ paddingTop: 32, paddingBottom: 96, maxWidth: 1080 }}>
      <nav aria-label="Breadcrumb" className="mm-cap" style={{ display: "flex", gap: 8, alignItems: "center", fontSize: 14 }}>
        <Link href="/" style={{ color: "var(--mm-muted)" }}>Home</Link>
        <span aria-hidden="true">/</span>
        <span style={{ color: "var(--mm-ink)", fontWeight: 600 }}>Track order</span>
      </nav>

      <section className="mm-track-hero">
        <div className="mm-eyebrow">Live tracking</div>
        <h1 className="mm-serif mm-shop-title" style={{ textTransform: "none" }}>Track your order</h1>
        <p style={{ margin: "6px 0 0", color: "var(--mm-text-2)", fontSize: 16, lineHeight: 1.55 }}>
          Enter the order number from your confirmation message. Add your phone number to see the full delivery address.
        </p>

        <form onSubmit={handleSubmit} className="mm-track-form">
          <div style={{ flex: "2 1 260px" }}>
            <label htmlFor="track-order" className="mm-label">Order number</label>
            <input
              id="track-order"
              className="mm-field"
              placeholder="e.g. ORD-20261217-0001"
              value={orderInput}
              onChange={(e) => setOrderInput(e.target.value)}
              autoComplete="off"
              spellCheck={false}
            />
          </div>
          <div style={{ flex: "1 1 200px" }}>
            <label htmlFor="track-phone" className="mm-label">
              Phone <span className="mm-cap" style={{ fontWeight: 400 }}>(optional)</span>
            </label>
            <input
              id="track-phone"
              className="mm-field"
              type="tel"
              inputMode="tel"
              placeholder="01XXX-XXXXXX"
              value={phoneInput}
              onChange={(e) => setPhoneInput(e.target.value)}
              autoComplete="tel"
            />
          </div>
          <button type="submit" className="mm-btn mm-btn-d" disabled={busy} style={{ minHeight: 48, alignSelf: "flex-end" }}>
            {busy ? "Tracking…" : "Track order"}
          </button>
        </form>

        {recent.length > 0 && (
          <div style={{ marginTop: 20 }}>
            <div className="mm-cap" style={{ marginBottom: 8 }}>Your recent orders</div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
              {recent.map((r) => {
                const num = r.orderNumber || r._id;
                const active = query.orderNumber === num;
                return (
                  <button
                    key={r._id}
                    type="button"
                    className="mm-chip mm-track-chip"
                    aria-pressed={active}
                    onClick={() => {
                      setOrderInput(num);
                      track(num);
                    }}
                  >
                    #{r.orderNumber || r._id.slice(-6)} · ৳{Number(r.totalAmount || 0).toLocaleString("en-US")}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </section>

      {query.orderNumber && isLoading && (
        <div aria-busy="true">
          <div className="mm-card animate-pulse" style={{ height: 140, marginTop: 20 }} />
          <div className="mm-card animate-pulse" style={{ height: 320, marginTop: 24 }} />
        </div>
      )}

      {query.orderNumber && error && !isLoading && (
        <div className="mm-shop-empty" style={{ marginTop: 24 }} role="alert">
          <p style={{ fontWeight: 600, fontSize: 18, margin: 0 }}>Order not found</p>
          <p className="mm-cap" style={{ fontSize: 15, margin: "6px auto 18px", maxWidth: 440 }}>{errorMessage(error)}</p>
          {status === "authenticated" && <Link href="/my-orders" className="mm-ob">View my orders</Link>}
        </div>
      )}

      {order && !error && (
        <OrderDetailView
          order={order}
          refetch={refetch}
          eyebrow="Tracking order"
          actions={
            <>
              <button type="button" className="mm-ob" onClick={() => refetch()} disabled={isFetching}>
                {isFetching ? "Refreshing…" : "Refresh"}
              </button>
              {mine && <Link href={`/my-orders/${order._id}`} className="mm-ob pri">Manage order</Link>}
            </>
          }
        />
      )}
    </main>
  );
}

export default function TrackOrderPage() {
  return (
    <Suspense fallback={<main className="mm-wrap" style={{ minHeight: "60vh" }} />}>
      <TrackOrderContent />
    </Suspense>
  );
}
