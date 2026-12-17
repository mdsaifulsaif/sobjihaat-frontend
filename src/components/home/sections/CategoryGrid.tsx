import Image from "next/image";
import Link from "next/link";
import SectionHead from "./SectionHead";
import type { HomeSectionData } from "./types";
import { CATEGORY_TINTS as TINTS } from "@/components/category/categoryUtils";


const BagIcon = () => (
  <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M5 9h14l-1.2 10a2 2 0 0 1-2 1.8H8.2a2 2 0 0 1-2-1.8L5 9z" />
    <path d="M9 9V8a3 3 0 0 1 6 0v1" />
  </svg>
);

export default function CategoryGrid({ section, categories }: { section: HomeSectionData; categories: any[] }) {
  const list = categories.slice(0, section.limit || 8);
  if (!list.length) return null;
  return (
    <section className="mm-wrap mm-sec" id="categories" style={{ paddingTop: 64 }}>
      <SectionHead eyebrow={section.eyebrow} title={section.title} linkLabel={section.viewAllLabel} linkHref={section.viewAllLink || "/categories"} />
      <div className="mm-g10" style={{ ["--mm-cols" as string]: Math.min(list.length, 10) }}>
        {list.map((cat, index) => {
          const color = TINTS[index % TINTS.length];
          return (
            <Link key={cat._id} href={`/category/${cat.slug}`} className="mm-cat">
              <span className="mm-cico" style={{ background: color.tint, color: color.ink }}>
                {cat.image ? (
                  <Image src={cat.image} alt="" fill sizes="(max-width: 700px) 25vw, 120px" className="object-contain p-3" />
                ) : (
                  <BagIcon />
                )}
              </span>
              <span className="mm-cat-name" style={{ fontWeight: 600, fontSize: 15, lineHeight: 1.35 }}>{cat.name}</span>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
