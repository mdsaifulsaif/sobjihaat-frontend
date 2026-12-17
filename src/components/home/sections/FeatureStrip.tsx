import type { HomeSectionData } from "./types";

// "100% fresh · Fast delivery · ..." সারি — desktop এ এক সারি, mobile এ marquee
export default function FeatureStrip({ section }: { section: HomeSectionData }) {
  const items = section.features || [];
  if (!items.length) return null;
  // mobile marquee নিরবচ্ছিন্ন চালাতে দ্বিতীয় কপি (desktop এ লুকানো, screen reader পড়ে না)
  const renderItems = (copy: boolean) =>
    items.map((item, index) => (
      <li key={`${copy ? "b" : "a"}${index}`} className={copy ? "mm-feat-dup" : index === items.length - 1 ? "mm-feat-end" : undefined} aria-hidden={copy || undefined}>
        <div className="mm-serif mm-feat-t">{item.title}</div>
        {item.text && <div className="mm-cap mm-feat-s">{item.text}</div>}
      </li>
    ));
  return (
    <section className="mm-wrap" style={{ paddingTop: 40 }} aria-label={section.title || "Why shop with us"}>
      <div className="mm-feat-wrap">
        <ul className="mm-feat" style={{ "--mm-feat-dur": `${items.length * 5}s` } as React.CSSProperties}>
          {renderItems(false)}
          {renderItems(true)}
        </ul>
      </div>
    </section>
  );
}
