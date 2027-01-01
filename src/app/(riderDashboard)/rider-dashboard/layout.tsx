import AdminLayout from "@/components/admin/AdminLayout";
import { StoreSettingsProvider } from "@/components/providers/StoreSettingsProvider";
import { getStoreSettings } from "@/services/storeSettings";

// sidebar এ dashboard থেকে দেওয়া store logo দেখাতে settings লাগে
export default async function RiderRootLayout({ children }: { children: React.ReactNode }) {
  const settings = await getStoreSettings();
  return (
    <StoreSettingsProvider value={settings}>
      <AdminLayout>{children}</AdminLayout>
    </StoreSettingsProvider>
  );
}
