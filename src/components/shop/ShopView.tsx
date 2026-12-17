"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import ProductCard from "@/components/shared/ProductCard";
import ProductModal, { type Product } from "@/components/shared/ProductModal";
import MmSelect from "@/components/shared/MmSelect";
import { CATEGORY_TINTS, useCategoryTree } from "@/components/category/categoryTree";
import { useGetProductsQuery } from "@/redux/api/productApi";

const PAGE_SIZE = 20;

const SORTS = [
  { value: "-createdAt", label: "Sort: Newest" },
  { value: "-totalSold", label: "Sort: Best selling" },
  { value: "price", label: "Price: Low to high" },
  { value: "-price", label: "Price: High to low" },
];

type Args = Record<string, string | number>;
type ShopProduct = Product & { brandDetails?: { name?: string } };

const SkeletonCards = ({ count }: { count: number }) => (
  <>
    {Array.from({ length: count }, (_, i) => (
      <div key={i} className="mm-shop-skel" aria-hidden="true">
        <div />
        <span />
        <span style={{ width: "50%" }} />
      </div>
    ))}
  </>
);

// "Show more" চাপলে পরের page — প্রতিটা page নিজের query, একই grid এ বসে
const MorePage = ({ args, page, onQuickView }: { args: Args; page: number; onQuickView: (p: ShopProduct) => void }) => {
  const { data, isLoading } = useGetProductsQuery({ ...args, page });
  if (isLoading) return <SkeletonCards count={8} />;
  return (
    <>
      {((data?.data || []) as ShopProduct[]).map((product) => (
        <ProductCard key={product._id} product={product} onQuickView={() => onQuickView(product)} />
      ))}
    </>
  );
};

/** সব product / search / featured / combo / brand / category — একটাই shop layout (design board 05 + 07) */
export default function ShopView({ categorySlug }: { categorySlug?: string }) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const { list: categories, tree, isLoading: catsLoading } = useCategoryTree();

  const q = (params.get("q") || "").trim();
  const filter = params.get("filter");
  const type = params.get("type");
  const brand = params.get("brand");
  const brandName = params.get("brandName");
  const sort = SORTS.some((s) => s.value === params.get("sort")) ? (params.get("sort") as string) : "-createdAt";
  const onSale = params.get("onSale") === "true";
  const inStock = params.get("inStock") === "true";

  const args = useMemo(() => {
    const a: Args = { limit: PAGE_SIZE, status: "active", sort };
    if (q) a.searchTerm = q;
    if (filter === "featured") a.isFeatured = "true";
    if (type) a.productType = type;
    if (brand) a.brand = brand;
    if (categorySlug) a.category = categorySlug;
    if (onSale) a.onSale = "true";
    if (inStock) a.inStock = "true";
    return a;
  }, [q, filter, type, brand, categorySlug, sort, onSale, inStock]);
  const argsKey = JSON.stringify(args);

  const [pages, setPages] = useState(1);
  const [selected, setSelected] = useState<ShopProduct | null>(null);
  // filter বদলালে আবার প্রথম page থেকে
  /* eslint-disable-next-line react-hooks/set-state-in-effect */
  useEffect(() => setPages(1), [argsKey]);

  const { data, isLoading, isFetching, isError, refetch } = useGetProductsQuery({ ...args, page: 1 });
  const first: ShopProduct[] = data?.data || [];
  const total: number = data?.meta?.total ?? first.length;
  const totalPages: number = data?.meta?.totalPage ?? 1;
  const shown = Math.min(total, pages * PAGE_SIZE);

  const category = categorySlug ? categories.find((c) => c.slug === categorySlug) : undefined;
  const parentOfActive = category?.parentCategory ? categories.find((c) => String(c._id) === String(category.parentCategory)) : undefined;

  const title = categorySlug
    ? category?.name || (catsLoading ? "" : "Category")
    : q
      ? `Results for “${q}”`
      : filter === "featured"
        ? "Featured products"
        : type === "combo"
          ? "Combo packs"
          : brand
            ? `${brandName || first.find((p) => p.brandDetails?.name)?.brandDetails?.name || brand.replace(/-/g, " ")} products`
            : "All products";
  const eyebrow = q ? "Search results" : categorySlug ? "Category" : "Shop";

  const setParam = (key: string, value: string | null) => {
    const next = new URLSearchParams(params.toString());
    if (value) next.set(key, value);
    else next.delete(key);
    const qs = next.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  };
  const hasFilters = Boolean(q || filter || type || brand || onSale || inStock || categorySlug);

  return (
    <main className="mm-wrap mm-shop">
      <nav aria-label="Breadcrumb" className="mm-cap" style={{ display: "flex", flexWrap: "wrap", gap: 8, alignItems: "center", fontSize: 14 }}>
        <Link href="/" style={{ color: "var(--mm-muted)" }}>Home</Link>
        <span aria-hidden="true">/</span>
        {(categorySlug || q || filter || type || brand) && (
          <>
            <Link href="/search" style={{ color: "var(--mm-muted)" }}>Shop</Link>
            <span aria-hidden="true">/</span>
          </>
        )}
        {parentOfActive && (
          <>
            <Link href={`/category/${parentOfActive.slug}`} style={{ color: "var(--mm-muted)" }}>{parentOfActive.name}</Link>
            <span aria-hidden="true">/</span>
          </>
        )}
        <span style={{ color: "var(--mm-ink)", fontWeight: 600 }}>{q ? "Search" : title || "…"}</span>
      </nav>

      <div className="mm-shop-head">
        <div style={{ minWidth: 0 }}>
          <div className="mm-eyebrow">{eyebrow}</div>
          <h1 className="mm-serif mm-shop-title">{title || " "}</h1>
          <p style={{ margin: "6px 0 0", color: "var(--mm-text-2)", fontSize: 16 }} aria-live="polite">
            {isLoading ? "Loading products…" : `${total} ${total === 1 ? "product" : "products"} found`}
          </p>
        </div>
        <div className="mm-shop-tools">
          <button type="button" className="mm-chip" aria-pressed={onSale} onClick={() => setParam("onSale", onSale ? null : "true")}>
            On sale
          </button>
          <button type="button" className="mm-chip" aria-pressed={inStock} onClick={() => setParam("inStock", inStock ? null : "true")}>
            In stock
          </button>
          <MmSelect
            value={sort}
            onChange={(v) => setParam("sort", v === "-createdAt" ? null : v)}
            options={SORTS}
            ariaLabel="Sort products"
            style={{ minWidth: 200 }}
          />
        </div>
      </div>

      <div className="mm-shop-body">
        <aside className="mm-shop-side" aria-label="Categories">
          <div className="mm-eyebrow mm-shop-side-title">Categories</div>
          <nav className="mm-shop-cats">
            <Link href="/search" className="mm-shop-cat" aria-current={!categorySlug && !hasFilters ? "page" : undefined}>
              <span className="mm-shop-cdot" style={{ background: "#E8EAEC", color: "#4A5B6C" }}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true"><rect x="4" y="4" width="6" height="6" rx="1.5" /><rect x="14" y="4" width="6" height="6" rx="1.5" /><rect x="4" y="14" width="6" height="6" rx="1.5" /><rect x="14" y="14" width="6" height="6" rx="1.5" /></svg>
              </span>
              All products
            </Link>
            {catsLoading
              ? [0, 1, 2, 3, 4].map((i) => <div key={i} className="mm-shop-cat-skel" aria-hidden="true" />)
              : tree.map((cat, index) => {
                  const color = CATEGORY_TINTS[index % CATEGORY_TINTS.length];
                  const isActive = cat.slug === categorySlug;
                  const showKids = cat.children.length > 0 && (isActive || cat.children.some((c) => c.slug === categorySlug));
                  return (
                    <div key={cat._id} style={{ display: "contents" }}>
                      <Link href={`/category/${cat.slug}`} className="mm-shop-cat" aria-current={isActive ? "page" : undefined}>
                        <span className="mm-shop-cdot" style={{ background: color.tint, color: color.ink }}>
                          {cat.image ? <Image src={cat.image} alt="" fill sizes="32px" className="object-contain p-1" /> : cat.name.charAt(0)}
                        </span>
                        <span style={{ minWidth: 0, overflow: "hidden", textOverflow: "ellipsis" }}>{cat.name}</span>
                      </Link>
                      {showKids &&
                        cat.children.map((child) => (
                          <Link key={child._id} href={`/category/${child.slug}`} className="mm-shop-cat mm-shop-sub" aria-current={child.slug === categorySlug ? "page" : undefined}>
                            {child.name}
                          </Link>
                        ))}
                    </div>
                  );
                })}
          </nav>
        </aside>

        <section className="mm-shop-main" aria-label="Product list">
          {isError ? (
            <div className="mm-shop-empty">
              <p style={{ fontWeight: 600, fontSize: 18, margin: 0 }}>Could not load products</p>
              <p className="mm-cap" style={{ fontSize: 15, margin: "6px 0 18px" }}>Please check your connection and try again.</p>
              <button type="button" className="mm-ob pri" onClick={() => refetch()}>Try again</button>
            </div>
          ) : !isLoading && first.length === 0 ? (
            <div className="mm-shop-empty">
              <p style={{ fontWeight: 600, fontSize: 18, margin: 0 }}>{q ? `No products found for “${q}”` : "No products here yet"}</p>
              <p className="mm-cap" style={{ fontSize: 15, margin: "6px 0 18px" }}>
                {q ? "Check the spelling or try a different word." : onSale || inStock ? "Try removing a filter." : "New products are added regularly."}
              </p>
              {hasFilters && <Link href="/search" className="mm-ob pri">Browse all products</Link>}
            </div>
          ) : (
            <>
              <div className="mm-shop-grid" style={{ opacity: isFetching && !isLoading && pages === 1 ? 0.6 : 1, transition: "opacity .15s" }}>
                {isLoading ? (
                  <SkeletonCards count={10} />
                ) : (
                  first.map((product) => <ProductCard key={product._id} product={product} onQuickView={() => setSelected(product)} />)
                )}
                {Array.from({ length: pages - 1 }, (_, i) => (
                  <MorePage key={`${argsKey}-${i + 2}`} args={args} page={i + 2} onQuickView={setSelected} />
                ))}
              </div>

              {!isLoading && total > 0 && (
                <div style={{ marginTop: 56, textAlign: "center" }}>
                  <div className="mm-cap" style={{ fontSize: 14 }}>Showing {shown} of {total} products</div>
                  <div
                    role="progressbar"
                    aria-label="Products shown"
                    aria-valuemin={0}
                    aria-valuemax={total}
                    aria-valuenow={shown}
                    style={{ width: 240, height: 3, background: "var(--mm-input)", borderRadius: 2, margin: "12px auto 24px" }}
                  >
                    <div style={{ width: `${(shown / total) * 100}%`, height: "100%", background: "var(--mm-green)", borderRadius: 2 }} />
                  </div>
                  {pages < totalPages ? (
                    <button type="button" className="mm-btn mm-btn-l" onClick={() => setPages((p) => p + 1)}>
                      Show more products
                    </button>
                  ) : (
                    total > PAGE_SIZE && <span className="mm-cap" style={{ fontSize: 14 }}>You have seen all products</span>
                  )}
                </div>
              )}
            </>
          )}
        </section>
      </div>

      {selected && <ProductModal product={selected} onClose={() => setSelected(null)} />}
    </main>
  );
}
