import { serverFetch } from "./api";
import { DEFAULT_STORE_SETTINGS, type StoreSettings } from "@/components/providers/StoreSettingsProvider";

// Dashboard এ save করলে backend "settings" tag revalidate করে
export const getStoreSettings = async (): Promise<StoreSettings> => {
  const res = await serverFetch<{ data?: Partial<StoreSettings> }>("/settings", { tags: ["settings"] });
  // ✅ খালি/null field (বা server না পেলে) default রাখা — page এ phone.replace ইত্যাদি ভাঙে না
  const data = Object.fromEntries(
    Object.entries(res?.data || {}).filter(([, v]) => v !== null && v !== undefined && v !== ""),
  ) as Partial<StoreSettings>;
  return {
    ...DEFAULT_STORE_SETTINGS,
    ...data,
    socialLinks: { ...DEFAULT_STORE_SETTINGS.socialLinks, ...(data.socialLinks || {}) },
  };
};
