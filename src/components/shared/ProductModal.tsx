"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import toast from "react-hot-toast";
import { useAppDispatch, useAppSelector } from "@/redux";
import { addToCart, decreaseQuantity } from "@/redux/slices/cartSlice";
import { toggleWishlist } from "@/redux/slices/wishlistSlice";
import { useCreateReviewMutation, useGetProductReviewsQuery, useGetReviewEligibilityQuery } from "@/redux/api/reviewApi";
import { useGetProductByIdQuery, useGetRelatedProductsQuery } from "@/redux/api/productApi";
import ProductSlider from "@/components/shared/ProductSlider";

interface Variant {
  _id: string;
  weightOrVolume: number;
  unitName?: string;
  unitShortName?: string;
  regularPrice: number;
  salePrice: number;
  stock: number;
  sku?: string;
}

interface ComboItem {
  productID: string;
  quantity: number;
  productName?: string;
  productThumbnail?: string;
  weightOrVolume?: number | null;
  unitShortName?: string | null;
}

export interface Product {
  _id: string;
  name: string;
  shortDescription?: string;
  description?: string;
  categoryID?: any;
  categoryDetails?: { name: string; _id: string };
  sku?: string;
  regularPrice: number;
  salePrice: number;
  stock: number;
  thumbnail: string;
  images: string[];
  variants: Variant[];
  rating?: number;
  numReviews?: number;
  specifications?: Array<{ key: string; value: string }>;
  productType?: "single" | "combo";
  comboItems?: ComboItem[];
  unitDetails?: { name: string; shortName: string };
  weightOrVolume?: number;
}

interface ProductModalProps {
  product: Product;
  onClose: () => void;
}

const REVIEWS_PER_PAGE = 6;
const WHATSAPP = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "8801604321819";

const Svg = ({ children, size = 20, sw = 1.8 }: { children: React.ReactNode; size?: number; sw?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {children}
  </svg>
);

const Stars = ({ rating, size = 16, label }: { rating: number; size?: number; label?: string }) => (
  <span style={{ display: "flex", gap: 2 }} aria-label={label ?? `Rated ${rating} out of 5`}>
    {[1, 2, 3, 4, 5].map((n) => (
      <svg key={n} width={size} height={size} viewBox="0 0 24 24" fill={n <= Math.round(rating) ? "var(--mm-ink)" : "var(--mm-input)"} aria-hidden="true">
        <path d="m12 2 3 6.5 7 .8-5.2 4.8 1.4 7L12 17.5 5.8 21l1.4-7L2 9.3l7-.8L12 2z" />
      </svg>
    ))}
  </span>
);

const variantLabel = (v: Variant) => `${v.weightOrVolume} ${v.unitShortName || v.unitName || ""}`.trim();

const ProductModal: React.FC<ProductModalProps> = ({ product: initialProduct, onClose }) => {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const { data: session } = useSession();
  const dialogRef = useRef<HTMLDivElement>(null);

  // related product এ চাপ দিলে এই modal এর ভেতরেই সেটা খোলে
  const [product, setProduct] = useState<Product>(initialProduct);
  const [activeImage, setActiveImage] = useState(0);
  const [variantId, setVariantId] = useState<string | null>(initialProduct.variants?.[0]?._id ?? null);
  const [tab, setTab] = useState<"description" | "reviews" | "specs">("description");
  const [reviewPage, setReviewPage] = useState(1);
  const [reviewRating, setReviewRating] = useState(0);
  const [reviewComment, setReviewComment] = useState("");

  useEffect(() => setProduct(initialProduct), [initialProduct]);
  useEffect(() => {
    setActiveImage(0);
    setVariantId(product.variants?.[0]?._id ?? null);
    setTab("description");
    setReviewPage(1);
    dialogRef.current?.closest(".mm-overlay")?.scrollTo({ top: 0 });
  }, [product]);

  // Esc চাপলে বন্ধ, পেছনের page scroll বন্ধ
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
    };
  }, [onClose]);

  const { data: fullRes } = useGetProductByIdQuery(product._id, { skip: !product._id });
  const full = (fullRes as any)?.data;

  const { data: reviewsRes, isLoading: reviewsLoading, refetch: refetchReviews } = useGetProductReviewsQuery(
    { productId: product._id, limit: REVIEWS_PER_PAGE, page: reviewPage },
    { skip: !product._id },
  );
  const reviews: any[] = (reviewsRes as any)?.data || [];
  const totalReviews: number = (reviewsRes as any)?.meta?.total ?? product.numReviews ?? 0;
  const averageRating = Number((reviewsRes as any)?.meta?.averageRating) || Number(product.rating) || 0;
  const [createReview, { isLoading: submitting }] = useCreateReviewMutation();
  // review শুধু সেই customer দিতে পারে যার order এ এই product delivered হয়েছে
  const { data: eligibilityRes, isFetching: checkingEligibility } = useGetReviewEligibilityQuery(product._id, {
    skip: !session || !product._id || tab !== "reviews",
  });
  const eligibility = eligibilityRes?.data;

  const categoryId =
    product.categoryDetails?._id ||
    product.categoryID?._id ||
    full?.categoryID?._id ||
    (typeof product.categoryID === "string" ? product.categoryID : "");
  const categoryName = product.categoryDetails?.name || product.categoryID?.name || full?.categoryID?.name || "";

  const { data: relatedRes } = useGetRelatedProductsQuery({ categoryId, productId: product._id }, { skip: !categoryId });
  const related: Product[] = ((relatedRes as any)?.data || []).filter((p: Product) => p._id !== product._id);

  const variants = product.variants || [];
  const variant = variants.find((v) => v._id === variantId) || null;
  const gallery = useMemo(() => {
    const list = product.images?.length ? product.images : [product.thumbnail];
    return list.filter(Boolean);
  }, [product]);

  const price = variant ? variant.salePrice || variant.regularPrice : product.salePrice > 0 ? product.salePrice : product.regularPrice;
  const mrp = variant ? variant.regularPrice : product.regularPrice;
  const discount = mrp > price ? Math.round(((mrp - price) / mrp) * 100) : 0;
  const stock = variant ? variant.stock : product.stock ?? 0;
  const inStock = stock > 0;
  const sku = variant?.sku || product.sku || full?.sku || "";
  const cartItemId = variant ? `${product._id}-${variant._id}` : product._id;
  const qtyInCart = useAppSelector((state) => state.cart.items.find((it) => it.id === cartItemId)?.quantity || 0);
  const isWishlisted = useAppSelector((state) => (state.wishlist?.items || []).some((it) => String(it.id) === String(product._id)));
  const image = product.thumbnail || product.images?.[0] || "/placeholder.png";
  const unitText = variant
    ? variantLabel(variant)
    : product.unitDetails
      ? `${product.weightOrVolume || 1} ${product.unitDetails.shortName || product.unitDetails.name}`
      : "";

  const add = () => {
    if (!inStock) {
      toast.error("This product is out of stock");
      return false;
    }
    if (qtyInCart >= stock) {
      toast.error(`Only ${stock} in stock`);
      return false;
    }
    dispatch(
      addToCart({
        id: cartItemId,
        productID: product._id,
        variantID: variant?._id,
        name: variant ? `${product.name} (${variantLabel(variant)})` : product.name,
        price,
        mrp,
        image,
        thumbnail: image,
        category: categoryName,
        quantity: 1,
      }),
    );
    return true;
  };

  const buyNow = () => {
    if (qtyInCart === 0 && !add()) return;
    onClose();
    router.push("/checkout");
  };

  const wishlist = () => {
    dispatch(
      toggleWishlist({
        id: product._id,
        productID: String(product._id),
        name: product.name,
        price,
        mrp,
        regularPrice: mrp,
        image,
        thumbnail: image,
        category: categoryName,
        rating: averageRating,
        stock: product.stock,
        discountPercent: discount,
        hasVariants: Boolean(product.variants?.length) && product.productType !== "combo",
      }),
    );
    toast.success(isWishlisted ? "Removed from wishlist" : "Added to wishlist");
  };

  const whatsapp = () => {
    const qty = Math.max(qtyInCart, 1);
    const lines = [
      "Hello! I'd like to order:",
      `Product: ${product.name}`,
      unitText && `Size: ${unitText}`,
      qty > 1 ? `Quantity: ${qty} (৳${price} × ${qty} = ৳${price * qty})` : `Price: ৳${price}`,
      sku && `SKU: ${sku}`,
      `Link: ${window.location.origin}/search?q=${encodeURIComponent(product.name)}`,
    ].filter(Boolean);
    window.open(`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(lines.join("\n"))}`, "_blank");
  };

  const submitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!session) return toast.error("Please log in to write a review");
    if (!eligibility?.canReview) return;
    if (!reviewRating) return toast.error("Please choose a rating");
    if (!reviewComment.trim()) return toast.error("Please write a few words");
    try {
      await createReview({ productID: product._id, rating: reviewRating, comment: reviewComment.trim() }).unwrap();
      toast.success("Thanks! Your review was submitted.");
      setReviewRating(0);
      setReviewComment("");
      setReviewPage(1);
      refetchReviews();
    } catch (error: any) {
      toast.error(error?.data?.message || "Could not submit your review");
    }
  };

  const specs = product.specifications || full?.specifications || [];
  const pages = Math.max(1, Math.ceil(totalReviews / REVIEWS_PER_PAGE));

  return (
    <div className="mm-overlay" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div ref={dialogRef} role="dialog" aria-modal="true" aria-label={product.name} className="mm-dialog" style={{ maxWidth: 1080 }}>
        <div style={{ display: "flex", flexWrap: "wrap" }}>
          {/* ছবি */}
          <div style={{ flex: "1 1 360px", maxWidth: 480, padding: "24px 20px 20px 24px", display: "flex", flexDirection: "column", gap: 12 }} className="max-md:!max-w-none max-md:!p-4">
            <div style={{ position: "relative", width: "100%", aspectRatio: "1 / 1", borderRadius: "var(--mm-r)", overflow: "hidden", background: "var(--mm-sage-2)" }}>
              <Image src={gallery[activeImage] || image} alt={product.name} fill sizes="(max-width: 768px) 100vw, 440px" className={`object-cover ${inStock ? "" : "opacity-60"}`} priority />
            </div>
            {gallery.length > 1 && (
              <div role="list" aria-label="Product gallery" style={{ display: "grid", gridTemplateColumns: "repeat(5, minmax(0, 1fr))", gap: 10 }}>
                {gallery.slice(0, 5).map((src, i) => (
                  <button
                    key={src + i}
                    type="button"
                    role="listitem"
                    onClick={() => setActiveImage(i)}
                    aria-label={`Image ${i + 1}`}
                    aria-current={i === activeImage}
                    style={{ position: "relative", aspectRatio: "1 / 1", borderRadius: "var(--mm-r)", overflow: "hidden", background: "var(--mm-sage)", border: i === activeImage ? "2px solid var(--mm-green)" : "1px solid var(--mm-line)", cursor: "pointer", padding: 0 }}
                  >
                    <Image src={src} alt="" fill sizes="80px" className="object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* তথ্য */}
          <div style={{ flex: "1 1 400px", minWidth: 0, padding: "32px 40px 20px 20px", display: "flex", flexDirection: "column" }} className="max-md:!px-4 max-md:!pt-2">
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              {categoryName && <span className="mm-eyebrow">{categoryName}</span>}
              {sku && <span className="mm-cap">· SKU {sku}</span>}
              <span style={{ flex: 1 }} />
              <button type="button" className="mm-circle" onClick={wishlist} aria-pressed={isWishlisted} aria-label={isWishlisted ? "Remove from wishlist" : "Add to wishlist"} style={isWishlisted ? { color: "var(--mm-rust)" } : undefined}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill={isWishlisted ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M20.8 5.6a5 5 0 0 0-7.1 0L12 7.3l-1.7-1.7a5 5 0 0 0-7.1 7.1L12 21.5l8.8-8.8a5 5 0 0 0 0-7.1z" /></svg>
              </button>
              <button type="button" className="mm-circle" onClick={onClose} aria-label="Close">
                <Svg><path d="M6 6l12 12M18 6 6 18" /></Svg>
              </button>
            </div>

            <h2 className="mm-serif" style={{ fontSize: "clamp(26px, 3.2vw, 38px)", lineHeight: 1.35, fontWeight: 600, margin: "20px 0 0" }}>{product.name}</h2>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginTop: 8 }}>
              <Stars rating={averageRating} />
              <span className="mm-cap">{averageRating.toFixed(1)} · {totalReviews} review{totalReviews === 1 ? "" : "s"}</span>
            </div>

            <div style={{ display: "flex", alignItems: "baseline", gap: 14, marginTop: 24, flexWrap: "wrap" }}>
              <span className="mm-serif" style={{ fontSize: 44, fontWeight: 600, lineHeight: 1.2 }}>৳{price}</span>
              {discount > 0 && (
                <>
                  <s className="mm-cap" style={{ fontSize: 18 }}>৳{mrp}</s>
                  <span style={{ fontSize: 13, fontWeight: 600, background: "#EFE1D8", color: "var(--mm-rust)", padding: "4px 12px", borderRadius: 999 }}>−{discount}%</span>
                </>
              )}
              <span style={{ marginLeft: "auto", fontSize: 14, fontWeight: 600, color: inStock ? "var(--mm-green)" : "var(--mm-rust)", display: "inline-flex", alignItems: "center", gap: 6 }}>
                {inStock ? <><Svg size={16} sw={2.2}><path d="M5 12l5 5L20 7" /></Svg>In stock</> : "Out of stock"}
              </span>
            </div>

            {product.shortDescription && <p style={{ margin: "12px 0 0", color: "var(--mm-text-2)", lineHeight: 1.6 }}>{product.shortDescription}</p>}

            {variants.length > 0 && (
              <div style={{ marginTop: 24 }}>
                <div className="mm-cap" style={{ marginBottom: 8 }}>Size</div>
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                  {variants.map((v) => (
                    <button key={v._id} type="button" className="mm-opt" aria-pressed={v._id === variantId} onClick={() => setVariantId(v._id)} disabled={v.stock <= 0} title={v.stock <= 0 ? "Out of stock" : undefined}>
                      {variantLabel(v)}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {product.productType === "combo" && (product.comboItems?.length ?? 0) > 0 && (
              <div style={{ marginTop: 24 }}>
                <div className="mm-cap" style={{ marginBottom: 8 }}>This combo includes</div>
                <ul style={{ listStyle: "none", margin: 0, padding: 0, borderTop: "1px solid var(--mm-line)" }}>
                  {product.comboItems!.map((item, i) => (
                    <li key={item.productID + i} style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 0", borderBottom: "1px solid var(--mm-line)" }}>
                      <span style={{ position: "relative", width: 36, height: 36, borderRadius: "var(--mm-r)", overflow: "hidden", background: "var(--mm-sage)", flex: "none" }}>
                        {item.productThumbnail && <Image src={item.productThumbnail} alt="" fill sizes="36px" className="object-cover" />}
                      </span>
                      <span style={{ flex: 1, minWidth: 0 }} className="truncate">
                        {item.productName || "Item"}{item.weightOrVolume && item.unitShortName ? ` (${item.weightOrVolume} ${item.unitShortName})` : ""}
                      </span>
                      <span className="mm-cap">×{item.quantity}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div style={{ display: "flex", gap: 12, marginTop: 24 }}>
              {qtyInCart > 0 && (
                <div className="mm-step" style={{ height: 52 }}>
                  <button type="button" onClick={() => dispatch(decreaseQuantity(cartItemId))} aria-label="Remove one" style={{ height: 52, width: 48 }}>
                    <Svg size={16} sw={2.2}><path d="M5 12h14" /></Svg>
                  </button>
                  <span style={{ minWidth: 32, textAlign: "center", fontWeight: 600, fontSize: 17 }} aria-live="polite">{qtyInCart}</span>
                  <button type="button" onClick={add} disabled={qtyInCart >= stock} aria-label="Add one more" style={{ height: 52, width: 48 }}>
                    <Svg size={16} sw={2.2}><path d="M12 5v14M5 12h14" /></Svg>
                  </button>
                </div>
              )}
              <button type="button" className="mm-btn mm-btn-d" style={{ flex: 1 }} onClick={() => add() && toast.success("Added to cart")} disabled={!inStock}>
                {qtyInCart > 0 ? "Add one more" : "Add to cart"}
              </button>
            </div>
            <div style={{ display: "flex", gap: 12, marginTop: 12, flexWrap: "wrap" }}>
              <button type="button" className="mm-btn mm-btn-l" style={{ flex: "1 1 160px" }} onClick={buyNow} disabled={!inStock}>Buy now</button>
              <button type="button" className="mm-btn mm-btn-l" style={{ flex: "1 1 200px" }} onClick={whatsapp}>
                <Svg size={18}><path d="M21 11.5a8.4 8.4 0 0 1-12.4 7.4L3 20.5l1.7-5.4A8.4 8.4 0 1 1 21 11.5z" /></Svg>
                Order on WhatsApp
              </button>
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: 12, marginTop: "auto", paddingTop: 24 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 12, width: "100%", padding: "16px 0", borderTop: "1px solid var(--mm-line)", fontSize: 15, color: "#2B372E" }}>
                <span style={{ color: "var(--mm-green)", display: "flex" }}><Svg><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></Svg></span>
                Delivery within 40–60 minutes in Barisal city
              </div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div role="tablist" aria-label="Product information" className="mm-noscroll" style={{ padding: "0 40px", borderTop: "1px solid var(--mm-line)", display: "flex", gap: 28, overflowX: "auto" }}>
          <button type="button" role="tab" className="mm-tab" aria-selected={tab === "description"} onClick={() => setTab("description")}>Description</button>
          <button type="button" role="tab" className="mm-tab" aria-selected={tab === "reviews"} onClick={() => setTab("reviews")}>Reviews ({totalReviews})</button>
          {specs.length > 0 && <button type="button" role="tab" className="mm-tab" aria-selected={tab === "specs"} onClick={() => setTab("specs")}>Specifications</button>}
        </div>

        <div role="tabpanel" style={{ padding: "16px 40px 28px" }} className="max-md:!px-4">
          {tab === "description" && (
            <p style={{ margin: 0, fontSize: 15, lineHeight: 1.7, color: "var(--mm-text-2)", maxWidth: 760, whiteSpace: "pre-line" }}>
              {product.description || full?.description || "No description yet."}
            </p>
          )}

          {tab === "specs" && (
            <dl style={{ margin: 0, maxWidth: 640 }}>
              {specs.map((spec: any, i: number) => (
                <div key={i} style={{ display: "flex", gap: 16, padding: "10px 0", borderBottom: "1px solid var(--mm-line)" }}>
                  <dt style={{ width: 180, flex: "none", color: "var(--mm-muted)" }}>{spec.key}</dt>
                  <dd style={{ margin: 0, fontWeight: 500 }}>{spec.value}</dd>
                </div>
              ))}
            </dl>
          )}

          {tab === "reviews" && (
            <div style={{ display: "flex", flexWrap: "wrap", gap: 40 }}>
              <div style={{ flex: "1.4 1 420px", minWidth: 0 }}>
                {reviewsLoading ? (
                  <p className="mm-cap">Loading reviews…</p>
                ) : reviews.length === 0 ? (
                  <p style={{ color: "var(--mm-text-2)" }}>No reviews yet. Be the first to share your thoughts.</p>
                ) : (
                  reviews.map((review) => {
                    const name = [review.userID?.firstName, review.userID?.lastName].filter(Boolean).join(" ") || "Customer";
                    return (
                      <figure key={review._id} style={{ margin: 0, padding: "16px 0", borderBottom: "1px solid var(--mm-line)" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
                          <b style={{ fontWeight: 600 }}>{name}</b>
                          <Stars rating={review.rating} size={14} />
                          <span className="mm-cap" style={{ marginLeft: "auto" }}>{new Date(review.createdAt).toLocaleDateString("en-GB")}</span>
                        </div>
                        <blockquote style={{ margin: "8px 0 0", lineHeight: 1.7, color: "#2B372E" }}>{review.comment}</blockquote>
                        {review.adminReply && <p className="mm-cap" style={{ margin: "8px 0 0" }}><b>Store reply:</b> {review.adminReply}</p>}
                      </figure>
                    );
                  })
                )}
                {pages > 1 && (
                  <div style={{ display: "flex", gap: 8, marginTop: 16 }}>
                    <button type="button" className="mm-circle" disabled={reviewPage === 1} onClick={() => setReviewPage((p) => p - 1)} aria-label="Previous reviews"><Svg size={16}><path d="M15 6l-6 6 6 6" /></Svg></button>
                    <span className="mm-cap" style={{ alignSelf: "center" }}>{reviewPage} / {pages}</span>
                    <button type="button" className="mm-circle" disabled={reviewPage === pages} onClick={() => setReviewPage((p) => p + 1)} aria-label="More reviews"><Svg size={16}><path d="M9 6l6 6-6 6" /></Svg></button>
                  </div>
                )}
              </div>
              <div style={{ flex: "1 1 280px", minWidth: 0 }}>
                <div style={{ fontWeight: 600, fontSize: 17 }}>Write a review</div>
                {!session ? (
                  <>
                    <p style={{ margin: "8px 0 12px", color: "var(--mm-text-2)", lineHeight: 1.6 }}>Bought this product? Log in to share your review.</p>
                    <button type="button" className="mm-btn mm-btn-l" style={{ minHeight: 44 }} onClick={() => { onClose(); router.push("/login"); }}>Log in</button>
                  </>
                ) : checkingEligibility && !eligibility ? (
                  <p className="mm-cap" style={{ marginTop: 8 }}>Checking…</p>
                ) : eligibility?.canReview ? (
                  <form onSubmit={submitReview}>
                    <div role="radiogroup" aria-label="Your rating" style={{ display: "flex", gap: 4, margin: "10px 0" }}>
                      {[1, 2, 3, 4, 5].map((n) => (
                        <button key={n} type="button" role="radio" aria-checked={reviewRating === n} aria-label={`${n} star${n > 1 ? "s" : ""}`} onClick={() => setReviewRating(n)} style={{ border: 0, background: "none", padding: 2, cursor: "pointer" }}>
                          <svg width="26" height="26" viewBox="0 0 24 24" fill={n <= reviewRating ? "var(--mm-ink)" : "var(--mm-input)"} aria-hidden="true"><path d="m12 2 3 6.5 7 .8-5.2 4.8 1.4 7L12 17.5 5.8 21l1.4-7L2 9.3l7-.8L12 2z" /></svg>
                        </button>
                      ))}
                    </div>
                    <label htmlFor="review-text" className="mm-sr">Your review</label>
                    <textarea id="review-text" className="mm-field" rows={3} maxLength={2000} value={reviewComment} onChange={(e) => setReviewComment(e.target.value)} placeholder="How was the product?" />
                    <button type="submit" className="mm-btn mm-btn-d" style={{ marginTop: 12, minHeight: 44 }} disabled={submitting}>
                      {submitting ? "Sending…" : "Submit review"}
                    </button>
                  </form>
                ) : (
                  <p style={{ margin: "8px 0 0", color: "var(--mm-text-2)", lineHeight: 1.6 }}>
                    {eligibility?.reason === "already_reviewed"
                      ? "You have already reviewed this product. Thank you!"
                      : "Only customers who received this product can review it. You can write a review once your order is delivered."}
                  </p>
                )}
              </div>
            </div>
          )}
        </div>

        {related.length > 0 && (
          <div style={{ background: "var(--mm-sand)", padding: "24px 40px 28px" }} className="max-md:!px-4">
            <div className="mm-serif" style={{ fontSize: 20, fontWeight: 600, marginBottom: 16 }}>Related products</div>
            <ProductSlider products={related} onQuickView={setProduct} compact />
          </div>
        )}
      </div>
    </div>
  );
};

export default ProductModal;
