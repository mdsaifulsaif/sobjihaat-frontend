import Image from "next/image";
import Link from "next/link";
import SectionHead from "./SectionHead";
import Rail from "@/components/shared/Rail";
import type { HomeSectionData } from "./types";


const BagIcon = () => (
  <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M5 9h14l-1.2 10a2 2 0 0 1-2 1.8H8.2a2 2 0 0 1-2-1.8L5 9z" />
    <path d="M9 9V8a3 3 0 0 1 6 0v1" />
  </svg>
);

type HomeCategory = { _id: string; slug: string; name: string; image?: string };

export default function CategoryGrid({ section, categories }: { section: HomeSectionData; categories: HomeCategory[] }) {
  const list = categories.slice(0, section.limit || 20);
  if (!list.length) return null;
  const tiles = list.map((cat) => (
    <Link key={cat._id} href={`/category/${cat.slug}`} className="mm-cat">
      <span className="mm-cico">
        {cat.image ? (
          <Image src={cat.image} alt="" fill sizes="(max-width: 700px) 33vw, 130px" className="object-contain p-3" />
        ) : (
          <BagIcon />
        )}
      </span>
      <span className="mm-cat-name" style={{ fontWeight: 600, fontSize: 15, lineHeight: 1.35 }}>{cat.name}</span>
    </Link>
  ));
  return (
    <section className="mm-wrap mm-sec" id="categories" style={{ paddingTop: 64 }}>
      <SectionHead eyebrow={section.eyebrow} title={section.title} linkLabel={section.viewAllLabel} linkHref={section.viewAllLink || "/categories"} />
      {/* tile এর মাপ সবসময় এক (desktop এ ৯টা, mobile এ ৩টা এক লাইনে); কম হলে মাঝখানে।
          dashboard থেকে slider চালু থাকলে এক লাইনে slide, নাহলে সারি সারি */}
      {section.slider ? (
        <Rail className="mm-prow mm-crow" label="categories" resetKey={list.length}>
          {tiles}
        </Rail>
      ) : (
        <div className="mm-cgrid">
          {tiles}
        </div>
      )}
    </section>
  );
}
