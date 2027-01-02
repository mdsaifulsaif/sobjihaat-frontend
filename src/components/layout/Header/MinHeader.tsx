"use client";

import React, { useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { signIn, signOut, useSession } from "next-auth/react";
import { useDebounce } from "@/hooks/useDebounce";
import { useGetProductsQuery } from "@/redux/api/productApi";
import { useAppDispatch, useAppSelector } from "@/redux";
import { openMiniCart } from "@/redux/slices/cartSlice";
import { useStoreSettings } from "@/components/providers/StoreSettingsProvider";

interface MinHeaderProps {
  onToggleMobile?: () => void;
}

const Icon = ({ d, size = 22, children }: { d?: string; size?: number; children?: React.ReactNode }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {d ? <path d={d} /> : children}
  </svg>
);

const HEART = "M20.8 5.6a5 5 0 0 0-7.1 0L12 7.3l-1.7-1.7a5 5 0 0 0-7.1 7.1L12 21.5l8.8-8.8a5 5 0 0 0 0-7.1z";

const readQuery = () => (typeof window === "undefined" ? "" : new URLSearchParams(window.location.search).get("q") || "");

const MinHeader = ({ onToggleMobile }: MinHeaderProps) => {
  const store = useStoreSettings();
  const { data: session, status } = useSession();
  const isAuthenticated = status === "authenticated";
  const user = session?.user;
  const router = useRouter();
  const pathname = usePathname();
  const dispatch = useAppDispatch();

  const [searchQuery, setSearchQuery] = useState("");
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const isUserTyping = useRef(false);
  const userMenuRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLFormElement>(null);

  const debouncedQuery = useDebounce(searchQuery, 250);
  const { data: suggestionData, isFetching: isSearching } = useGetProductsQuery(
    { searchTerm: debouncedQuery.trim(), limit: 6, status: "active" },
    { skip: !debouncedQuery.trim() },
  );
  const suggestions = suggestionData?.data || [];
  const totalFound = suggestionData?.meta?.total || 0;

  const wishlistCount = useAppSelector((state) => state.wishlist?.totalItems || 0);
  const { totalQuantity, totalPrice } = useAppSelector((state) => state.cart);

  useEffect(() => setMounted(true), []);

  // /search এ থাকলে URL এর q দিয়ে search box ভরা
  useEffect(() => {
    if (pathname === "/search") {
      const q = readQuery();
      if (!isUserTyping.current) setSearchQuery(q);
    } else if (!isUserTyping.current) {
      setSearchQuery("");
      setIsSearchOpen(false);
    }
  }, [pathname]);

  // /search এ টাইপ করলে URL সাথে সাথে বদলায়
  useEffect(() => {
    if (!isUserTyping.current || pathname !== "/search") return;
    const trimmed = debouncedQuery.trim();
    if (trimmed !== readQuery()) {
      router.replace(trimmed ? `/search?q=${encodeURIComponent(trimmed)}` : "/search", { scroll: false });
    }
  }, [debouncedQuery, pathname, router]);

  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      const target = event.target as Node;
      if (userMenuRef.current && !userMenuRef.current.contains(target)) setIsUserMenuOpen(false);
      if (searchRef.current && !searchRef.current.contains(target)) setIsSearchOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsSearchOpen(false);
        setIsUserMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  const submitSearch = (e?: React.FormEvent) => {
    e?.preventDefault();
    isUserTyping.current = false;
    setIsSearchOpen(false);
    const trimmed = searchQuery.trim();
    router.push(trimmed ? `/search?q=${encodeURIComponent(trimmed)}` : "/search");
  };

  const pickSuggestion = (name: string) => {
    isUserTyping.current = false;
    setIsSearchOpen(false);
    router.push(`/search?q=${encodeURIComponent(name)}`);
  };

  const trimmed = searchQuery.trim();
  const showSuggestions = isSearchOpen && Boolean(trimmed);

  return (
    <div style={{ background: "var(--mm-bg)", borderBottom: "1px solid var(--mm-line-soft)" }}>
      <div className="mm-wrap mm-hdr">
        <button type="button" className="mm-ic mm-only-sm" onClick={onToggleMobile} aria-label="Open menu">
          <Icon d="M4 7h16M4 12h16M4 17h16" />
        </button>

        <Link href="/" aria-label="Home" style={{ display: "flex", alignItems: "center" }}>
          <Image src={store.logo || "/images/mojutmart-logo.png"} alt={store.siteName} width={200} height={40} priority className="h-8 md:h-9 w-auto object-contain" />
        </Link>

        <form
          ref={searchRef}
          role="search"
          onSubmit={submitSearch}
          style={{ position: "relative", flex: "1 1 240px", maxWidth: 560, margin: "0 auto" }}
          className="max-md:order-3 max-md:!max-w-none"
        >
          <label htmlFor="site-search" className="mm-sr">Search products</label>
          <div className="mm-search">
            <input
              id="site-search"
              type="search"
              autoComplete="off"
              placeholder="Search products or categories…"
              value={searchQuery}
              onFocus={() => setIsSearchOpen(true)}
              onChange={(e) => {
                isUserTyping.current = true;
                setSearchQuery(e.target.value);
                setIsSearchOpen(true);
              }}
              style={{ flex: 1, minWidth: 0, height: 48, border: 0, background: "transparent", fontSize: 16, fontFamily: "inherit", color: "var(--mm-ink)" }}
            />
            <button type="submit" aria-label="Search" style={{ width: 40, height: 40, borderRadius: "50%", border: 0, background: "var(--mm-green)", color: "var(--mm-cream)", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
            </button>
          </div>

          {showSuggestions && (
            <div style={{ position: "absolute", left: 0, right: 0, top: "calc(100% + 8px)", background: "#fff", border: "1px solid var(--mm-line-soft)", borderRadius: "var(--mm-r)", boxShadow: "0 16px 40px rgba(23,38,30,.14)", overflow: "hidden", zIndex: 60 }}>
              {isSearching && !suggestions.length ? (
                <p className="mm-cap" style={{ padding: 20, textAlign: "center" }}>Searching…</p>
              ) : !suggestions.length ? (
                <div style={{ padding: 20, textAlign: "center" }}>
                  <p style={{ fontWeight: 600, margin: 0 }}>No products match “{trimmed}”</p>
                  <button type="button" onClick={() => submitSearch()} className="mm-link" style={{ marginTop: 6 }}>Browse all products</button>
                </div>
              ) : (
                <>
                  <div className="mm-eyebrow" style={{ display: "flex", justifyContent: "space-between", padding: "12px 18px", fontSize: 12, borderBottom: "1px solid var(--mm-line-faint)" }}>
                    <span>Products</span>
                    {totalFound > 0 && <span>{totalFound} found</span>}
                  </div>
                  <ul style={{ listStyle: "none", margin: 0, padding: 0, maxHeight: 340, overflowY: "auto" }}>
                    {suggestions.map((p: any) => {
                      const price = p.salePrice > 0 ? p.salePrice : p.regularPrice || p.price || 0;
                      const old = p.salePrice > 0 && p.regularPrice > p.salePrice ? p.regularPrice : null;
                      return (
                        <li key={p._id}>
                          <button
                            type="button"
                            onClick={() => pickSuggestion(p.name)}
                            style={{ width: "100%", display: "flex", alignItems: "center", gap: 12, padding: "10px 18px", border: 0, background: "none", textAlign: "left", cursor: "pointer" }}
                            className="hover:bg-[var(--mm-cream)]"
                          >
                            <span style={{ position: "relative", width: 44, height: 44, borderRadius: "var(--mm-r)", overflow: "hidden", background: "var(--mm-sage)", flex: "none" }}>
                              {(p.thumbnail || p.image) && <Image src={p.thumbnail || p.image} alt="" fill sizes="44px" className="object-cover" />}
                            </span>
                            <span style={{ flex: 1, minWidth: 0 }}>
                              <span style={{ display: "block", fontWeight: 600, fontSize: 15 }} className="truncate">{p.name}</span>
                              {p.categoryDetails?.name && <span className="mm-cap">{p.categoryDetails.name}</span>}
                            </span>
                            <span style={{ textAlign: "right" }}>
                              <span style={{ display: "block", fontWeight: 600 }}>৳{price}</span>
                              {old && <s className="mm-cap">৳{old}</s>}
                            </span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                  <button type="button" onClick={() => submitSearch()} style={{ width: "100%", padding: "14px 18px", border: 0, borderTop: "1px solid var(--mm-line-faint)", background: "var(--mm-cream)", fontWeight: 600, color: "var(--mm-green)", cursor: "pointer" }}>
                    See all results for “{trimmed}”
                  </button>
                </>
              )}
            </div>
          )}
        </form>

        <div style={{ display: "flex", gap: 4, alignItems: "center", marginLeft: "auto" }}>
          <Link href="/wishlist" className="mm-ic mm-hide-sm" aria-label={`Wishlist, ${mounted ? wishlistCount : 0} items`}>
            <Icon d={HEART} />
            {mounted && wishlistCount > 0 && <span className="mm-badge">{wishlistCount}</span>}
          </Link>

          <div ref={userMenuRef} style={{ position: "relative" }}>
            <button
              type="button"
              className="mm-ic"
              aria-label="Account"
              aria-haspopup="menu"
              aria-expanded={isUserMenuOpen}
              onClick={() => setIsUserMenuOpen((v) => !v)}
            >
              {isAuthenticated && user?.firstName ? (
                <span style={{ width: 32, height: 32, borderRadius: "50%", background: "var(--mm-sage-2)", color: "var(--mm-green)", fontWeight: 700, display: "flex", alignItems: "center", justifyContent: "center" }}>
                  {user.firstName.charAt(0).toUpperCase()}
                </span>
              ) : (
                <Icon><circle cx="12" cy="8" r="4" /><path d="M4 21c0-4 3.5-7 8-7s8 3 8 7" /></Icon>
              )}
            </button>
            {isUserMenuOpen && (
              <div role="menu" style={{ position: "absolute", right: 0, top: "calc(100% + 8px)", width: 260, background: "#fff", border: "1px solid var(--mm-line-soft)", borderRadius: "var(--mm-r)", boxShadow: "0 16px 40px rgba(23,38,30,.14)", zIndex: 70, overflow: "hidden" }}>
                {!isAuthenticated ? (
                  <div style={{ padding: 20 }}>
                    <p style={{ fontWeight: 700, fontSize: 17, margin: 0 }}>Welcome</p>
                    <p className="mm-cap" style={{ margin: "4px 0 16px" }}>Sign in to see your orders and saved items.</p>
                    <div style={{ display: "flex", gap: 8 }}>
                      <button type="button" className="mm-btn mm-btn-d" style={{ flex: 1, minHeight: 44, padding: 0, fontSize: 15 }} onClick={() => { setIsUserMenuOpen(false); signIn(); }}>Log in</button>
                      <Link href="/register" className="mm-btn mm-btn-l" style={{ flex: 1, minHeight: 44, padding: 0, fontSize: 15 }} onClick={() => setIsUserMenuOpen(false)}>Sign up</Link>
                    </div>
                  </div>
                ) : (
                  <div style={{ padding: "8px 0" }}>
                    <div style={{ padding: "8px 20px 12px", borderBottom: "1px solid var(--mm-line-faint)" }}>
                      <p className="mm-cap" style={{ margin: 0 }}>Signed in as</p>
                      <p style={{ margin: 0, fontWeight: 600 }} className="truncate">{user?.email}</p>
                    </div>
                    {[
                      ...(user?.role === "rider" ? [{ href: "/rider-dashboard", label: "Rider dashboard" }] : []),
                      { href: "/profile", label: "My profile" },
                      { href: "/my-orders", label: "My orders" },
                      { href: "/wishlist", label: "Wishlist" },
                    ].map((item) => (
                      <Link key={item.href} href={item.href} role="menuitem" onClick={() => setIsUserMenuOpen(false)} style={{ display: "block", padding: "11px 20px", fontSize: 15 }} className="hover:bg-[var(--mm-cream)]">
                        {item.label}
                      </Link>
                    ))}
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => { setIsUserMenuOpen(false); signOut({ callbackUrl: "/" }); }}
                      style={{ display: "block", width: "100%", textAlign: "left", padding: "11px 20px", fontSize: 15, border: 0, borderTop: "1px solid var(--mm-line-faint)", background: "none", color: "var(--mm-rust)", cursor: "pointer" }}
                    >
                      Log out
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

          <button
            type="button"
            className="mm-cartbtn"
            data-cart-target
            onClick={() => dispatch(openMiniCart())}
            aria-label={`Cart, ${mounted ? totalQuantity : 0} items, ৳${mounted ? totalPrice : 0}`}
          >
            <Icon size={18}><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" /><path d="M3 6h18" /><path d="M16 10a4 4 0 0 1-8 0" /></Icon>
            <span className="mm-cartbtn-txt">{mounted ? `${totalQuantity} · ৳${totalPrice.toLocaleString("en-US")}` : "0 · ৳0"}</span>
            {mounted && totalQuantity > 0 && <span className="mm-cartbtn-n">{totalQuantity}</span>}
          </button>
        </div>
      </div>
    </div>
  );
};

export default MinHeader;
