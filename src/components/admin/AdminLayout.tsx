// Rider panel এর shell — site এর MojutMart design এ (সবুজ sidebar, cream পেজ)
"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { signOut } from "next-auth/react";
import { FiHome, FiShoppingCart, FiLogOut, FiMenu, FiX, FiBell, FiCreditCard, FiDollarSign, FiClock, FiMapPin, FiUser, FiGlobe } from "react-icons/fi";
import { useSocket } from "@/lib/socket";
import { useGetMyRiderProfileQuery, useUpdateRiderStatusMutation } from "@/redux/api/riderApi";
import { toast } from "react-hot-toast";
import { useStoreSettings } from "@/components/providers/StoreSettingsProvider";

interface AdminLayoutProps {
  children: React.ReactNode;
}

const menuItems = [
  { name: "Dashboard", href: "/rider-dashboard", icon: FiHome },
  { name: "Orders", href: "/rider-dashboard/orders", icon: FiShoppingCart },
  { name: "Earnings", href: "/rider-dashboard/earnings", icon: FiDollarSign },
  { name: "Payout history", href: "/rider-dashboard/payout", icon: FiClock },
  { name: "Request payout", href: "/rider-dashboard/payout/request", icon: FiCreditCard },
  { name: "Profile", href: "/rider-dashboard/profile", icon: FiUser },
];

const pageTitle = (pathname: string) => {
  const match = [...menuItems].sort((a, b) => b.href.length - a.href.length).find((m) => pathname.startsWith(m.href));
  return match?.name || "Dashboard";
};

const AdminLayout: React.FC<AdminLayoutProps> = ({ children }) => {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const pathname = usePathname();
  const store = useStoreSettings();
  const router = useRouter();
  const notificationRef = useRef<HTMLDivElement>(null);

  const {
    notifications,
    unreadCount,
    riderAreas,
    isLoading,
    markAsRead,
    markAllAsRead,
  } = useSocket();

  // ✅ Rider Online Status State & Mutation
  const { data: riderProfileData, refetch: refetchRiderProfile } = useGetMyRiderProfileQuery(undefined);
  const [updateRiderStatus, { isLoading: isUpdatingStatus }] = useUpdateRiderStatusMutation();

  const riderProfile = riderProfileData?.data;
  // socket এর area নাম না এলে profile এর assignedAreas থেকে নেওয়া
  const areaNames: string[] = riderAreas?.length
    ? riderAreas
    : (riderProfile?.assignedAreas || []).map((a: any) => a?.name).filter(Boolean);
  // হাতে order থাকলে status "busy" — সেটাও online ধরা হয়
  const isOnline = !!riderProfile?.status && riderProfile.status !== "offline";

  const handleToggleOnline = async () => {
    const nextStatus = isOnline ? "offline" : "online";
    try {
      await updateRiderStatus({ status: nextStatus }).unwrap();
      toast.success(
        nextStatus === "online"
          ? "আপনি এখন অনলাইন আছেন! 🛵"
          : "আপনি এখন অফলাইনে আছেন। 💤"
      );
      refetchRiderProfile();
    } catch (err: any) {
      toast.error(err?.data?.message || "স্ট্যাটাস পরিবর্তন ব্যর্থ হয়েছে");
    }
  };

  // ✅ Request notification permission
  useEffect(() => {
    if (typeof window !== "undefined" && "Notification" in window) {
      Notification.requestPermission();
    }
  }, []);

  // ✅ Close notification dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (notificationRef.current && !notificationRef.current.contains(event.target as Node)) {
        setShowNotifications(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleNotificationClick = (notification: any) => {
    markAsRead(notification.id);
    setShowNotifications(false);
    router.push("/rider-dashboard/orders");
  };

  const formatTime = (timestamp: string) => {
    try {
      const date = new Date(timestamp);
      const now = new Date();
      const diffMs = now.getTime() - date.getTime();
      const diffMins = Math.floor(diffMs / 60000);
      const diffHours = Math.floor(diffMs / 3600000);
      const diffDays = Math.floor(diffMs / 86400000);

      if (diffMins < 1) return "Just now";
      if (diffMins < 60) return `${diffMins}m ago`;
      if (diffHours < 24) return `${diffHours}h ago`;
      if (diffDays < 7) return `${diffDays}d ago`;
      return date.toLocaleDateString();
    } catch {
      return "Just now";
    }
  };

  // ✅ আগে শুধু localStorage মুছত, session থেকে যেত — এখন আসল logout
  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("riderID");
    localStorage.removeItem("riderAreas");
    signOut({ callbackUrl: "/" });
  };

  const isActive = (href: string) => {
    if (href === "/rider-dashboard") {
      return pathname === href;
    }
    return pathname.startsWith(href);
  };

  // ✅ Get display text for areas
  const getAreaDisplayText = () => {
    if (areaNames.length === 0) return "No area yet";
    if (areaNames.length === 1) return areaNames[0];
    return `${areaNames.length} areas`;
  };

  // payout আর payout/request আলাদা — তাই payout শুধু নিজের পাতায় active
  const activeHref = (href: string) => (href === "/rider-dashboard/payout" ? pathname === href : isActive(href));

  if (isLoading) {
    return (
      <div className="mm-page mm-rd" style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <p className="mm-cap" style={{ fontSize: 15 }}>Loading rider data…</p>
      </div>
    );
  }

  const nav = (
    <nav aria-label="Rider menu" style={{ display: "flex", flexDirection: "column", gap: 4, padding: "8px 16px" }}>
      {menuItems.map((item) => {
        const active = activeHref(item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={() => setMobileMenuOpen(false)}
            aria-current={active ? "page" : undefined}
            className="mm-rd-link"
            title={sidebarOpen ? undefined : item.name}
          >
            <item.icon size={19} style={{ flex: "none" }} />
            {sidebarOpen && <span>{item.name}</span>}
          </Link>
        );
      })}
    </nav>
  );

  return (
    <div className="mm-page mm-rd" style={{ minHeight: "100vh" }}>
      {mobileMenuOpen && (
        <div onClick={() => setMobileMenuOpen(false)} aria-hidden="true" className="lg:hidden" style={{ position: "fixed", inset: 0, background: "rgba(23,38,30,.45)", zIndex: 40 }} />
      )}

      <aside className={`mm-rd-side ${sidebarOpen ? "" : "is-mini"} ${mobileMenuOpen ? "is-open" : ""}`}>
        <div className={`mm-rd-brand ${sidebarOpen ? "" : "is-mini"}`}>
          <Link href="/rider-dashboard" aria-label={`${store.siteName} rider panel`} className="mm-rd-logo">
            {sidebarOpen ? (
              <Image src={store.logo || "/images/mojutmart-logo.png"} alt={store.siteName} width={180} height={40} priority style={{ height: 36, width: "auto", maxWidth: 170, objectFit: "contain" }} />
            ) : (
              <Image src={store.favicon || "/images/mojutmart-icon.png"} alt={store.siteName} width={36} height={36} priority style={{ width: 36, height: 36, objectFit: "contain" }} />
            )}
          </Link>
          <button type="button" className="mm-rd-ic hidden lg:flex" onClick={() => setSidebarOpen(!sidebarOpen)} aria-label="Collapse menu">
            <FiMenu size={20} />
          </button>
          <button type="button" className="mm-rd-ic lg:hidden" onClick={() => setMobileMenuOpen(false)} aria-label="Close menu">
            <FiX size={20} />
          </button>
        </div>

        {nav}

        <div style={{ marginTop: "auto", padding: 16, borderTop: "1px solid var(--mm-line)", display: "flex", flexDirection: "column", gap: 4 }}>
          <Link href="/" className="mm-rd-link">
            <FiGlobe size={19} style={{ flex: "none" }} />
            {sidebarOpen && <span>Back to shop</span>}
          </Link>
          <button type="button" onClick={handleLogout} className="mm-rd-link">
            <FiLogOut size={19} style={{ flex: "none" }} />
            {sidebarOpen && <span>Log out</span>}
          </button>
        </div>
      </aside>

      <div className={sidebarOpen ? "lg:ml-[264px]" : "lg:ml-[84px]"} style={{ transition: "margin .25s" }}>
        <header className="mm-rd-top">
          <div style={{ display: "flex", alignItems: "center", gap: 12, minWidth: 0 }}>
            <button type="button" className="mm-ic mm-rd-menu" onClick={() => setMobileMenuOpen(true)} aria-label="Open menu">
              <FiMenu size={22} />
            </button>
            <div className="mm-rd-crumb">
              <span className="hidden sm:inline">Rider panel</span>
              <span className="hidden sm:inline" aria-hidden="true">/</span>
              <b>{pageTitle(pathname)}</b>
            </div>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <span className="mm-st-badge hidden sm:inline-flex" title={areaNames.join(", ") || undefined} style={{ background: areaNames.length ? "var(--mm-sage)" : "#F6EBD0", color: areaNames.length ? "var(--mm-green)" : "#8A5A12", height: 36 }}>
              <FiMapPin size={14} /> {getAreaDisplayText()}
            </span>

            <button
              type="button"
              role="switch"
              aria-checked={isOnline}
              onClick={handleToggleOnline}
              disabled={isUpdatingStatus}
              className="mm-ob"
              style={{ minHeight: 40, padding: "0 16px", background: isOnline ? "var(--mm-green)" : "#fff", color: isOnline ? "var(--mm-cream)" : "var(--mm-ink)", borderColor: isOnline ? "var(--mm-green)" : "var(--mm-input)" }}
            >
              <span style={{ width: 10, height: 10, borderRadius: "50%", background: isOnline ? "#8BC79E" : "#B9B4A5" }} />
              {isUpdatingStatus ? "Updating…" : isOnline ? "Online" : "Offline"}
            </button>

            <div style={{ position: "relative" }} ref={notificationRef}>
              <button type="button" className="mm-ic" onClick={() => setShowNotifications(!showNotifications)} aria-label="Notifications" style={{ position: "relative" }}>
                <FiBell size={21} />
                {unreadCount > 0 && <span className="mm-badge">{unreadCount}</span>}
              </button>

              {showNotifications && (
                <div className="mm-rd-pop">
                  <div style={{ padding: "16px 18px", borderBottom: "1px solid var(--mm-line-soft)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <div>
                      <div style={{ fontWeight: 600 }}>Notifications</div>
                      <div className="mm-cap">{unreadCount > 0 ? `${unreadCount} unread` : "All caught up"}</div>
                    </div>
                    {notifications.length > 0 && (
                      <button type="button" onClick={markAllAsRead} style={{ fontSize: 14, fontWeight: 600, color: "var(--mm-green)", background: "none", border: 0, cursor: "pointer" }}>
                        Mark all read
                      </button>
                    )}
                  </div>
                  <div style={{ maxHeight: 400, overflowY: "auto" }}>
                    {notifications.length === 0 ? (
                      <p className="mm-cap" style={{ padding: 32, textAlign: "center", fontSize: 15 }}>New orders will show up here.</p>
                    ) : (
                      notifications.map((n: any) => (
                        <button
                          key={n.id}
                          type="button"
                          onClick={() => handleNotificationClick(n)}
                          style={{ display: "block", width: "100%", textAlign: "left", padding: "14px 18px", border: 0, borderBottom: "1px solid var(--mm-line-soft)", background: n.read ? "#fff" : "var(--mm-sage)", cursor: "pointer", fontFamily: "inherit" }}
                        >
                          <div style={{ display: "flex", justifyContent: "space-between", gap: 8 }}>
                            <span style={{ fontWeight: 600 }}>New order #{n.orderNumber}</span>
                            <span className="mm-cap">{formatTime(n.timestamp)}</span>
                          </div>
                          <div className="mm-cap" style={{ marginTop: 4 }}>
                            ৳{n.totalAmount} · {n.itemCount} item{n.itemCount > 1 ? "s" : ""} · {n.area || n.deliveryAddress?.area || "—"}
                          </div>
                          {n.riderCommission != null && (
                            <div style={{ fontSize: 14, fontWeight: 600, color: "var(--mm-green)", marginTop: 2 }}>You earn ৳{n.riderCommission}</div>
                          )}
                        </button>
                      ))
                    )}
                  </div>
                  {notifications.length > 0 && (
                    <Link href="/rider-dashboard/orders" onClick={() => setShowNotifications(false)} style={{ display: "block", padding: 14, textAlign: "center", fontWeight: 600, color: "var(--mm-green)", background: "#FAF8F2" }}>
                      View all orders
                    </Link>
                  )}
                </div>
              )}
            </div>

            <Link href="/rider-dashboard/profile" style={{ display: "flex", alignItems: "center", gap: 10, padding: "4px 8px 4px 4px", borderRadius: 999 }}>
              <span style={{ width: 40, height: 40, borderRadius: "50%", background: "var(--mm-sage)", color: "var(--mm-green)", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700 }}>
                {(riderProfile?.fullName || "R").charAt(0).toUpperCase()}
              </span>
              <span className="hidden md:block" style={{ lineHeight: 1.25 }}>
                <span style={{ display: "block", fontWeight: 600, fontSize: 15 }}>{riderProfile?.fullName || "Rider"}</span>
                <span className="mm-cap" style={{ display: "block" }}>Delivery rider</span>
              </span>
            </Link>
          </div>
        </header>

        <main className="mm-rd-main">{children}</main>
      </div>
    </div>
  );
};

export default AdminLayout;
