"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import SmartLink from "./SmartLink";
import type { BannerItem, HomeSectionData } from "./types";

const FALLBACK: BannerItem[] = [{ _id: "default", title: "Fresh groceries at your doorstep", image: "/img/sbb1.png", link: "/search" }];

const Arrow = ({ dir }: { dir: "left" | "right" }) => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={dir === "left" ? "M15 6l-6 6 6 6" : "M9 6l6 6-6 6"} />
  </svg>
);

// বাঁয়ে banner slider (Hero Banners থেকে), ডানে dashboard এর পাশের banner
export default function HeroSection({ section, banners }: { section: HomeSectionData; banners: BannerItem[] }) {
  const slides = banners.length ? banners : FALLBACK;
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const touchX = useRef<number | null>(null);
  const many = slides.length > 1;
  const current = Math.min(index, slides.length - 1);
  const go = (n: number) => setIndex((n + slides.length) % slides.length);

  useEffect(() => {
    if (!many || paused) return;
    const timer = setInterval(() => setIndex((i) => (i + 1) % slides.length), 5500);
    return () => clearInterval(timer);
  }, [many, paused, slides.length]);

  const hasSide = Boolean(section.image);

  return (
    <section className="mm-wrap" style={{ paddingTop: 24 }} aria-roledescription="carousel" aria-label="Offer banners">
      <h1 className="mm-sr">Online grocery delivery</h1>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 16 }}>
        <div
          style={{ flex: "1 1 620px", minWidth: 0, position: "relative", aspectRatio: "62 / 30", maxHeight: 300, minHeight: 170, borderRadius: "var(--mm-r)", overflow: "hidden", background: "var(--mm-sage)" }}
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
          onTouchEnd={(e) => {
            if (touchX.current === null || !many) return;
            const dx = e.changedTouches[0].clientX - touchX.current;
            if (Math.abs(dx) > 50) go(current + (dx < 0 ? 1 : -1));
            touchX.current = null;
          }}
        >
          {slides.map((banner, i) => (
            <SmartLink
              key={banner._id}
              href={banner.link}
              label={banner.title || `Banner ${i + 1}`}
              style={{ position: "absolute", inset: 0, display: "block", opacity: i === current ? 1 : 0, transition: "opacity .5s", pointerEvents: i === current ? "auto" : "none" }}
            >
              {banner.mobileImage ? (
                <>
                  <Image src={banner.mobileImage} alt={banner.title || ""} fill priority={i === 0} sizes="100vw" className="object-cover md:hidden" />
                  <Image src={banner.image} alt={banner.title || ""} fill priority={i === 0} sizes="(max-width: 1240px) 100vw, 860px" className="object-cover hidden md:block" />
                </>
              ) : (
                <Image src={banner.image} alt={banner.title || ""} fill priority={i === 0} sizes="(max-width: 1240px) 100vw, 860px" className="object-cover" />
              )}
            </SmartLink>
          ))}

          {many && (
            <>
              <div style={{ position: "absolute", left: 16, bottom: 12, display: "flex", alignItems: "center", padding: "0 6px", borderRadius: 999, background: "rgba(23,38,30,.4)" }}>
                {slides.map((_, i) => (
                  <button
                    key={i}
                    type="button"
                    aria-label={`Slide ${i + 1}`}
                    aria-current={i === current}
                    onClick={() => go(i)}
                    style={{ width: 30, height: 44, border: 0, background: "none", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}
                  >
                    <span style={{ width: i === current ? 24 : 8, height: 8, borderRadius: 4, background: i === current ? "#fff" : "rgba(255,255,255,.55)", transition: "width .2s" }} />
                  </button>
                ))}
              </div>
              <div className="mm-hide-sm" style={{ position: "absolute", right: 20, bottom: 16, display: "flex", gap: 8 }}>
                <button type="button" className="mm-sbtn" aria-label="Previous slide" onClick={() => go(current - 1)}><Arrow dir="left" /></button>
                <button type="button" className="mm-sbtn" aria-label="Next slide" onClick={() => go(current + 1)}><Arrow dir="right" /></button>
              </div>
            </>
          )}
        </div>

        {hasSide && (
          <SmartLink
            href={section.link}
            className="mm-hide-sm"
            label={section.buttonLabel || "Offer"}
            style={{ flex: "0 1 340px", minWidth: 280, height: 300, position: "relative", borderRadius: "var(--mm-r)", overflow: "hidden", display: "block", background: "var(--mm-sage-2)" }}
          >
            <Image src={section.image!} alt="" fill sizes="340px" className="object-cover" />
            {section.buttonLabel && (
              <span style={{ position: "absolute", left: 16, bottom: 16, background: "var(--mm-cream)", color: "var(--mm-ink)", fontWeight: 600, fontSize: 14, padding: "8px 16px", borderRadius: 999 }}>
                {section.buttonLabel}
              </span>
            )}
          </SmartLink>
        )}
      </div>
    </section>
  );
}
