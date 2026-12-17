import type { HomeSectionData } from "./types";

// "100% fresh · Fast delivery · ..." সারি — desktop এ এক সারি, mobile এ 2×2 compact grid
export default function FeatureStrip({ section }: { section: HomeSectionData }) {
  const items = section.features || [];
  if (!items.length) return null;
  return (
    <section className="mm-wrap" style={{ paddingTop: 40 }} aria-label={section.title || "Why shop with us"}>
      <ul className="mm-feat">
        {items.map((item, index) => (
          <li key={index}>
            <div className="mm-serif mm-feat-t">{item.title}</div>
            {item.text && <div className="mm-cap mm-feat-s">{item.text}</div>}
          </li>
        ))}
      </ul>
    </section>
  );
}
