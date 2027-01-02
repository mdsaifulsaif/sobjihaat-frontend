"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";
import { useStore } from "react-redux";
import { setupListeners } from "@reduxjs/toolkit/query";
import { baseApi } from "@/redux/api/baseApi";
import { cancelUnusedQueries } from "@/redux/api/networkPolicy";

const subscribe = (cb: () => void) => {
  window.addEventListener("online", cb);
  window.addEventListener("offline", cb);
  return () => {
    window.removeEventListener("online", cb);
    window.removeEventListener("offline", cb);
  };
};

// ✅ net চলে গেলে নিচে bar দেখানো, ফিরলে "Back online" আর খোলা page এর data আবার আনা;
// page বদলালে আগের page এর অদরকারি request বাতিল
export default function NetworkStatus() {
  const store = useStore();
  const pathname = usePathname();
  const online = useSyncExternalStore(subscribe, () => navigator.onLine, () => true);
  const [backOnline, setBackOnline] = useState(false);
  const wasOffline = useRef(false);

  // RTK Query কে online/offline আর tab focus জানানো (refetchOnReconnect এর জন্য)
  useEffect(() => setupListeners(store.dispatch), [store]);

  useEffect(() => {
    const onOffline = () => {
      wasOffline.current = true;
      setBackOnline(false);
    };
    let timer: ReturnType<typeof setTimeout> | undefined;
    const onOnline = () => {
      if (!wasOffline.current) return;
      wasOffline.current = false;
      setBackOnline(true);
      timer = setTimeout(() => setBackOnline(false), 3000);
    };
    window.addEventListener("offline", onOffline);
    window.addEventListener("online", onOnline);
    return () => {
      window.removeEventListener("offline", onOffline);
      window.removeEventListener("online", onOnline);
      clearTimeout(timer);
    };
  }, []);

  useEffect(() => {
    const t = setTimeout(() => cancelUnusedQueries(store, baseApi), 1000);
    return () => clearTimeout(t);
  }, [pathname, store]);

  if (online && !backOnline) return null;
  return (
    <div role="status" aria-live="polite" className={`mm-net ${online ? "mm-net-on" : ""}`}>
      {online ? "Back online" : "No internet connection. We'll reload when you're back online."}
    </div>
  );
}
