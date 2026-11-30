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
