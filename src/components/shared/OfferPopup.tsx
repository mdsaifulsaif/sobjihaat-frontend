"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

export type OfferPopupData = { image: string; link: string; title: string } | null;

const SEEN_KEY = "mm-offer-popup-seen";
// checkout/payment এর মাঝে popup দেখানো হয় না
const HIDDEN_ON = ["/checkout", "/payment", "/cart"];

/** প্রথমবার site এ এলে offer এর ছবি — একই offer আবার দেখায় না, নতুন offer দিলে আবার একবার */
export default function OfferPopup({ popup }: { popup: OfferPopupData }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const key = popup ? `${popup.image}|${popup.link}` : "";

  useEffect(() => {
    if (!popup || HIDDEN_ON.some((p) => pathname.startsWith(p))) return;
    let seen = "";
    try {
      seen = localStorage.getItem(SEEN_KEY) || "";
    } catch {
      return;
    }
    if (seen === key) return;
    const timer = setTimeout(() => setOpen(true), 1200);
    return () => clearTimeout(timer);
    // শুধু প্রথম লোডে — page বদলালে আবার না
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  const close = () => {
    setOpen(false);
    try {
      localStorage.setItem(SEEN_KEY, key);
    } catch {
      /* private mode — কিছু করার নেই */
    }
  };

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  if (!open || !popup) return null;

  const picture = (
    <Image src={popup.image} alt={popup.title || "Special offer"} width={560} height={560} sizes="(max-width: 600px) 92vw, 560px" style={{ width: "100%", height: "auto", display: "block" }} priority />
  );
  const external = /^https:\/\//i.test(popup.link);

  return (
    <div className="mm-overlay mm-offer" onMouseDown={(e) => e.target === e.currentTarget && close()}>
      <div role="dialog" aria-modal="true" aria-label={popup.title || "Special offer"} className="mm-offer-box">
        <button type="button" className="mm-offer-x" onClick={close} aria-label="Close offer">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg>
        </button>
        {popup.link ? (
          external ? (
            <a href={popup.link} target="_blank" rel="noopener noreferrer" onClick={close}>{picture}</a>
          ) : (
            <Link href={popup.link} onClick={close}>{picture}</Link>
          )
        ) : (
          picture
        )}
      </div>
    </div>
  );
}
