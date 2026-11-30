"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { titleCase, formatINR, isOutOfStock } from "@/lib/format";

// Minimal shape shared by the home collections, category grid and related
// products — each passes its own Product type.
export interface ProductCardData {
  id: string;
  productName: string;
  images?: string[];
  productPrice?: number;
  productDiscountedPrice?: number;
  quantity?: number;
  variants?: Array<{
    optionName?: string;
    optionValue?: Array<string | { name: string; hex?: string }>;
  }>;
  variantDetails?: { inventory: number }[];
}

export const isProductOutOfStock = (p: ProductCardData) => isOutOfStock(p);

const MAX_HOVER_IMAGES = 4;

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
  const outOfStock = isOutOfStock(product);
  const name = titleCase(product.productName);
  const price = product.productPrice;
  const sale = product.productDiscountedPrice;
  const onSale = !!price && sale !== undefined && sale !== null && sale < price;
  const off = onSale ? Math.round(((price! - sale!) / price!) * 100) : 0;

  const images = (product.images || []).filter(Boolean).slice(0, MAX_HOVER_IMAGES);
  const multi = images.length > 1 && !outOfStock;

  // Extra photos mount only after the first hover so listings stay light.
  const [armed, setArmed] = useState(false);
  const [active, setActive] = useState(0);

  // First option group (size / length / colour) for the hover panel.
  const option = product.variants?.find((v) => v.optionValue?.length);
  const optionValues = (option?.optionValue || [])
    .map((v) => (typeof v === "string" ? v : v.name))
    .filter(Boolean);
  const shownOptions = optionValues.slice(0, 6);
  const moreOptions = optionValues.length - shownOptions.length;

  // Desktop scrubbing: pointer position across the card picks the photo.
  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!multi || e.pointerType !== "mouse") return;
    if (!armed) setArmed(true);
    const { left, width } = e.currentTarget.getBoundingClientRect();
    const idx = Math.min(
      images.length - 1,
      Math.max(0, Math.floor(((e.clientX - left) / width) * images.length))
    );
    if (idx !== active) setActive(idx);
  };

  const media = (
    <div
      className="relative aspect-[3/4] overflow-hidden rounded-2xl bg-stone-100"
      onPointerEnter={(e) => multi && e.pointerType === "mouse" && setArmed(true)}
      onPointerMove={handleMove}
      onPointerLeave={() => setActive(0)}
    >
      {images.length > 0 ? (
        <div
          className="flex h-full transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
          style={{ transform: `translateX(-${active * 100}%)` }}
        >
          {images.map((src, i) =>
            i === 0 || armed ? (
              <div key={src + i} className="relative h-full w-full shrink-0">
                <Image
                  src={src}
                  alt={i === 0 ? name : ""}
                  fill
                  sizes={sizes}
                  priority={priority && i === 0}
                  quality={60}
                  className={`object-cover ${
                    outOfStock
                      ? "opacity-60"
                      : !multi
                      ? "transition-transform duration-700 ease-out group-hover:scale-[1.04] motion-reduce:transition-none"
                      : ""
                  }`}
                />
              </div>
            ) : (
              <div key={src + i} className="h-full w-full shrink-0" aria-hidden />
            )
          )}
        </div>
      ) : (
        <div className="absolute inset-0 flex items-center justify-center text-sm text-mist">
          No photo yet
        </div>
      )}

      {/* Tags */}
      <div className="absolute top-2.5 left-2.5 flex gap-1.5">
        {outOfStock ? (
          <span className="rounded-full bg-white/95 px-2.5 py-1 text-xs text-ink">Sold out</span>
        ) : off >= 5 ? (
          <span className="rounded-full bg-rani px-2.5 py-1 text-xs text-white">{off}% off</span>
        ) : null}
      </div>

      {/* Photo position dots (appear on hover) */}
      {multi && (
        <div
          aria-hidden
          className="pointer-events-none absolute top-3 right-3 flex gap-1 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        >
          {images.map((_, i) => (
            <span
              key={i}
              className={`h-1.5 rounded-full transition-all duration-300 ${
                i === active ? "w-4 bg-white" : "w-1.5 bg-white/60"
              }`}
            />
          ))}
        </div>
      )}

      {/* Hover details panel (pointer devices only; Tailwind v4 hover = @media(hover:hover)) */}
      {!outOfStock && (
        <div className="pointer-events-none absolute inset-x-2 bottom-2 translate-y-3 rounded-xl bg-white/95 px-3 py-2.5 opacity-0 shadow-[0_6px_24px_-8px_rgba(29,27,26,0.35)] backdrop-blur-sm transition-all duration-300 ease-out group-hover:translate-y-0 group-hover:opacity-100 motion-reduce:transition-none">
          {shownOptions.length > 0 ? (
            <>
              <p className="text-[11px] text-mist">
                {option?.optionName ? `${option.optionName} available` : "Available"}
              </p>
              <div className="mt-1.5 flex flex-wrap gap-1">
                {shownOptions.map((v) => (
                  <span
                    key={v}
                    className="rounded-full border border-ink/15 px-2 py-0.5 text-[11px] leading-4 text-ink"
                  >
                    {v}
                  </span>
                ))}
                {moreOptions > 0 && (
                  <span className="px-1 py-0.5 text-[11px] leading-4 text-mist">+{moreOptions}</span>
                )}
              </div>
            </>
          ) : null}
          <p className={`text-[13px] text-ink ${shownOptions.length ? "mt-2" : ""}`}>
            View details
          </p>
        </div>
      )}
    </div>
  );

  const info = (
    <>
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
            <span className="text-[13px] text-mist line-through">{formatINR(price)}</span>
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
        {media}
        {info}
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
      {media}
      {info}
    </Link>
  );
}
