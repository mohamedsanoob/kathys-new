import { Suspense } from "react";
import Link from "next/link";
import { CONTACT, SITE_NAME, SITE_URL, SOCIALS, STORES } from "@/lib/site";
import Collections from "./_components/Collections";
import Footer from "./_components/Footer";
import HomeHero from "./_components/HomeHero";
import HomeStory from "./_components/HomeStory";
import CategoryGrid, { type CategoryGridItem } from "./_components/CategoryGrid";
import {
  getAllCategoriesServer,
  getCollectionsWithProductsServer,
} from "@/lib/queries";

// Keep dynamic so build doesn't need Firebase creds. Home data is cached via
// Next `unstable_cache` (5 min) inside getCollectionsWithProductsServer.
export const dynamic = "force-dynamic";

function CollectionsSkeleton() {
  return (
    <div className="max-w-[1290px] mx-auto px-4 py-8 space-y-16 animate-pulse">
      {Array.from({ length: 2 }).map((_, i) => (
        <div key={i}>
          <div className="h-7 w-48 bg-gray-200 rounded mb-8" />
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 sm:gap-6 md:gap-8">
            {Array.from({ length: 4 }).map((__, j) => (
              <div key={j} className="space-y-3">
                <div className="aspect-square bg-gray-200 rounded" />
                <div className="h-4 w-3/4 bg-gray-200 rounded" />
                <div className="h-4 w-1/3 bg-gray-200 rounded" />
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

function CategoriesSkeleton() {
  return (
    <section className="max-w-[1290px] mx-auto px-4 sm:px-6 lg:px-8 pb-16 animate-pulse" aria-hidden>
      <div className="pt-10 md:pt-14 border-t border-ink/10 mb-8">
        <div className="h-8 w-56 bg-stone-200" />
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-x-3 gap-y-7 sm:gap-x-5 sm:gap-y-9">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i}>
            <div className="aspect-[3/4] rounded-2xl bg-stone-100" />
            <div className="mt-3 h-4 w-2/3 bg-stone-100" />
          </div>
        ))}
      </div>
    </section>
  );
}

// Category tiles at the top of home so shoppers can jump straight into a
// category without going through /categories. Cached 5 min (same key as
// the /categories client fetch).
async function HomeCategories() {
  let categories: CategoryGridItem[] = [];
  try {
    // Pick only plain fields — raw docs contain Firestore Timestamps, which
    // can't be serialized into a Client Component.
    categories = (await getAllCategoriesServer()).map((c) => ({
      id: c.id,
      categoryName: c.categoryName,
      images: c.images,
      isSubcategory: c.isSubcategory,
    }));
  } catch (error) {
    console.error("Home categories SSR failed:", error);
  }
  if (!categories.some((c) => !c.isSubcategory)) return null;

  return (
    <section
      id="categories"
      aria-labelledby="home-categories"
      className="scroll-mt-4 max-w-[1290px] mx-auto px-4 sm:px-6 lg:px-8 pb-16 md:pb-24"
    >
      <div className="flex items-end justify-between gap-4 mb-7 md:mb-9 pt-10 md:pt-14 border-t border-ink/10">
        <h2
          id="home-categories"
          className="text-ink font-light text-[1.75rem] md:text-4xl leading-tight"
        >
          Shop by category
        </h2>
        <Link
          href="/categories"
          className="shrink-0 text-[15px] text-ink underline underline-offset-[6px] decoration-ink/30 hover:decoration-ink"
        >
          See all
        </Link>
      </div>
      <CategoryGrid categories={categories} />
    </section>
  );
}

async function HomeCollections() {
  // `undefined` = SSR failed → client may retry.
  // `[]` = loaded successfully with no sections.
  let collections:
    | Awaited<ReturnType<typeof getCollectionsWithProductsServer>>
    | undefined = undefined;
  try {
    collections = await getCollectionsWithProductsServer();
  } catch (error) {
    console.error("Home collections SSR failed:", error);
  }

  return <Collections initialData={collections} />;
}

// Structured data so search engines can show both stores. Only published
// facts (see lib/site.ts) — no opening hours, since listings disagree.
const storesJsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": `${SITE_URL}/#org`,
      name: SITE_NAME,
      url: SITE_URL,
      logo: `${SITE_URL}/kathys-logo.webp`,
      email: CONTACT.email,
      sameAs: Object.values(SOCIALS),
    },
    ...STORES.map((store) => ({
      "@type": "ClothingStore",
      name: `${SITE_NAME}, ${store.city}`,
      parentOrganization: { "@id": `${SITE_URL}/#org` },
      url: SITE_URL,
      image: `${SITE_URL}/home/green-kurta-wide.jpg`,
      telephone: CONTACT.phones.map((p) => p.tel),
      email: CONTACT.email,
      hasMap: store.map,
      address: {
        "@type": "PostalAddress",
        streetAddress: store.street,
        addressLocality: store.city,
        addressRegion: "Kerala",
        postalCode: store.postalCode,
        addressCountry: "IN",
      },
    })),
  ],
};

export default function Home() {
  return (
    <div className="relative w-full overflow-x-hidden">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(storesJsonLd) }}
      />
      <HomeHero />
      <Suspense fallback={<CategoriesSkeleton />}>
        <HomeCategories />
      </Suspense>
      <Suspense fallback={<CollectionsSkeleton />}>
        <HomeCollections />
      </Suspense>
      <HomeStory />
      <Footer />
    </div>
  );
}
