"use client";

import { useState } from "react";
import ProductGrid from "./ProductGrid";
import SectionHead from "./SectionHead";
import type { HomeSectionData } from "./types";

export default function ProductTabs({ section }: { section: HomeSectionData }) {
  const tabs = section.tabs || [];
  const [active, setActive] = useState(0);
  if (!tabs.length) return null;
  const current = tabs[Math.min(active, tabs.length - 1)];
  const panelId = `tabs-${section._id}`;

  // কিবোর্ডে ← → দিয়ে tab বদলানো
  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowRight") setActive((i) => (i + 1) % tabs.length);
    if (e.key === "ArrowLeft") setActive((i) => (i - 1 + tabs.length) % tabs.length);
  };

  return (
    <section className="mm-wrap mm-sec" id="shop" style={{ paddingTop: 72 }}>
      <SectionHead
        eyebrow={section.eyebrow}
        title={section.title}
        linkLabel={section.viewAllLabel}
        linkHref={section.viewAllLink || current.viewAllLink}
      />
      <div
        role="tablist"
        aria-label={section.title || "Product groups"}
        className="mm-noscroll"
        onKeyDown={onKey}
        style={{ display: "flex", gap: 28, borderBottom: "1px solid var(--mm-line)", marginBottom: 28, overflowX: "auto" }}
      >
        {tabs.map((tab, index) => {
          const on = tab === current;
          return (
            <button
              key={tab.label + index}
              type="button"
              role="tab"
              id={`${panelId}-tab-${index}`}
              aria-selected={on}
              aria-controls={panelId}
              tabIndex={on ? 0 : -1}
              className="mm-tabb"
              onClick={() => setActive(index)}
              style={{ color: on ? "var(--mm-ink)" : "var(--mm-muted)", borderBottomColor: on ? "var(--mm-ink)" : "transparent" }}
            >
              {tab.label}
            </button>
          );
        })}
      </div>
      <div role="tabpanel" id={panelId} aria-labelledby={`${panelId}-tab-${tabs.indexOf(current)}`}>
        <ProductGrid key={current.label} products={current.items} />
      </div>
    </section>
  );
}
