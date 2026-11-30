"use client";

import { useEffect, useRef, useState, useMemo } from "react";
import Image from "next/image";
import { LayoutGrid, List, Loader2 } from "lucide-react";
import { useRouter, usePathname, useSearchParams } from "next/navigation";
import ProductListItem from "./ProductListItem";
import ProductGridItem from "./ProductGridItem";
import { useCategoryContext } from "@/context/CategoryContext";
import {
  categoryDataCacheKey,
  clearCategoryScrollRestore,
  shouldRestoreCategoryScroll,
} from "@/lib/categoryScrollRestore";

const ProductsSection: React.FC = () => {
  const {
    products,
    totalCount,
    currentCategory,
    loading,
    loadingMore,
    hasMore,
    loadMoreProducts,
    scrollPosition,
    setScrollPosition,
    scrollContainerRef,
  } = useCategoryContext();

  const [isGridView, setIsGridView] = useState(true);

  const loaderRef = useRef<HTMLDivElement>(null);
  const isRestoringRef = useRef(false);
  const hasRestoredRef = useRef(false);
  // Capture cached scroll once — never re-restore when user scroll updates state.
  const restoreTargetRef = useRef(scrollPosition || 0);

  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const sortBy = searchParams.get("sortBy") || "position";
  const categoryId = pathname.split("/").pop() || "";
  const filterKey = categoryDataCacheKey(categoryId, searchParams);

  // Only restore when returning from a product — not from home / categories.
  useEffect(() => {
    hasRestoredRef.current = false;
    isRestoringRef.current = false;
    const shouldRestore = shouldRestoreCategoryScroll(filterKey);
    restoreTargetRef.current = shouldRestore ? scrollPosition || 0 : 0;
    if (!shouldRestore) {
      clearCategoryScrollRestore();
      setScrollPosition(0);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only on route/filter key
  }, [pathname, filterKey]);

  // Restore once after data is ready (back from product page only).
  useEffect(() => {
    if (loading || hasRestoredRef.current) return;

    const target = restoreTargetRef.current;
    const container = scrollContainerRef.current;

    if (!container) {
      hasRestoredRef.current = true;
      return;
    }

    // Fresh entry from home/categories: always start at top.
    if (!target || target < 10) {
      container.scrollTop = 0;
      hasRestoredRef.current = true;
      clearCategoryScrollRestore();
      return;
    }

    let cancelled = false;
    let attempts = 0;
    const MAX_ATTEMPTS = 45;
    isRestoringRef.current = true;

    const finish = () => {
      if (cancelled) return;
      const maxScroll = Math.max(
        0,
        container.scrollHeight - container.clientHeight
      );
      container.scrollTop = Math.min(target, maxScroll);
      hasRestoredRef.current = true;
      clearCategoryScrollRestore();
      // Small delay so the save handler ignores restore-induced scroll events.
      requestAnimationFrame(() => {
        isRestoringRef.current = false;
      });
    };

    const tick = () => {
      if (cancelled) return;
      attempts += 1;
      const ready =
        container.scrollHeight - container.clientHeight >= target - 8;
      if (ready || attempts >= MAX_ATTEMPTS) {
        finish();
        return;
      }
      requestAnimationFrame(tick);
    };

    const t = window.setTimeout(tick, 50);
    return () => {
      cancelled = true;
      clearTimeout(t);
      isRestoringRef.current = false;
    };
  }, [loading, scrollContainerRef]);

  // Persist scroll for back-navigation — does not drive restore.
  useEffect(() => {
    if (loading) return;
    const container = scrollContainerRef.current;
    if (!container) return;

    let throttleTimeout: ReturnType<typeof setTimeout> | null = null;

    const handleScroll = () => {
      if (isRestoringRef.current || !hasRestoredRef.current) return;
      if (throttleTimeout != null) return;
      throttleTimeout = setTimeout(() => {
        throttleTimeout = null;
        if (isRestoringRef.current) return;
        const scrollPos = container.scrollTop;
        if (scrollPos > 10) setScrollPosition(scrollPos);
      }, 250);
    };

    container.addEventListener("scroll", handleScroll, { passive: true });
    return () => {
      container.removeEventListener("scroll", handleScroll);
      if (throttleTimeout) clearTimeout(throttleTimeout);
    };
  }, [loading, setScrollPosition, scrollContainerRef]);

  // Infinite scroll
  useEffect(() => {
    if (!hasMore || loading) return;
    const container = scrollContainerRef.current;
    const sentinel = loaderRef.current;
    if (!container || !sentinel) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (
          entries[0].isIntersecting &&
          !loadingMore &&
          !isRestoringRef.current
        ) {
          loadMoreProducts();
        }
      },
      {
        root: container,
        threshold: 0.1,
      }
    );

    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [loadMoreProducts, hasMore, loadingMore, loading, scrollContainerRef]);

  const handleSortChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newSortBy = e.target.value;
    const current = new URLSearchParams(Array.from(searchParams.entries()));

    if (newSortBy === "position") {
      current.delete("sortBy");
    } else {
      current.set("sortBy", newSortBy);
    }

    const search = current.toString();
    const query = search ? `?${search}` : "";

    setScrollPosition(0);
    restoreTargetRef.current = 0;
    hasRestoredRef.current = true;
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTop = 0;
    }

    router.push(`${pathname}${query}`);
  };

  const productList = useMemo(() => {
    if (isGridView) {
      return (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-3 gap-y-8 sm:gap-x-5 sm:gap-y-10">
          {products.map((p, i) => (
            <ProductGridItem key={p.id} product={p} priority={i < 4} />
          ))}
        </div>
      );
    }
    return (
      <div className="space-y-6">
        {products.map((p) => (
          <ProductListItem
            key={p.id}
            product={p}
            categoryName={currentCategory?.name}
          />
        ))}
      </div>
    );
  }, [isGridView, products, currentCategory?.name]);

  return (
    <div className="flex-1 min-w-0 w-full">
      {(currentCategory?.imageMobile || currentCategory?.imageDesktop) && (
        <div className="w-full relative aspect-[4/1] mb-4">
          <div className="md:hidden w-full h-full">
            {currentCategory?.imageMobile && (
              <Image
                src={currentCategory.imageMobile}
                alt="banner"
                fill
                className="object-cover"
              />
            )}
          </div>
          <div className="hidden md:block w-full h-full">
            {currentCategory?.imageDesktop && (
              <Image
                src={currentCategory.imageDesktop}
                alt="banner"
                fill
                className="object-cover"
              />
            )}
          </div>
        </div>
      )}

      <div className="flex justify-between items-center gap-4 mb-6 py-3 border-y border-ink/10">
        <div className="flex items-center gap-4">
          <div className="hidden md:flex items-center gap-1" role="group" aria-label="Layout">
            <button
              type="button"
              onClick={() => setIsGridView(true)}
              aria-pressed={isGridView}
              aria-label="Grid view"
              className={`p-1.5 transition-colors ${isGridView ? "text-ink" : "text-ink/35 hover:text-ink/70"}`}
            >
              <LayoutGrid className="w-[18px] h-[18px]" strokeWidth={1.5} />
            </button>
            <button
              type="button"
              onClick={() => setIsGridView(false)}
              aria-pressed={!isGridView}
              aria-label="List view"
              className={`p-1.5 transition-colors ${!isGridView ? "text-ink" : "text-ink/35 hover:text-ink/70"}`}
            >
              <List className="w-[18px] h-[18px]" strokeWidth={1.5} />
            </button>
          </div>
          <p className="text-sm text-mist">
            {totalCount?.toLocaleString("en-IN")} {totalCount === 1 ? "item" : "items"}
          </p>
        </div>
        <label className="flex items-center gap-2 text-sm text-mist">
          Sort
          <select
            value={sortBy}
            onChange={handleSortChange}
            className="bg-transparent py-1 pr-1 text-sm text-ink focus-visible:outline-2 focus-visible:outline-ink"
          >
            <option value="position">Featured</option>
            <option value="latest">Newest</option>
            <option value="price-low">Price: low to high</option>
            <option value="price-high">Price: high to low</option>
          </select>
        </label>
      </div>

      {products.length > 0 ? (
        productList
      ) : (
        <p className="py-16 text-center text-mist">
          Nothing matches these filters. Try a wider price range or clear a filter.
        </p>
      )}

      <div
        ref={loaderRef}
        className="mt-8 flex justify-center items-center h-20"
      >
        {loadingMore && (
          <Loader2 className="animate-spin h-12 w-12 text-ink" />
        )}
        {!loadingMore && !hasMore && products.length > 0 && (
          <p className="text-mist text-sm">You&apos;ve seen everything here</p>
        )}
      </div>
    </div>
  );
};

export default ProductsSection;
