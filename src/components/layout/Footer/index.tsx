"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import toast from "react-hot-toast";
import { useSubscribeNewsletterMutation } from "@/redux/api/subscriberApi";
import { intlNumber, useStoreSettings } from "@/components/providers/StoreSettingsProvider";

const SOCIAL_LABELS = { facebook: "Facebook", instagram: "Instagram", youtube: "YouTube", tiktok: "TikTok" } as const;

const QUICK_LINKS = [
  { label: "About us", href: "/about" },
  { label: "Track order", href: "/track-order" },
  { label: "Contact", href: "/contact" },
  { label: "Privacy policy", href: "/privacy" },
  { label: "Terms & conditions", href: "/terms" },
];

const Footer: React.FC = () => {
  const store = useStoreSettings();
  const socials = (Object.keys(SOCIAL_LABELS) as (keyof typeof SOCIAL_LABELS)[]).filter((k) => store.socialLinks[k]);
  const [email, setEmail] = useState("");
  const [subscribe, { isLoading }] = useSubscribeNewsletterMutation();

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = email.trim();
    if (!trimmed) {
      toast.error("Please enter your email address.");
      return;
    }
    try {
      await subscribe({ email: trimmed }).unwrap();
      toast.success("Thanks! You're subscribed to our offers.");
      setEmail("");
    } catch (error: any) {
      toast.error(error?.data?.message || "Subscription failed. Please try again.");
    }
  };

  return (
    <footer className="mm-page" style={{ marginTop: 96, background: "var(--mm-sand)", borderTop: "1px solid var(--mm-line)" }}>
      <div className="mm-wrap" style={{ paddingTop: 64, paddingBottom: 40 }}>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 40, justifyContent: "space-between", alignItems: "flex-end", paddingBottom: 48, borderBottom: "1px solid var(--mm-input)" }}>
          <div style={{ flex: "1 1 360px" }}>
            <h2 className="mm-h2" style={{ fontSize: 30 }}>Get weekly offers</h2>
            <p style={{ margin: "10px 0 0", color: "var(--mm-text-2)", lineHeight: 1.6 }}>New products, price updates and subscriber-only discounts in your inbox.</p>
          </div>
          <form onSubmit={handleSubscribe} style={{ flex: "1 1 380px", display: "flex", alignItems: "center", borderBottom: "1.5px solid var(--mm-ink)" }}>
            <label htmlFor="newsletter-email" className="mm-sr">Email address</label>
            <input
              id="newsletter-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Your email address"
              style={{ flex: 1, minWidth: 0, height: 56, border: 0, background: "transparent", fontSize: 17, fontFamily: "inherit", color: "var(--mm-ink)", outlineOffset: 4 }}
            />
            <button type="submit" className="mm-link" disabled={isLoading} style={{ border: 0 }}>
              {isLoading ? "Subscribing…" : "Subscribe"}
            </button>
          </form>
        </div>

        <div style={{ display: "flex", flexWrap: "wrap", gap: 40, paddingTop: 44 }}>
          <div style={{ flex: "2 1 280px", minWidth: 0 }}>
            <Link href="/" aria-label="Home">
              <Image src={store.logo || "/images/mojutmart-logo.png"} alt={store.siteName} width={200} height={40} className="h-9 w-auto object-contain" />
            </Link>
            {store.tagline && (
              <p style={{ fontSize: 15, lineHeight: 1.7, color: "var(--mm-text-2)", margin: "12px 0 0", maxWidth: 340 }}>{store.tagline}</p>
            )}
            {socials.length > 0 && (
              <div className="mm-fl" style={{ display: "flex", flexWrap: "wrap", gap: "0 18px", marginTop: 8 }}>
                {socials.map((k) => (
                  <a key={k} href={store.socialLinks[k]} target="_blank" rel="noopener noreferrer">{SOCIAL_LABELS[k]}</a>
                ))}
              </div>
            )}
          </div>
          <div className="mm-fl" style={{ flex: "1 1 150px", display: "flex", flexDirection: "column" }}>
            <div className="mm-eyebrow" style={{ marginBottom: 10 }}>Quick links</div>
            {QUICK_LINKS.map((link) => <Link key={link.href} href={link.href}>{link.label}</Link>)}
          </div>
          <div className="mm-fl" style={{ flex: "1 1 220px", display: "flex", flexDirection: "column" }}>
            <div className="mm-eyebrow" style={{ marginBottom: 10 }}>Contact</div>
            {store.address && (
              <span style={{ minHeight: 36, display: "inline-flex", alignItems: "center", color: "var(--mm-text-2)", fontSize: 15 }}>{store.address}</span>
            )}
            {store.phone && <a href={`tel:+${intlNumber(store.phone)}`}>{store.phone}</a>}
            {store.whatsapp && (
              <a href={`https://wa.me/${intlNumber(store.whatsapp)}`} target="_blank" rel="noopener noreferrer">{store.whatsapp} (WhatsApp)</a>
            )}
            {store.email && <a href={`mailto:${store.email}`}>{store.email}</a>}
          </div>
          <div style={{ flex: "1 1 240px" }}>
            <div className="mm-eyebrow" style={{ marginBottom: 10 }}>Work with us</div>
            <p style={{ margin: "0 0 14px", fontSize: 15, lineHeight: 1.6, color: "var(--mm-text-2)" }}>Earn on your own schedule as a delivery rider.</p>
            <Link href="/rider-apply" className="mm-link">Apply to be a rider</Link>
          </div>
        </div>

        <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", gap: 12, marginTop: 44, paddingTop: 24, borderTop: "1px solid var(--mm-input)", fontSize: 14, color: "var(--mm-muted)" }}>
          <span>© {new Date().getFullYear()} {store.siteName}. All rights reserved.</span>
          <span>100% secure payment</span>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
