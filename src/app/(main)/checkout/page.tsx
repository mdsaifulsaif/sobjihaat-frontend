"use client";

import React, { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Image from "next/image";
import { useSession } from "next-auth/react";
import { useAppDispatch, useAppSelector } from "@/redux";
import { clearCart, setPlacingOrder } from "@/redux/slices/cartSlice";
import { useCreateOrderMutation, useGetOrderHoursQuery } from "@/redux/api/orderApi";
import { dayLabel, dhakaDateKey, formatTime, slotLabel } from "@/lib/orderHours";
import { clearCheckoutKey, getCheckoutKey } from "@/lib/checkoutKey";
import {
  useGetPaymentConfigQuery,
  useInitOnlinePaymentMutation,
} from "@/redux/api/paymentApi";
import { useGetAllAreasQuery } from "@/redux/api/areaApi";
import { useGetShippingPreviewQuery } from "@/redux/api/shippingApi";
import { useApplyCouponMutation } from "@/redux/api/couponApi";
import SmartUpsellNudge from "@/components/cart/SmartUpsellNudge";
import AvailableCouponsDrawer from "@/components/cart/AvailableCouponsDrawer";
import MmSelect from "@/components/shared/MmSelect";
import Link from "next/link";
import { toast } from "react-hot-toast";

interface Area {
  _id: string;
  name: string;
  isActive: boolean;
}

const money = (n: number) => `৳${Number(n || 0).toLocaleString("en-US")}`;

// নম্বর দেওয়া section (design: "1 Customer details")
const Section = ({ n, title, children }: { n: number; title: string; children: React.ReactNode }) => (
  <section className="mm-ck-card">
    <div className="mm-sh" style={{ alignItems: "center", marginBottom: 20 }}>
      <span className="mm-ck-nb">{n}</span>
      <h2 className="mm-serif" style={{ fontSize: 22, fontWeight: 600, margin: 0 }}>{title}</h2>
    </div>
    {children}
  </section>
);

const Field = ({ id, label, hint, children, wide, small }: { id: string; label: string; hint?: string; children: React.ReactNode; wide?: boolean; small?: boolean }) => (
  <div className="mm-ck-field" style={wide ? { flex: "1 1 100%" } : small ? { flex: "1 1 120px" } : undefined}>
    <label htmlFor={id}>
      {label} {hint && <em>{hint}</em>}
    </label>
    {children}
  </div>
);

// গোল radio চিহ্ন
const Radio = ({ on }: { on: boolean }) => (
  <span className="mm-ck-radio" style={{ borderColor: on ? "var(--mm-green)" : undefined }}>
    {on && <span style={{ width: 10, height: 10, borderRadius: "50%", background: "var(--mm-green)" }} />}
  </span>
);

const CheckoutContent = () => {
  const { items, totalPrice } = useAppSelector((state) => state.cart);
  const { data: session, status } = useSession();
  const router = useRouter();
  const searchParams = useSearchParams();
  const dispatch = useAppDispatch();
  const [createOrder, { isLoading: isPlacingOrder }] = useCreateOrderMutation();
  // ✅ Online payment (SSLCommerz) — backend এ চালু থাকলেই option দেখাবে
  const { data: paymentConfigRes } = useGetPaymentConfigQuery(undefined);
  const onlinePaymentEnabled = Boolean(paymentConfigRes?.data?.onlineEnabled);
  const [initOnlinePayment] = useInitOnlinePaymentMutation();
  const redirectingRef = React.useRef(false);
  const [applyCouponMutation, { isLoading: isApplyingCoupon }] = useApplyCouponMutation();

  const { data: areasResponse, isLoading: isLoadingAreas } =
    useGetAllAreasQuery({});
  const areas: Area[] = (areasResponse?.data || []).filter(
    (a: Area) => a.isActive,
  );

  const [couponCode, setCouponCode] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<{
    code: string;
    discountAmount: number;
    discountType?: string;
  } | null>(null);
  const [isCouponDrawerOpen, setIsCouponDrawerOpen] = useState(false);
  const [showAllItems, setShowAllItems] = useState(false);

  const handleApplyCoupon = async (codeToApply?: string) => {
    const code = (codeToApply || couponCode).trim().toUpperCase();
    if (!code) {
      toast.error("Please enter a coupon code");
      return;
    }
    try {
      const res: any = await applyCouponMutation({
        code,
        subtotal: totalPrice,
        // দাম আর user server নিজে ঠিক করে (token আর DB থেকে)
        items: items.map((it) => ({
          productID: it.productID || it.id,
          variantID: it.variantID || undefined,
          quantity: it.quantity,
        })),
      }).unwrap();

      const discount = res?.data?.discountAmount || 0;
      setAppliedCoupon({
        code: res?.data?.code || code,
        discountAmount: discount,
        discountType: res?.data?.discountType,
      });
      setCouponCode(res?.data?.code || code);
      toast.success(res?.message || `Coupon ${code} applied successfully!`);
    } catch (err: any) {
      toast.error(
        err?.data?.message || err?.message || "Invalid or ineligible coupon code"
      );
    }
  };

  const handleRemoveCoupon = () => {
    setAppliedCoupon(null);
    setCouponCode("");
    toast.success("Coupon removed");
  };

  // Auto-apply if coupon param in URL (?coupon=SOBJI50)
  useEffect(() => {
    const couponFromQuery = searchParams?.get("coupon");
    if (couponFromQuery && totalPrice > 0 && !appliedCoupon) {
      setCouponCode(couponFromQuery);
      handleApplyCoupon(couponFromQuery);
    }
  }, [searchParams, totalPrice]);

  // ✅ Delivery Time state
  const [orderMode, setOrderMode] = useState<"normal" | "preorder">("normal");
  const [wantsCustomTime, setWantsCustomTime] = useState(false);
  const [customTime, setCustomTime] = useState("");

  // ✅ Order নেওয়ার সময় আর slot dashboard থেকে; আজ/কাল আর কোন slot খোলা তা server (বাংলাদেশ সময়) বলে
  const { data: hoursRes } = useGetOrderHoursQuery(undefined, { pollingInterval: 60_000, refetchOnFocus: true });
  const hours = hoursRes?.data;
  const ordersClosed = hours ? !hours.acceptingOrders : false;
  const todayClosed = hours ? !hours.status.asapToday : false; // আজকের শেষ order এর সময় পার
  const slots = hours?.slots || [];
  const effectiveMode = todayClosed ? "preorder" : orderMode;
  const isSlotDisabled = (start: string) =>
    effectiveMode === "normal" && !hours?.status.todaySlots.find((s) => s.start === start)?.available;
  const allSlotsDisabled = effectiveMode === "normal" && slots.length > 0 && slots.every((s) => isSlotDisabled(s.start));
  const selectedSlot = slots.find((s) => s.start === customTime);
  // বেছে রাখা slot সময় পার হয়ে বন্ধ হলে সরিয়ে দেওয়া (render এর সময় হিসাব, আলাদা state নয়)
  const chosenTime = customTime && selectedSlot && !isSlotDisabled(customTime) ? customTime : "";

  // ✅ Location Verification state (Check if customer orders from outside Barisal)
  const [deviceCoords, setDeviceCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [isOutsideLocation, setIsOutsideLocation] = useState(false);

  useEffect(() => {
    if (typeof window !== "undefined" && navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const lat = pos.coords.latitude;
          const lng = pos.coords.longitude;
          setDeviceCoords({ lat, lng });

          // Barisal Center coordinate
          const barisalLat = 22.7055;
          const barisalLng = 90.3555;
          const R = 6371; // km
          const dLat = ((lat - barisalLat) * Math.PI) / 180;
          const dLng = ((lng - barisalLng) * Math.PI) / 180;
          const a =
            Math.sin(dLat / 2) * Math.sin(dLat / 2) +
            Math.cos((barisalLat * Math.PI) / 180) *
              Math.cos((lat * Math.PI) / 180) *
              Math.sin(dLng / 2) *
              Math.sin(dLng / 2);
          const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
          const distanceKm = R * c;

          // If distance > 25km (e.g., Dhaka/Khulna is >100km away), flag as outside
          if (distanceKm > 25) {
            setIsOutsideLocation(true);
          }
        },
        () => {
          // Geolocation unavailable or ignored — defaults safely to false
        },
        { timeout: 8000, maximumAge: 600000 }
      );
    }
  }, []);

  // ✅ city & email field সরিয়ে দেওয়া হয়েছে — এগুলো ছাড়াই backend order নেবে
  const [formData, setFormData] = useState({
    fullName: (session?.user as any)?.firstName || "",
    phone: (session?.user as any)?.phone || "",
    area: "",
    houseNo: "",
    road: "",
    flatNo: "",
    postalCode: "",
    deliveryNotes: "",
    label: "home" as "home" | "work" | "partner" | "other",
    paymentMethod: "cod",
    specialInstructions: "",
  });

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >,
  ) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const todayStr = hours?.status.today || dhakaDateKey();
  const tomorrowStr = hours?.status.tomorrow || dhakaDateKey(new Date(), 1);

  useEffect(() => {
    setCustomTime("");
    setWantsCustomTime(false);
  }, [orderMode]);

  // ✅ Component unmount হওয়ার সময় flag reset করে দিন (safety)
  useEffect(() => {
    return () => {
      dispatch(setPlacingOrder(false));
    };
  }, [dispatch]);

  const { data: shippingPreview, isFetching: isShippingLoading } =
    useGetShippingPreviewQuery(
      {
        subtotal: totalPrice,
      },
      {
        skip: !totalPrice,
      },
    );

  const estimatedShipping =
    shippingPreview?.data?.shippingCharge !== undefined
      ? shippingPreview.data.shippingCharge
      : 30;
  const couponDiscount = appliedCoupon?.discountAmount ?? 0;
  const grandTotal = Math.max(0, totalPrice + estimatedShipping - couponDiscount);



  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // ✅ city ও email ছাড়াই validate হচ্ছে — শুধু নাম ও ফোন লাগবে
    if (!formData.fullName || !formData.phone) {
      toast.error("Please fill in all required fields");
      return;
    }
    if (!formData.area) {
      toast.error("Please select your delivery area");
      return;
    }
    // ✅ সময় নির্বাচন সম্পূর্ণ optional — শুধু toggle অন থাকলে ও খালি রাখলে error
    if (ordersClosed) {
      toast.error(hours?.closedMessage || "We're not taking orders right now.");
      return;
    }
    if (wantsCustomTime && !chosenTime) {
      toast.error("অনুগ্রহ করে ডেলিভারি সময় নির্বাচন করুন");
      return;
    }

    const orderData: any = {
      items: items.map((item) => ({
        productID: item.productID,
        variantID: item.variantID || undefined,
        quantity: item.quantity,
      })),
      deliveryType: "local",
      deliveryAddress: {
        name: formData.fullName,
        phone: formData.phone,
        area: formData.area,
        houseNo: formData.houseNo || undefined,
        road: formData.road || undefined,
        flatNo: formData.flatNo || undefined,
        postalCode: formData.postalCode || undefined,
        deliveryNotes: formData.deliveryNotes || undefined,
        label: formData.label,
      },
      paymentMethod: formData.paymentMethod,
      specialInstructions: formData.specialInstructions || undefined,
      isOutsideLocation,
      orderPlacedCoords: deviceCoords || undefined,
      couponCode: appliedCoupon ? appliedCoupon.code : undefined,
      couponDiscount: couponDiscount > 0 ? couponDiscount : undefined,
    };

    // ✅ Pre-order হলে সবসময় deliveryDate = tomorrow, কিন্তু deliveryTime শুধু user বেছে নিলেই যাবে
    // ✅ Normal order হলে টগল অন থাকলেই today + time যাবে, নাহলে কিছুই যাবে না (ASAP)
    if (effectiveMode === "preorder") {
      orderData.deliveryDate = tomorrowStr;
      if (wantsCustomTime && chosenTime) {
        orderData.deliveryTime = chosenTime;
      }
    } else if (wantsCustomTime && chosenTime) {
      orderData.deliveryDate = todayStr;
      orderData.deliveryTime = chosenTime;
    }

    if (orderData.paymentMethod === "online" && !onlinePaymentEnabled) {
      orderData.paymentMethod = "cod";
    }

    // একই checkout আবার পাঠালে (double click/দুই tab/timeout) দ্বিতীয় order হয় না
    orderData.requestKey = getCheckoutKey(orderData);

    dispatch(setPlacingOrder(true));
    try {
      const res: any = await createOrder(orderData).unwrap();
      clearCheckoutKey();
      const created = res?.data;
      const orderRef = encodeURIComponent(created?.orderNumber || "");

      if (orderData.paymentMethod === "online" && created?._id) {
        try {
          const pay: any = await initOnlinePayment(created._id).unwrap();
          redirectingRef.current = true;
          dispatch(clearCart());
          toast.success("Payment page এ নিয়ে যাওয়া হচ্ছে...");
          window.location.assign(pay.data.gatewayUrl);
          return;
        } catch (payErr: any) {
          // order হয়ে গেছে কিন্তু gateway খোলেনি — payment page থেকে আবার চেষ্টা করা যাবে
          redirectingRef.current = true;
          dispatch(clearCart());
          toast.error(payErr?.data?.message || "Payment শুরু করা যায়নি, আবার চেষ্টা করুন");
          router.push(`/payment/fail?order=${orderRef}`);
          return;
        }
      }

      redirectingRef.current = true;
      dispatch(clearCart());
      toast.success("Order placed successfully! 🛍️", { duration: 5000 });
      router.push(`/checkout/success?order=${orderRef}`);
    } catch (err: any) {
      toast.error(
        err?.data?.message || "Failed to place order. Please try again.",
      );
    } finally {
      dispatch(setPlacingOrder(false));
    }
  };

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login?redirect=/checkout");
    } else if (
      status === "authenticated" &&
      (!items || items.length === 0) &&
      !redirectingRef.current
    ) {
      router.push("/cart");
    }
  }, [status, items, router]);


  if (status === "loading" || status === "unauthenticated" || !items || items.length === 0) {
    return (
      <main className="mm-wrap" style={{ padding: "28px 0 80px" }}>
        <div className="mm-ck-card animate-pulse" style={{ height: 420 }} />
      </main>
    );
  }

  const freeShip = Boolean((appliedCoupon as any)?.freeShipping || shippingPreview?.data?.isFirstOrder);
  const itemCount = items.reduce((s, i) => s + i.quantity, 0);
  const slotsOn = effectiveMode === "preorder" || wantsCustomTime;
  const tomorrowLabel = dayLabel(tomorrowStr);

  return (
    <main className="mm-wrap" style={{ paddingTop: 28, paddingBottom: 120 }}>
      <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 16 }}>
        <div>
          <Link href="/cart" style={{ display: "inline-flex", alignItems: "center", gap: 8, minHeight: 44, fontSize: 15, fontWeight: 600, color: "var(--mm-green)" }}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M15 18l-6-6 6-6" /></svg>
            Back to cart
          </Link>
          <h1 className="mm-serif" style={{ fontSize: "clamp(28px, 4vw, 36px)", lineHeight: 1.35, fontWeight: 600, margin: "4px 0 0" }}>Checkout</h1>
        </div>
        <ol className="mm-ck-steps" aria-label="Steps">
          <li style={{ color: "var(--mm-green)" }}><i style={{ background: "var(--mm-green)", color: "var(--mm-cream)" }}>✓</i>Cart</li>
          <li aria-hidden="true" className="ln" style={{ background: "var(--mm-green)" }} />
          <li aria-current="step"><i style={{ border: "2px solid var(--mm-green)", color: "var(--mm-green)" }}>2</i>Details and payment</li>
          <li aria-hidden="true" className="ln" />
          <li style={{ color: "#8C938A" }}><i style={{ border: "2px solid var(--mm-input)" }}>3</i>Confirmation</li>
        </ol>
      </div>

      <div style={{ display: "flex", flexWrap: "wrap", gap: 32, marginTop: 28, alignItems: "flex-start" }}>
        <form id="checkout-form" onSubmit={handleSubmit} style={{ flex: "1.45 1 560px", minWidth: 0, display: "flex", flexDirection: "column", gap: 20 }}>
          <Section n={1} title="Customer details">
            <div style={{ display: "flex", flexWrap: "wrap", gap: 20 }}>
              <Field id="ck-name" label="Full name" hint="Required">
                <input id="ck-name" className="mm-field" name="fullName" required value={formData.fullName} onChange={handleChange} placeholder="e.g. Rafi Ahmed" autoComplete="name" />
              </Field>
              <Field id="ck-phone" label="Phone number" hint="Required">
                <div className="mm-ck-pre">
                  <span>+88</span>
                  <input id="ck-phone" type="tel" name="phone" required value={formData.phone} onChange={handleChange} placeholder="01XXXXXXXXX" autoComplete="tel" />
                </div>
              </Field>
            </div>
          </Section>

          <Section n={2} title="Delivery address">
            <div style={{ display: "flex", flexWrap: "wrap", gap: 20 }}>
              <Field id="ck-area" label="Area" hint="Required" wide>
                <MmSelect
                  id="ck-area"
                  name="area"
                  required
                  value={formData.area}
                  onChange={(v) => setFormData((p) => ({ ...p, area: v }))}
                  disabled={isLoadingAreas}
                  placeholder={isLoadingAreas ? "Loading…" : "Select your area"}
                  options={areas.map((a) => ({ value: a._id, label: a.name }))}
                />
              </Field>
              <Field id="ck-house" label="House no." small>
                <input id="ck-house" className="mm-field" name="houseNo" value={formData.houseNo} onChange={handleChange} placeholder="12" />
              </Field>
              <Field id="ck-road" label="Road" small>
                <input id="ck-road" className="mm-field" name="road" value={formData.road} onChange={handleChange} placeholder="5" />
              </Field>
              <Field id="ck-flat" label="Flat" small>
                <input id="ck-flat" className="mm-field" name="flatNo" value={formData.flatNo} onChange={handleChange} placeholder="4B" />
              </Field>
              <Field id="ck-note" label="Additional note" hint="Optional" wide>
                <textarea id="ck-note" className="mm-field" name="deliveryNotes" rows={2} value={formData.deliveryNotes} onChange={handleChange} placeholder="Landmark or any instructions for the rider…" style={{ resize: "vertical" }} />
              </Field>
            </div>
          </Section>

          <Section n={3} title="Delivery time">
            {ordersClosed ? (
              <div className="mm-ck-notice mm-ck-notice-warn" role="alert">
                <strong>We&apos;re not taking orders right now</strong>
                <span>{hours?.closedMessage || "Please check back a little later."}</span>
              </div>
            ) : todayClosed ? (
              <div className="mm-ck-notice" role="status">
                <strong>Today&apos;s orders are closed</strong>
                <span>
                  We take same-day orders until {formatTime(hours!.lastOrderTime)}. Your order will be delivered tomorrow, {tomorrowLabel}.
                </span>
              </div>
            ) : hours?.status.beforeOpening ? (
              <div className="mm-ck-notice" role="status">
                <span>We start delivering at {formatTime(hours.openTime)}. Orders placed now go out first.</span>
              </div>
            ) : null}
            <div role="radiogroup" aria-label="Order type" className="mm-ck-2">
              {(["normal", "preorder"] as const).map((mode) => {
                const on = effectiveMode === mode;
                const off = mode === "normal" && todayClosed;
                return (
                  <button key={mode} type="button" role="radio" aria-checked={on} disabled={off} className="mm-ck-opt" onClick={() => setOrderMode(mode)}>
                    <Radio on={on} />
                    <span>
                      <span style={{ display: "block", fontWeight: 600, fontSize: 16 }}>{mode === "normal" ? "Today" : "Tomorrow"}</span>
                      <span className="mm-cap" style={{ display: "block" }}>
                        {mode === "normal"
                          ? off
                            ? `Closed · orders until ${formatTime(hours!.lastOrderTime)}`
                            : "As soon as possible"
                          : tomorrowLabel}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: 16, marginTop: 16, padding: "14px 18px", borderRadius: "var(--mm-r)", background: "#F1EEE5" }}>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontWeight: 600, fontSize: 16 }}>Want delivery at a specific time?</div>
                <div className="mm-cap" style={{ marginTop: 2 }}>{effectiveMode === "preorder" ? "If not, it arrives tomorrow during the day" : "If not, it arrives as soon as possible"}</div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={wantsCustomTime}
                aria-label="Delivery at a specific time"
                onClick={() => {
                  const next = !wantsCustomTime;
                  setWantsCustomTime(next);
                  if (!next) setCustomTime("");
                }}
                style={{ width: 56, height: 44, border: 0, background: "none", padding: 0, display: "flex", alignItems: "center", justifyContent: "center", flex: "none", cursor: "pointer" }}
              >
                <span style={{ width: 52, height: 30, borderRadius: 15, background: wantsCustomTime ? "var(--mm-green)" : "var(--mm-input)", position: "relative", display: "block", transition: "background .2s" }}>
                  <span style={{ position: "absolute", top: 3, left: wantsCustomTime ? 25 : 3, width: 24, height: 24, borderRadius: "50%", background: "#fff", boxShadow: "0 1px 3px rgba(0,0,0,.25)", transition: "left .2s" }} />
                </span>
              </button>
            </div>

            {wantsCustomTime && (
              <div style={{ marginTop: 20 }}>
                <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 10 }}>{effectiveMode === "preorder" ? "Choose a time for tomorrow" : "Choose a time for today"}</div>
                <div role="radiogroup" aria-label="Time slots" className="mm-ck-2">
                  {slots.map((slot) => {
                    const off = isSlotDisabled(slot.start);
                    const on = chosenTime === slot.start;
                    return (
                      <button
                        key={slot.start}
                        type="button"
                        role="radio"
                        aria-checked={on}
                        disabled={off}
                        className="mm-ck-slot"
                        onClick={() => setCustomTime(slot.start)}
                        style={on ? { background: "var(--mm-green)", color: "var(--mm-cream)", borderColor: "var(--mm-green)" } : undefined}
                      >
                        <span>{slotLabel(slot)}</span>
                        <span style={{ fontSize: 13, fontWeight: 500, opacity: 0.8 }}>{off ? "Not available" : effectiveMode === "preorder" ? "Tomorrow" : "Today"}</span>
                      </button>
                    );
                  })}
                </div>
                {slots.length === 0 && (
                  <p className="mm-cap" style={{ marginTop: 10, fontSize: 14 }}>No time slots are set right now — we&apos;ll deliver as soon as possible.</p>
                )}
                {allSlotsDisabled && (
                  <p className="mm-cap" style={{ marginTop: 10, fontSize: 14, color: "var(--mm-rust)" }}>
                    আজকের সব স্লট শেষ। দ্রুত ডেলিভারির জন্য টগল বন্ধ করুন, অথবা কালকের order বাছুন।
                  </p>
                )}
              </div>
            )}
          </Section>

          <Section n={4} title="Payment method">
            <div role="radiogroup" aria-label="Payment method" style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {[
                { value: "cod", label: "Cash on delivery", sub: "Pay the rider when you receive your order" },
                ...(onlinePaymentEnabled ? [{ value: "online", label: "Pay online", sub: "bKash, Nagad or card" }] : []),
              ].map((m) => {
                const on = (formData.paymentMethod || "cod") === m.value;
                return (
                  <button
                    key={m.value}
                    type="button"
                    role="radio"
                    aria-checked={on}
                    className="mm-ck-opt"
                    onClick={() => setFormData((p: any) => ({ ...p, paymentMethod: m.value }))}
                  >
                    <Radio on={on} />
                    <span style={{ flex: 1 }}>
                      <span style={{ display: "block", fontWeight: 600, fontSize: 16 }}>{m.label}</span>
                      <span className="mm-cap" style={{ display: "block" }}>{m.sub}</span>
                    </span>
                  </button>
                );
              })}
            </div>
          </Section>
        </form>

        <aside className="mm-ck-card mm-ck-sum" aria-label="Order summary">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <h2 className="mm-serif" style={{ fontSize: 22, fontWeight: 600, margin: 0 }}>Order summary</h2>
            <Link href="/cart" style={{ fontSize: 14, fontWeight: 600, color: "var(--mm-green)", borderBottom: "1px solid var(--mm-green)" }}>
              {itemCount} item{itemCount === 1 ? "" : "s"} · Edit
            </Link>
          </div>

          <div style={{ marginTop: 16 }}>
            {(showAllItems ? items : items.slice(0, 4)).map((item) => {
              const img = item.thumbnail || item.image;
              return (
                <div key={item.id} style={{ display: "flex", gap: 14, alignItems: "center", padding: "12px 0", borderTop: "1px solid #ECE8DC" }}>
                  <div style={{ position: "relative", width: 52, height: 52, borderRadius: "var(--mm-r)", background: "var(--mm-sage)", overflow: "hidden", flex: "none" }}>
                    {img && <Image src={img} alt="" fill sizes="52px" className="object-cover" />}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div className="line-clamp-1" style={{ fontWeight: 600 }}>{item.name}</div>
                    <div className="mm-cap">{money(item.price)} × {item.quantity}</div>
                  </div>
                  <span className="mm-serif" style={{ fontWeight: 600, fontSize: 17 }}>{money(item.price * item.quantity)}</span>
                </div>
              );
            })}
            {items.length > 4 && (
              <button type="button" onClick={() => setShowAllItems(!showAllItems)} style={{ width: "100%", minHeight: 44, borderTop: "1px solid #ECE8DC", borderLeft: 0, borderRight: 0, borderBottom: 0, background: "none", fontSize: 14, fontWeight: 600, color: "var(--mm-green)", cursor: "pointer", fontFamily: "inherit" }}>
                {showAllItems ? "Show less" : `Show all ${items.length} items`}
              </button>
            )}
          </div>

          <div style={{ marginTop: 8 }}>
            <SmartUpsellNudge
              compact
              currentSubtotal={totalPrice}
              onApplyCoupon={(code: string) => handleApplyCoupon(code)}
              appliedCouponCode={appliedCoupon?.code}
              appliedDiscountAmount={appliedCoupon?.discountAmount || 0}
              isFreeShipping={freeShip}
            />
          </div>

          <div style={{ marginTop: 20 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
              <label htmlFor="ck-coupon" style={{ fontSize: 14, fontWeight: 600 }}>Coupon code</label>
              <button type="button" onClick={() => setIsCouponDrawerOpen(true)} style={{ fontSize: 14, fontWeight: 600, color: "var(--mm-green)", background: "none", border: 0, cursor: "pointer" }}>
                See coupons
              </button>
            </div>
            {appliedCoupon ? (
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10, marginTop: 8, padding: "12px 14px", borderRadius: "var(--mm-r)", background: "var(--mm-sage)" }}>
                <span style={{ fontWeight: 600, color: "var(--mm-green)" }}>
                  {appliedCoupon.code} · −{money(appliedCoupon.discountAmount)}
                </span>
                <button type="button" className="mm-tx" style={{ minHeight: 32 }} onClick={handleRemoveCoupon}>Remove</button>
              </div>
            ) : (
              <div style={{ display: "flex", gap: 10, marginTop: 8 }}>
                <input
                  id="ck-coupon"
                  className="mm-field"
                  value={couponCode}
                  onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                  placeholder="Enter coupon code"
                  disabled={isApplyingCoupon}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      handleApplyCoupon();
                    }
                  }}
                  style={{ flex: 1, minWidth: 0, textTransform: "uppercase" }}
                />
                <button type="button" className="mm-ob" style={{ minHeight: 48 }} onClick={() => handleApplyCoupon()} disabled={isApplyingCoupon || !couponCode.trim()}>
                  {isApplyingCoupon ? "…" : "Apply"}
                </button>
              </div>
            )}
          </div>

          <div style={{ marginTop: 20, paddingTop: 18, borderTop: "1px solid #ECE8DC", display: "flex", flexDirection: "column", gap: 4 }}>
            <div className="mm-row"><span style={{ color: "#3E4A41" }}>Subtotal</span><span>{money(totalPrice)}</span></div>
            <div className="mm-row">
              <span style={{ color: "#3E4A41" }}>Delivery</span>
              <span>{isShippingLoading ? "…" : estimatedShipping === 0 ? "Free" : money(estimatedShipping)}</span>
            </div>
            {couponDiscount > 0 && (
              <div className="mm-row" style={{ color: "var(--mm-green)" }}><span>Coupon ({appliedCoupon?.code})</span><span>−{money(couponDiscount)}</span></div>
            )}
            {(effectiveMode === "preorder" || (slotsOn && selectedSlot && chosenTime)) && (
              <div className="mm-row">
                <span style={{ color: "#3E4A41" }}>Delivery time</span>
                <span>
                  {effectiveMode === "preorder" ? "Tomorrow" : "Today"}
                  {slotsOn && selectedSlot && chosenTime ? `, ${slotLabel(selectedSlot)}` : ""}
                </span>
              </div>
            )}
            <div className="mm-row" style={{ borderTop: "1px solid #ECE8DC", marginTop: 8, paddingTop: 14, fontWeight: 700, fontSize: 17, alignItems: "baseline" }}>
              <span>Total</span>
              <span className="mm-serif" style={{ fontSize: 28 }}>{money(grandTotal)}</span>
            </div>
          </div>

          {isOutsideLocation && (
            <p className="mm-cap" style={{ marginTop: 12, fontSize: 14, color: "#8A5A12" }}>
              বরিশাল শহরের বাইরে আছেন মনে হচ্ছে — অর্ডারের পর আমরা ফোনে ঠিকানা নিশ্চিত করব।
            </p>
          )}

          <button type="submit" form="checkout-form" className="mm-btn mm-btn-d" style={{ width: "100%", marginTop: 20 }} disabled={isPlacingOrder || isShippingLoading || ordersClosed}>
            {isPlacingOrder ? "Confirming order…" : `Place order · ${money(grandTotal)}`}
          </button>
          <p className="mm-cap" style={{ textAlign: "center", marginTop: 12 }}>
            By placing your order you agree to our <Link href="/terms" style={{ textDecoration: "underline" }}>Terms</Link>
          </p>
        </aside>
      </div>

      <AvailableCouponsDrawer
        isOpen={isCouponDrawerOpen}
        onClose={() => setIsCouponDrawerOpen(false)}
        currentSubtotal={totalPrice}
        onApplyCoupon={(code: string) => {
          handleApplyCoupon(code);
          setIsCouponDrawerOpen(false);
        }}
        appliedCouponCode={appliedCoupon?.code}
      />
    </main>
  );
};

const CheckoutPage = () => (
  <Suspense fallback={<main className="mm-wrap" style={{ padding: "28px 0 80px" }}><div className="mm-ck-card animate-pulse" style={{ height: 420 }} /></main>}>
    <CheckoutContent />
  </Suspense>
);

export default CheckoutPage;
