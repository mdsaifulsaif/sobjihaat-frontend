"use client";

import { useEffect, useState } from "react";
import type { HomeSectionData } from "./types";

type Review = { _id: string; comment: string; createdAt: string; userID?: { firstName?: string; lastName?: string } };

const ago = (iso: string) => {
  const days = Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 86400000));
  if (days < 1) return "today";
  if (days < 7) return `${days} day${days > 1 ? "s" : ""} ago`;
  if (days < 30) return `${Math.floor(days / 7)} week${days >= 14 ? "s" : ""} ago`;
  if (days < 365) return `${Math.floor(days / 30)} month${days >= 60 ? "s" : ""} ago`;
  return `${Math.floor(days / 365)} year${days >= 730 ? "s" : ""} ago`;
};

const nameOf = (r: Review) => [r.userID?.firstName, r.userID?.lastName].filter(Boolean).join(" ") || "Customer";

const Arrow = ({ dir }: { dir: "left" | "right" }) => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={dir === "left" ? "M15 6l-6 6 6 6" : "M9 6l6 6-6 6"} />
  </svg>
);

export default function ReviewSlider({ section, reviews }: { section: HomeSectionData; reviews: Review[] }) {
  const list = reviews.filter((r) => r.comment?.trim()).slice(0, section.limit || 10);
  const [index, setIndex] = useState(0);
  // "x days ago" server আর browser এ আলাদা হতে পারে, তাই mount এর পরে দেখাই
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (list.length < 2) return;
    const timer = setInterval(() => setIndex((i) => (i + 1) % list.length), 7000);
    return () => clearInterval(timer);
  }, [list.length]);

  if (!list.length) return null;
  const i = Math.min(index, list.length - 1);
  const current = list[i];
  const others = list.length > 1 ? [list[(i + 1) % list.length], list[(i + 2) % list.length]].filter((r, k, arr) => r !== current && arr.indexOf(r) === k) : [];
  const go = (n: number) => setIndex((n + list.length) % list.length);

  return (
    <section className="mm-wrap mm-sec">
      {section.eyebrow && <div className="mm-eyebrow">{section.eyebrow}</div>}
      {section.title && <h2 className="mm-h2" style={{ marginTop: 8 }}>{section.title}</h2>}
      <div style={{ display: "flex", flexWrap: "wrap", gap: 64, marginTop: 20, alignItems: "flex-start" }}>
        <div style={{ flex: "1.4 1 480px", minWidth: 0 }} aria-roledescription="carousel" aria-label="Customer reviews">
          <figure style={{ margin: 0 }} aria-live="polite">
            <blockquote className="mm-serif" style={{ margin: 0, fontSize: "clamp(20px, 2.4vw, 30px)", lineHeight: 1.6, fontWeight: 500, minHeight: 144 }}>
              “{current.comment}”
            </blockquote>
            <figcaption style={{ marginTop: 24, display: "flex", alignItems: "center", gap: 14 }}>
              <span style={{ width: 48, height: 48, borderRadius: "50%", background: "var(--mm-sage-2)", color: "var(--mm-green)", fontWeight: 600, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18 }}>
                {nameOf(current).charAt(0).toUpperCase()}
              </span>
              <span>
                <span style={{ display: "block", fontWeight: 600 }}>{nameOf(current)}</span>
                <span className="mm-cap">Verified customer{mounted ? ` · ${ago(current.createdAt)}` : ""}</span>
              </span>
            </figcaption>
          </figure>
          {list.length > 1 && (
            <div style={{ display: "flex", alignItems: "center", gap: 20, marginTop: 32, paddingTop: 20, borderTop: "1px solid var(--mm-line)", flexWrap: "wrap" }}>
              <span className="mm-serif" style={{ fontSize: 15, color: "var(--mm-muted)", minWidth: 56 }}>{i + 1} / {list.length}</span>
              <div style={{ display: "flex", alignItems: "center" }}>
                {list.map((r, k) => (
                  <button key={r._id} type="button" aria-label={`Review ${k + 1}`} aria-current={k === i} onClick={() => go(k)}
                    style={{ width: 30, height: 44, border: 0, background: "none", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}>
                    <span style={{ width: k === i ? 24 : 8, height: 8, borderRadius: 4, background: k === i ? "var(--mm-ink)" : "rgba(23,38,30,.3)" }} />
                  </button>
                ))}
              </div>
              <div style={{ display: "flex", gap: 8, marginLeft: "auto" }}>
                <button type="button" className="mm-sbtn" aria-label="Previous review" onClick={() => go(i - 1)}><Arrow dir="left" /></button>
                <button type="button" className="mm-sbtn" aria-label="Next review" onClick={() => go(i + 1)}><Arrow dir="right" /></button>
              </div>
            </div>
          )}
        </div>
        {others.length > 0 && (
          <div className="mm-hide-sm" style={{ flex: "1 1 320px", minWidth: 0, display: "flex", flexDirection: "column" }}>
            <div className="mm-cap" style={{ paddingBottom: 12 }}>Up next</div>
            {others.map((r) => (
              <figure key={r._id} style={{ margin: 0, padding: "22px 0", borderTop: "1px solid var(--mm-line)" }}>
                <blockquote className="line-clamp-3" style={{ margin: 0, fontSize: 16, lineHeight: 1.7, color: "#2B372E" }}>{r.comment}</blockquote>
                <figcaption className="mm-cap" style={{ marginTop: 10 }}>
                  <b style={{ color: "var(--mm-ink)", fontWeight: 600 }}>{nameOf(r)}</b>{mounted ? ` · ${ago(r.createdAt)}` : ""}
                </figcaption>
              </figure>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
