"use client";

import { useMemo } from "react";
import Link from "next/link";
import {
  FiTag,
  FiArrowRight,
  FiTruck,
  FiGift,
  FiAward,
  FiZap,
} from "react-icons/fi";
import { useGetAvailableCouponsQuery } from "@/redux/api/couponApi";
import { useGetShippingConfigQuery } from "@/redux/api/shippingApi";
import { useSession } from "next-auth/react";

interface SmartUpsellNudgeProps {
  currentSubtotal: number;
  onApplyCoupon?: (code: string) => void;
  onOpenCouponDrawer?: () => void;
  appliedCouponCode?: string;
  appliedDiscountAmount?: number;
  freeShippingThreshold?: number; // fallback if not configured
  isFreeShipping?: boolean;
  compact?: boolean;
}

export default function SmartUpsellNudge({
  currentSubtotal,
  onApplyCoupon,
  onOpenCouponDrawer,
  appliedCouponCode,
  appliedDiscountAmount = 0,
  freeShippingThreshold: fallbackThreshold = 5000,
  isFreeShipping,
  compact = false,
}: SmartUpsellNudgeProps) {
  const { data: session } = useSession();
  const currentUserId = (session?.user as any)?.id || (session?.user as any)?._id;

  // 1. Dynamic Shipping Config from DB
  const { data: shippingConfigData } = useGetShippingConfigQuery("local");
  const { data: couponsData } = useGetAvailableCouponsQuery(
    currentUserId ? { userID: currentUserId } : undefined
  );

  const availableCoupons = couponsData?.data || [];

  // Determine dynamic free delivery threshold from active shipping tiers
  const dynamicFreeDeliveryThreshold = useMemo(() => {
    const tiers = shippingConfigData?.data?.tiers;
    if (tiers && Array.isArray(tiers) && tiers.length > 0) {
      // Find tier with charge === 0
      const freeTier = tiers.find((t) => Number(t.charge) === 0);
      if (freeTier && freeTier.min !== undefined && Number(freeTier.min) > 0) {
        return Number(freeTier.min);
      }
    }
    return fallbackThreshold;
  }, [shippingConfigData, fallbackThreshold]);

  // Multi-tier Gamified Milestones Calculation
  const milestoneState = useMemo(() => {
    if (currentSubtotal <= 0) return null;

    const freeShippingTarget = dynamicFreeDeliveryThreshold;

    // Filter active coupons with minimum purchase & user eligibility
    const validCoupons = availableCoupons
      .filter((c: any) => {
        if (c.isActive === false || Number(c.minPurchase) <= 0) return false;
        const isUserSpecific =
          c.applicableTo === "specific_users" ||
          (c.specificUsers && c.specificUsers.length > 0);
        if (!isUserSpecific) return true;
        return (
          Boolean(currentUserId) &&
          (c.specificUsers || []).some(
            (u: any) => (u._id || u).toString() === currentUserId.toString()
          )
        );
      })
      .sort((a: any, b: any) => a.minPurchase - b.minPurchase);

    // ✅ Free shipping is unlocked only if subtotal reached target, or explicit coupon/offer is applied
    const isFreeShippingUnlocked =
      currentSubtotal >= freeShippingTarget ||
      Boolean(isFreeShipping && (appliedCouponCode || appliedDiscountAmount > 0));

    // Find the next upcoming coupon (subtotal < minPurchase)
    const upcomingCoupon = validCoupons.find(
      (c: any) => currentSubtotal < Number(c.minPurchase)
    );

    // Find unlocked coupons (subtotal >= minPurchase)
    const unlockedCoupons = validCoupons
      .filter((c: any) => currentSubtotal >= Number(c.minPurchase))
      .reverse();

    const bestUnlockedCoupon = unlockedCoupons[0];
    const isCouponApplied =
      Boolean(appliedCouponCode) || appliedDiscountAmount > 0;

    // ==========================================
    // STAGE 1: Free Delivery NOT yet unlocked
    // ==========================================
    if (!isFreeShippingUnlocked) {
      const remaining = Math.max(0, Math.round(freeShippingTarget - currentSubtotal));
      const progressPercent = Math.min(
        100,
        Math.max(4, Math.round((currentSubtotal / freeShippingTarget) * 100))
      );

      return {
        stage: 1 as const,
        icon: FiTruck,
        badgeText: "স্টেপ ১: ফ্রি ডেলিভারি",
        headline: `আর ৳${remaining.toLocaleString("en-US")} যোগ করলেই ফ্রি ডেলিভারি`,
        subline: `ডেলিভারি চার্জ ০ করতে কার্টে আরও ৳${remaining.toLocaleString()} টাকার পণ্য যোগ করুন।`,
        progressPercent,
        remaining,
        targetAmount: freeShippingTarget,
        isFreeShippingUnlocked: false,
        actionType: "add_items" as const,
      };
    }

    // ==========================================
    // STAGE 2: Free Delivery UNLOCKED!
    // Building towards next discount coupon
    // ==========================================
    if (upcomingCoupon) {
      const remaining = Math.round(
        Number(upcomingCoupon.minPurchase) - currentSubtotal
      );
      const discountLabel =
        upcomingCoupon.discountType === "percentage"
          ? `${upcomingCoupon.discountValue}% ছাড়`
          : `৳${upcomingCoupon.discountValue} ছাড়`;

      const progressPercent = Math.min(
        100,
        Math.max(
          10,
          Math.round((currentSubtotal / Number(upcomingCoupon.minPurchase)) * 100)
        )
      );

      return {
        stage: 2 as const,
        icon: FiGift,
        badgeText: "স্টেপ ২: স্পেশাল ডিসকাউন্ট",
        headline: `ফ্রি ডেলিভারি পেয়েছেন · আর ৳${remaining.toLocaleString("en-US")} যোগে ${discountLabel}`,
        subline: `কুপন '${upcomingCoupon.code}' ব্যবহার করতে আর মাত্র ৳${remaining.toLocaleString()} প্রয়োজন।`,
        progressPercent,
        remaining,
        targetAmount: Number(upcomingCoupon.minPurchase),
        couponCode: upcomingCoupon.code,
        discountLabel,
        isFreeShippingUnlocked: true,
        actionType: "add_items" as const,
      };
    }

    // ==========================================
    // STAGE 2B: Coupon Unlocked but NOT YET Applied
    // ==========================================
    if (bestUnlockedCoupon && !isCouponApplied) {
      const discountLabel =
        bestUnlockedCoupon.discountType === "percentage"
          ? `${bestUnlockedCoupon.discountValue}% ছাড়`
          : `৳${bestUnlockedCoupon.discountValue} ছাড়`;

      return {
        stage: 2 as const,
        icon: FiZap,
        badgeText: "কুপন আনলকড",
        headline: `${discountLabel} পেয়েছেন · কুপন ${bestUnlockedCoupon.code} লাগান`,
        subline: `ফ্রি ডেলিভারি সহ অতিরিক্ত সাশ্রয় উপভোগ করতে এখনই কুপন অ্যাপ্লাই করুন।`,
        progressPercent: 100,
        couponCode: bestUnlockedCoupon.code,
        discountLabel,
        isFreeShippingUnlocked: true,
        actionType: "apply_coupon" as const,
      };
    }

    // ==========================================
    // STAGE 3: Max Savings Unlocked & Active!
    // ==========================================
    return {
      stage: 3 as const,
      icon: FiAward,
      badgeText: "সর্বোচ্চ সেভিংস আনলকড 🔥",
      headline: `ফ্রি ডেলিভারি${appliedDiscountAmount > 0 ? ` + ৳${appliedDiscountAmount.toLocaleString("en-US")} ছাড়` : ""} পাচ্ছেন`,
      subline: `ফ্রি ডেলিভারি ${
        appliedDiscountAmount > 0
          ? `+ ৳${appliedDiscountAmount.toLocaleString()} কুপন ছাড় সক্রিয় রয়েছে।`
          : "উপভোগ করছেন!"
      }`,
      progressPercent: 100,
      isFreeShippingUnlocked: true,
      actionType: "celebration" as const,
    };
  }, [
    currentSubtotal,
    dynamicFreeDeliveryThreshold,
    availableCoupons,
    appliedCouponCode,
    appliedDiscountAmount,
  ]);

  if (!milestoneState) return null;

  const IconComponent = milestoneState.icon;
  const smallBtn = { minHeight: 36, padding: "0 14px", fontSize: 14, gap: 6 } as const;

  // এক লাইনের বার্তা + ছোট বাটন + progress বার
  return (
    <div className="mm-card" style={{ background: "var(--mm-sage)", borderColor: "var(--mm-sage-3)", padding: compact ? "14px 16px" : "16px 20px" }}>
      <div style={{ display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap" }}>
        <span
          style={{
            width: 36, height: 36, borderRadius: "50%", flex: "none", display: "flex", alignItems: "center", justifyContent: "center",
            background: milestoneState.stage === 1 ? "#fff" : "var(--mm-green)",
            color: milestoneState.stage === 1 ? "var(--mm-green)" : "#fff",
          }}
        >
          <IconComponent size={17} />
        </span>
        <div style={{ flex: "1 1 200px", minWidth: 0, fontWeight: 600, fontSize: 15, lineHeight: 1.4 }}>{milestoneState.headline}</div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          {milestoneState.actionType === "apply_coupon" && milestoneState.couponCode && onApplyCoupon ? (
            <button type="button" className="mm-ob pri" style={smallBtn} onClick={() => onApplyCoupon(milestoneState.couponCode!)}>
              <FiTag size={14} /> লাগান
            </button>
          ) : milestoneState.actionType === "add_items" && !compact ? (
            <Link href="/search" className="mm-ob" style={{ ...smallBtn, background: "#fff" }}>
              আরো যোগ করুন <FiArrowRight size={14} />
            </Link>
          ) : null}
          {onOpenCouponDrawer && (
            <button type="button" className="mm-ob" style={{ ...smallBtn, background: "#fff" }} onClick={onOpenCouponDrawer}>
              <FiTag size={14} /> কুপন
            </button>
          )}
        </div>
      </div>
      {milestoneState.progressPercent < 100 && (
        <div
          role="progressbar"
          aria-label="কার্ট প্রগ্রেস"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={milestoneState.progressPercent}
          style={{ height: 5, borderRadius: 3, background: "var(--mm-sage-3)", marginTop: 12 }}
        >
          <div style={{ width: `${milestoneState.progressPercent}%`, height: "100%", borderRadius: 3, background: "var(--mm-green)", transition: "width .5s" }} />
        </div>
      )}
    </div>
  );
}
