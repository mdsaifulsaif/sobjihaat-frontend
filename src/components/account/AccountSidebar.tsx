"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useGetMeQuery } from "@/redux/api/authApi";

// Profile / My orders — বাম পাশের account menu (design: Account profile)
const LINKS = [
  { href: "/profile", label: "Profile" },
  { href: "/my-orders", label: "Order history" },
  { href: "/track-order", label: "Track order" },
  { href: "/wishlist", label: "Wishlist" },
];

type Props = {
  /** profile page নিজের avatar preview দেখাতে পারে (নতুন ছবি বাছলে) */
  avatarUrl?: string;
  /** profile page এ ছবি বদলানোর বাটন */
  onPickAvatar?: (e: React.ChangeEvent<HTMLInputElement>) => void;
};

export default function AccountSidebar({ avatarUrl, onPickAvatar }: Props) {
  const pathname = usePathname();
  const { data } = useGetMeQuery({});
  const user = data?.data;
  const name = [user?.firstName, user?.lastName].filter(Boolean).join(" ") || "Customer";
  const photo = avatarUrl ?? user?.avatar?.url;
  const links = [...LINKS];
  if (user?.role === "rider") links.push({ href: "/rider-dashboard", label: "Rider dashboard" });

  return (
    <aside>
      <div style={{ width: 104, height: 104, borderRadius: "50%", background: "#DCE5D6", color: "var(--mm-green)", display: "flex", alignItems: "center", justifyContent: "center", position: "relative", fontSize: 38, fontWeight: 600 }}>
        {photo ? (
          <Image src={photo} alt="" fill sizes="104px" className="object-cover" style={{ borderRadius: "50%" }} />
        ) : (
          (user?.firstName?.[0] || "C").toUpperCase()
        )}
        {onPickAvatar && (
          <label
            title="Change photo"
            style={{ position: "absolute", right: -6, bottom: -6, width: 44, height: 44, borderRadius: "50%", border: "3px solid var(--mm-cream)", background: "var(--mm-green)", color: "var(--mm-cream)", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}
          >
            <span className="mm-sr">Change photo</span>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M4 8h3l2-3h6l2 3h3v11H4z" />
              <circle cx="12" cy="13" r="3.5" />
            </svg>
            <input type="file" accept="image/*" onChange={onPickAvatar} className="mm-sr" />
          </label>
        )}
      </div>
      <div className="mm-serif" style={{ fontSize: 24, fontWeight: 600, marginTop: 20 }}>{name}</div>
      <div className="mm-cap" style={{ marginTop: 2 }}>{user?.email || "No email added"}</div>

      <nav className="mm-side" aria-label="Account menu" style={{ marginTop: 32, borderTop: "1px solid var(--mm-ink)" }}>
        {links.map((l) => (
          <Link key={l.href} href={l.href} aria-current={pathname === l.href ? "page" : undefined}>
            <span>{l.label}</span>
          </Link>
        ))}
      </nav>
    </aside>
  );
}
