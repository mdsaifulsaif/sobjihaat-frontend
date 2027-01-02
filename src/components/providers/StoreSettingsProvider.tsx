"use client";

import { createContext, useContext } from "react";

export interface StoreSettings {
  siteName: string;
  tagline: string;
  logo: string;
  favicon: string;
  email: string;
  phone: string;
  whatsapp: string;
  address: string;
  serviceHours: string;
  announcement: string;
  socialLinks: { facebook: string; instagram: string; youtube: string; tiktok: string };
}

// API না পেলে এগুলো দেখায় — backend এর DEFAULT_SETTINGS এর মতোই
export const DEFAULT_STORE_SETTINGS: StoreSettings = {
  siteName: "ShodaiBari",
  tagline:
    "Barisal's trusted online grocery. Fresh vegetables, pantry staples and kitchen essentials delivered to your home.",
  logo: "",
  favicon: "",
  email: "support@shodaibari.com",
  phone: "01783-176838",
  whatsapp: "01522-114096",
  address: "Barisal city, Bangladesh",
  serviceHours: "Every day · 8:00 AM – 5:00 PM", // server না পেলে — আসল মান Order Hours থেকে
  announcement: "Free delivery on your first order · 40–60 min across Barisal city",
  socialLinks: { facebook: "", instagram: "", youtube: "", tiktok: "" },
};

/** "01783-176838" → "8801783176838" (tel: / wa.me লিংকের জন্য) */
export const intlNumber = (phone: string) => {
  const digits = String(phone || "").replace(/\D/g, "");
  if (digits.startsWith("880")) return digits;
  if (digits.startsWith("0")) return `88${digits}`;
  return digits;
};

const StoreSettingsContext = createContext<StoreSettings>(DEFAULT_STORE_SETTINGS);

export const StoreSettingsProvider = ({ value, children }: { value: StoreSettings; children: React.ReactNode }) => (
  <StoreSettingsContext.Provider value={value}>{children}</StoreSettingsContext.Provider>
);

export const useStoreSettings = () => useContext(StoreSettingsContext);
