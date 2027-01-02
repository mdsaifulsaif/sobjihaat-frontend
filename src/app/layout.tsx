import type { Metadata } from "next";
import NetworkStatus from "@/components/shared/NetworkStatus";
import "./globals.css";
import { Plus_Jakarta_Sans } from "next/font/google";
import { ReduxProvider } from "@/redux";
import AuthSessionProvider from "@/components/providers/AuthSessionProvider";

export const metadata: Metadata = {
  metadataBase: new URL("https://sobjihaat.com"),

  title: "ShodaiBari | Barisal's Trusted Online Grocery & Fresh Food Delivery",

  description:
    "Shop fresh vegetables, fruits, fish, meat, groceries, daily essentials, and household products online from ShodaiBari. Fast and reliable home delivery across Barisal.",

  keywords: [
    "ShodaiBari",
    "সদাইবাড়ি",
    "Online Grocery",
    "Barisal",
    "Fresh Vegetables",
    "Fresh Fruits",
    "Fish",
    "Meat",
    "Groceries",
    "Home Delivery",
    "Bangladesh",
  ],

  openGraph: {
    title: "ShodaiBari | Fresh Grocery Delivered to Your Doorstep",
    description:
      "Order fresh groceries, vegetables, fruits, fish, meat, and daily essentials online with fast delivery in Barisal.",
    type: "website",
    locale: "en_US",
    siteName: "ShodaiBari",
  },

  twitter: {
    card: "summary_large_image",
    title: "ShodaiBari | Online Grocery in Barisal",
    description:
      "Fresh groceries and daily essentials delivered to your doorstep.",
  },
};

import { Toaster } from 'react-hot-toast';
import MarketingScripts from "@/components/analytics/MarketingScripts";
import ThemeStyle from "@/components/theme/ThemeStyle";

// design এর font — css এ var(--font-jakarta) নামে পাওয়া যায়
const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-jakarta",
  display: "swap",
});

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={jakarta.variable} suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <ThemeStyle />
      </head>
      <body className="antialiased overflow-x-hidden" suppressHydrationWarning>
        <MarketingScripts />
        <AuthSessionProvider >
          <ReduxProvider>
            <Toaster position="top-center" reverseOrder={false} />
            <NetworkStatus />
            {children}
          </ReduxProvider>
        </AuthSessionProvider>
      </body>
    </html>
  );
}
