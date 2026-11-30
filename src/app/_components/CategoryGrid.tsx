"use client";

import Image from "next/image";
import Link from "next/link";
import CategoryCouponPromo from "./CategoryCouponPromo";
import { clearCategoryScrollRestore } from "@/lib/categoryScrollRestore";
import { titleCase } from "@/lib/format";

export interface CategoryGridItem {
  id: string;
  categoryName: string;
  images?: string[];
  isSubcategory?: boolean;
}

interface CategoryGridProps {
  categories: CategoryGridItem[];
  /** Number of leading images to load eagerly (above the fold). */
  priorityCount?: number;
  /** Tiles per row on phones: 3 (compact, home) or 2 (larger, /categories). */
  mobileColumns?: 2 | 3;
}

// Shared top-level category tiles, used by the home page and /categories.
export default function CategoryGrid({
  categories,
  priorityCount = 6,
  mobileColumns = 3,
}: CategoryGridProps) {
  const two = mobileColumns === 2;
  const topLevel = categories.filter((c) => !c?.isSubcategory);

  return (
    <ul
      className={`grid ${
        two ? "grid-cols-2 sm:grid-cols-3 gap-x-3 gap-y-6" : "grid-cols-3 gap-x-2.5 gap-y-5"
      } md:grid-cols-4 lg:grid-cols-6 sm:gap-x-5 sm:gap-y-9`}
    >
      {topLevel.map((category, i) => {
        const name = titleCase(category.categoryName);
        return (
          <li key={category.id} className="relative">
            {/* Kept outside the link: the badge is its own button (copies the code). */}
            <CategoryCouponPromo categoryId={category.id} variant="badge" />
            <Link
              href={`/category/${category.id}`}
              className="group block focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink"
              prefetch={true}
              onClick={() => clearCategoryScrollRestore()}
            >
              <div className="relative aspect-[3/4] overflow-hidden rounded-lg bg-stone-100">
                {category.images?.[0] ? (
                  <Image
                    src={category.images[0]}
                    alt=""
                    fill
                    className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                    sizes={two ? "(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 210px" : "(max-width: 768px) 33vw, (max-width: 1024px) 25vw, 210px"}
                    priority={i < priorityCount}
                    quality={60}
                  />
                ) : (
                  <div className="absolute inset-0 flex items-center justify-center px-4 text-center text-sm text-mist">
                    {name}
                  </div>
                )}
              </div>
              <h3 className={`mt-2 sm:mt-3 ${two ? "text-[15px]" : "text-[13px] sm:text-[15px]"} leading-snug text-ink group-hover:underline underline-offset-4 decoration-ink/40`}>
                {name}
              </h3>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
