// Single source of truth for store facts shown across the site and in
// metadata / structured data. Every value here is taken from the business's
// own published pages (kathysonline.in refund policy & footer, Instagram bio,
// Facebook page) — don't add claims that aren't published there.

export const SITE_URL = "https://kathysonline.in";
export const SITE_NAME = "Kathy's Clothing Store";

export const SITE_DESCRIPTION =
  "Ethnic and casual wear from Kathy's Clothing Store in Alappuzha and Kochi: kurtis, salwar sets, sarees, block-printed fabrics, nightwear, baby frocks and home linen. Stitching available. Delivery across India.";

export const CONTACT = {
  whatsapp: "917736491677", // published WhatsApp number
  whatsappDisplay: "+91 77364 91677",
  phones: [
    { tel: "+917736491677", display: "77364 91677" },
    { tel: "+919074912348", display: "90749 12348" },
  ],
  email: "customercare@kathysonline.in",
  hours: "Monday to Saturday, 10am to 7pm",
};

export const STORES = [
  {
    city: "Alappuzha",
    lines: ["Kiran Complex, Vazhichery", "Near Premier Supermarket", "Alappuzha 688001"],
    street: "Kiran Complex, Vazhichery, Near Premier Supermarket",
    postalCode: "688001",
    map: "https://maps.app.goo.gl/rY8hqpswuh7i3u6cA?g_st=ic",
  },
  {
    city: "Kochi",
    lines: [
      "Thirunilath Building, Geethanjali Junction",
      "Vyttila–Palarivattom Bypass",
      "Kochi 682019",
    ],
    street: "Thirunilath Building, Geethanjali Junction, Vyttila–Palarivattom Bypass",
    postalCode: "682019",
    map: "https://maps.app.goo.gl/Yh3jGaKwR92BF4EB8?g_st=icd",
  },
] as const;

export const SOCIALS = {
  instagram: "https://www.instagram.com/kathysclothingstore",
  facebook: "https://www.facebook.com/kathysclothingstore/",
  youtube: "https://youtube.com/@kathysclothingstore",
};

export const whatsappLink = (text?: string) =>
  `https://wa.me/${CONTACT.whatsapp}${text ? `?text=${encodeURIComponent(text)}` : ""}`;
