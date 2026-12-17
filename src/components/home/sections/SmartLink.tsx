import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";

// http লিংক নতুন tab এ, সাইটের ভেতরের লিংক Next Link দিয়ে, লিংক না থাকলে শুধু div
export default function SmartLink({
  href,
  className,
  style,
  children,
  label,
}: {
  href?: string;
  className?: string;
  style?: CSSProperties;
  children: ReactNode;
  label?: string;
}) {
  if (!href) return <div className={className} style={style}>{children}</div>;
  if (/^https?:\/\//i.test(href)) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className={className} style={style} aria-label={label}>
        {children}
      </a>
    );
  }
  return (
    <Link href={href} className={className} style={style} aria-label={label}>
      {children}
    </Link>
  );
}
