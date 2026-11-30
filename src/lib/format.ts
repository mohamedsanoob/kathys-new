// Catalog names are stored in caps ("CHIFFON FABRIC 11394"); show them in
// title case so listings read calmly. Pure display — never use for lookups.
export const titleCase = (name: string = "") =>
  name
    .trim()
    .toLowerCase()
    .replace(/\s+/g, " ")
    .replace(/(^|[\s\-(/])\S/g, (m) => m.toUpperCase());

export const formatINR = (n: number | undefined | null) =>
  `₹${(n ?? 0).toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;

// Stock check shared by server queries and client cards.
export interface StockShape {
  quantity?: number;
  variants?: unknown[];
  variantDetails?: { inventory: number }[];
}
export const isOutOfStock = (p: StockShape): boolean => {
  const hasVariants = (p.variants?.length ?? 0) > 0;
  if (hasVariants) {
    if (!p.variantDetails || p.variantDetails.length === 0) return true;
    return p.variantDetails.every((v) => v.inventory <= 0);
  }
  return (p.quantity ?? 0) <= 0;
};

// Tidy admin-entered copy: strip HTML, fix spaces before punctuation
// ("sets , Sarees ,Fabrics" → "sets, Sarees, Fabrics").
export const cleanCopy = (html: string = "") =>
  html
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/\s+([,.!?;:])/g, "$1")
    .replace(/([,;:])(?=\S)/g, "$1 ")
    .replace(/\s+/g, " ")
    .trim();
