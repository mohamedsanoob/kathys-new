"use client";

import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import ProductRail from "./ProductRail";
import Link from "next/link";
import { getCollectionsWithProducts } from "@/actions/actions";
import AdBanner from "./AdBanner";
import CategoryCouponPromo from "./CategoryCouponPromo";
import { clearCategoryScrollRestore } from "@/lib/categoryScrollRestore";
import { titleCase, cleanCopy } from "@/lib/format";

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
        ?.filter((category) => !category?.isSubcategory && category.products?.length > 0)
        .map((category, index) => (
          <section key={category.id} className="mb-16 md:mb-24">
            <CategoryCouponPromo
              categoryId={category.id}
              variant="banner"
              className="mb-4"
            />
            <header className="pt-10 md:pt-14 mb-7 md:mb-9 border-t border-ink/10">
              <div className="flex items-baseline justify-between gap-6">
                <h2 className="text-ink font-light text-[1.75rem] md:text-4xl leading-tight">
                  {titleCase(category.categoryName)}
                </h2>
                <Link
                  href={`/category/${category.id}`}
                  className="shrink-0 text-[15px] text-ink underline underline-offset-[6px] decoration-ink/30 hover:decoration-ink focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink"
                  prefetch={false}
                  onClick={() => clearCategoryScrollRestore()}
                  aria-label={`See all ${titleCase(category.categoryName)}`}
                >
                  See all
                </Link>
              </div>
              {category?.description && cleanCopy(category.description) && (
                <p className="mt-2 max-w-[40rem] text-mist text-[15px] leading-relaxed line-clamp-2">
                  {cleanCopy(category.description)}
                </p>
              )}
            </header>

            {/* Order comes from the server: in-stock first, then admin position. */}
            <ProductRail
              products={category.products || []}
              label={titleCase(category.categoryName)}
              priorityCount={index === 0 ? 2 : 0}
            />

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
