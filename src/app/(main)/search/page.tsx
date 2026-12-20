import { Metadata } from "next";
import { Suspense } from "react";
import ShopView from "@/components/shop/ShopView";
import { getStoreSettings } from "@/services/storeSettings";

interface SearchPageProps {
  searchParams: Promise<{ q?: string; brand?: string; brandName?: string; filter?: string; type?: string }>;
}

export async function generateMetadata({ searchParams }: SearchPageProps): Promise<Metadata> {
  const { brand, brandName, filter, type, q } = await searchParams;
  const { siteName } = await getStoreSettings();

  let title = `All Products | ${siteName}`;
  let description = "Fresh vegetables, groceries and daily essentials delivered in Barisal.";

  if (brand) {
    const name = (brandName || brand).replace(/-/g, " ").replace(/\b\w/g, (l) => l.toUpperCase());
    title = `${name} Products | ${siteName}`;
    description = `Buy authentic ${name} products online. Fast home delivery in Barisal.`;
  } else if (filter === "featured") {
    title = `Featured Products | ${siteName}`;
    description = "Our handpicked featured groceries and top items.";
  } else if (type === "combo") {
    title = `Combo Packs | ${siteName}`;
    description = "Save more with grocery combo packs.";
  } else if (q) {
    title = `Search: "${q}" | ${siteName}`;
    description = `Products matching "${q}".`;
  }

  return { title, description, openGraph: { title, description } };
}

export default function SearchPage() {
  return (
    <Suspense fallback={<div className="mm-wrap mm-shop" style={{ minHeight: "60vh" }} />}>
      <ShopView />
    </Suspense>
  );
}
