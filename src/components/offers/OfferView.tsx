"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import ProductCard from "@/components/shared/ProductCard";
import ProductModal, { type Product } from "@/components/shared/ProductModal";
import { useGetProductsQuery } from "@/redux/api/productApi";
import { OfferCampaign, offerBadge, timeLeft } from "./types";

const PAGE_SIZE = 20;

const Skeletons = ({ count }: { count: number }) => (
  <>
    {Array.from({ length: count }, (_, i) => (
      <div key={i} className="mm-shop-skel" aria-hidden="true">
        <div />
        <span />
        <span style={{ width: "50%" }} />
      </div>
    ))}
  </>
);

// "Show more" চাপলে পরের page
const MorePage = ({ campaignId, page, onQuickView }: { campaignId: string; page: number; onQuickView: (p: Product) => void }) => {
  const { data, isLoading } = useGetProductsQuery({ campaign: campaignId, status: "active", limit: PAGE_SIZE, page, sort: "-discount" });
  if (isLoading) return <Skeletons count={8} />;
  return (
    <>
      {((data?.data || []) as Product[]).map((product) => (
        <ProductCard key={product._id} product={product} onQuickView={() => onQuickView(product)} />
      ))}
    </>
  );
};

// একটা offer এর page: উপরে নাম, ছাড় আর কতক্ষণ বাকি; নিচে offer এর সব product (বেশি ছাড় আগে)
export default function OfferView({ campaign }: { campaign: OfferCampaign }) {
  const [now, setNow] = useState(() => Date.now());
  const [pages, setPages] = useState(1);
  const [selected, setSelected] = useState<Product | null>(null);
  const started = campaign.state === "running";
  const { data, isLoading, isError, refetch } = useGetProductsQuery(
    { campaign: campaign._id, status: "active", limit: PAGE_SIZE, page: 1, sort: "-discount" },
    { skip: !started },
  );

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 60_000);
    return () => clearInterval(timer);
  }, []);

  const first = (data?.data || []) as Product[];
  const total: number = data?.meta?.total ?? first.length;
  const totalPages: number = data?.meta?.totalPage ?? 1;
  const left = timeLeft(started ? campaign.endsAt : campaign.startsAt, now);

  return (
    <main className="mm-wrap mm-shop">
      <nav aria-label="Breadcrumb" className="mm-cap" style={{ display: "flex", gap: 8, fontSize: 14 }}>
        <Link href="/">Home</Link>
        <span aria-hidden="true">/</span>
        <Link href="/offers">Offers</Link>
      </nav>

      <section className={`mm-camp-hero${campaign.image ? " has-img" : ""}`}>
        {campaign.image && (
          <Image src={campaign.image} alt="" fill priority sizes="(max-width: 1440px) 100vw, 1376px" className="mm-camp-img" />
        )}
        <div className="mm-camp-text">
          <span className="mm-camp-badge">{offerBadge(campaign)}</span>
          <h1 className="mm-camp-title">{campaign.name}</h1>
          {campaign.description && <p className="mm-camp-desc">{campaign.description}</p>}
          {left && (
            <p className="mm-camp-time">
              {started ? "Ends in" : "Starts in"} <strong>{left}</strong>
            </p>
          )}
        </div>
      </section>

      {!started ? (
        <div className="mm-shop-empty" style={{ marginTop: 32 }}>
          <p style={{ fontWeight: 600, fontSize: 18, margin: 0 }}>This offer has not started yet</p>
          <p className="mm-cap" style={{ fontSize: 15, margin: "6px 0 18px" }}>
            Come back on {new Date(campaign.startsAt).toLocaleString("en-GB", { day: "numeric", month: "long", hour: "numeric", minute: "2-digit", hour12: true })}.
          </p>
          <Link href="/search" className="mm-ob pri">Browse all products</Link>
        </div>
      ) : isError ? (
        <div className="mm-shop-empty" style={{ marginTop: 32 }}>
          <p style={{ fontWeight: 600, fontSize: 18, margin: 0 }}>Could not load products</p>
          <button type="button" className="mm-ob pri" style={{ marginTop: 18 }} onClick={() => refetch()}>Try again</button>
        </div>
      ) : !isLoading && first.length === 0 ? (
        <div className="mm-shop-empty" style={{ marginTop: 32 }}>
          <p style={{ fontWeight: 600, fontSize: 18, margin: 0 }}>No products in this offer right now</p>
          <Link href="/search" className="mm-ob pri" style={{ marginTop: 18 }}>Browse all products</Link>
        </div>
      ) : (
        <>
          <p className="mm-cap" style={{ fontSize: 15, margin: "28px 0 20px" }}>
            {isLoading ? "Loading products…" : `${total} ${total === 1 ? "product" : "products"} on offer`}
          </p>
          <div className="mm-shop-grid mm-camp-grid">
            {isLoading ? <Skeletons count={10} /> : first.map((p) => <ProductCard key={p._id} product={p} onQuickView={() => setSelected(p)} />)}
            {Array.from({ length: pages - 1 }, (_, i) => (
              <MorePage key={i + 2} campaignId={campaign._id} page={i + 2} onQuickView={setSelected} />
            ))}
          </div>
          {pages < totalPages && (
            <div style={{ marginTop: 48, textAlign: "center" }}>
              <button type="button" className="mm-btn mm-btn-l" onClick={() => setPages((p) => p + 1)}>Show more products</button>
            </div>
          )}
        </>
      )}

      {selected && <ProductModal product={selected} onClose={() => setSelected(null)} />}
    </main>
  );
}
