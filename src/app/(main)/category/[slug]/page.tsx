import { Metadata } from "next";
import { Suspense } from "react";
import ShopView from "@/components/shop/ShopView";
import { getStoreSettings } from "@/services/storeSettings";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const { siteName } = await getStoreSettings();
  const name = slug.replace(/-/g, " ").replace(/\b\w/g, (l) => l.toUpperCase());
  return {
    title: `${name} | ${siteName}`,
    description: `Shop ${name} at the best prices with fast home delivery in Barisal.`,
  };
}

export default async function CategoryPage({ params }: Props) {
  const { slug } = await params;
  return (
    <Suspense fallback={<div className="mm-wrap mm-shop" style={{ minHeight: "60vh" }} />}>
      <ShopView categorySlug={slug} />
    </Suspense>
  );
}
