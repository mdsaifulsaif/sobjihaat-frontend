"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { useAppDispatch } from "@/redux";
import { addToCart } from "@/redux/slices/cartSlice";
import SubscriptionModal from "@/components/shared/SubscriptionModal";
import CustomPlanModal from "@/components/subscription/CustomPlanModal";
import type { HomeSectionData } from "./types";

const money = (n: number) => `৳${Number(n).toLocaleString("en-US")}`;

// package এর data এক রকম করে নেওয়া (দাম, ছাড়, ভেতরের জিনিস)
const normalize = (p: any) => {
  const regular = Number(p.regularPrice) || 0;
  const subPrice = Number(p.subscriptionPrice) || Math.round(regular * 0.92);
  const discount =
    p.discountPercent > 0 ? p.discountPercent : regular > subPrice ? Math.round(((regular - subPrice) / regular) * 100) : 0;
  const items: string[] = Array.isArray(p.items)
    ? p.items.map((it: any) => (typeof it === "string" ? it : it?.itemName ? (it.quantity ? `${it.itemName} (${it.quantity})` : it.itemName) : "")).filter(Boolean)
    : [];
  return {
    _id: p._id,
    name: p.name,
    thumbnail: p.thumbnail || "/images/monthly_cleaning_box.jpg",
    idealFor: p.idealFor || p.shortDescription || "",
    frequency: p.frequency || "monthly",
    regularPrice: regular,
    subscriptionPrice: subPrice,
    salePrice: subPrice,
    subscriptionDiscountPercent: discount,
    items,
    rawItems: p.items,
  };
};

export default function SubscriptionPlans({ section }: { section: HomeSectionData }) {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const [selected, setSelected] = useState<any | null>(null);
  const [customOpen, setCustomOpen] = useState(false);
  // কোন card টা সামনে (cream bg) — শুরুতে highlight করা plan, ক্লিক করলে সেটা
  const [active, setActive] = useState<number | null>(null);

  // dashboard এ বাছা ৩টা plan (API থেকে, বাছাই এর ক্রমে)
  const plans = useMemo(() => (section.items || []).slice(0, 3).map(normalize), [section.items]);
  if (!plans.length) return null;

  // "Most popular": dashboard এ যেটা highlight করা
  const popular = plans.findIndex((p) => String(p._id) === section.highlightPlan);
  const current = active ?? (popular >= 0 ? popular : Math.floor((plans.length - 1) / 2));

  const buyOnce = (plan: ReturnType<typeof normalize>) => {
    dispatch(
      addToCart({
        id: plan._id,
        productID: plan._id,
        name: plan.name,
        price: plan.regularPrice,
        mrp: plan.regularPrice,
        image: plan.thumbnail,
        category: "Subscription box",
        quantity: 1,
      }),
    );
    toast.success(`${plan.name} added to cart`);
    router.push("/checkout");
  };

  return (
    <section id="plans" style={{ marginTop: 88, background: "var(--mm-green)", color: "var(--mm-cream)", padding: "clamp(56px, 8vw, 96px) 0" }}>
      <div className="mm-wrap">
        <div style={{ maxWidth: 640 }}>
          {section.eyebrow && <div className="mm-eyebrow" style={{ color: "var(--mm-mint)" }}>{section.eyebrow}</div>}
          {section.title && <h2 className="mm-h2" style={{ color: "var(--mm-cream)", marginTop: 12 }}>{section.title}</h2>}
          {section.subtitle && <p style={{ fontSize: 17, lineHeight: 1.7, color: "#CFDCCF", margin: "16px 0 0" }}>{section.subtitle}</p>}
        </div>

        <div className="mm-g3" style={{ marginTop: 56, gap: 24, alignItems: "stretch" }}>
          {plans.map((plan, index) => {
            const hi = index === current;
            const sub = hi ? "var(--mm-muted)" : "var(--mm-mint)";
            return (
              <div
                key={plan._id}
                onClick={() => setActive(index)}
                onFocus={() => setActive(index)}
                style={{
                  padding: "28px 32px",
                  background: hi ? "var(--mm-cream)" : "transparent",
                  color: hi ? "var(--mm-ink)" : undefined,
                  borderRadius: "var(--mm-r)",
                  border: hi ? "1px solid var(--mm-cream)" : "1px solid rgba(246,243,236,.3)",
                  cursor: hi ? undefined : "pointer",
                  transition: "background .25s, color .25s, border-color .25s",
                  display: "flex",
                  flexDirection: "column",
                  gap: 20,
                }}
              >
                {index === popular && (
                  <span style={{ alignSelf: "flex-start", fontSize: 12, fontWeight: 600, background: hi ? "var(--mm-green)" : "var(--mm-cream)", color: hi ? "var(--mm-cream)" : "var(--mm-green)", padding: "5px 14px", borderRadius: 999 }}>
                    Most popular
                  </span>
                )}
                <div>
                  <div className="mm-serif" style={{ fontSize: 24, fontWeight: 600 }}>{plan.name}</div>
                  {plan.idealFor && <div style={{ fontSize: 14, color: sub, marginTop: 4 }}>{plan.idealFor}</div>}
                </div>
                <div>
                  <span className="mm-serif" style={{ fontSize: 48, fontWeight: 600, lineHeight: 1.2 }}>{money(plan.subscriptionPrice)}</span>
                  <span style={{ color: sub }}> / {plan.frequency === "weekly" ? "week" : "month"}</span>
                  {plan.regularPrice > 0 && (
                    <button
                      type="button"
                      onClick={() => buyOnce(plan)}
                      style={{ display: "block", marginTop: 2, fontSize: 14, color: sub, background: "none", border: 0, padding: 0, cursor: "pointer", textDecoration: "underline", textUnderlineOffset: 3 }}
                    >
                      Buy once for {money(plan.regularPrice)}
                      {plan.subscriptionDiscountPercent > 0 ? ` · save ${plan.subscriptionDiscountPercent}%` : ""}
                    </button>
                  )}
                </div>
                {plan.items.length > 0 && (
                  <ul className="mm-pl" style={{ color: hi ? undefined : "#E6EEE5" }}>
                    {plan.items.map((item, k) => <li key={k}>{item}</li>)}
                  </ul>
                )}
                <button
                  type="button"
                  onClick={() => setSelected(plan)}
                  className={hi ? "mm-btn mm-btn-d" : "mm-btn"}
                  style={{ marginTop: "auto", width: "100%", ...(hi ? {} : { borderColor: "var(--mm-cream)", color: "var(--mm-cream)", background: "transparent" }) }}
                >
                  Subscribe
                </button>
              </div>
            );
          })}
        </div>

        {/* কাস্টম: customer item বাড়ায়/কমায়, admin ফোন করে দাম ঠিক করে */}
        <div style={{ marginTop: 40, display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "center", gap: "12px 20px", textAlign: "center" }}>
          <span style={{ color: "#CFDCCF", fontSize: 16 }}>আপনার যা লাগে তা এখানে নেই?</span>
          <button
            type="button"
            className="mm-btn"
            onClick={() => setCustomOpen(true)}
            style={{ borderColor: "var(--mm-cream)", color: "var(--mm-cream)", background: "transparent" }}
          >
            নিজের মতো প্ল্যান চান
          </button>
        </div>
      </div>
      {customOpen && <CustomPlanModal onClose={() => setCustomOpen(false)} plans={plans} startPlan={plans[current]?._id} />}
      <SubscriptionModal isOpen={Boolean(selected)} onClose={() => setSelected(null)} product={selected} />
    </section>
  );
}
