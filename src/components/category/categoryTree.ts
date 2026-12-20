"use client";

import { useMemo } from "react";
import { useGetCategoriesQuery } from "@/redux/api/categoryApi";
import { buildCategoryTree, type CategoryItem } from "./categoryUtils";

export { CATEGORY_TINTS } from "./categoryUtils";

export const useCategoryTree = () => {
  const { data, isLoading } = useGetCategoriesQuery({ status: "active", limit: 200 });
  const list: CategoryItem[] = useMemo(() => data?.data || [], [data]);
  const tree = useMemo(() => buildCategoryTree(list), [list]);
  return { list, tree, isLoading };
};
