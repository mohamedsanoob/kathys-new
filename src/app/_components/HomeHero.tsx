import Image from "next/image";
import Link from "next/link";
import greenKurta from "../../../public/home/green-kurta-wide.jpg";

// Home hero: full-width in-store photograph with the statement, product
// range and the two main routes (categories, stores) laid over its lower
// edge on a dark fade, so the face at the top of the frame stays clear.
export default function HomeHero() {
  return (
    <section className="pb-14 md:pb-20">
      <div className="relative w-full min-h-[600px] aspect-[3/4] sm:aspect-[16/10] lg:aspect-auto lg:h-[min(86vh,820px)] overflow-hidden bg-walnut-deep">
        <Image
          src={greenKurta}
          alt="Woman in a bottle-green kurta with a gold sequin yoke, standing in front of rails of kurtis at Kathy's Clothing Store"
          fill
          priority
          placeholder="blur"
          sizes="100vw"
          className="hero-rise object-cover object-[48%_22%]"
        />
        {/* Fade for legibility — strongest at the bottom where the text sits */}
        <div
          aria-hidden
          className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/35 via-45% to-transparent to-75%"
        />

        <div className="absolute inset-x-0 bottom-0">
          <div className="max-w-[1290px] mx-auto px-4 sm:px-6 lg:px-8 pb-8 md:pb-14 grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-12 items-end">
            <h1 className="lg:col-span-7 text-white font-light tracking-[-0.01em] leading-[1.08] text-[2.25rem] sm:text-5xl xl:text-[3.75rem] max-w-[16ch] [text-shadow:0_1px_24px_rgba(0,0,0,0.25)]">
              Ethnic and casual wear from Alappuzha and Kochi
            </h1>
            <div className="lg:col-span-5">
              <p className="text-white/85 text-[15px] md:text-lg leading-relaxed max-w-[34rem]">
                Kurtis, salwar sets, sarees, block-printed fabrics, nightwear,
                baby frocks and home linen. Order online for delivery across
                India, or visit either of our stores.
              </p>
              <div className="mt-6 md:mt-7 flex flex-wrap gap-3">
                <Link
                  href="#categories"
                  className="inline-flex items-center justify-center h-12 px-7 rounded-full bg-white text-ink text-[15px] tracking-wide hover:bg-[#f4ece2] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                >
                  Shop by category
                </Link>
                <Link
                  href="#stores"
                  className="inline-flex items-center justify-center h-12 px-7 rounded-full border border-white/60 text-white text-[15px] tracking-wide hover:border-white hover:bg-white/10 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                >
                  Visit a store
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
