import Link from "next/link";
import type { HomeSectionData } from "./types";

export default function BrandStrip({ section, brands }: { section: HomeSectionData; brands: any[] }) {
  const list = brands.slice(0, section.limit || 12);
  if (!list.length) return null;
  return (
    <section className="mm-wrap" style={{ paddingTop: 72 }}>
      {section.title && <div className="mm-eyebrow" style={{ textAlign: "center" }}>{section.title}</div>}
      <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "12px 48px", marginTop: 20 }}>
        {list.map((brand) => (
          <Link
            key={brand._id}
            href={`/search?brand=${encodeURIComponent(brand.slug || brand.name)}&brandName=${encodeURIComponent(brand.name)}`}
            className="mm-serif"
            style={{ fontSize: 24, fontWeight: 600, color: "var(--mm-text-2)", minHeight: 44, display: "inline-flex", alignItems: "center" }}
          >
            {brand.name}
          </Link>
        ))}
      </div>
    </section>
  );
}
