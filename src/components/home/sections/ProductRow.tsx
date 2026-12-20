import ProductGrid from "./ProductGrid";
import SectionHead from "./SectionHead";
import type { HomeSectionData } from "./types";

export default function ProductRow({ section }: { section: HomeSectionData }) {
  if (!section.items?.length) return null;
  return (
    <section className="mm-wrap mm-sec" style={{ paddingTop: 72 }}>
      <SectionHead eyebrow={section.eyebrow} title={section.title} linkLabel={section.viewAllLabel} linkHref={section.viewAllLink} />
      <ProductGrid products={section.items} />
    </section>
  );
}
