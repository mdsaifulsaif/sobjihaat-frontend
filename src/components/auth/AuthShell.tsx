"use client";

import Image from "next/image";
import Link from "next/link";
import { FiArrowLeft, FiCheck } from "react-icons/fi";
import { useStoreSettings } from "@/components/providers/StoreSettingsProvider";

// login / register / password পাতার কাঠামো: বাঁয়ে form, ডানে brand ছবি (ছোট screen এ লুকানো)
export default function AuthShell({ children }: { children: React.ReactNode }) {
  const store = useStoreSettings();
  return (
    <div className="mm-page mm-auth">
      <div className="mm-auth-col">
        <header className="mm-auth-top">
          <Link href="/" aria-label={`${store.siteName} home`}>
            <Image src={store.logo || "/images/mojutmart-logo.png"} alt={store.siteName} width={200} height={40} priority className="h-9 w-auto object-contain" />
          </Link>
          <Link href="/" className="mm-auth-back">
            <FiArrowLeft size={18} aria-hidden="true" />
            Back to store
          </Link>
        </header>
        <main className="mm-auth-main">
          <div className="mm-auth-box">{children}</div>
        </main>
      </div>

      <aside className="mm-auth-hero" aria-hidden="true">
        <div className="mm-auth-pic">
          <Image src="/images/weekly_veggie_box.jpg" alt="" fill sizes="(max-width: 900px) 0px, 45vw" className="object-cover" priority />
          <div className="mm-auth-pic-text">
            <div className="mm-eyebrow" style={{ color: "#B8CDB9" }}>{store.siteName}</div>
            <div className="mm-serif mm-auth-pic-h">Fresh groceries at your door in 40–60 minutes</div>
            <ul>
              <li><FiCheck size={18} />Farm-fresh vegetables, every day</li>
              <li><FiCheck size={18} />Free delivery on your first order</li>
              <li><FiCheck size={18} />Cash on delivery available</li>
            </ul>
          </div>
        </div>
      </aside>
    </div>
  );
}
