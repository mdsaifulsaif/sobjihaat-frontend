"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useAppDispatch, useAppSelector } from "@/redux";
import { removeFromCart, increaseQuantity, decreaseQuantity, clearCart } from "@/redux/slices/cartSlice";
import SmartUpsellNudge from "@/components/cart/SmartUpsellNudge";
import AvailableCouponsDrawer from "@/components/cart/AvailableCouponsDrawer";
import { toast } from "react-hot-toast";

const money = (n: number) => `৳${Number(n).toLocaleString("en-US")}`;

const Svg = ({ children, size = 18, sw = 2 }: { children: React.ReactNode; size?: number; sw?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {children}
  </svg>
);

// Cart page — MiniCart drawer এর মতো একই design, পুরো পেজে
const CartPage = () => {
  const router = useRouter();
  const [isCouponDrawerOpen, setIsCouponDrawerOpen] = useState(false);
  const { items, totalPrice, totalQuantity } = useAppSelector((state) => state.cart);
  const dispatch = useAppDispatch();
  const applyCoupon = (code: string) => router.push(`/checkout?coupon=${encodeURIComponent(code)}`);

  if (items.length === 0) {
    return (
      <div className="mm-wrap" style={{ padding: "96px 0", textAlign: "center" }}>
        <div style={{ width: 120, height: 120, borderRadius: "50%", background: "var(--mm-sage)", color: "var(--mm-green)", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 24px" }}>
          <Svg size={52} sw={1.2}><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" /><path d="M3 6h18" /><path d="M16 10a4 4 0 0 1-8 0" /></Svg>
        </div>
        <h1 className="mm-h2">Your cart is empty</h1>
        <p style={{ color: "var(--mm-text-2)", margin: "12px auto 0", maxWidth: 420, fontSize: 17, lineHeight: 1.6 }}>
          Browse fresh vegetables, groceries and everyday essentials.
        </p>
        <Link href="/search" className="mm-btn mm-btn-d" style={{ marginTop: 28 }}>Start shopping</Link>
      </div>
    );
  }

  const handleClearCart = () => {
    if (window.confirm("Clear every item from your cart?")) {
      dispatch(clearCart());
      toast.success("Cart cleared");
    }
  };

  const savings = items.reduce((s, i) => s + Math.max(0, (i.mrp || 0) - i.price) * i.quantity, 0);

  return (
    <div className="mm-wrap" style={{ padding: "32px 0 80px" }}>
      <Link href="/" className="mm-link" style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: 15 }}>
        <Svg size={16}><path d="M15 18l-6-6 6-6" /></Svg> Continue shopping
      </Link>

      <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", gap: 16, margin: "16px 0 24px", flexWrap: "wrap" }}>
        <div>
          <div className="mm-eyebrow">Your cart</div>
          <h1 className="mm-h2" style={{ marginTop: 6 }}>
            {totalQuantity} item{totalQuantity === 1 ? "" : "s"}
          </h1>
        </div>
        <button type="button" onClick={handleClearCart} className="mm-link" style={{ color: "var(--mm-rust)", background: "none", border: 0, cursor: "pointer", fontSize: 15 }}>
          Clear cart
        </button>
      </div>

      <div style={{ marginBottom: 24 }}>
        <SmartUpsellNudge currentSubtotal={totalPrice} onApplyCoupon={applyCoupon} onOpenCouponDrawer={() => setIsCouponDrawerOpen(true)} />
      </div>

      <div className="mm-cart-grid">
        <div className="mm-card" style={{ padding: "4px 24px" }}>
          {items.map((item, idx) => {
            const img = item.thumbnail || item.image;
            return (
              <div key={item.id} style={{ display: "flex", gap: 20, padding: "20px 0", borderTop: idx ? "1px solid var(--mm-line-soft)" : 0, alignItems: "center", flexWrap: "wrap" }}>
                <div style={{ position: "relative", width: 96, height: 96, borderRadius: "var(--mm-r)", overflow: "hidden", background: "var(--mm-sage)", flex: "none" }}>
                  {img && <Image src={img} alt="" fill sizes="96px" className="object-cover" />}
                </div>
                <div style={{ flex: "1 1 200px", minWidth: 0 }}>
                  {item.category && <div className="mm-cap">{item.category}</div>}
                  <div className="line-clamp-2" style={{ fontWeight: 600, fontSize: 17, lineHeight: 1.4, marginTop: 2 }}>{item.name}</div>
                  <div className="mm-cap" style={{ marginTop: 4 }}>
                    {money(item.price)} each
                    {item.mrp > item.price && <s style={{ marginLeft: 6 }}>{money(item.mrp)}</s>}
                  </div>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 16, marginLeft: "auto" }}>
                  <div className="mm-step">
                    <button type="button" onClick={() => dispatch(decreaseQuantity(item.id))} aria-label={`Remove one ${item.name}`}>
                      <Svg size={14} sw={2.4}><path d="M5 12h14" /></Svg>
                    </button>
                    <span style={{ minWidth: 24, textAlign: "center", fontWeight: 600 }}>{item.quantity}</span>
                    <button type="button" onClick={() => dispatch(increaseQuantity(item.id))} aria-label={`Add one more ${item.name}`}>
                      <Svg size={14} sw={2.4}><path d="M12 5v14M5 12h14" /></Svg>
                    </button>
                  </div>
                  <span className="mm-serif" style={{ fontSize: 20, fontWeight: 600, minWidth: 80, textAlign: "right" }}>{money(item.price * item.quantity)}</span>
                  <button type="button" className="mm-del" onClick={() => dispatch(removeFromCart(item.id))} aria-label={`Remove ${item.name}`}>
                    <Svg sw={1.8}><path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4h6v3" /></Svg>
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        <aside className="mm-card" style={{ padding: 28, background: "var(--mm-sand)", position: "sticky", top: 160 }}>
          <div className="mm-serif" style={{ fontSize: 24, fontWeight: 600 }}>Order summary</div>
          <div style={{ display: "flex", flexDirection: "column", gap: 12, margin: "20px 0", fontSize: 16 }}>
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <span style={{ color: "var(--mm-text-2)" }}>Subtotal</span>
              <span style={{ fontWeight: 600 }}>{money(totalPrice)}</span>
            </div>
            {savings > 0 && (
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span style={{ color: "var(--mm-text-2)" }}>You save</span>
                <span style={{ fontWeight: 600, color: "var(--mm-green)" }}>{money(savings)}</span>
              </div>
            )}
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <span style={{ color: "var(--mm-text-2)" }}>Delivery</span>
              <span className="mm-cap">Set at checkout</span>
            </div>
          </div>
          <div style={{ borderTop: "1px solid var(--mm-line)", paddingTop: 16, display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
            <span style={{ fontWeight: 600 }}>Total</span>
            <span className="mm-serif" style={{ fontSize: 30, fontWeight: 600 }}>{money(totalPrice)}</span>
          </div>
          <button type="button" className="mm-btn mm-btn-l" style={{ width: "100%", marginTop: 20, background: "#fff" }} onClick={() => setIsCouponDrawerOpen(true)}>
            View coupons
          </button>
          <Link href="/checkout" className="mm-btn mm-btn-d" style={{ width: "100%", marginTop: 12 }}>
            Go to checkout
            <Svg><path d="M5 12h14M13 6l6 6-6 6" /></Svg>
          </Link>
        </aside>
      </div>

      <AvailableCouponsDrawer
        isOpen={isCouponDrawerOpen}
        onClose={() => setIsCouponDrawerOpen(false)}
        currentSubtotal={totalPrice}
        onApplyCoupon={applyCoupon}
      />
    </div>
  );
};

export default CartPage;
