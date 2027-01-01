"use client";

import { useState } from "react";
import { FiCheck, FiCopy } from "react-icons/fi";
import SectionHead from "./SectionHead";
import type { HomeSectionData } from "./types";

interface Offer {
  _id: string;
  code: string;
  name?: string;
  description?: string;
  discountType: "percentage" | "fixed";
  discountValue: number;
  maxDiscount?: number;
  minPurchase?: number;
  endDate: string;
  applicableTo?: string;
}

const money = (n: number) => `৳${Number(n || 0).toLocaleString("en-US")}`;

const ends = (date: string) => {
  const days = Math.ceil((new Date(date).getTime() - Date.now()) / 86400000);
  if (days <= 0) return "Ends today";
  if (days === 1) return "Ends tomorrow";
  if (days <= 7) return `Ends in ${days} days`;
  return `Until ${new Date(date).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}`;
};

// dashboard এর Coupons এ বানানো চালু offer — code copy করে checkout এ বসানো যায়
export default function OfferCoupons({ section }: { section: HomeSectionData }) {
  const offers = (section.items || []) as Offer[];
  const [copied, setCopied] = useState("");
  if (!offers.length) return null;

  const copy = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(code);
      setTimeout(() => setCopied((c) => (c === code ? "" : c)), 2000);
    } catch {
      setCopied("");
    }
  };

  return (
    <section className="mm-wrap mm-sec" style={{ paddingTop: 72 }}>
      <SectionHead eyebrow={section.eyebrow} title={section.title || "Offers for you"} linkLabel={section.viewAllLabel} linkHref={section.viewAllLink} />
      {section.subtitle && <p style={{ margin: "-12px 0 24px", color: "var(--mm-text-2)", maxWidth: 640 }}>{section.subtitle}</p>}
      <div className="mm-offers">
        {offers.map((offer) => {
          const big = offer.discountType === "percentage" ? `${offer.discountValue}% OFF` : `${money(offer.discountValue)} OFF`;
          const rules = [
            offer.minPurchase ? `On orders over ${money(offer.minPurchase)}` : "On any order",
            offer.discountType === "percentage" && offer.maxDiscount ? `up to ${money(offer.maxDiscount)}` : "",
            offer.applicableTo === "specific_products" ? "selected products" : offer.applicableTo === "specific_categories" ? "selected categories" : "",
          ].filter(Boolean);
          return (
            <article key={offer._id} className="mm-offer">
              <div className="mm-offer-top">
                <div className="mm-serif mm-offer-big">{big}</div>
                <span className="mm-cap">{ends(offer.endDate)}</span>
              </div>
              {offer.name && <div style={{ fontWeight: 600, marginTop: 6 }}>{offer.name}</div>}
              <p className="mm-cap" style={{ margin: "4px 0 0", fontSize: 14 }}>{offer.description || rules.join(" · ")}</p>
              <button type="button" className="mm-offer-code" onClick={() => copy(offer.code)} aria-label={`Copy code ${offer.code}`}>
                <span>{offer.code}</span>
                <span className="mm-offer-copy">{copied === offer.code ? <><FiCheck size={15} /> Copied</> : <><FiCopy size={15} /> Copy</>}</span>
              </button>
            </article>
          );
        })}
      </div>
    </section>
  );
}
