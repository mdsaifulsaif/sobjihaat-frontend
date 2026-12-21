import { StoreSettingsProvider } from "@/components/providers/StoreSettingsProvider";
import { getStoreSettings } from "@/services/storeSettings";
import AuthShell from "@/components/auth/AuthShell";

// login / register: design এর split layout (বাঁয়ে form, ডানে brand ছবি)
export default async function AccountLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const settings = await getStoreSettings();
  return (
    <StoreSettingsProvider value={settings}>
      <AuthShell>{children}</AuthShell>
    </StoreSettingsProvider>
  );
}
