"use client";

import { useState } from "react";
import ProductCard from "@/components/shared/ProductCard";
import ProductModal from "@/components/shared/ProductModal";

// ৫টা করে সারিতে product; card এ চাপ দিলে quick view
export default function ProductGrid({ products }: { products: any[] }) {
  const [selected, setSelected] = useState<any | null>(null);
  return (
    <>
      <div className="mm-g5">
        {products.map((product) => (
          <ProductCard key={product._id} product={product} onQuickView={() => setSelected(product)} />
        ))}
      </div>
      {selected && <ProductModal product={selected} onClose={() => setSelected(null)} />}
    </>
  );
}
