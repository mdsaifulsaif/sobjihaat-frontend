"use client";

import { useState } from "react";
import Link from "next/link";
import { format } from "date-fns";
import { useGetDashboardOverviewQuery } from "@/redux/api/dashboardApi";
import { StatusBadge } from "@/components/account/orderUi";

type RangeType = "today" | "weekly" | "monthly" | "yearly" | "all";

const RANGES: { value: RangeType; label: string }[] = [
  { value: "today", label: "Today" },
  { value: "weekly", label: "This week" },
  { value: "monthly", label: "This month" },
  { value: "yearly", label: "This year" },
  { value: "all", label: "All time" },
];

const money = (n: number) => `৳${Number(n || 0).toLocaleString("en-US")}`;

// Rider এর home — site এর design এ (cream পেজ, সাদা card, সবুজ accent)
const RiderDashboardPage = () => {
  const [range, setRange] = useState<RangeType>("weekly");
  const { data, isLoading, isFetching, refetch } = useGetDashboardOverviewQuery({ range });

  const dashboard = data?.data;
  const rider = dashboard?.rider;
  const summary = dashboard?.summary;
  const earnings = dashboard?.earnings;
  const chart = dashboard?.chart;
  const recentOrders = dashboard?.recentOrders || [];
  const rangeLabel = RANGES.find((r) => r.value === range)?.label.toLowerCase() || "this period";

  const stats = [
    { title: "Total deliveries", value: String(summary?.totalDeliveries || 0), sub: `${summary?.rangeDeliveries || 0} ${rangeLabel}` },
    { title: "Total earnings", value: money(earnings?.total), sub: `${money(earnings?.range)} ${rangeLabel}` },
    { title: "Pending payout", value: money(earnings?.pendingPayout), sub: "Awaiting approval" },
    { title: "Orders to deliver", value: String(summary?.pendingDeliveries || 0), sub: `${summary?.outForDelivery || 0} on the way` },
  ];

  const actions = [
    { label: "Find orders", text: "Pick up new orders near you", href: "/rider-dashboard/orders" },
    { label: "Request payout", text: "Withdraw your earnings", href: "/rider-dashboard/payout/request" },
    { label: "Earnings", text: "See every taka you earned", href: "/rider-dashboard/earnings" },
  ];

  const labels: string[] = chart?.labels || [];
  const earnArr: number[] = chart?.earnings || [];
  const delArr: number[] = chart?.deliveries || [];
  const maxEarning = Math.max(...earnArr, 1);
  const maxDelivery = Math.max(...delArr, 1);
  const rating = Number(rider?.rating || 5);
  const status = rider?.status || "offline";

  if (isLoading) {
    return (
      <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
        <div className="mm-card animate-pulse" style={{ height: 120 }} />
        <div className="mm-card animate-pulse" style={{ height: 320 }} />
      </div>
    );
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 24, maxWidth: 1240, margin: "0 auto" }}>
      <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "flex-end", gap: 16 }}>
        <div>
          <div className="mm-eyebrow">Rider dashboard</div>
          <h1 className="mm-serif" style={{ fontSize: "clamp(28px, 4vw, 36px)", fontWeight: 600, margin: "6px 0 0", lineHeight: 1.3 }}>
            Welcome back, {rider?.fullName?.split(" ")[0] || "Rider"}
          </h1>
        </div>
        <button type="button" className="mm-ob" onClick={() => refetch()} disabled={isFetching}>
          {isFetching ? "Refreshing…" : "Refresh"}
        </button>
      </div>

      <section className="mm-card" style={{ padding: 24, display: "flex", flexWrap: "wrap", gap: 20, alignItems: "center" }}>
        <span style={{ width: 64, height: 64, borderRadius: "50%", background: "var(--mm-green)", color: "var(--mm-cream)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 24, fontWeight: 700, flex: "none" }}>
          {rider?.fullName?.charAt(0)?.toUpperCase() || "R"}
        </span>
        <div style={{ flex: "1 1 220px", minWidth: 0 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
            <span className="mm-serif" style={{ fontSize: 22, fontWeight: 600 }}>{rider?.fullName}</span>
            <span className="mm-st-badge" style={{ background: status === "online" ? "var(--mm-green)" : status === "busy" ? "#F6EBD0" : "#F1EEE5", color: status === "online" ? "var(--mm-cream)" : status === "busy" ? "#8A5A12" : "#3E4A41", textTransform: "capitalize" }}>
              {status}
            </span>
          </div>
          <div className="mm-cap" style={{ fontSize: 15, marginTop: 4 }}>
            {rider?.phone || "—"} · <span style={{ textTransform: "capitalize" }}>{rider?.vehicleType || "—"}</span> · ★ {rating.toFixed(1)}
          </div>
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
          {(rider?.assignedAreas || []).map((a: any) => (
            <span key={a._id} className="mm-st-badge" style={{ background: "var(--mm-sage)", color: "var(--mm-green)" }}>{a.name}</span>
          ))}
        </div>
      </section>

      <div className="mm-tabs" role="tablist" aria-label="Time range">
        {RANGES.map((r) => (
          <button key={r.value} type="button" role="tab" aria-selected={range === r.value} onClick={() => setRange(r.value)}>
            {r.label}
          </button>
        ))}
      </div>

      <div className="mm-rd-stats">
        {stats.map((s) => (
          <div key={s.title} className="mm-card" style={{ padding: 22 }}>
            <div className="mm-cap" style={{ fontSize: 14 }}>{s.title}</div>
            <div className="mm-serif" style={{ fontSize: 30, fontWeight: 700, marginTop: 6, lineHeight: 1.2 }}>{s.value}</div>
            <div className="mm-cap" style={{ marginTop: 4 }}>{s.sub}</div>
          </div>
        ))}
      </div>

      <div className="mm-rd-2col">
        <section className="mm-card" style={{ padding: 24 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", flexWrap: "wrap", gap: 12 }}>
            <h2 className="mm-serif" style={{ fontSize: 20, fontWeight: 600, margin: 0 }}>Earnings, {rangeLabel}</h2>
            <span className="mm-cap" style={{ display: "flex", gap: 14 }}>
              <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}><i style={{ width: 10, height: 10, borderRadius: "50%", background: "var(--mm-green)" }} />Earnings</span>
              <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}><i style={{ width: 10, height: 10, borderRadius: "50%", background: "var(--mm-sage-3)" }} />Deliveries</span>
            </span>
          </div>
          {labels.length === 0 ? (
            <p className="mm-cap" style={{ height: 220, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 15 }}>
              No deliveries {rangeLabel}.
            </p>
          ) : (
            <div style={{ height: 240, display: "flex", alignItems: "flex-end", gap: 8, marginTop: 24 }}>
              {labels.map((label, i) => {
                const earn = earnArr[i] || 0;
                const del = delArr[i] || 0;
                return (
                  <div key={i} style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }} title={`${label}: ${money(earn)} · ${del} deliveries`}>
                    <div style={{ width: "100%", height: 200, display: "flex", alignItems: "flex-end", justifyContent: "center", gap: 4 }}>
                      <span style={{ width: "40%", maxWidth: 22, height: `${Math.max((earn / maxEarning) * 100, earn ? 3 : 1)}%`, background: "var(--mm-green)", borderRadius: "6px 6px 0 0" }} />
                      <span style={{ width: "40%", maxWidth: 22, height: `${Math.max((del / maxDelivery) * 100, del ? 3 : 1)}%`, background: "var(--mm-sage-3)", borderRadius: "6px 6px 0 0" }} />
                    </div>
                    <span className="mm-cap" style={{ fontSize: 12, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", maxWidth: "100%" }}>{label}</span>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        <section style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {actions.map((a) => (
            <Link key={a.href} href={a.href} className="mm-ocard" style={{ padding: "18px 20px", display: "flex", alignItems: "center", gap: 12 }}>
              <span style={{ flex: 1, minWidth: 0 }}>
                <span style={{ display: "block", fontWeight: 600, fontSize: 16 }}>{a.label}</span>
                <span className="mm-cap" style={{ display: "block" }}>{a.text}</span>
              </span>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--mm-green)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
            </Link>
          ))}
          <div style={{ background: "var(--mm-sage)", borderRadius: "var(--mm-r)", padding: "18px 20px" }}>
            <div className="mm-row"><span>Total earned</span><strong>{money(earnings?.total)}</strong></div>
            <div className="mm-row"><span>Waiting for payout</span><strong>{money(earnings?.pendingPayout)}</strong></div>
            <div className="mm-row"><span style={{ textTransform: "capitalize" }}>{rangeLabel}</span><strong style={{ color: "var(--mm-green)" }}>{money(earnings?.range)}</strong></div>
          </div>
        </section>
      </div>

      <section className="mm-card" style={{ overflow: "hidden" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "20px 24px", borderBottom: "1px solid #EFEBDF" }}>
          <h2 className="mm-serif" style={{ fontSize: 20, fontWeight: 600, margin: 0 }}>Recent orders</h2>
          <Link href="/rider-dashboard/orders" style={{ fontSize: 15, fontWeight: 600, color: "var(--mm-green)" }}>View all</Link>
        </div>
        {recentOrders.length === 0 ? (
          <p className="mm-cap" style={{ padding: 48, textAlign: "center", fontSize: 15 }}>No orders yet.</p>
        ) : (
          recentOrders.map((o: any, i: number) => (
            <div key={o._id} style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "8px 20px", padding: "16px 24px", borderTop: i ? "1px solid #EFEBDF" : 0 }}>
              <span style={{ fontWeight: 700, color: "var(--mm-green)", minWidth: 150 }}>#{o.orderNumber}</span>
              <span style={{ flex: "1 1 160px", minWidth: 0 }}>
                <span style={{ display: "block", fontWeight: 600 }}>{o.deliveryAddress?.name || "Customer"}</span>
                <span className="mm-cap">{o.deliveryAddress?.phone || "—"}</span>
              </span>
              <StatusBadge status={o.status} />
              <span className="mm-cap" style={{ minWidth: 90 }}>{o.createdAt ? format(new Date(o.createdAt), "dd MMM yyyy") : ""}</span>
              <span className="mm-serif" style={{ fontWeight: 700, fontSize: 17, minWidth: 70, textAlign: "right" }}>{money(o.totalAmount)}</span>
            </div>
          ))
        )}
      </section>
    </div>
  );
};

export default RiderDashboardPage;
