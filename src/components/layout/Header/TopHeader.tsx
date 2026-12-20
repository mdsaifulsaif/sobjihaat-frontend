"use client";

import { intlNumber, useStoreSettings } from "@/components/providers/StoreSettingsProvider";

// সবার উপরের ঘোষণার লাইন — লেখা dashboard (Store settings) থেকে; লম্বা হলে কাটা পড়ে, phone সবসময় দেখায়
const TopHeader = () => {
  const { announcement, phone } = useStoreSettings();
  if (!announcement && !phone) return null;
  return (
    <div className="mm-topbar" style={{ display: "flex", justifyContent: "center", gap: 6 }}>
      {announcement && (
        <span style={{ minWidth: 0, overflow: "hidden", textOverflow: "ellipsis" }}>
          {announcement}
          {phone && " ·"}
        </span>
      )}
      {phone && (
        <a href={`tel:+${intlNumber(phone)}`} style={{ color: "inherit", fontWeight: 600, flexShrink: 0 }}>
          {phone}
        </a>
      )}
    </div>
  );
};

export default TopHeader;
