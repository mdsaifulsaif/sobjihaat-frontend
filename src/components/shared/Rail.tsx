"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { FiChevronLeft, FiChevronRight } from "react-icons/fi";

// এক লাইনের slider — নিজে সরে না; বেশি item হলে arrow দেখায়, চাপলে এক পাতা সরে
// resetKey বদলালে শুরুতে ফেরে (যেমন নতুন product list)
export default function Rail({
  className,
  label,
  resetKey,
  children,
}: {
  className: string;
  label: string;
  resetKey?: unknown;
  children: ReactNode;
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
  }, [update, resetKey]);

  const go = (dir: 1 | -1) => {
    const el = trackRef.current;
    if (el) el.scrollBy({ left: dir * el.clientWidth, behavior: "smooth" });
  };

  return (
    <div className={className}>
      {edges.prev && (
        <button type="button" className="mm-prow-btn prev" aria-label={`Previous ${label}`} onClick={() => go(-1)}>
          <FiChevronLeft size={20} />
        </button>
      )}
      <div ref={trackRef} className="mm-prow-track">
        {children}
      </div>
      {edges.next && (
        <button type="button" className="mm-prow-btn next" aria-label={`Next ${label}`} onClick={() => go(1)}>
          <FiChevronRight size={20} />
        </button>
      )}
    </div>
  );
}
