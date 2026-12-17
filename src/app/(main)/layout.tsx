import type { Metadata } from "next";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import MiniCart from "@/components/shared/MiniCart";
import FloatingCartButton from "@/components/shared/FloatingCartButton";
import ComplainModal from "@/components/modals/ComplainModal";
import WhatsAppLiveChat from "@/components/chat/WhatsAppLiveChat";
import { StoreSettingsProvider } from "@/components/providers/StoreSettingsProvider";
import { getStoreSettings } from "@/services/storeSettings";

// Dashboard এ favicon দিলে সেটাই tab এ দেখায়
export async function generateMetadata(): Promise<Metadata> {
  const { favicon } = await getStoreSettings();
  return favicon ? { icons: { icon: favicon } } : {};
}

export default async function MainLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const settings = await getStoreSettings();
  return (
    <StoreSettingsProvider value={settings}>
      <div className="mm-page" style={{ minHeight: "100vh" }}>
        <Header />
        <main>{children}</main>
        <MiniCart />
        <FloatingCartButton />
        <ComplainModal />
        <WhatsAppLiveChat />
        <Footer />
      </div>
    </StoreSettingsProvider>
  );
}
