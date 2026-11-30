import Image from "next/image";
import Link from "next/link";
import greenKurta from "../../../public/home/green-kurta-wide.jpg";

// Home hero: a two-column statement row with the two routes most shoppers
// want (categories or a store), then a full-width in-store photograph.
export default function HomeHero() {
  return (
    <section className="pb-14 md:pb-20">
      <div className="max-w-[1290px] mx-auto px-4 sm:px-6 lg:px-8 pt-8 md:pt-14 pb-8 md:pb-12 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-12 items-end">
        <h1 className="lg:col-span-7 text-ink font-light tracking-[-0.01em] leading-[1.08] text-[2.25rem] sm:text-5xl xl:text-[3.75rem] max-w-[16ch]">
          Ethnic and casual wear from Alappuzha and Kochi
        </h1>
        <div className="lg:col-span-5">
          <p className="text-mist text-base md:text-lg leading-relaxed max-w-[34rem]">
            Kurtis, salwar sets, sarees, block-printed fabrics, nightwear,
            baby frocks and home linen. Order online for delivery across
            India, or visit either of our stores.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link
              href="#categories"
              className="inline-flex items-center justify-center h-12 px-7 bg-ink text-white text-[15px] tracking-wide hover:bg-walnut transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
            >
              Shop by category
            </Link>
            <Link
              href="#stores"
              className="inline-flex items-center justify-center h-12 px-7 border border-ink/25 text-ink text-[15px] tracking-wide hover:border-ink transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
            >
              Visit a store
            </Link>
          </div>
        </div>
      </div>

      <div className="relative w-full aspect-[4/5] sm:aspect-[16/10] lg:aspect-auto lg:h-[min(78vh,760px)] overflow-hidden bg-stone-200">
        <Image
          src={greenKurta}
          alt="Woman in a bottle-green kurta with a gold sequin yoke, standing in front of rails of kurtis at Kathy's Clothing Store"
          fill
          priority
          placeholder="blur"
          sizes="100vw"
          className="hero-rise object-cover object-[48%_28%]"
        />
      </div>
    </section>
  );
}
