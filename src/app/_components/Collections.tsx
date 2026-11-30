"use client";

import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import ProductCard from "./ProductCard";
import Link from "next/link";
import { getCollectionsWithProducts } from "@/actions/actions";
import AdBanner from "./AdBanner";
import CategoryCouponPromo from "./CategoryCouponPromo";
import { clearCategoryScrollRestore } from "@/lib/categoryScrollRestore";
import { titleCase } from "@/lib/format";

interface VariantCombination {
  value: string;
  name: string;
  originalValue?: string;
}

interface VariantDetail {
  combination: VariantCombination[];
  price: number;
  inventory: number;
  sku: string;
  discountedPrice: number;
}

interface ProductVariant {
  optionName: string;
  optionValue: string[];
}

interface Product {
  id: string;
  unitQuantity: number;
  productCategory: string;
  variants: ProductVariant[];
  productPrice: number;
  productName: string;
  description: string;
  quantity: number;
  active: boolean;
  productDiscountedPrice: number;
  variantDetails: VariantDetail[];
  productUnit: string;
  images: string[];
  taxRate: number;
  categories: string[];
  shippingCost: number;
  skuId: string;
  position?: number;
  createdDate?: unknown;
  updatedDate?: unknown;
}

interface Category {
  id: string;
  categoryName: string;
  description?: string;
  isSubcategory?: boolean;
  products: Product[];
}

const Collections = ({
  initialData,
}: {
  /** `undefined` = SSR failed / not provided → client fetch. Array = use as-is. */
  initialData?: Category[];
}) => {
  const [categoriesWithProducts, setCategoriesWithProducts] = useState<
    Category[]
  >(() => (Array.isArray(initialData) ? initialData : []));
  const [loading, setLoading] = useState<boolean>(initialData === undefined);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (initialData !== undefined) {
      setCategoriesWithProducts(initialData);
      setLoading(false);
      setError(null);
      return;
    }

    let cancelled = false;
    const fetchData = async () => {
      try {
        setLoading(true);
        const data = await getCollectionsWithProducts();
        if (!cancelled) setCategoriesWithProducts(data as Category[]);
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error ? err.message : "Failed to fetch collections"
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    fetchData();
    return () => {
      cancelled = true;
    };
  }, [initialData]);

  if (loading) {
    return (
      <div className="flex justify-center items-center py-24">
        <Loader2 className="animate-spin rounded-full h-10 w-10 text-ink" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-[1290px] mx-auto px-4 py-8 text-center text-red-500">
        Error: {error}
      </div>
    );
  }

  return (
    <div className="max-w-[1290px] mx-auto px-4 sm:px-6 lg:px-8">
      {categoriesWithProducts
        ?.filter((category) => !category?.isSubcategory)
        .map((category, index) => (
          <section key={category.id} className="mb-16 md:mb-24">
            <CategoryCouponPromo
              categoryId={category.id}
              variant="banner"
              className="mb-4"
            />
            <div className="flex items-end justify-between gap-4 pt-10 md:pt-14 mb-7 md:mb-9 border-t border-ink/10">
              <div className="max-w-2xl">
                <h2 className="text-ink font-light text-[1.75rem] md:text-4xl leading-tight">
                  {titleCase(category.categoryName)}
                </h2>
                {category?.description && (
                  <div
                    className="mt-2 text-mist text-[15px] leading-relaxed"
                    dangerouslySetInnerHTML={{ __html: category.description }}
                  />
                )}
              </div>
              {category.products?.length > 3 && (
                <Link
                  href={`/category/${category.id}`}
                  className="shrink-0 text-[15px] text-ink underline underline-offset-[6px] decoration-ink/30 hover:decoration-ink"
                  prefetch={false}
                  onClick={() => clearCategoryScrollRestore()}
                >
                  See all
                </Link>
              )}
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-x-3 gap-y-8 sm:gap-x-5">
              {[...(category.products || [])]
                .sort((a, b) => (a.position ?? 0) - (b.position ?? 0))
                .map((product, productIndex) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    priority={index === 0 && productIndex < 2}
                  />
                ))}
            </div>

            {(index + 1) % 3 === 0 && (
              <div className="w-full min-h-[90px] flex justify-center items-center my-16">
                <AdBanner
                  dataAdFormat="auto"
                  dataFullWidthResponsive={true}
                  dataAdSlot="7193104083"
                />
              </div>
            )}
          </section>
        ))}
    </div>
  );
};

export default Collections;
