// Server ও client দুই জায়গাতেই চলে — কোনো hook নেই
export interface CategoryItem {
  _id: string;
  name: string;
  slug: string;
  image?: string;
  parentCategory?: string | null;
  productCount?: number;
  order?: number;
}

export interface CategoryNode extends CategoryItem {
  children: CategoryItem[];
}

// category র হালকা রং — home এর category grid এর মতো
export const CATEGORY_TINTS = [
  { tint: "#E3EADA", ink: "#2F6B3F" },
  { tint: "#F1E2DC", ink: "#9A3F1B" },
  { tint: "#F2E4D2", ink: "#A8561B" },
  { tint: "#F3EBC8", ink: "#7A6400" },
  { tint: "#E8EAEC", ink: "#4A5B6C" },
  { tint: "#F0E7D4", ink: "#7A5A1E" },
  { tint: "#E3E9EE", ink: "#2E5873" },
  { tint: "#E9E4F2", ink: "#5A4694" },
  { tint: "#EFE4E6", ink: "#7C3B4C" },
  { tint: "#F4EEDC", ink: "#8A6B2F" },
];

/** সব active category → parent আর তার sub-category (dashboard এর order অনুযায়ী) */
export const buildCategoryTree = (list: CategoryItem[]): CategoryNode[] => {
  const ids = new Set(list.map((c) => String(c._id)));
  const parentOf = (c: CategoryItem) => (c.parentCategory ? String(c.parentCategory) : "");
  const roots = list.filter((c) => !parentOf(c) || !ids.has(parentOf(c)));
  return roots.map((root) => ({
    ...root,
    children: list.filter((c) => parentOf(c) === String(root._id)),
  }));
};
