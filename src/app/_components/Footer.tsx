import { Facebook, Instagram, Youtube } from "lucide-react";
import Link from "next/link";
import { CONTACT, SOCIALS, STORES, whatsappLink } from "@/lib/site";

const shopLinks = [
  { href: "/categories", label: "All categories" },
  { href: "/search", label: "Search" },
  { href: "/wishlist", label: "Wishlist" },
  { href: "/cart", label: "Cart" },
];

const helpLinks = [
  { href: "/account", label: "My account" },
  { href: "/refund-policy", label: "Refund policy" },
  { href: "/terms-conditions", label: "Terms & conditions" },
  { href: "/privacy-policy", label: "Privacy policy" },
];

const socials = [
  { href: SOCIALS.instagram, label: "Instagram", Icon: Instagram },
  { href: SOCIALS.facebook, label: "Facebook", Icon: Facebook },
  { href: SOCIALS.youtube, label: "YouTube", Icon: Youtube },
];

const linkClass =
  "text-[#d9cbbb] hover:text-white transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zari";

const Footer = () => {
  return (
    <footer className="text-[#d9cbbb]">
      {/* Help band on the fluted walnut panel */}
      <div className="fluted-walnut">
        <div className="max-w-[1290px] mx-auto px-4 sm:px-6 lg:px-8 py-10 md:py-12 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div>
            <p className="text-white text-2xl md:text-[1.75rem] font-light leading-tight">
              Need help with a size or style?
            </p>
            <p className="mt-2 text-[#e6d8c6]">
              Call or WhatsApp us, {CONTACT.hours}.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <a
              href={whatsappLink()}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center h-12 px-6 rounded-full bg-[#f4ece2] text-walnut-deep text-[15px] hover:bg-white transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zari"
            >
              WhatsApp us
            </a>
            <a
              href={`tel:${CONTACT.phones[0].tel}`}
              className="inline-flex items-center h-12 px-6 rounded-full border border-[#f4ece2]/50 text-white text-[15px] hover:border-white transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zari"
            >
              Call {CONTACT.phones[0].display}
            </a>
          </div>
        </div>
      </div>

      {/* Main footer */}
      <div className="bg-walnut-deep">
        <div className="max-w-[1290px] mx-auto px-4 sm:px-6 lg:px-8 pt-14 pb-10">
          <div className="grid grid-cols-2 lg:grid-cols-12 gap-x-6 gap-y-12">
            <div className="col-span-2 lg:col-span-4">
              <p className="text-white text-[2rem] font-extralight tracking-[0.12em] leading-none">
                Kathy&apos;s
              </p>
              <p className="mt-2 text-[13px] tracking-[0.2em] text-zari">
                Clothing Store
              </p>
              <p className="mt-6 max-w-[30ch] leading-relaxed">
                Ethnic and casual wear, fabrics and home linen from our stores
                in Alappuzha and Kochi. Stitching available.
              </p>
              <ul className="mt-6 flex gap-2">
                {socials.map(({ href, label, Icon }) => (
                  <li key={label}>
                    <a
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={label}
                      className="flex h-10 w-10 items-center justify-center rounded-full border border-[#d9cbbb]/25 text-[#e6d8c6] hover:border-zari hover:text-white transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zari"
                    >
                      <Icon className="h-[18px] w-[18px]" strokeWidth={1.5} />
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <nav aria-label="Shop" className="lg:col-span-2">
              <h2 className="text-white text-[15px] mb-4">Shop</h2>
              <ul className="space-y-2.5 text-[15px]">
                {shopLinks.map((l) => (
                  <li key={l.href}>
                    <Link href={l.href} className={linkClass}>
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>

            <nav aria-label="Help" className="lg:col-span-2">
              <h2 className="text-white text-[15px] mb-4">Help</h2>
              <ul className="space-y-2.5 text-[15px]">
                {helpLinks.map((l) => (
                  <li key={l.href}>
                    <Link href={l.href} className={linkClass}>
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>

            <div
              id="stores"
              className="col-span-2 lg:col-span-4 scroll-mt-6 grid grid-cols-1 sm:grid-cols-2 gap-8"
            >
              {STORES.map((s) => (
                <div key={s.city}>
                  <h2 className="text-white text-[15px] mb-4">{s.city} store</h2>
                  <address className="not-italic text-[15px] leading-relaxed">
                    {s.lines.map((line) => (
                      <span key={line} className="block">
                        {line}
                      </span>
                    ))}
                  </address>
                  <a
                    href={s.map}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-3 inline-block text-[15px] text-zari underline underline-offset-4 decoration-zari/40 hover:decoration-zari focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zari"
                  >
                    Get directions
                  </a>
                </div>
              ))}
              <div className="sm:col-span-2 text-[15px] space-y-1">
                <p>
                  Phone:{" "}
                  {CONTACT.phones.map((p, i) => (
                    <span key={p.tel}>
                      {i > 0 && " / "}
                      <a href={`tel:${p.tel}`} className={linkClass}>
                        {p.display}
                      </a>
                    </span>
                  ))}
                </p>
                <p>
                  Email:{" "}
                  <a href={`mailto:${CONTACT.email}`} className={linkClass}>
                    {CONTACT.email}
                  </a>
                </p>
              </div>
            </div>
          </div>

          <div className="mt-14 pt-6 border-t border-oak/20 flex flex-col md:flex-row md:items-center md:justify-between gap-3 text-[13px] text-[#a8988a]">
            <p>&copy; {new Date().getFullYear()} Kathy&apos;s Clothing Store</p>
            <p>Delivery across India in 3 to 5 business days. Secure payments by Razorpay.</p>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
