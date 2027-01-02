import HomeSections, { type HomeData } from "@/components/home/sections/HomeSections";
import type { HomeSectionData, SectionType } from "@/components/home/sections/types";
import { serverFetch } from "@/services/api";

type Res<T> = { data?: T } | null;

export default async function Home() {
  const res = await serverFetch<Res<HomeSectionData[]>>("/home-sections", { tags: ["home-sections", "products"], required: true });
  const sections = res?.data || [];
  const has = (type: SectionType) => sections.some((s) => s.type === type);
  const hasPromoGrid = sections.some((s) => s.type === "banner" && s.variant === "grid");

  // যে section dashboard এ আছে শুধু তার data আনা হয়
  const skip = Promise.resolve(null);
  const [banners, promo, categories, brands, shipping, reviews, areas] = await Promise.all([
    has("hero") ? serverFetch<Res<any[]>>("/banners", { tags: ["banners"] }) : skip,
    hasPromoGrid ? serverFetch<Res<any[]>>("/promotional-banners", { tags: ["promotional-banners"] }) : skip,
    // dashboard এ Featured করা category; একটাও না থাকলে সব active category
    has("categories")
      ? serverFetch<Res<any[]>>("/categories?status=active&isFeatured=true&limit=30", { tags: ["categories"] }).then((r) =>
          r?.data?.length ? r : serverFetch<Res<any[]>>("/categories?status=active&limit=30", { tags: ["categories"] }),
        )
      : skip,
    has("brands") ? serverFetch<Res<any[]>>("/brands?status=active&isDeleted=false&limit=30", { tags: ["brands"] }) : skip,
    has("deliveryCharges") ? serverFetch<Res<any>>("/shipping/local", { tags: ["shipping"] }) : skip,
    has("reviews") ? serverFetch<Res<any[]>>("/reviews/featured?limit=10", { tags: ["reviews"] }) : skip,
    has("coverage") ? serverFetch<Res<any[]>>("/area", { cache: "no-store" }) : skip,
  ]);

  const data: HomeData = {
    banners: banners?.data || [],
    promoBanners: promo?.data || [],
    categories: categories?.data || [],
    brands: brands?.data || [],
    shipping: shipping?.data,
    reviews: reviews?.data || [],
    areas: areas?.data || [],
  };

  return <HomeSections sections={sections} data={data} />;
}
