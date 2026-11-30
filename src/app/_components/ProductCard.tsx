"use client";

import Image from "next/image";
import Link from "next/link";
import { titleCase, formatINR } from "@/lib/format";

// Minimal shape shared by the home collections, category grid and related
// products — each passes its own Product type.
export interface ProductCardData {
  id: string;
  productName: string;
  images?: string[];
  productPrice?: number;
  productDiscountedPrice?: number;
  quantity?: number;
  variants?: unknown[];
  variantDetails?: { inventory: number }[];
}

export const isProductOutOfStock = (p: ProductCardData): boolean => {
  const hasVariants = (p.variants?.length ?? 0) > 0;
  if (hasVariants) {
    if (!p.variantDetails || p.variantDetails.length === 0) return true;
    return p.variantDetails.every((v) => v.inventory <= 0);
  }
  return (p.quantity ?? 0) <= 0;
};

interface ProductCardProps {
  product: ProductCardData;
  priority?: boolean;
  sizes?: string;
  onNavigate?: () => void;
}

export default function ProductCard({
  product,
  priority = false,
  sizes = "(max-width: 768px) 50vw, (max-width: 1024px) 33vw, 300px",
  onNavigate,
}: ProductCardProps) {
  const outOfStock = isProductOutOfStock(product);
  const name = titleCase(product.productName);
  const price = product.productPrice;
  const sale = product.productDiscountedPrice;
  const onSale = !!price && sale !== undefined && sale !== null && sale < price;

  const body = (
    <>
      <div className="relative aspect-[3/4] overflow-hidden bg-stone-100">
        {product.images?.[0] ? (
          <Image
            src={product.images[0]}
            alt={name}
            fill
            sizes={sizes}
            priority={priority}
            quality={60}
            className={`object-cover transition-transform duration-500 ease-out ${
              outOfStock ? "opacity-60" : "group-hover:scale-[1.03]"
            }`}
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center text-sm text-mist">
            No photo yet
          </div>
        )}
        {outOfStock && (
          <span className="absolute top-2 left-2 bg-white px-2 py-1 text-xs text-ink">
            Sold out
          </span>
        )}
      </div>
      <p
        className={`mt-3 text-[15px] leading-snug line-clamp-2 ${
          outOfStock ? "text-mist" : "text-ink"
        }`}
      >
        {name}
      </p>
      <div className="mt-1 flex items-baseline gap-2 text-[15px]">
        {onSale ? (
          <>
            <span className={outOfStock ? "text-mist" : "text-rani font-medium"}>
              {formatINR(sale)}
            </span>
            <span className="text-[13px] text-mist line-through">
              {formatINR(price)}
            </span>
          </>
        ) : (
          <span className={outOfStock ? "text-mist" : "text-ink font-medium"}>
            {formatINR(price ?? sale)}
          </span>
        )}
      </div>
    </>
  );

  // Sold-out items stay visible but aren't clickable (matches previous behaviour).
  if (outOfStock) {
    return (
      <div className="block cursor-not-allowed" aria-disabled="true">
        {body}
      </div>
    );
  }

  return (
    <Link
      href={`/product/${product.id}`}
      prefetch={false}
      onClick={onNavigate}
      className="group block focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink"
    >
      {body}
    </Link>
  );
}
