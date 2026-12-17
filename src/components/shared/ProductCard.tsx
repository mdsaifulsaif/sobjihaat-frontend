"use client";
import React from "react";
import Image from "next/image";
import { useAppDispatch, useAppSelector } from "@/redux";
import { addToCart, increaseQuantity, decreaseQuantity } from "@/redux/slices/cartSlice";
import { toggleWishlist } from "@/redux/slices/wishlistSlice";
import toast from "react-hot-toast";

interface ProductCardProps {
  product: any;
  onQuickView?: () => void;
}

// ছবির পেছনের হালকা রং — product id থেকে ঠিক হয়, তাই প্রতিবার একই থাকে
const TINTS = ["#EFE8D6", "#F1E2DC", "#F2E4D2", "#E3EADA", "#F3EBD9", "#E3E9EE", "#F3EBC8", "#EFE4E6"];
const tintFor = (id: string) => TINTS[[...String(id)].reduce((sum, ch) => sum + ch.charCodeAt(0), 0) % TINTS.length];

const HeartIcon = ({ filled }: { filled: boolean }) => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill={filled ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M20.8 5.6a5 5 0 0 0-7.1 0L12 7.3l-1.7-1.7a5 5 0 0 0-7.1 7.1L12 21.5l8.8-8.8a5 5 0 0 0 0-7.1z" />
  </svg>
);

const PlusIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
    <path d="M12 5v14M5 12h14" />
  </svg>
);

const ProductCard: React.FC<ProductCardProps> = ({ product, onQuickView }) => {
  const dispatch = useAppDispatch();

  const productId = product._id || product.id;
  const productName = product.name;
  const productImage = product.thumbnail || product.image || "/placeholder.png";

  const salePrice = product.salePrice || 0;
  const regularPrice = product.regularPrice || 0;
  const price = salePrice > 0 ? salePrice : regularPrice;

  const discountAmount =
    product.discountPercent > 0
      ? product.discountPercent
      : regularPrice > 0 && price > 0
        ? Math.round(((regularPrice - price) / regularPrice) * 100)
        : 0;

  // variant থাকলে সব variant এর stock যোগ
  let totalStock = product.stock || 0;
  if (product.variants?.length && product.productType !== "combo") {
    totalStock = product.variants.reduce((sum: number, v: any) => sum + (v.stock || 0), 0);
  }
  const isInStock = totalStock > 0;
  // variant থাকলে আগে variant বাছতে হবে — card থেকে সরাসরি না, modal খুলে
  const needsVariant = Boolean(product.variants?.length) && product.productType !== "combo";

  let unitText = "1 pc";
  if (product.unitDetails) {
    const unitName = product.unitDetails.shortName || product.unitDetails.name || "";
    unitText = unitName ? `${product.weightOrVolume || 1} ${unitName}` : "1 pc";
  } else if (typeof product.unit === "string") {
    unitText = product.unit;
  }

  const quantity = useAppSelector((state) => state.cart.items.find((item) => item.id === productId)?.quantity || 0);
  const isWishlisted = useAppSelector((state) =>
    (state.wishlist?.items || []).some((item) => String(item.id) === String(productId)),
  );

  const stop = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleAddToCart = (e: React.MouseEvent) => {
    stop(e);
    if (!isInStock) return;
    if (needsVariant) {
      onQuickView?.();
      return;
    }
    dispatch(
      addToCart({
        id: productId,
        productID: product.productID || String(productId),
        name: productName,
        price,
        mrp: regularPrice || price,
        image: productImage,
        thumbnail: productImage,
        category: product.categoryDetails?.name || product.categoryName || "General",
      }),
    );
  };

  const handleIncrease = (e: React.MouseEvent) => {
    stop(e);
    if (quantity < totalStock) dispatch(increaseQuantity(productId));
  };

  const handleDecrease = (e: React.MouseEvent) => {
    stop(e);
    if (quantity > 0) dispatch(decreaseQuantity(productId));
  };

  const handleWishlist = (e: React.MouseEvent) => {
    stop(e);
    dispatch(
      toggleWishlist({
        id: productId,
        productID: String(productId),
        name: productName,
        price,
        mrp: regularPrice,
        regularPrice,
        image: productImage,
        thumbnail: productImage,
        category: product.categoryID?.name || product.categoryDetails?.name || "",
        rating: product.rating || 0,
        unit: unitText,
        stock: totalStock,
        discountPercent: discountAmount,
        hasVariants: needsVariant,
      }),
    );
    toast.success(isWishlisted ? "Removed from wishlist" : "Added to wishlist");
  };

  return (
    <div
      className="mm-pcard"
      role="button"
      tabIndex={0}
      onClick={onQuickView}
      onKeyDown={(e) => {
        if (e.key === "Enter" && onQuickView) onQuickView();
      }}
      aria-label={`View ${productName}`}
    >
      <div className="mm-pimg" style={{ background: tintFor(productId) }}>
        <Image
          src={productImage}
          alt={productName || "Product image"}
          fill
          sizes="(max-width: 700px) 50vw, (max-width: 1100px) 33vw, 240px"
          className={`object-cover ${isInStock ? "" : "opacity-50 grayscale-[30%]"}`}
        />
        {isInStock && discountAmount > 0 && <span className="mm-tag">-{discountAmount}%</span>}
        {!isInStock && <span className="mm-tag" style={{ background: "var(--mm-ink)" }}>Out of stock</span>}
        <button
          type="button"
          className="mm-hbtn"
          onClick={handleWishlist}
          aria-pressed={isWishlisted}
          aria-label={isWishlisted ? "Remove from wishlist" : "Add to wishlist"}
        >
          <HeartIcon filled={isWishlisted} />
        </button>
      </div>

      <div className="mm-pbody">
        <div style={{ flex: 1 }}>
          <div className="line-clamp-2" style={{ fontWeight: 600, fontSize: 16, lineHeight: 1.4 }}>{productName}</div>
          <div className="mm-cap" style={{ marginTop: 2 }}>{unitText}</div>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, marginTop: 8 }}>
          <div style={{ display: "flex", alignItems: "baseline", gap: 8, minWidth: 0, flexWrap: "wrap" }}>
            <span className="mm-serif" style={{ fontSize: 19, fontWeight: 600 }}>৳{price}</span>
            {regularPrice > price && <s className="mm-cap">৳{regularPrice}</s>}
          </div>
          {quantity > 0 ? (
            <div className="mm-qty" onClick={stop}>
              <button type="button" onClick={handleDecrease} aria-label={`Remove one ${productName}`}>−</button>
              <span aria-live="polite">{quantity}</span>
              <button type="button" onClick={handleIncrease} disabled={quantity >= totalStock} aria-label={`Add one more ${productName}`}>+</button>
            </div>
          ) : (
            <button
              type="button"
              className="mm-padd"
              onClick={handleAddToCart}
              disabled={!isInStock}
              aria-label={`Add ${productName} to cart`}
            >
              <PlusIcon />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProductCard;
