"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { useAppSelector } from "@/redux";
import { CATEGORY_TINTS, useCategoryTree } from "@/components/category/categoryTree";

interface MobileNavProps {
  onClose: () => void;
}

const QUICK_LINKS = [
  { href: "/search", label: "All products" },
  { href: "/search?filter=featured", label: "Featured" },
  { href: "/search?type=combo", label: "Combo packs" },
  { href: "/track-order", label: "Track order" },
  { href: "/my-orders", label: "My orders" },
  { href: "/contact", label: "Contact" },
];

const Chevron = ({ open }: { open: boolean }) => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ transition: "transform .2s", transform: open ? "rotate(180deg)" : "none" }}>
    <path d="m6 9 6 6 6-6" />
  </svg>
);

// Mobile drawer: দরকারি link আর category (sub-category থাকলে চাপ দিলে খোলে)
export default function MobileNav({ onClose }: MobileNavProps) {
  const wishlistCount = useAppSelector((state) => state.wishlist?.totalItems || 0);
  const { tree, isLoading } = useCategoryTree();
  const [expanded, setExpanded] = useState<string | null>(null);

  return (
    <div className="mm-mnav">
      <nav aria-label="Quick links" className="mm-mnav-links">
        {QUICK_LINKS.map((link) => (
          <Link key={link.href} href={link.href} onClick={onClose}>{link.label}</Link>
        ))}
        <Link href="/wishlist" onClick={onClose}>
          Wishlist
          {wishlistCount > 0 && <span className="mm-mnav-count">{wishlistCount}</span>}
        </Link>
      </nav>

      <div className="mm-eyebrow" style={{ margin: "24px 0 10px" }}>Categories</div>
      {isLoading ? (
        <div style={{ display: "grid", gap: 8 }} aria-busy="true">
          {[0, 1, 2, 3].map((n) => <div key={n} style={{ height: 52, borderRadius: "var(--mm-r)", background: "var(--mm-sand)" }} />)}
        </div>
      ) : tree.length === 0 ? (
        <p className="mm-cap">No categories found</p>
      ) : (
        <ul className="mm-mnav-cats">
          {tree.map((cat, index) => {
            const color = CATEGORY_TINTS[index % CATEGORY_TINTS.length];
            const isOpen = expanded === cat._id;
            const hasKids = cat.children.length > 0;
            return (
              <li key={cat._id}>
                <div className="mm-mnav-cat">
                  <Link href={`/category/${cat.slug}`} onClick={onClose} className="mm-mnav-catlink">
                    <span className="mm-mega-ic" style={{ background: color.tint, color: color.ink }}>
                      {cat.image ? <Image src={cat.image} alt="" fill sizes="40px" className="object-contain p-1.5" /> : cat.name.charAt(0)}
                    </span>
                    <span style={{ minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{cat.name}</span>
                  </Link>
                  {hasKids && (
                    <button
                      type="button"
                      className="mm-mnav-toggle"
                      aria-expanded={isOpen}
                      aria-label={`${isOpen ? "Hide" : "Show"} ${cat.name} sub-categories`}
                      onClick={() => setExpanded(isOpen ? null : cat._id)}
                    >
                      <Chevron open={isOpen} />
                    </button>
                  )}
                </div>
                {hasKids && isOpen && (
                  <ul className="mm-mnav-kids">
                    {cat.children.map((child) => (
                      <li key={child._id}>
                        <Link href={`/category/${child.slug}`} onClick={onClose}>{child.name}</Link>
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            );
          })}
        </ul>
      )}
      <Link href="/categories" onClick={onClose} className="mm-link" style={{ marginTop: 16 }}>Browse all categories</Link>
    </div>
  );
}
