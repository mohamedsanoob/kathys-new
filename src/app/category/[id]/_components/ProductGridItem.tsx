"use client";
import { Product } from "@/types/product";
import { useParams, useSearchParams } from "next/navigation";
import ProductCard from "@/app/_components/ProductCard";
import {
  categoryDataCacheKey,
  markCategoryScrollRestore,
} from "@/lib/categoryScrollRestore";

const ProductGridItem = ({
  product,
  priority = false,
}: {
  product: Product;
  priority?: boolean;
}) => {
  const { id: categoryId } = useParams<{ id: string }>();
  const searchParams = useSearchParams();

  return (
    <ProductCard
      product={product}
      priority={priority}
      onNavigate={() => {
        // Remember scroll so Back returns to the same spot in the grid.
        if (categoryId) {
          markCategoryScrollRestore(categoryDataCacheKey(categoryId, searchParams));
        }
      }}
    />
  );
};

export default ProductGridItem;
