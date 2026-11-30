"use client";

import Link from "next/link";
import Image from "next/image";
import { useParams, useRouter } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import { titleCase } from "@/lib/format";
import FilterSection from "./FilterSection";
import ProductsSection from "./ProductsSection";
import CategoryCouponPromo from "@/app/_components/CategoryCouponPromo";
import {
  CategoryProvider,
  CategoryInitialData,
  useCategoryContext,
} from "@/context/CategoryContext";

export interface CategoryFacets {
  colors: { color: { name: string; hex: string }; count: number }[];
  sizes: { size: string; count: number }[];
  price: { minPrice: number | null; maxPrice: number | null };
}

export interface CategoryClientData extends CategoryInitialData {
  facets: CategoryFacets;
}

// Rendered INSIDE CategoryProvider so it can consume the context.
function CategoryContent({ facets }: { facets?: CategoryFacets }) {
  const router = useRouter();
  const { loading, error, currentCategory, subCategoriesDetails } = useCategoryContext();

  if (loading) {
    return (
      <div className="flex justify-center items-center h-[100vh]">
        <div className="h-10 w-10 rounded-full border-4 border-gray-200 border-t-ink animate-spin" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex justify-center items-center h-[100vh]">
        <p className="text-mist">Products couldn&apos;t load. Refresh the page to try again.</p>
      </div>
    );
  }

  if (!currentCategory) {
    return (
      <div className="flex justify-center items-center h-[100vh]">
        <div className="text-center">
          <p className="text-ink text-xl font-light">This category isn&apos;t available</p>
          <Link href="/categories" className="mt-3 inline-block text-[15px] underline underline-offset-4">
            See all categories
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col max-w-[1290px] w-full mx-auto px-4 sm:px-6 lg:px-8 pt-5 md:pt-10">
      <button
        onClick={() => router.back()}
        className="self-start inline-flex items-center gap-1.5 text-sm text-mist hover:text-ink transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
      >
        <ChevronLeft className="h-4 w-4" aria-hidden />
        Back
      </button>
      <h1 className="mt-3 mb-6 md:mb-8 text-ink font-light text-[2rem] md:text-[2.75rem] leading-tight">
        {titleCase(currentCategory.categoryName || currentCategory.name || "")}
      </h1>

      <div className="mb-6">
        <CategoryCouponPromo categoryId={currentCategory.id} variant="banner" />
      </div>

      {/* Subcategories Scrollable Section */}
      {subCategoriesDetails.length > 0 && (
        <nav aria-label="Subcategories" className="mb-8 -mx-4 px-4 sm:mx-0 sm:px-0 overflow-x-auto touch-pan-x">
          <ul className="flex gap-3 md:gap-5 w-max pb-2">
            {subCategoriesDetails.map((subCategory: any) => (
              <li key={subCategory.id} className="relative w-[112px] md:w-[148px] shrink-0">
                <CategoryCouponPromo categoryId={subCategory.id} variant="badge" />
                <Link
                  href={`/category/${subCategory.id}`}
                  className="group block focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink"
                >
                  <div className="relative aspect-[3/4] overflow-hidden rounded-md bg-stone-100">
                    {subCategory.images?.[0] && (
                      <Image
                        src={subCategory.images[0]}
                        alt=""
                        fill
                        className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                        sizes="(max-width: 768px) 112px, 148px"
                        quality={60}
                      />
                    )}
                  </div>
                  <span className="mt-2 block text-sm leading-snug text-ink line-clamp-2 group-hover:underline underline-offset-4 decoration-ink/40">
                    {titleCase(subCategory.categoryName || "")}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}

      <div className="flex flex-col md:flex-row md:gap-10">
        <FilterSection categoryName={currentCategory?.id} initialFacets={facets} />
        <ProductsSection />
      </div>
    </div>
  );
}

export default function CategoryClient({
  initialData,
}: {
  initialData?: CategoryClientData;
}) {
  const { id } = useParams<{ id: string }>();

  if (!initialData) {
    return (
      <CategoryProvider key={id || "live"}>
        <CategoryContent />
      </CategoryProvider>
    );
  }

  const { facets, ...categoryInitial } = initialData;
  return (
    <CategoryProvider key={id || "seeded"} initialData={categoryInitial}>
      <CategoryContent facets={facets} />
    </CategoryProvider>
  );
}
