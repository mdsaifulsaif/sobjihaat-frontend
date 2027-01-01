"use client";

import { useEffect, useMemo } from "react";
import Link from "next/link";
import Image from "next/image";
import { useAppDispatch, useAppSelector } from "@/redux";
import { useGetShippingConfigQuery } from "@/redux/api/shippingApi";
import { closeMiniCart, decreaseQuantity, increaseQuantity, removeFromCart } from "@/redux/slices/cartSlice";

const money = (n: number) => `৳${Number(n).toLocaleString("en-US")}`;

const Svg = ({ children, size = 18, sw = 2 }: { children: React.ReactNode; size?: number; sw?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {children}
  </svg>
);

// ডান পাশ থেকে আসা cart drawer (design: "Cart drawer")
const MiniCart = () => {
  const dispatch = useAppDispatch();
  const { items, totalPrice, totalQuantity, isMiniCartOpen } = useAppSelector((state) => state.cart);
  const { data: shipping } = useGetShippingConfigQuery("local");
  const close = () => dispatch(closeMiniCart());

  // free delivery কত টাকা থেকে — shipping tier থেকে
  const freeFrom = useMemo(() => {
    const free = (shipping?.data?.tiers || []).find((t: any) => Number(t.charge) === 0 && Number(t.min) > 0);
    return free ? Number(free.min) : 0;
  }, [shipping]);

  useEffect(() => {
    if (!isMiniCartOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && dispatch(closeMiniCart());
    document.addEventListener("keydown", onKey);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
    };
  }, [isMiniCartOpen, dispatch]);

  if (!isMiniCartOpen) return null;

  const left = Math.max(0, freeFrom - totalPrice);
  const pct = freeFrom ? Math.min(100, Math.round((totalPrice / freeFrom) * 100)) : 0;

  return (
    <div style={{ position: "fixed", inset: 0, zIndex: 130, fontFamily: "var(--mm-font)", color: "var(--mm-ink)" }}>
      <div onClick={close} style={{ position: "absolute", inset: 0, background: "rgba(23,38,30,.45)" }} aria-hidden="true" />
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Cart"
        style={{ position: "absolute", top: 0, right: 0, bottom: 0, width: "min(480px, 100%)", background: "var(--mm-bg)", boxShadow: "-24px 0 60px rgba(23,38,30,.25)", display: "flex", flexDirection: "column" }}
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "24px 28px 16px" }}>
          <div>
            <div className="mm-eyebrow">Your cart</div>
            <div className="mm-serif" style={{ fontSize: 26, fontWeight: 600, marginTop: 4 }}>
              {totalQuantity} item{totalQuantity === 1 ? "" : "s"}
            </div>
          </div>
          <button type="button" className="mm-circle" onClick={close} aria-label="Close cart">
            <Svg><path d="M6 6l12 12M18 6 6 18" /></Svg>
          </button>
        </div>

        {freeFrom > 0 && items.length > 0 && (
          <div style={{ margin: "0 28px", padding: "16px 18px", borderRadius: "var(--mm-r)", background: "var(--mm-sage)" }}>
            <div style={{ fontSize: 15, lineHeight: 1.5, fontWeight: 500 }}>
              {left > 0 ? <>Add {money(left)} more for <b>free delivery</b></> : <>You&apos;ve unlocked <b>free delivery</b></>}
            </div>
            <div role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct} aria-label="Free delivery progress" style={{ height: 6, borderRadius: 3, background: "var(--mm-sage-3)", marginTop: 12 }}>
              <div style={{ width: `${pct}%`, height: "100%", borderRadius: 3, background: "var(--mm-green)", transition: "width .3s" }} />
            </div>
            <div className="mm-cap" style={{ display: "flex", justifyContent: "space-between", marginTop: 8 }}>
              <span>{money(totalPrice)}</span>
              <span>{money(freeFrom)}</span>
            </div>
          </div>
        )}

        <div style={{ flex: 1, overflowY: "auto", padding: "8px 28px 0", minHeight: 0 }}>
          {items.length === 0 ? (
            <div style={{ padding: "64px 0", textAlign: "center" }}>
              <div style={{ width: 88, height: 88, borderRadius: "50%", background: "var(--mm-sage)", color: "var(--mm-green)", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 20px" }}>
                <Svg size={38} sw={1.2}><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" /><path d="M3 6h18" /><path d="M16 10a4 4 0 0 1-8 0" /></Svg>
              </div>
              <div className="mm-serif" style={{ fontSize: 22, fontWeight: 600 }}>Your cart is empty</div>
              <p style={{ color: "var(--mm-text-2)", margin: "8px auto 0", maxWidth: 300, lineHeight: 1.6 }}>Browse fresh vegetables, groceries and everyday essentials.</p>
              <Link href="/search" onClick={close} className="mm-btn mm-btn-d" style={{ marginTop: 20 }}>Start shopping</Link>
            </div>
          ) : (
            items.map((item) => {
              const img = item.thumbnail || item.image;
              return (
                <div key={item.id} style={{ display: "flex", gap: 16, padding: "20px 0", borderBottom: "1px solid var(--mm-line-soft)" }}>
                  <div style={{ position: "relative", width: 80, height: 80, borderRadius: "var(--mm-r)", overflow: "hidden", background: "var(--mm-sage)", flex: "none" }}>
                    {img && <Image src={img} alt="" fill sizes="80px" className="object-cover" />}
                  </div>
                  <div style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", gap: 6 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", gap: 8, alignItems: "flex-start" }}>
                      <div style={{ minWidth: 0 }}>
                        <div className="line-clamp-2" style={{ fontWeight: 600, fontSize: 16, lineHeight: 1.4 }}>{item.name}</div>
                        <div className="mm-cap">{money(item.price)} each</div>
                      </div>
                      <button type="button" className="mm-del" onClick={() => dispatch(removeFromCart(item.id))} aria-label={`Remove ${item.name}`} style={{ margin: "-8px -10px 0 0" }}>
                        <Svg sw={1.8}><path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4h6v3" /></Svg>
                      </button>
                    </div>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
                      <div className="mm-step">
                        <button type="button" onClick={() => dispatch(decreaseQuantity(item.id))} aria-label={`Remove one ${item.name}`}>
                          <Svg size={14} sw={2.4}><path d="M5 12h14" /></Svg>
                        </button>
                        <span style={{ minWidth: 20, textAlign: "center", fontWeight: 600 }}>{item.quantity}</span>
                        <button type="button" onClick={() => dispatch(increaseQuantity(item.id))} aria-label={`Add one more ${item.name}`}>
                          <Svg size={14} sw={2.4}><path d="M12 5v14M5 12h14" /></Svg>
                        </button>
                      </div>
                      <div style={{ textAlign: "right" }}>
                        <span className="mm-serif" style={{ fontSize: 19, fontWeight: 600 }}>{money(item.price * item.quantity)}</span>
                        {item.mrp > item.price && <s className="mm-cap" style={{ marginLeft: 6 }}>{money(item.mrp * item.quantity)}</s>}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {items.length > 0 && (
          <div style={{ padding: "16px 28px 24px", borderTop: "1px solid var(--mm-line)", background: "var(--mm-sand)" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
              <span style={{ fontSize: 16, fontWeight: 500 }}>Subtotal</span>
              <span className="mm-serif" style={{ fontSize: 28, fontWeight: 600 }}>{money(totalPrice)}</span>
            </div>
            <div className="mm-cap" style={{ margin: "2px 0 16px" }}>Delivery charge and coupons are added at checkout</div>
            <Link href="/checkout" onClick={close} className="mm-btn mm-btn-d" style={{ width: "100%" }}>
              Go to checkout
              <Svg><path d="M5 12h14M13 6l6 6-6 6" /></Svg>
            </Link>
            <button type="button" onClick={close} style={{ display: "flex", alignItems: "center", justifyContent: "center", width: "100%", minHeight: 44, marginTop: 8, fontSize: 15, fontWeight: 600, color: "var(--mm-green)", background: "none", border: 0, cursor: "pointer" }}>
              Continue shopping
            </button>
          </div>
        )}
      </aside>
    </div>
  );
};

export default MiniCart;
