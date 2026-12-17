import type { HomeSectionData } from "./types";

// "100% fresh · Fast delivery · ..." সারি
export default function FeatureStrip({ section }: { section: HomeSectionData }) {
  const items = section.features || [];
  if (!items.length) return null;
  return (
    <section className="mm-wrap" style={{ paddingTop: 40 }} aria-label={section.title || "Why shop with us"}>
      <div style={{ display: "flex", flexWrap: "wrap", borderTop: "1px solid var(--mm-line)", borderBottom: "1px solid var(--mm-line)" }}>
        {items.map((item, index) => (
          <div
            key={index}
            style={{
              flex: "1 1 240px",
              padding: "20px 24px",
              borderRight: index < items.length - 1 ? "1px solid var(--mm-line)" : undefined,
            }}
          >
            <div className="mm-serif" style={{ fontSize: 20, fontWeight: 600 }}>{item.title}</div>
            {item.text && <div className="mm-cap" style={{ marginTop: 2 }}>{item.text}</div>}
          </div>
        ))}
      </div>
    </section>
  );
}
