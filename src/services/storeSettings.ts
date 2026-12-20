import { serverFetch } from "./api";
import { DEFAULT_STORE_SETTINGS, type StoreSettings } from "@/components/providers/StoreSettingsProvider";

// Dashboard এ save করলে backend "settings" tag revalidate করে
export const getStoreSettings = async (): Promise<StoreSettings> => {
  const res = await serverFetch<{ data?: Partial<StoreSettings> }>("/settings", { tags: ["settings"] });
  const data = res?.data || {};
  return {
    ...DEFAULT_STORE_SETTINGS,
    ...data,
    socialLinks: { ...DEFAULT_STORE_SETTINGS.socialLinks, ...(data.socialLinks || {}) },
  };
};
