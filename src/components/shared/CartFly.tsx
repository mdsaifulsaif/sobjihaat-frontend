"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { useAppSelector } from "@/redux";
import { center, flightKeyframes, pickTarget } from "@/lib/cartFly";

// cart এর বোতামগুলোতে data-cart-target থাকে (header, পাশের cart, মোবাইলের নিচের বার)
const TARGETS = "[data-cart-target]";
// ক্লিকের পর এর মধ্যে cart বাড়লে তবেই ওড়ে (localStorage থেকে load হলে না)
const CLICK_WINDOW_MS = 1500;

// add to cart করলে ক্লিকের জায়গা থেকে ছবি + "+1" উড়ে cart এ যায়, cart এর সংখ্যা লাফায়
export default function CartFly() {
  const pathname = usePathname();
  const { totalQuantity, isMiniCartOpen } = useAppSelector((s) => s.cart);
  const prev = useRef(totalQuantity);
  const lastClick = useRef<{ x: number; y: number; img: string; at: number } | null>(null);

  useEffect(() => {
    const onDown = (e: PointerEvent) => {
      const el = e.target as Element | null;
      const card = el?.closest(".mm-pcard, .mm-dialog, [data-fly-source]");
      const img = card?.querySelector("img") as HTMLImageElement | null;
      lastClick.current = { x: e.clientX, y: e.clientY, img: img?.currentSrc || img?.src || "", at: Date.now() };
    };
    document.addEventListener("pointerdown", onDown, true);
    return () => document.removeEventListener("pointerdown", onDown, true);
  }, []);

  useEffect(() => {
    const added = totalQuantity - prev.current;
    prev.current = totalQuantity;
    const click = lastClick.current;
    if (added <= 0 || !click || Date.now() - click.at > CLICK_WINDOW_MS) return;
    // cart নিজেই খোলা থাকলে (drawer, cart/checkout page) ওড়ার দরকার নেই
    if (isMiniCartOpen || pathname === "/cart" || pathname === "/checkout") return;
    lastClick.current = null;

    const targets = Array.from(document.querySelectorAll<HTMLElement>(TARGETS));
    const index = pickTarget(targets.map((t) => t.getBoundingClientRect()), { width: window.innerWidth, height: window.innerHeight });
    if (index < 0) return;
    const target = targets[index];
    // "scale" আলাদা property — পাশের cart এর translateY নষ্ট করে না
    const bump = () => target.animate([{ scale: "1" }, { scale: "1.18" }, { scale: "1" }], { duration: 360, easing: "ease-out" });

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      bump();
      return;
    }

    const fly = document.createElement("div");
    fly.className = "mm-fly";
    fly.setAttribute("aria-hidden", "true");
    if (click.img) {
      const img = document.createElement("img");
      img.src = click.img;
      img.alt = "";
      fly.appendChild(img);
    }
    const count = document.createElement("span");
    count.className = "mm-fly-n";
    count.textContent = `+${added}`;
    fly.appendChild(count);
    document.body.appendChild(fly);

    const animation = fly.animate(flightKeyframes(click, center(target.getBoundingClientRect())), {
      duration: 700,
      easing: "cubic-bezier(.5, 0, .3, 1)",
      fill: "forwards",
    });
    animation.onfinish = () => {
      fly.remove();
      bump();
    };
    animation.oncancel = () => fly.remove();
  }, [totalQuantity, isMiniCartOpen, pathname]);

  return null;
}
