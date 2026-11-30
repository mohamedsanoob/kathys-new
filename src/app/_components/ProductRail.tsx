"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import ProductCard, { type ProductCardData } from "./ProductCard";

// Horizontal, scroll-snapping row of product cards. Swipe on touch; on
// desktop, arrow buttons page through four at a time. Buttons hide when
// everything already fits.
export default function ProductRail({
  products,
  label,
  priorityCount = 0,
}: {
  products: ProductCardData[];
  label: string;
  priorityCount?: number;
}) {
  const trackRef = useRef<HTMLUListElement>(null);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(false);

  const update = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    setCanPrev(el.scrollLeft > 4);
    setCanNext(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  }, []);

  useEffect(() => {
    update();
    const el = trackRef.current;
    if (!el) return;
    el.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      el.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [update, products.length]);

  const page = (dir: 1 | -1) => {
    const el = trackRef.current;
    if (!el) return;
    el.scrollBy({ left: dir * el.clientWidth, behavior: "smooth" });
  };

  const arrowClass =
    "hidden md:flex h-10 w-10 items-center justify-center rounded-full border border-ink/15 text-ink transition-colors hover:border-ink disabled:opacity-30 disabled:hover:border-ink/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink";

  return (
    <div>
      <ul
        ref={trackRef}
        aria-label={label}
        className="flex gap-3 sm:gap-5 overflow-x-auto snap-x snap-mandatory scroll-smooth -mx-4 px-4 scroll-px-4 sm:mx-0 sm:px-0 sm:scroll-px-0 pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {products.map((product, i) => (
          <li
            key={product.id}
            className="snap-start shrink-0 w-[44%] sm:w-[31%] md:w-[calc((100%-3*1.25rem)/4)]"
          >
            <ProductCard
              product={product}
              priority={i < priorityCount}
              sizes="(max-width: 640px) 44vw, (max-width: 768px) 31vw, 300px"
            />
          </li>
        ))}
      </ul>

      {(canPrev || canNext) && (
        <div className="mt-6 hidden md:flex justify-end gap-2">
          <button
            type="button"
            onClick={() => page(-1)}
            disabled={!canPrev}
            aria-label={`Previous ${label}`}
            className={arrowClass}
          >
            <ChevronLeft className="h-5 w-5" strokeWidth={1.5} />
          </button>
          <button
            type="button"
            onClick={() => page(1)}
            disabled={!canNext}
            aria-label={`More ${label}`}
            className={arrowClass}
          >
            <ChevronRight className="h-5 w-5" strokeWidth={1.5} />
          </button>
        </div>
      )}
    </div>
  );
}
