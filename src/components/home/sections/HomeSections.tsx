import type { ReactNode } from "react";
import BrandStrip from "./BrandStrip";
import CategoryGrid from "./CategoryGrid";
import CoverageSection from "./CoverageSection";
import DealsSection from "./DealsSection";
import DeliveryTiers from "./DeliveryTiers";
import FeatureStrip from "./FeatureStrip";
import HeroSection from "./HeroSection";
import OfferCoupons from "./OfferCoupons";
import ProductRow from "./ProductRow";
import ProductTabs from "./ProductTabs";
import ReviewSlider from "./ReviewSlider";
import StaticBanner from "./StaticBanner";
import SubscriptionPlans from "./SubscriptionPlans";
import type { BannerItem, HomeSectionData } from "./types";

export interface HomeData {
  banners: BannerItem[];
  promoBanners: BannerItem[];
  categories: any[];
  brands: any[];
  shipping: any;
  reviews: any[];
  areas: any[];
}

// dashboard এ যে ক্রমে সাজানো, সেই ক্রমে section গুলো বসায়
export default function HomeSections({ sections, data }: { sections: HomeSectionData[]; data: HomeData }) {
  const render = (section: HomeSectionData): ReactNode => {
    switch (section.type) {
      case "hero":
        return <HeroSection section={section} banners={data.banners} />;
      case "features":
        return <FeatureStrip section={section} />;
      case "categories":
        return <CategoryGrid section={section} categories={data.categories} />;
      case "products":
        return <ProductRow section={section} />;
      case "productTabs":
        return <ProductTabs section={section} />;
      case "banner":
        return <StaticBanner section={section} promoBanners={data.promoBanners} />;
      case "brands":
        return <BrandStrip section={section} brands={data.brands} />;
      case "subscriptions":
        return <SubscriptionPlans section={section} />;
      case "deliveryCharges":
        return <DeliveryTiers section={section} shipping={data.shipping} />;
      case "reviews":
        return <ReviewSlider section={section} reviews={data.reviews} />;
      case "offers":
        return <OfferCoupons section={section} />;
      case "deals":
        return <DealsSection section={section} />;
      case "coverage":
        return <CoverageSection section={section} areas={data.areas} />;
      default:
        return null;
    }
  };
  return <>{sections.map((section) => <div key={section._id}>{render(section)}</div>)}</>;
}
