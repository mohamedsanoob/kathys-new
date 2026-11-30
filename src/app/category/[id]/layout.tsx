import type { Metadata } from "next";
import { getCategoryByIdServer } from "@/lib/queries";
import { titleCase } from "@/lib/format";

// The category page itself is a client component, so its metadata lives here.
export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const category = await getCategoryByIdServer(id).catch(() => null);
  if (!category) return { title: "Category" };

  const name = titleCase(category.categoryName);
  const description = `Shop ${name} at Kathy's Clothing Store, Alappuzha and Kochi. New styles added daily, with delivery across India.`;
  const image = category.images?.[0];

  return {
    title: name,
    description,
    alternates: { canonical: `/category/${id}` },
    openGraph: {
      type: "website",
      title: name,
      description,
      url: `/category/${id}`,
      images: image ? [{ url: image, alt: name }] : undefined,
    },
  };
}

export default function CategoryLayout({ children }: { children: React.ReactNode }) {
  return children;
}
