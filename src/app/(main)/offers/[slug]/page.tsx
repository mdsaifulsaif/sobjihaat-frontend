import { Metadata } from "next";
import { notFound } from "next/navigation";
import OfferView from "@/components/offers/OfferView";
import { OfferCampaign, offerBadge } from "@/components/offers/types";
import { serverFetch } from "@/services/api";
import { getStoreSettings } from "@/services/storeSettings";

type Props = { params: Promise<{ slug: string }> };

const getOffer = async (slug: string) =>
  (await serverFetch<{ data: OfferCampaign }>(`/campaigns/slug/${encodeURIComponent(slug)}`, { tags: ["campaigns"], revalidate: 60 }))?.data;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const [offer, { siteName }] = await Promise.all([getOffer(slug), getStoreSettings()]);
  if (!offer) return { title: `Offer not found | ${siteName}` };
  return {
    title: `${offer.name} — ${offerBadge(offer)} | ${siteName}`,
    description: offer.description || `${offer.name}: ${offerBadge(offer)} on selected products, delivered fast in Barisal.`,
  };
}

export default async function OfferPage({ params }: Props) {
  const { slug } = await params;
  const offer = await getOffer(slug);
  if (!offer) notFound();
  return <OfferView campaign={offer} />;
}
