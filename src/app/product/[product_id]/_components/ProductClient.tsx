"use client";

import { ReactNode } from "react";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { titleCase } from "@/lib/format";
import { useRouter } from "next/navigation";
import { Product } from "@/types/product";
import ProductImage from "./ProductImage";
import ProductDetails from "./ProductDetails";
import ProductDescription from "./ProductDescription";
import AdBanner from "@/app/_components/AdBanner";

// Interactive shell for the product page. Product data is server-fetched for
// first paint; related products stream in via children (Suspense) so they
// don't block landing.
export default function ProductClient({
  product,
  children,
}: {
  product: Product;
  children?: ReactNode;
}) {
  const router = useRouter();

  return (
    <div className="max-w-[1290px] mx-auto pb-24 md:pb-0">
      <nav
        aria-label="Breadcrumb"
        className="px-4 sm:px-6 lg:px-8 pt-5 md:pt-8 pb-5 md:pb-8 flex items-center gap-2 text-sm text-mist min-w-0"
      >
        <button
          onClick={() => router.back()}
          className="inline-flex items-center gap-1 hover:text-ink transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
        >
          <ChevronLeft className="h-4 w-4" aria-hidden />
          Back
        </button>
        <span aria-hidden className="text-ink/20">/</span>
        <Link href="/" className="hover:text-ink transition-colors">
          Home
        </Link>
        <span aria-hidden className="text-ink/20">/</span>
        <span className="truncate text-ink" aria-current="page">
          {titleCase(product.productName)}
        </span>
      </nav>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-8 lg:gap-14 md:px-6 lg:px-8">
        <div className="md:col-span-7">
          <ProductImage images={product?.images} name={titleCase(product.productName)} />
        </div>
        <div className="md:col-span-5 px-4 md:px-0">
          <div className="md:sticky md:top-6">
            <ProductDetails product={product} />
            <ProductDescription
              description={product.description}
              variants={product?.variants || []}
            />
          </div>
        </div>
      </div>

      <div className="w-full min-h-[90px] flex justify-center items-center my-14">
        <AdBanner
          dataAdFormat="auto"
          dataFullWidthResponsive={true}
          dataAdSlot="8608034205"
        />
      </div>
      {children}
    </div>
  );
}
