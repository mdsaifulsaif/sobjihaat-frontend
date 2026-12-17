"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { FiChevronLeft, FiChevronRight } from "react-icons/fi";
import ProductCard from "@/components/shared/ProductCard";
import ProductModal from "@/components/shared/ProductModal";

// desktop: এক লাইনের slider (নিজে সরে না, arrow চাপলে এক পাতা) · mobile: ২ কলামের grid
export default function ProductGrid({ products }: { products: any[] }) {
  const [selected, setSelected] = useState<any | null>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const [edges, setEdges] = useState({ prev: false, next: false });

  const update = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    // mobile এ grid — overflow নেই, তাই arrow ও নেই
    setEdges({
      prev: el.scrollLeft > 4,
      next: el.scrollLeft + el.clientWidth < el.scrollWidth - 4,
    });
  }, []);

  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    el.addEventListener("scroll", update, { passive: true });
    return () => {
      ro.disconnect();
      el.removeEventListener("scroll", update);
    };
  }, [update, products.length]);

  const go = (dir: 1 | -1) => {
    const el = trackRef.current;
    if (el) el.scrollBy({ left: dir * el.clientWidth, behavior: "smooth" });
  };

  return (
    <>
      <div className="mm-prow">
        {edges.prev && (
          <button type="button" className="mm-prow-btn prev" aria-label="Previous products" onClick={() => go(-1)}>
            <FiChevronLeft size={20} />
          </button>
        )}
        <div ref={trackRef} className="mm-prow-track">
          {products.map((product) => (
            <ProductCard key={product._id} product={product} onQuickView={() => setSelected(product)} />
          ))}
        </div>
        {edges.next && (
          <button type="button" className="mm-prow-btn next" aria-label="Next products" onClick={() => go(1)}>
            <FiChevronRight size={20} />
          </button>
        )}
      </div>
      {selected && <ProductModal product={selected} onClose={() => setSelected(null)} />}
    </>
  );
}
