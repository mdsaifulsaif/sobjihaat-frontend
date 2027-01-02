// backend /home-sections থেকে যা আসে
export type SectionType =
  | "hero"
  | "features"
  | "categories"
  | "products"
  | "productTabs"
  | "banner"
  | "brands"
  | "subscriptions"
  | "deliveryCharges"
  | "reviews"
  | "coverage"
  | "offers"
  | "deals";

export interface HomeSectionData {
  _id: string;
  type: SectionType;
  title?: string;
  eyebrow?: string;
  subtitle?: string;
  viewAllLabel?: string;
  viewAllLink?: string;
  limit?: number;
  items?: any[];
  tabs?: { label: string; source: string; items: any[]; viewAllLink?: string }[];
  features?: { title: string; text?: string }[];
  variant?: "split" | "full" | "dark" | "grid";
  image?: string;
  mobileImage?: string;
  link?: string;
  buttonLabel?: string;
  secondaryLabel?: string;
  secondaryLink?: string;
  bgColor?: string;
  highlightPlan?: string;
  slider?: boolean;
  dealBanners?: DealBanner[];
}

export interface DealBanner {
  title: string;
  subtitle?: string;
  image: string;
  link?: string;
  bgColor?: string;
}

export interface BannerItem {
  _id: string;
  title?: string;
  subtitle?: string;
  image: string;
  mobileImage?: string;
  link?: string;
}
