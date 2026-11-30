import Image from "next/image";
import Link from "next/link";
import { whatsappLink } from "@/lib/site";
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
                alt="Girl in a black pleated kurta with an embroidered neckline, standing by the counter at Kathy's Clothing Store"
                fill
                placeholder="blur"
                sizes="(max-width: 1024px) 52vw, 340px"
                className="object-cover object-[50%_30%]"
              />
            </div>
            <figcaption className="mt-2.5 text-[13px] text-mist">
              Pleated kurta, embroidered neckline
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
              Kathy&apos;s has two stores, in Alappuzha and Kochi, with new
              styles added every day: kurtis, salwar sets, sarees, fabrics,
              nightwear, baby frocks and home linen.
            </p>
            <p>
              Need something stitched? Stitching is available. Message us on
              WhatsApp and we&apos;ll help.
            </p>
          </div>
          <ul className="mt-8 max-w-[34rem] border-y border-ink/10 divide-y divide-ink/10 text-[15px] text-ink">
            <li className="py-3">Orders dispatched within 1 to 2 business days</li>
            <li className="py-3">Delivery across India in 3 to 5 business days</li>
            <li className="py-3">Size and colour exchanges within 7 days of delivery</li>
          </ul>
          <div className="mt-8 flex flex-wrap gap-x-8 gap-y-3 text-[15px]">
            <Link
              href="/categories"
              className="text-ink underline underline-offset-[6px] decoration-ink/30 hover:decoration-ink"
            >
              Browse all categories
            </Link>
            <a
              href={whatsappLink("Hi Kathy's, I have a question about stitching.")}
              target="_blank"
              rel="noopener noreferrer"
              className="text-ink underline underline-offset-[6px] decoration-ink/30 hover:decoration-ink"
            >
              Ask about stitching
            </a>
            <Link
              href="/refund-policy"
              className="text-ink underline underline-offset-[6px] decoration-ink/30 hover:decoration-ink"
            >
              Returns and exchanges
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
