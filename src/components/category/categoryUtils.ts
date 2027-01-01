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
