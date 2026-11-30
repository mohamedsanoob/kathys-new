import Image from "next/image";
import Link from "next/link";
import blackKurtaFull from "../../../public/home/black-kurta-full.jpg";
import pinkKurta from "../../../public/home/pink-kurta.jpg";

// "Two stores" section — replaces the old stock-photo + placeholder-review block.
export default function HomeStory() {
  return (
    <section className="max-w-[1290px] mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
        <div className="lg:col-span-6 grid grid-cols-[1.15fr_1fr] gap-3 sm:gap-5 items-start">
          <figure>
            <div className="relative aspect-[3/5] overflow-hidden bg-stone-100">
              <Image
                src={blackKurtaFull}
                alt="Girl in a black pleated kurta with an embroidered zari neckline, standing by the counter in the Kathy's store"
                fill
                placeholder="blur"
                sizes="(max-width: 1024px) 52vw, 340px"
                className="object-cover object-[50%_30%]"
              />
            </div>
            <figcaption className="mt-2.5 text-[13px] text-mist">
              Pleated kurta, zari neckline
            </figcaption>
          </figure>
          <figure className="mt-12 sm:mt-24">
            <div className="relative aspect-[3/4] overflow-hidden bg-stone-100">
              <Image
                src={pinkKurta}
                alt="Girl in a rani pink gathered kurta with floral hand embroidery on the yoke and cuffs"
                fill
                placeholder="blur"
                sizes="(max-width: 1024px) 45vw, 290px"
                className="object-cover object-[50%_30%]"
              />
            </div>
            <figcaption className="mt-2.5 text-[13px] text-mist">
              Gathered yoke, floral hand embroidery
            </figcaption>
          </figure>
        </div>

        <div className="lg:col-span-6 lg:pl-8">
          <h2 className="text-ink font-light leading-[1.12] text-3xl sm:text-4xl lg:text-[2.75rem] max-w-[18ch]">
            Kerala&apos;s most loved ethnic store
          </h2>
          <div className="mt-6 space-y-4 max-w-[34rem] text-mist text-base md:text-[17px] leading-relaxed">
            <p>
              What you see online is what&apos;s on our rails in Alappuzha and
              Kochi. New styles arrive every day, from everyday cotton kurtis
              to sarees and party wear for kids.
            </p>
            <p>
              We deliver across India in 3 to 5 days. If you&apos;d rather see
              the fabric first, drop in and our team will help you find your
              size.
            </p>
          </div>
          <div className="mt-8 flex flex-wrap gap-x-8 gap-y-3 text-[15px]">
            <Link
              href="/categories"
              className="text-ink underline underline-offset-[6px] decoration-ink/30 hover:decoration-ink"
            >
              Browse all categories
            </Link>
            <Link
              href="#stores"
              className="text-ink underline underline-offset-[6px] decoration-ink/30 hover:decoration-ink"
            >
              Store addresses
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
