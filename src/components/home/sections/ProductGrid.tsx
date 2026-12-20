"use client";

import { useState } from "react";
import ProductModal from "@/components/shared/ProductModal";
import ProductSlider from "@/components/shared/ProductSlider";

// desktop: এক লাইনের slider · mobile: ২ কলামের grid
export default function ProductGrid({ products }: { products: any[] }) {
  const [selected, setSelected] = useState<any | null>(null);
  return (
    <>
      <ProductSlider products={products} onQuickView={setSelected} />
      {selected && <ProductModal product={selected} onClose={() => setSelected(null)} />}
    </>
  );
}
