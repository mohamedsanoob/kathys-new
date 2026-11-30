"use client";
import ProductCard from "@/app/_components/ProductCard";

import { useEffect, useState } from "react";
import { getRelatedProducts } from "@/actions/actions";
import { Product } from "@/types/product";

const RelatedProducts = ({
  categories,
  initialProducts,
}: {
  categories?: string[];
  initialProducts?: Product[];
}) => {
  const hasInitial = !!initialProducts;
  const [relatedProducts, setRelatedProducts] = useState<Product[]>(initialProducts ?? []);
  const [loading, setLoading] = useState(!hasInitial);

  useEffect(() => {
    if (hasInitial) return; // server already pre-fetched these
    if (!categories?.length) {
      setLoading(false);
      return;
    }
    let active = true;
    const fetchRelatedProducts = async () => {
      try {
        setLoading(true);
        const data = await getRelatedProducts(categories);
        if (active) setRelatedProducts(data.slice(0, 4));
      } catch (error) {
        console.error("Error fetching related products:", error);
      } finally {
        if (active) setLoading(false);
      }
    };
    fetchRelatedProducts();
    return () => {
      active = false;
    };
  }, [categories, hasInitial]);

  if (!loading && relatedProducts.length === 0) return null;

  return (
    <section className="px-4 sm:px-6 lg:px-8 pb-16" aria-labelledby="related-heading">
      <h2
        id="related-heading"
        className="pt-10 md:pt-14 mb-7 md:mb-9 border-t border-ink/10 text-ink font-light text-[1.75rem] md:text-4xl leading-tight"
      >
        You may also like
      </h2>
      {loading ? (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-x-3 gap-y-8 sm:gap-x-5 animate-pulse" aria-hidden>
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="aspect-[3/4] rounded-2xl bg-stone-100" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-x-3 gap-y-8 sm:gap-x-5">
          {relatedProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </section>
  );
};

export default RelatedProducts;
