"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { CATEGORY_TINTS, useCategoryTree } from "@/components/category/categoryTree";

const LINKS = [
  { href: "/search?filter=featured", label: "Featured" },
  { href: "/search?type=combo", label: "Combo packs" },
  { href: "/#plans", label: "Subscriptions" },
  { href: "/#delivery", label: "Delivery charges" },
  { href: "/track-order", label: "Track order" },
  { href: "/contact", label: "Contact" },
];

const Chevron = ({ open }: { open: boolean }) => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ transition: "transform .2s", transform: open ? "rotate(180deg)" : "none" }}>
    <path d="m6 9 6 6 6-6" />
  </svg>
);

// Desktop: "All categories" এ hover/click করলে সব category (sub-category সহ) এর panel
export default function NavBar() {
  const pathname = usePathname();
  const { tree } = useCategoryTree();
  const [open, setOpen] = useState(false);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  const show = () => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    setOpen(true);
  };
  const hideSoon = () => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    closeTimer.current = setTimeout(() => setOpen(false), 150);
  };

  // অন্য page এ গেলে panel বন্ধ
  /* eslint-disable-next-line react-hooks/set-state-in-effect */
  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  useEffect(() => () => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
  }, []);

  const categoriesActive = pathname === "/categories" || pathname.startsWith("/category/");

  return (
    <nav
      className="mm-hnav hidden md:block"
      aria-label="Main menu"
      style={{ position: "relative", background: "var(--mm-cream)", borderBottom: "1px solid var(--mm-line-soft)" }}
      onMouseLeave={hideSoon}
    >
      <div className="mm-wrap mm-noscroll" style={{ display: "flex", gap: 32, overflowX: "auto" }}>
        <button
          ref={buttonRef}
          type="button"
          className="mm-hnav-cat"
          aria-expanded={open}
          aria-controls="mm-mega"
          onMouseEnter={show}
          onClick={() => setOpen((v) => !v)}
          style={categoriesActive || open ? { color: "var(--mm-green)", fontWeight: 600 } : undefined}
        >
          All categories <Chevron open={open} />
        </button>
        {LINKS.map((link) => {
          const active = link.href === pathname;
          return (
            <Link
              key={link.href}
              href={link.href}
              aria-current={active ? "page" : undefined}
              style={active ? { color: "var(--mm-green)", fontWeight: 600 } : undefined}
            >
              {link.label}
            </Link>
          );
        })}
      </div>

      {open && (
        <div id="mm-mega" className="mm-mega" onMouseEnter={show}>
          <div className="mm-wrap">
            {tree.length === 0 ? (
              <p className="mm-cap" style={{ padding: "8px 0" }}>Loading categories…</p>
            ) : (
              <div className="mm-mega-grid">
                {tree.map((cat, index) => {
                  const color = CATEGORY_TINTS[index % CATEGORY_TINTS.length];
                  return (
                    <div key={cat._id} className="mm-mega-col">
                      <Link href={`/category/${cat.slug}`} className="mm-mega-parent">
                        <span className="mm-mega-ic" style={{ background: color.tint, color: color.ink }}>
                          {cat.image ? <Image src={cat.image} alt="" fill sizes="40px" className="object-contain p-1.5" /> : cat.name.charAt(0)}
                        </span>
                        <span style={{ minWidth: 0 }}>
                          <span className="mm-mega-name">{cat.name}</span>
                          {typeof cat.productCount === "number" && (
                            <span className="mm-cap" style={{ display: "block" }}>{cat.productCount} {cat.productCount === 1 ? "item" : "items"}</span>
                          )}
                        </span>
                      </Link>
                      {cat.children.length > 0 && (
                        <ul className="mm-mega-kids">
                          {cat.children.map((child) => (
                            <li key={child._id}>
                              <Link href={`/category/${child.slug}`}>{child.name}</Link>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
            <div className="mm-mega-foot">
              <Link href="/categories" className="mm-link">Browse all categories</Link>
            </div>
          </div>
        </div>
      )}
    </nav>
  );
}
