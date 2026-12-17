


"use client";

import React, { useEffect, useRef, Suspense } from "react";
import MinHeader from "./MinHeader";
import TopHeader from "./TopHeader";
import MobileNav from "./MobileNav";
import NavBar from "./NavBar";
import { FiX } from "react-icons/fi";
import { useAppDispatch, useAppSelector } from "@/redux";
import { closeMobileMenu, openComplainModal, toggleMobileMenu } from "@/redux/slices/uiSlice";
import { MessageSquareWarning } from "lucide-react";

const HEADER_STICKY_OFFSET = 0;

const Header: React.FC = () => {
  const headerRef = useRef<HTMLElement | null>(null);
  const dispatch = useAppDispatch();
  const isMobileMenuOpen = useAppSelector((state) => state.ui.isMobileMenuOpen);

  useEffect(() => {
    document.body.style.overflow = isMobileMenuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [isMobileMenuOpen]);

  const handleToggleMobileMenu = () => dispatch(toggleMobileMenu());
  const handleCloseMobileMenu = () => dispatch(closeMobileMenu());

  useEffect(() => {
    const el = headerRef.current;
    if (!el) return;

    const updateHeaderHeight = () => {
      const fullHeight = el.offsetHeight;
      const visibleHeight = Math.max(fullHeight - HEADER_STICKY_OFFSET, 0);
      document.documentElement.style.setProperty("--header-height", `${visibleHeight}px`);
    };

    updateHeaderHeight();
    const resizeObserver = new ResizeObserver(updateHeaderHeight);
    resizeObserver.observe(el);
    window.addEventListener("resize", updateHeaderHeight);

    return () => {
      resizeObserver.disconnect();
      window.removeEventListener("resize", updateHeaderHeight);
    };
  }, []);

  return (
    <>
      <TopHeader />
      <header ref={headerRef} className="mm-page sticky top-0 z-50">
        <Suspense fallback={<div style={{ height: 76, background: "var(--mm-cream)" }} />}>
          <MinHeader onToggleMobile={handleToggleMobileMenu} />
        </Suspense>
        <NavBar />
      </header>

      <div
        className={`fixed inset-0 z-[100] flex md:hidden transition-all duration-300 ease-in-out ${
          isMobileMenuOpen ? "visible opacity-100" : "invisible opacity-0 delay-300"
        }`}
      >
        <div
          className={`absolute inset-0 bg-black/50 transition-opacity duration-300 ease-in-out ${
            isMobileMenuOpen ? "opacity-100" : "opacity-0"
          }`}
          onClick={handleCloseMobileMenu}
          aria-hidden="true"
        />

        <aside
          className={`mm-page relative w-[85%] max-w-sm h-full shadow-2xl z-10 flex flex-col overflow-y-auto transform transition-transform duration-300 ease-in-out ${
            isMobileMenuOpen ? "translate-x-0" : "-translate-x-full"
          }`}
          style={{ background: "var(--mm-cream)", padding: "18px 20px 28px" }}
          aria-label="Menu"
        >
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, paddingBottom: 14, marginBottom: 16, borderBottom: "1px solid var(--mm-line)" }}>
            <span className="mm-serif" style={{ fontSize: 22, fontWeight: 600 }}>Menu</span>
            <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
              <button
                type="button"
                onClick={() => dispatch(openComplainModal())}
                className="mm-ob"
                style={{ minHeight: 36, padding: "0 12px", fontSize: 13 }}
              >
                <MessageSquareWarning size={15} /> Complaint
              </button>
              <button type="button" onClick={handleCloseMobileMenu} className="mm-ic" aria-label="Close menu">
                <FiX size={22} />
              </button>
            </div>
          </div>

          <MobileNav onClose={handleCloseMobileMenu} />
        </aside>
      </div>
    </>
  );
};

export default Header;