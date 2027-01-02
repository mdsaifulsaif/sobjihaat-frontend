import type { Metadata } from "next";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import MiniCart from "@/components/shared/MiniCart";
import FloatingCartButton from "@/components/shared/FloatingCartButton";
import CartFly from "@/components/shared/CartFly";
import ComplainModal from "@/components/modals/ComplainModal";
import WhatsAppLiveChat from "@/components/chat/WhatsAppLiveChat";
import { StoreSettingsProvider } from "@/components/providers/StoreSettingsProvider";
import { getStoreSettings } from "@/services/storeSettings";
import OfferPopup, { type OfferPopupData } from "@/components/shared/OfferPopup";
import { serverFetch } from "@/services/api";

// Dashboard এ favicon দিলে সেটাই tab এ দেখায়
export async function generateMetadata(): Promise<Metadata> {
  const { favicon } = await getStoreSettings();
  return favicon ? { icons: { icon: favicon } } : {};
}

export default async function MainLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const [settings, popupRes] = await Promise.all([
    getStoreSettings(),
    serverFetch<{ data?: OfferPopupData }>("/settings/popup", { tags: ["popup"] }),
  ]);
  return (
    <StoreSettingsProvider value={settings}>
      <div className="mm-page" style={{ minHeight: "100vh" }}>
        <Header />
        <main>{children}</main>
        <MiniCart />
        <FloatingCartButton />
        <CartFly />
        <ComplainModal />
        <WhatsAppLiveChat />
        <OfferPopup popup={popupRes?.data ?? null} />
        <Footer />
      </div>
    </StoreSettingsProvider>
  );
}
