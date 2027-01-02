"use client";

import ProductCard from "@/components/shared/ProductCard";
import Rail from "@/components/shared/Rail";

// এক লাইনের product slider
// compact: modal এর ভেতরে (কম কার্ড, mobile এও ২টা করে slide হয়); না হলে mobile এ ২ কলামের grid
export default function ProductSlider({
  products,
  onQuickView,
  compact = false,
}: {
  products: any[];
  onQuickView: (product: any) => void;
  compact?: boolean;
}) {
  return (
    <Rail className={`mm-prow${compact ? " mm-prow-compact" : ""}`} label="products" resetKey={products}>
      {products.map((product) => (
        <ProductCard key={product._id} product={product} onQuickView={() => onQuickView(product)} />
      ))}
    </Rail>
  );
}
