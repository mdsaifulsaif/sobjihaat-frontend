import type { HomeSectionData } from "./types";

type Tier = { min: number; max: number; charge: number };

const money = (n: number) => `৳${Number(n).toLocaleString("en-US")}`;

export default function DeliveryTiers({ section, shipping }: { section: HomeSectionData; shipping: any }) {
  const config = Array.isArray(shipping) ? shipping.find((c: any) => c?.type === "local") || shipping[0] : shipping;
  const tiers: Tier[] = [...(config?.tiers || [])].sort((a: Tier, b: Tier) => a.min - b.min);
  if (!tiers.length) return null;
  return (
    <section className="mm-wrap mm-sec" id="delivery">
      <div className="mm-head" style={{ marginBottom: 32 }}>
        <div>
          {section.eyebrow && <div className="mm-eyebrow">{section.eyebrow}</div>}
          {section.title && <h2 className="mm-h2" style={{ marginTop: 8 }}>{section.title}</h2>}
        </div>
        {section.subtitle && <p style={{ margin: 0, fontSize: 16, color: "var(--mm-text-2)", maxWidth: 360, lineHeight: 1.6 }}>{section.subtitle}</p>}
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", borderTop: "1px solid var(--mm-ink)" }}>
        {tiers.map((tier, index) => {
          const free = Number(tier.charge) === 0;
          const last = index === tiers.length - 1;
          return (
            <div
              key={index}
              style={{
                flex: "1 1 200px",
                padding: index === 0 ? "22px 20px 26px 0" : "22px 20px 26px",
                borderBottom: "1px solid var(--mm-line)",
                background: free ? "var(--mm-sage)" : undefined,
              }}
            >
              <div className="mm-cap" style={free ? { color: "var(--mm-green)", fontWeight: 600 } : undefined}>
                {last && tier.max >= 99999 ? `${money(tier.min)} and above` : `${money(tier.min)} – ${money(tier.max)}`}
              </div>
              <div className="mm-serif" style={{ fontSize: 30, fontWeight: 600, marginTop: 8, color: free ? "var(--mm-green)" : undefined }}>
                {free ? "Free" : money(tier.charge)}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
