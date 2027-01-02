import { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { OfferCampaign, offerBadge } from "@/components/offers/types";
import { serverFetch } from "@/services/api";
import { getStoreSettings } from "@/services/storeSettings";

export async function generateMetadata(): Promise<Metadata> {
  const { siteName } = await getStoreSettings();
  return { title: `Offers | ${siteName}`, description: "Running offers and discounts on groceries." };
}

// এখন চলা সব offer
export default async function OffersPage() {
  const res = await serverFetch<{ data: OfferCampaign[] }>("/campaigns/live", { tags: ["campaigns"], revalidate: 60 });
  const offers = res?.data || [];
  return (
    <main className="mm-wrap mm-shop">
      <div className="mm-eyebrow" style={{ marginTop: 20 }}>Save more</div>
      <h1 className="mm-serif mm-shop-title">Offers</h1>
      {offers.length === 0 ? (
        <div className="mm-shop-empty" style={{ marginTop: 32 }}>
          <p style={{ fontWeight: 600, fontSize: 18, margin: 0 }}>No offers running right now</p>
          <p className="mm-cap" style={{ fontSize: 15, margin: "6px 0 18px" }}>Products on sale are always in the shop.</p>
          <Link href="/search?onSale=true" className="mm-ob pri">See discounted products</Link>
        </div>
      ) : (
        <div className="mm-camp-list">
          {offers.map((offer) => (
            <Link key={offer._id} href={`/offers/${offer.slug}`} className={`mm-camp-hero mm-camp-card${offer.image ? " has-img" : ""}`}>
              {offer.image && <Image src={offer.image} alt="" fill sizes="(max-width: 860px) 100vw, 680px" className="mm-camp-img" />}
              <div className="mm-camp-text">
                <span className="mm-camp-badge">{offerBadge(offer)}</span>
                <h2 className="mm-camp-title">{offer.name}</h2>
                {offer.description && <p className="mm-camp-desc">{offer.description}</p>}
                <span className="mm-deal-cta">Shop the offer →</span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </main>
  );
}
