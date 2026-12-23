import Image from "next/image";
import Link from "next/link";
import type { HomeSectionData } from "./types";

// brand এর logo একটানা সরে যাওয়া সারিতে; দুই কপি পাশাপাশি, -50% সরলে আবার শুরু
const MIN_PER_COPY = 10;

type Brand = { _id: string; name: string; slug?: string; logo?: string };

export default function BrandStrip({ section, brands }: { section: HomeSectionData; brands: Brand[] }) {
  const list = brands.slice(0, section.limit || 12);
  if (!list.length) return null;

  // brand কম হলে এক কপিতে কয়েকবার রাখা হয়, যাতে চওড়া screen এও ফাঁক না থাকে
  const copy = Array.from({ length: Math.ceil(MIN_PER_COPY / list.length) }, () => list).flat();
  const tile = (brand: Brand, key: string, hidden: boolean) => (
    <li key={key} aria-hidden={hidden || undefined}>
      <Link
        href={`/search?brand=${encodeURIComponent(brand.slug || brand.name)}&brandName=${encodeURIComponent(brand.name)}`}
        className="mm-brand"
        tabIndex={hidden ? -1 : undefined}
        aria-label={brand.name}
        title={brand.name}
      >
        {brand.logo ? (
          <Image src={brand.logo} alt={brand.name} fill sizes="160px" className="mm-brand-img" />
        ) : (
          <span className="mm-brand-name">{brand.name}</span>
        )}
      </Link>
    </li>
  );

  return (
    <section className="mm-wrap" style={{ paddingTop: 72 }}>
      {section.title && <div className="mm-eyebrow" style={{ textAlign: "center" }}>{section.title}</div>}
      <div className="mm-brands" style={{ ["--mm-brand-dur" as string]: `${copy.length * 3}s` }}>
        <ul className="mm-brands-track">
          {/* প্রথম কপির শুধু আসল brand গুলো screen reader আর keyboard পায় */}
          {copy.map((brand, i) => tile(brand, `a-${i}`, i >= list.length))}
          {copy.map((brand, i) => tile(brand, `b-${i}`, true))}
        </ul>
      </div>
    </section>
  );
}
