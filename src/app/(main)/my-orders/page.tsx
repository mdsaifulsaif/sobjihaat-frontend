"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { format } from "date-fns";
import { useGetMyOrdersQuery } from "@/redux/api/orderApi";
import { CancelOrderModal, PaymentBadge, StatusBadge, canCancel, statusInfo } from "@/components/account/orderUi";

const TABS = [
  { key: "all", label: "All" },
  { key: "pending", label: "Pending" },
  { key: "confirmed", label: "Confirmed" },
  { key: "processing", label: "Packing" },
  { key: "out_for_delivery", label: "On the way" },
  { key: "delivered", label: "Delivered" },
  { key: "cancelled", label: "Cancelled" },
];

const LIMIT = 6;

const Arrow = ({ d }: { d: string }) => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={d} />
  </svg>
);

// design: "My orders"
const MyOrdersPage = () => {
  const [activeTab, setActiveTab] = useState("all");
  const [page, setPage] = useState(1);
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [orderToCancel, setOrderToCancel] = useState<any | null>(null);

  // টাইপ থামার পর search
  useEffect(() => {
    const t = setTimeout(() => {
      setSearch(searchInput.trim());
      setPage(1);
    }, 350);
    return () => clearTimeout(t);
  }, [searchInput]);

  const { data, isLoading, isFetching, refetch } = useGetMyOrdersQuery({
    page,
    limit: LIMIT,
    status: activeTab === "all" ? undefined : activeTab,
    search: search || undefined,
  });

  const orders = data?.data?.orders || [];
  const total = data?.data?.total || 0;
  const counts: Record<string, number> = data?.data?.counts || {};
  const totalPages = Math.max(1, Math.ceil(total / LIMIT));

  return (
    <main className="mm-wrap" style={{ paddingTop: 32, paddingBottom: 96, maxWidth: 1080 }}>
      <nav aria-label="Breadcrumb" className="mm-cap" style={{ display: "flex", gap: 8, alignItems: "center" }}>
        <Link href="/">Home</Link>
        <span aria-hidden="true">/</span>
        <Link href="/profile">My account</Link>
        <span aria-hidden="true">/</span>
        <span style={{ color: "var(--mm-ink)", fontWeight: 600 }}>My orders</span>
      </nav>

      <div style={{ display: "flex", flexWrap: "wrap", gap: 16, justifyContent: "space-between", alignItems: "flex-end", marginTop: 20 }}>
        <div>
          <div className="mm-eyebrow">My account</div>
          <h1 className="mm-serif" style={{ fontSize: "clamp(30px, 5vw, 40px)", lineHeight: 1.35, fontWeight: 600, margin: "8px 0 0" }}>My orders</h1>
          <p style={{ margin: "4px 0 0", color: "#3E4A41", fontSize: 16 }}>
            {counts.all ?? total} order{(counts.all ?? total) === 1 ? "" : "s"} found
          </p>
        </div>
        <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
          <Link href="/track-order" className="mm-ob pri">Track any order</Link>
          <button type="button" className="mm-ob" onClick={() => refetch()} disabled={isFetching}>
            {isFetching ? "Refreshing…" : "Refresh"}
          </button>
        </div>
      </div>

      <div style={{ display: "flex", flexWrap: "wrap", gap: "12px 20px", alignItems: "center", justifyContent: "space-between", marginTop: 28 }}>
        <div className="mm-tabs" role="tablist" aria-label="Order status">
          {TABS.map((t) => (
            <button
              key={t.key}
              type="button"
              role="tab"
              aria-selected={activeTab === t.key}
              onClick={() => {
                setActiveTab(t.key);
                setPage(1);
              }}
            >
              {t.label}
              {counts[t.key] ? <span style={{ fontSize: 12, opacity: 0.75 }}>{counts[t.key]}</span> : null}
            </button>
          ))}
        </div>
        <label className="mm-srch">
          <span className="mm-sr">Search by order number</span>
          <Arrow d="M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM21 21l-5-5" />
          <input type="search" placeholder="Search by order number" value={searchInput} onChange={(e) => setSearchInput(e.target.value)} />
        </label>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 16, marginTop: 24 }}>
        {isLoading ? (
          [0, 1, 2].map((k) => <div key={k} className="mm-ocard animate-pulse" style={{ height: 190 }} />)
        ) : orders.length === 0 ? (
          <div className="mm-card" style={{ padding: "64px 24px", textAlign: "center" }}>
            <div style={{ width: 64, height: 64, borderRadius: "50%", background: "var(--mm-sage)", color: "var(--mm-green)", margin: "0 auto 16px", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Arrow d="M3 7l9-4 9 4-9 4-9-4zM3 7v10l9 4 9-4V7M12 11v10" />
            </div>
            <div className="mm-serif" style={{ fontSize: 22, fontWeight: 600 }}>
              {search ? "No order matches that number" : activeTab === "all" ? "No orders yet" : "No orders with this status"}
            </div>
            <p className="mm-cap" style={{ fontSize: 15, margin: "8px 0 20px" }}>
              {activeTab === "all" && !search ? "Your orders will show up here." : "When an order reaches this stage it will show up here."}
            </p>
            <Link href="/search" className="mm-ob pri">Continue shopping</Link>
          </div>
        ) : (
          orders.map((o: any) => {
            const items = o.items || [];
            const shown = items.slice(0, 4);
            const st = statusInfo(o.status);
            const itemsText = items.length === 1 ? items[0].productName : `${items.length} items`;
            return (
              <article key={o._id} className="mm-ocard">
                <div style={{ padding: "20px 24px 18px" }}>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 12, justifyContent: "space-between", alignItems: "flex-start" }}>
                    <div>
                      <div style={{ display: "flex", flexWrap: "wrap", alignItems: "baseline", gap: "4px 14px" }}>
                        <Link href={`/my-orders/${o._id}`} className="mm-serif" style={{ fontSize: 19, fontWeight: 700, color: "var(--mm-green)" }}>
                          #{o.orderNumber || o._id?.slice(-8)?.toUpperCase()}
                        </Link>
                        <span className="mm-cap" style={{ fontSize: 14 }}>
                          {o.createdAt ? format(new Date(o.createdAt), "dd MMM yyyy, h:mm a") : "—"}
                        </span>
                      </div>
                      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 10 }}>
                        <StatusBadge status={o.status} />
                        <PaymentBadge method={o.paymentMethod} status={o.paymentStatus} />
                      </div>
                    </div>
                    <div style={{ textAlign: "right" }}>
                      <div className="mm-cap">Total amount</div>
                      <div className="mm-serif" style={{ fontSize: 26, fontWeight: 700, lineHeight: 1.3 }}>৳{Number(o.totalAmount || 0).toLocaleString("en-US")}</div>
                    </div>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 10, marginTop: 18 }}>
                    {shown.map((it: any, i: number) => (
                      <div key={i} title={it.productName} style={{ position: "relative", width: 56, height: 56, borderRadius: "var(--mm-r)", border: "1px solid var(--mm-line-soft)", background: "var(--mm-sage)", overflow: "hidden", flex: "none" }}>
                        {it.thumbnail && <Image src={it.thumbnail} alt="" fill sizes="56px" className="object-cover" />}
                      </div>
                    ))}
                    {items.length > 4 && <span className="mm-cap">+{items.length - 4}</span>}
                    <span className="mm-cap line-clamp-1" style={{ fontSize: 14, marginLeft: 6 }}>{itemsText}</span>
                  </div>
                </div>
                <div className="mm-ofoot">
                  <div style={{ display: "flex", alignItems: "center", gap: 14, flexWrap: "wrap" }}>
                    <span className="mm-cap" style={{ fontSize: 14 }}>
                      {o.deliveryAddress?.area?.name || o.deliveryAddress?.city || "Local delivery"}
                    </span>
                    {st.note && (
                      <>
                        <span aria-hidden="true" style={{ width: 3, height: 3, borderRadius: "50%", background: "#B9B4A5" }} />
                        <span style={{ fontSize: 14, color: st.fg === "#F6F3EC" ? "var(--mm-green)" : st.fg, fontWeight: 600 }}>{st.note}</span>
                      </>
                    )}
                  </div>
                  <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
                    {canCancel(o.status) && (
                      <button type="button" className="mm-tx" onClick={() => setOrderToCancel(o)}>Cancel order</button>
                    )}
                    {o.paymentMethod === "online" && o.paymentStatus === "unpaid" && o.status === "pending" && (
                      <Link href={`/payment/pending?order=${encodeURIComponent(o.orderNumber)}`} className="mm-ob">Pay now</Link>
                    )}
                    <Link href={`/track-order?orderNumber=${encodeURIComponent(o.orderNumber || o._id)}`} className="mm-ob">Track</Link>
                    <Link href={`/my-orders/${o._id}`} className="mm-ob pri">View details</Link>
                  </div>
                </div>
              </article>
            );
          })
        )}
      </div>

      {totalPages > 1 && (
        <nav aria-label="Pagination" style={{ display: "flex", justifyContent: "center", alignItems: "center", gap: 16, marginTop: 36 }}>
          <button type="button" className="mm-ic" aria-label="Previous page" style={{ border: "1px solid var(--mm-line)", background: "#fff", opacity: page === 1 ? 0.5 : 1 }} disabled={page === 1} onClick={() => setPage((p) => Math.max(1, p - 1))}>
            <Arrow d="M15 18l-6-6 6-6" />
          </button>
          <span style={{ fontSize: 15, fontWeight: 600 }}>Page {page} of {totalPages}</span>
          <button type="button" className="mm-ic" aria-label="Next page" style={{ border: "1px solid var(--mm-line)", background: "#fff", opacity: page === totalPages ? 0.5 : 1 }} disabled={page === totalPages} onClick={() => setPage((p) => Math.min(totalPages, p + 1))}>
            <Arrow d="M9 18l6-6-6-6" />
          </button>
        </nav>
      )}

      <CancelOrderModal
        order={orderToCancel}
        onClose={() => setOrderToCancel(null)}
        onDone={() => {
          setOrderToCancel(null);
          refetch();
        }}
      />
    </main>
  );
};

export default MyOrdersPage;
