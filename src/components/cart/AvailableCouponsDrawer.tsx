"use client";

import { useState } from "react";
import { FiTag, FiX, FiCheck, FiCopy } from "react-icons/fi";
import { useGetAvailableCouponsQuery } from "@/redux/api/couponApi";
import { useSession } from "next-auth/react";
import toast from "react-hot-toast";

interface AvailableCouponsDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onApplyCoupon: (code: string) => void;
  currentSubtotal: number;
  appliedCouponCode?: string;
}

export default function AvailableCouponsDrawer({
  isOpen,
  onClose,
  onApplyCoupon,
  currentSubtotal,
  appliedCouponCode,
}: AvailableCouponsDrawerProps) {
  const { data: session } = useSession();
  const currentUserId = (session?.user as any)?.id || (session?.user as any)?._id;
  const { data, isLoading } = useGetAvailableCouponsQuery(
    currentUserId ? { userID: currentUserId } : undefined,
    { skip: !isOpen }
  );
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  if (!isOpen) return null;

  const coupons = data?.data || [];

  // Filter out private coupons belonging to other users
  const visibleCoupons = coupons.filter((coupon: any) => {
    const isUserSpecific =
      coupon.applicableTo === "specific_users" ||
      (coupon.specificUsers && coupon.specificUsers.length > 0);

    if (!isUserSpecific) return true;

    return (
      Boolean(currentUserId) &&
      (coupon.specificUsers || []).some(
        (u: any) => (u._id || u).toString() === currentUserId.toString()
      )
    );
  });

  const handleCopy = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(null), 2000);
    toast.success(`Coupon code ${code} copied!`);
  };

  const handleApply = (code: string) => {
    onApplyCoupon(code);
    onClose();
  };

  const formatDate = (dateStr?: string) => {
    if (!dateStr) return "Limited time";
    return new Date(dateStr).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  return (
    <div style={{ position: "fixed", inset: 0, zIndex: 140, color: "var(--mm-ink)" }}>
      <div onClick={onClose} style={{ position: "absolute", inset: 0, background: "rgba(23,38,30,.45)" }} aria-hidden="true" />
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Available coupons"
        style={{ position: "absolute", top: 0, right: 0, bottom: 0, width: "min(460px, 100%)", background: "var(--mm-cream)", boxShadow: "-24px 0 60px rgba(23,38,30,.25)", display: "flex", flexDirection: "column" }}
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "24px 28px 16px" }}>
          <div>
            <div className="mm-eyebrow">Offers</div>
            <div className="mm-serif" style={{ fontSize: 26, fontWeight: 600, marginTop: 4 }}>
              {visibleCoupons.length} coupon{visibleCoupons.length === 1 ? "" : "s"}
            </div>
          </div>
          <button type="button" className="mm-circle" onClick={onClose} aria-label="Close coupons">
            <FiX size={18} />
          </button>
        </div>

        <div style={{ flex: 1, overflowY: "auto", padding: "8px 28px 24px", display: "flex", flexDirection: "column", gap: 12 }}>
          {isLoading ? (
            [0, 1, 2].map((k) => <div key={k} className="mm-card animate-pulse" style={{ height: 130 }} />)
          ) : visibleCoupons.length === 0 ? (
            <div style={{ textAlign: "center", padding: "64px 0" }}>
              <span style={{ width: 72, height: 72, borderRadius: "50%", background: "var(--mm-sage)", color: "var(--mm-green)", display: "inline-flex", alignItems: "center", justifyContent: "center" }}>
                <FiTag size={28} />
              </span>
              <div style={{ fontWeight: 600, fontSize: 18, marginTop: 16 }}>No coupons right now</div>
              <p className="mm-cap" style={{ marginTop: 6 }}>Check back soon for new offers.</p>
            </div>
          ) : (
            visibleCoupons.map((coupon: any) => {
              const isApplied = appliedCouponCode && appliedCouponCode.toUpperCase() === coupon.code.toUpperCase();
              const isAmountEligible = !coupon.minPurchase || currentSubtotal >= coupon.minPurchase;
              const remaining = isAmountEligible ? 0 : Math.round(coupon.minPurchase - currentSubtotal);
              const isUserSpecific =
                coupon.applicableTo === "specific_users" || (coupon.specificUsers && coupon.specificUsers.length > 0);
              const isUserAllowed =
                !isUserSpecific ||
                (Boolean(currentUserId) &&
                  (coupon.specificUsers || []).some((u: any) => (u._id || u).toString() === currentUserId.toString()));
              const isEligible = isAmountEligible && isUserAllowed;
              const discountBadge =
                coupon.discountType === "percentage" ? `${coupon.discountValue}% off` : `৳${coupon.discountValue} off`;
              const scope =
                coupon.applicableTo === "specific_categories"
                  ? `শুধু: ${coupon.specificCategories?.map((c: any) => c.name || c.title).filter(Boolean).join(", ") || "নির্দিষ্ট ক্যাটাগরি"}`
                  : coupon.applicableTo === "specific_products"
                  ? "নির্দিষ্ট পণ্য"
                  : coupon.applicableTo === "specific_users"
                  ? isUserAllowed ? "আপনার জন্য স্পেশাল" : "নির্বাচিত গ্রাহক"
                  : "সকল পণ্যে";

              return (
                <div
                  key={coupon._id || coupon.code}
                  className="mm-card"
                  style={{ padding: 20, borderColor: isApplied ? "var(--mm-green)" : undefined, opacity: isEligible || isApplied ? 1 : 0.75 }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", gap: 12, alignItems: "flex-start" }}>
                    <div style={{ minWidth: 0 }}>
                      <div className="mm-serif" style={{ fontSize: 22, fontWeight: 600 }}>
                        {discountBadge}
                        {coupon.maxDiscount > 0 && coupon.discountType === "percentage" && (
                          <span className="mm-cap" style={{ marginLeft: 8, fontFamily: "inherit" }}>up to ৳{coupon.maxDiscount}</span>
                        )}
                      </div>
                      <div style={{ fontSize: 14, color: "var(--mm-text-2)", marginTop: 4 }}>
                        {coupon.name || coupon.description || "Special offer"}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleCopy(coupon.code)}
                      title="Copy code"
                      style={{ display: "inline-flex", alignItems: "center", gap: 6, height: 36, padding: "0 12px", borderRadius: "var(--mm-r)", border: "1px dashed var(--mm-green)", background: "var(--mm-sage)", color: "var(--mm-green)", fontWeight: 700, fontSize: 14, fontFamily: "monospace", cursor: "pointer", flex: "none" }}
                    >
                      {coupon.code}
                      {copiedCode === coupon.code ? <FiCheck size={13} /> : <FiCopy size={12} />}
                    </button>
                  </div>

                  <div className="mm-cap" style={{ display: "flex", gap: 12, flexWrap: "wrap", marginTop: 10 }}>
                    <span>{scope}</span>
                    {coupon.minPurchase > 0 && <span>Min ৳{coupon.minPurchase.toLocaleString("en-US")}</span>}
                    <span>Till {formatDate(coupon.endDate)}</span>
                  </div>

                  <div style={{ borderTop: "1px solid var(--mm-line-soft)", marginTop: 14, paddingTop: 14, display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
                    {!isUserAllowed ? (
                      <span style={{ fontSize: 14, color: "var(--mm-rust)" }}>অন্য গ্রাহকের জন্য</span>
                    ) : !isAmountEligible ? (
                      <span style={{ fontSize: 14, color: "var(--mm-rust)" }}>Add ৳{remaining.toLocaleString("en-US")} more to use</span>
                    ) : isApplied ? (
                      <span style={{ fontSize: 14, fontWeight: 600, color: "var(--mm-green)", display: "inline-flex", alignItems: "center", gap: 6 }}>
                        <FiCheck size={15} /> Applied
                      </span>
                    ) : (
                      <span style={{ fontSize: 14, color: "var(--mm-green)" }}>Works on this cart</span>
                    )}
                    {isEligible && !isApplied && (
                      <button type="button" className="mm-btn mm-btn-d" style={{ minHeight: 40, padding: "0 20px", fontSize: 14 }} onClick={() => handleApply(coupon.code)}>
                        Apply
                      </button>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </aside>
    </div>
  );
}
