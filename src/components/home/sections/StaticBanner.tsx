import Image from "next/image";
import SmartLink from "./SmartLink";
import type { BannerItem, HomeSectionData } from "./types";

// dashboard থেকে আসা static banner — variant অনুযায়ী চার রকম চেহারা
export default function StaticBanner({ section, promoBanners }: { section: HomeSectionData; promoBanners: BannerItem[] }) {
  const variant = section.variant || "split";

  if (variant === "grid") {
    if (!promoBanners.length) return null;
    const cols = promoBanners.length >= 3 ? 3 : promoBanners.length;
    return (
      <section className="mm-wrap mm-sec" style={{ paddingTop: 72 }} aria-label={section.title || "Offers"}>
        <div style={{ display: "grid", gap: 16, gridTemplateColumns: `repeat(auto-fit, minmax(${cols === 1 ? 280 : 260}px, 1fr))` }}>
          {promoBanners.map((banner) => (
            <SmartLink
              key={banner._id}
              href={banner.link}
              label={banner.title || "Offer"}
              style={{ position: "relative", display: "block", aspectRatio: "16 / 9", borderRadius: "var(--mm-r)", overflow: "hidden", background: "var(--mm-sage-2)" }}
            >
              <Image src={banner.image} alt={banner.title || ""} fill sizes="(max-width: 700px) 100vw, 400px" className="object-cover" />
              {(banner.title || banner.subtitle) && (
                <span style={{ position: "absolute", left: 16, bottom: 16, right: 16, display: "flex", flexDirection: "column", gap: 2 }}>
                  {banner.title && <span style={{ alignSelf: "flex-start", background: "var(--mm-cream)", color: "var(--mm-ink)", fontWeight: 600, fontSize: 14, padding: "6px 14px", borderRadius: 999 }}>{banner.title}</span>}
                </span>
              )}
            </SmartLink>
          ))}
        </div>
      </section>
    );
  }

  if (variant === "full") {
    if (!section.image) return null;
    return (
      <section className="mm-wrap mm-sec" style={{ paddingTop: 72 }}>
        <SmartLink
          href={section.link}
          label={section.title || section.buttonLabel || "Offer"}
          style={{ position: "relative", display: "block", borderRadius: "var(--mm-r)", overflow: "hidden", background: "var(--mm-sage-2)" }}
        >
          {section.mobileImage && (
            <Image src={section.mobileImage} alt={section.title || ""} width={800} height={500} sizes="100vw" className="w-full h-auto md:hidden" />
          )}
          <Image
            src={section.image}
            alt={section.title || ""}
            width={1600}
            height={400}
            sizes="(max-width: 1240px) 100vw, 1176px"
            className={`w-full h-auto ${section.mobileImage ? "hidden md:block" : ""}`}
          />
        </SmartLink>
      </section>
    );
  }

  const dark = variant === "dark";
  const bg = section.bgColor || (dark ? "var(--mm-green)" : "var(--mm-sage)");
  const ink = dark ? "var(--mm-cream)" : "var(--mm-ink)";
  const soft = dark ? "#CFDCCF" : "var(--mm-text-2)";

  return (
    <section className="mm-wrap mm-sec">
      <div style={{ display: "flex", flexWrap: "wrap", background: bg, borderRadius: "var(--mm-r)", overflow: "hidden", color: ink }}>
        <div style={{ flex: "1 1 420px", minWidth: 0, padding: "clamp(28px, 5vw, 56px)", display: "flex", flexDirection: "column", justifyContent: "center", gap: 20 }}>
          {section.eyebrow && <div className="mm-eyebrow" style={{ color: dark ? "#B8CDB9" : "var(--mm-text-2)" }}>{section.eyebrow}</div>}
          {section.title && <h2 className="mm-h2" style={{ color: ink }}>{section.title}</h2>}
          {section.subtitle && <p style={{ fontSize: 17, lineHeight: 1.7, color: soft, margin: 0, maxWidth: 440 }}>{section.subtitle}</p>}
          {(section.buttonLabel || section.secondaryLabel) && (
            <div style={{ display: "flex", gap: 24, flexWrap: "wrap", alignItems: "center" }}>
              {section.buttonLabel && (
                <SmartLink
                  href={section.link || "/search"}
                  className="mm-btn mm-btn-d"
                  style={dark ? { background: "var(--mm-cream)", color: "var(--mm-ink)", borderColor: "var(--mm-cream)" } : undefined}
                >
                  {section.buttonLabel}
                </SmartLink>
              )}
              {section.secondaryLabel && section.secondaryLink && (
                <SmartLink href={section.secondaryLink} className="mm-link" style={dark ? { color: "var(--mm-cream)", borderColor: "var(--mm-cream)" } : undefined}>
                  {section.secondaryLabel}
                </SmartLink>
              )}
            </div>
          )}
        </div>
        {section.image && (
          // ছবির মাপ নির্দিষ্ট 3:2 — dashboard এ লেখা আছে 1200 × 800 px
          <div style={{ flex: "1 1 380px", minWidth: 0, padding: 16, alignSelf: "center" }}>
            <div style={{ position: "relative", width: "100%", aspectRatio: "3 / 2", borderRadius: "var(--mm-r)", overflow: "hidden", background: "var(--mm-sage-3)" }}>
              <Image src={section.image} alt="" fill sizes="(max-width: 900px) 100vw, 560px" className="object-cover" />
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
