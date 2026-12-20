import Image from "next/image";
import Link from "next/link";
import { Metadata } from "next";
import { serverFetch } from "@/services/api";
import { getStoreSettings } from "@/services/storeSettings";
import { buildCategoryTree, CATEGORY_TINTS, type CategoryItem } from "@/components/category/categoryUtils";

export async function generateMetadata(): Promise<Metadata> {
  const { siteName } = await getStoreSettings();
  return {
    title: `All Categories | ${siteName}`,
    description: "Fresh vegetables, groceries, spices, dairy and household essentials — browse every category.",
  };
}

const BagIcon = () => (
  <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M5 9h14l-1.2 10a2 2 0 0 1-2 1.8H8.2a2 2 0 0 1-2-1.8L5 9z" />
    <path d="M9 9V8a3 3 0 0 1 6 0v1" />
  </svg>
);

export default async function CategoriesPage() {
  const res = await serverFetch<{ data?: CategoryItem[] }>("/categories?status=active&limit=200", { tags: ["categories"] });
  const tree = buildCategoryTree(res?.data || []);

  return (
    <main className="mm-wrap mm-shop">
      <nav aria-label="Breadcrumb" className="mm-cap" style={{ display: "flex", gap: 8, alignItems: "center", fontSize: 14 }}>
        <Link href="/" style={{ color: "var(--mm-muted)" }}>Home</Link>
        <span aria-hidden="true">/</span>
        <span style={{ color: "var(--mm-ink)", fontWeight: 600 }}>All categories</span>
      </nav>

      <div className="mm-shop-head">
        <div>
          <div className="mm-eyebrow">Categories</div>
          <h1 className="mm-serif mm-shop-title">Browse by what you need</h1>
          <p style={{ margin: "6px 0 0", color: "var(--mm-text-2)", fontSize: 16 }}>{tree.length} categories</p>
        </div>
        <Link href="/search" className="mm-link">View all products</Link>
      </div>

      {tree.length === 0 ? (
        <div className="mm-shop-empty" style={{ marginTop: 32 }}>
          <p style={{ fontWeight: 600, fontSize: 18, margin: "0 0 16px" }}>No categories available right now</p>
          <Link href="/" className="mm-ob pri">Back to home</Link>
        </div>
      ) : (
        <div className="mm-allcats">
          {tree.map((cat, index) => {
            const color = CATEGORY_TINTS[index % CATEGORY_TINTS.length];
            return (
              <div key={cat._id} className="mm-allcat">
                <Link href={`/category/${cat.slug}`} className="mm-cat">
                  <span className="mm-cico" style={{ background: color.tint, color: color.ink }}>
                    {cat.image ? (
                      <Image src={cat.image} alt="" fill sizes="(max-width: 700px) 45vw, 200px" className="object-contain p-4" />
                    ) : (
                      <BagIcon />
                    )}
                  </span>
                  <span style={{ fontWeight: 600, fontSize: 16, lineHeight: 1.35 }}>{cat.name}</span>
                  {typeof cat.productCount === "number" && (
                    <span className="mm-cap" style={{ marginTop: -6 }}>{cat.productCount} {cat.productCount === 1 ? "item" : "items"}</span>
                  )}
                </Link>
                {cat.children.length > 0 && (
                  <ul className="mm-allcat-kids">
                    {cat.children.map((child) => (
                      <li key={child._id}>
                        <Link href={`/category/${child.slug}`}>{child.name}</Link>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            );
          })}
        </div>
      )}
    </main>
  );
}
