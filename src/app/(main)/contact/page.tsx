"use client";

import React, { useState } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import { FiCheckCircle, FiClock, FiFacebook, FiInstagram, FiMail, FiMapPin, FiMessageCircle, FiPhone, FiYoutube } from "react-icons/fi";
import { intlNumber, useStoreSettings } from "@/components/providers/StoreSettingsProvider";
import { useSendContactMessageMutation } from "@/redux/api/contactApi";

const EMPTY = { name: "", email: "", phone: "", subject: "", message: "", website: "" };

// message টা dashboard এর Messages এ যায়
export default function ContactPage() {
  const store = useStoreSettings();
  const [form, setForm] = useState(EMPTY);
  const [sent, setSent] = useState(false);
  const [send, { isLoading }] = useSendContactMessageMutation();
  const set = (key: keyof typeof EMPTY, value: string) => setForm((f) => ({ ...f, [key]: value }));

  const socials = [
    { href: store.socialLinks.facebook, label: "Facebook", Icon: FiFacebook },
    { href: store.socialLinks.instagram, label: "Instagram", Icon: FiInstagram },
    { href: store.socialLinks.youtube, label: "YouTube", Icon: FiYoutube },
  ].filter((s) => s.href);

  const info = [
    { Icon: FiPhone, title: "Call us", text: store.phone, href: store.phone ? `tel:+${intlNumber(store.phone)}` : "" },
    { Icon: FiMessageCircle, title: "WhatsApp", text: store.whatsapp, href: store.whatsapp ? `https://wa.me/${intlNumber(store.whatsapp)}` : "" },
    { Icon: FiMail, title: "Email", text: store.email, href: store.email ? `mailto:${store.email}` : "" },
    { Icon: FiMapPin, title: "Address", text: store.address, href: "" },
    { Icon: FiClock, title: "Service hours", text: store.serviceHours, href: "" },
  ].filter((i) => i.text);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await send({ ...form, name: form.name.trim(), email: form.email.trim(), message: form.message.trim() }).unwrap();
      setSent(true);
      setForm(EMPTY);
    } catch (error: any) {
      toast.error(error?.data?.message || "Could not send your message. Please try again.");
    }
  };

  return (
    <main className="mm-wrap" style={{ paddingTop: 32, paddingBottom: 96, maxWidth: 1200 }}>
      <nav aria-label="Breadcrumb" className="mm-cap" style={{ display: "flex", gap: 8, alignItems: "center", fontSize: 14 }}>
        <Link href="/" style={{ color: "var(--mm-muted)" }}>Home</Link>
        <span aria-hidden="true">/</span>
        <span style={{ color: "var(--mm-ink)", fontWeight: 600 }}>Contact</span>
      </nav>

      <header style={{ marginTop: 20 }}>
        <div className="mm-eyebrow">We are here to help</div>
        <h1 className="mm-serif mm-shop-title" style={{ textTransform: "none" }}>Contact us</h1>
        <p style={{ margin: "6px 0 0", color: "var(--mm-text-2)", fontSize: 16, lineHeight: 1.55, maxWidth: 560 }}>
          Questions about an order, delivery or a product? Send us a message and we will get back to you soon.
        </p>
      </header>

      <div className="mm-contact">
        <aside className="mm-contact-side">
          {info.map(({ Icon, title, text, href }) => (
            <div key={title} className="mm-contact-row">
              <span className="mm-rp-ico lg" aria-hidden="true"><Icon size={19} /></span>
              <div style={{ minWidth: 0 }}>
                <div className="mm-cap" style={{ fontSize: 14 }}>{title}</div>
                {href ? (
                  <a href={href} target={href.startsWith("http") ? "_blank" : undefined} rel="noopener noreferrer" style={{ fontWeight: 600, overflowWrap: "anywhere" }}>{text}</a>
                ) : (
                  <div style={{ fontWeight: 600 }}>{text}</div>
                )}
              </div>
            </div>
          ))}
          {socials.length > 0 && (
            <div style={{ display: "flex", gap: 8, paddingTop: 8 }}>
              {socials.map(({ href, label, Icon }) => (
                <a key={label} href={href} target="_blank" rel="noopener noreferrer" aria-label={label} className="mm-circle"><Icon size={18} /></a>
              ))}
            </div>
          )}
        </aside>

        <section className="mm-card" style={{ padding: "clamp(20px, 4vw, 32px)" }}>
          {sent ? (
            <div role="status" style={{ textAlign: "center", padding: "32px 0" }}>
              <FiCheckCircle size={40} style={{ color: "var(--mm-green)" }} aria-hidden="true" />
              <h2 className="mm-serif" style={{ fontSize: 24, fontWeight: 600, margin: "12px 0 6px" }}>Message sent</h2>
              <p className="mm-cap" style={{ fontSize: 15, margin: "0 0 20px" }}>Thank you! Our team will reply to your email soon.</p>
              <button type="button" className="mm-btn mm-btn-l" onClick={() => setSent(false)}>Send another message</button>
            </div>
          ) : (
            <form onSubmit={submit} className="mm-contact-form">
              <h2 className="mm-serif" style={{ fontSize: 22, fontWeight: 600, margin: 0 }}>Send a message</h2>
              <div className="mm-auth-row">
                <div>
                  <label htmlFor="c-name" className="mm-label">Your name</label>
                  <input id="c-name" className="mm-field" required maxLength={80} autoComplete="name" value={form.name} onChange={(e) => set("name", e.target.value)} />
                </div>
                <div>
                  <label htmlFor="c-email" className="mm-label">Email</label>
                  <input id="c-email" className="mm-field" type="email" required maxLength={120} autoComplete="email" value={form.email} onChange={(e) => set("email", e.target.value)} />
                </div>
              </div>
              <div className="mm-auth-row">
                <div>
                  <label htmlFor="c-phone" className="mm-label">Phone <span className="mm-cap" style={{ fontWeight: 400 }}>(optional)</span></label>
                  <input id="c-phone" className="mm-field" type="tel" maxLength={20} autoComplete="tel" placeholder="01XXXXXXXXX" value={form.phone} onChange={(e) => set("phone", e.target.value)} />
                </div>
                <div>
                  <label htmlFor="c-subject" className="mm-label">Subject <span className="mm-cap" style={{ fontWeight: 400 }}>(optional)</span></label>
                  <input id="c-subject" className="mm-field" maxLength={120} placeholder="e.g. Order #1234" value={form.subject} onChange={(e) => set("subject", e.target.value)} />
                </div>
              </div>
              <div>
                <label htmlFor="c-message" className="mm-label">Message</label>
                <textarea id="c-message" className="mm-field" required minLength={5} maxLength={3000} rows={6} value={form.message} onChange={(e) => set("message", e.target.value)} placeholder="How can we help?" />
              </div>
              {/* মানুষ দেখে না — bot ভরে ফেললে message save হয় না */}
              <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" value={form.website} onChange={(e) => set("website", e.target.value)} style={{ position: "absolute", left: -9999, width: 1, height: 1, opacity: 0 }} />
              <button type="submit" className="mm-btn mm-btn-d" disabled={isLoading} style={{ alignSelf: "flex-start", minWidth: 200 }}>
                {isLoading ? "Sending…" : "Send message"}
              </button>
            </form>
          )}
        </section>
      </div>
    </main>
  );
}
