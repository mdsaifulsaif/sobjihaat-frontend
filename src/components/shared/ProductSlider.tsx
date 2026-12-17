"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { FiChevronLeft, FiChevronRight } from "react-icons/fi";
import ProductCard from "@/components/shared/ProductCard";

// এক লাইনের slider — নিজে সরে না, arrow চাপলে এক পাতা সরে
// compact: modal এর ভেতরে (কম কার্ড, mobile এও ২টা করে slide হয়); না হলে mobile এ ২ কলামের grid
export default function ProductSlider({
  products,
  onQuickView,
  compact = false,
}: {
  products: any[];
  onQuickView: (product: any) => void;
  compact?: boolean;
}) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [edges, setEdges] = useState({ prev: false, next: false });

  const update = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    setEdges({
      prev: el.scrollLeft > 4,
      next: el.scrollLeft + el.clientWidth < el.scrollWidth - 4,
    });
  }, []);

  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;
    el.scrollTo({ left: 0 });
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    el.addEventListener("scroll", update, { passive: true });
    return () => {
      ro.disconnect();
      el.removeEventListener("scroll", update);
    };
  }, [update, products]);

  const go = (dir: 1 | -1) => {
    const el = trackRef.current;
    if (el) el.scrollBy({ left: dir * el.clientWidth, behavior: "smooth" });
  };

  return (
    <div className={`mm-prow${compact ? " mm-prow-compact" : ""}`}>
      {edges.prev && (
        <button type="button" className="mm-prow-btn prev" aria-label="Previous products" onClick={() => go(-1)}>
          <FiChevronLeft size={20} />
        </button>
      )}
      <div ref={trackRef} className="mm-prow-track">
        {products.map((product) => (
          <ProductCard key={product._id} product={product} onQuickView={() => onQuickView(product)} />
        ))}
      </div>
      {edges.next && (
        <button type="button" className="mm-prow-btn next" aria-label="Next products" onClick={() => go(1)}>
          <FiChevronRight size={20} />
        </button>
      )}
    </div>
  );
}
