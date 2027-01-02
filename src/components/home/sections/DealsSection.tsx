"use client";

import Image from "next/image";
import { useState } from "react";
import ProductCard from "@/components/shared/ProductCard";
import ProductModal from "@/components/shared/ProductModal";
import SectionHead from "./SectionHead";
import SmartLink from "./SmartLink";
import type { HomeSectionData } from "./types";

type DealProduct = NonNullable<HomeSectionData["items"]>[number];

// বাঁয়ে ১–২টা offer banner (click করলে category / নিজের link), ডানে ২ কলামে ৪টা product
export default function DealsSection({ section }: { section: HomeSectionData }) {
  const [selected, setSelected] = useState<DealProduct | null>(null);
  const banners = section.dealBanners ?? [];
  const products = (section.items ?? []).slice(0, 4);
  if (!banners.length || !products.length) return null;

  return (
    <section className="mm-wrap mm-sec" style={{ paddingTop: 72 }}>
      <SectionHead eyebrow={section.eyebrow} title={section.title} linkLabel={section.viewAllLabel} linkHref={section.viewAllLink} />
      <div className="mm-deals">
        <div className={`mm-deals-banners${banners.length === 1 ? " is-single" : ""}`}>
          {banners.map((banner, index) => (
            <SmartLink
              key={index}
              href={banner.link}
              className="mm-deal-banner"
              style={banner.bgColor ? { background: banner.bgColor } : undefined}
              label={banner.title}
            >
              <div className="mm-deal-text">
                <h3 className="mm-deal-title">{banner.title}</h3>
                {banner.subtitle && <p className="mm-deal-price">{banner.subtitle}</p>}
                {banner.link && <span className="mm-deal-cta">Shop now →</span>}
              </div>
              <div className="mm-deal-img">
                <Image src={banner.image} alt="" fill sizes="(max-width: 700px) 40vw, 200px" className="object-contain" />
              </div>
            </SmartLink>
          ))}
        </div>
        <div className="mm-deals-products">
          {products.map((product) => (
            <ProductCard key={product._id} product={product} layout="row" onQuickView={() => setSelected(product)} />
          ))}
        </div>
      </div>
      {selected && <ProductModal product={selected} onClose={() => setSelected(null)} />}
    </section>
  );
}
