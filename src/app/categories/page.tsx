import type { Metadata } from "next";
import AdBanner from "../_components/AdBanner";
import CategoryGrid, { type CategoryGridItem } from "../_components/CategoryGrid";
import { getAllCategoriesServer } from "@/lib/queries";

// Rendered on the server (cached 5 min in getAllCategoriesServer); loading.tsx
// shows the skeleton meanwhile. Dynamic so the build doesn't need Firebase creds.
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Shop by category",
  description:
    "Browse kurtis, salwar sets, sarees, fabrics, nightwear, kidswear, dupattas and bedsheets from Kathy's Clothing Store, Alappuzha and Kochi.",
  alternates: { canonical: "/categories" },
  openGraph: {
    title: "Shop by category | Kathy's Clothing Store",
    url: "/categories",
    images: ["/home/green-kurta-wide.jpg"],
  },
};

export default async function CategoriesPage() {
  let categories: CategoryGridItem[] = [];
  let failed = false;
  try {
    // Plain fields only — raw docs hold Firestore Timestamps, which can't be
    // passed to a Client Component.
    categories = (await getAllCategoriesServer()).map((c) => ({
      id: c.id,
      categoryName: c.categoryName,
      images: c.images,
      isSubcategory: c.isSubcategory,
    }));
  } catch (error) {
    console.error("Categories SSR failed:", error);
    failed = true;
  }

  return (
    <div className="max-w-[1290px] mx-auto px-4 sm:px-6 lg:px-8 pt-8 md:pt-14 pb-16">
      <h1 className="text-ink font-light text-[2rem] md:text-[2.75rem] leading-tight">
        Shop by category
      </h1>
      <p className="mt-2 mb-8 md:mb-10 text-mist">
        Kurtis, sarees, nighties, fabrics and kidswear from our Kerala stores.
      </p>

      {failed ? (
        <p className="py-16 text-center text-mist">
          Categories couldn&apos;t load. Check your connection and refresh the
          page.
        </p>
      ) : (
        <CategoryGrid categories={categories} mobileColumns={2} />
      )}

      <div className="mt-16">
        <AdBanner
          dataAdFormat="auto"
          dataFullWidthResponsive={true}
          dataAdSlot="8608034205"
        />
      </div>
    </div>
  );
}
