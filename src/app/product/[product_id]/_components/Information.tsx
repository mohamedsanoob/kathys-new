"use client";
interface Variant {
  optionValue: Array<string | { name: string; hex?: string }>;
  optionName: string;
}

// Lists the option values (sizes, lengths, colours) available for a product.
const Information = ({ variants }: { variants: Variant[] }) => {
  return (
    <dl className="divide-y divide-ink/10">
      {variants?.map((variant) => (
        <div key={variant.optionName} className="grid grid-cols-[7rem_1fr] gap-4 py-3">
          <dt className="text-mist capitalize">{variant.optionName.toLowerCase()}</dt>
          <dd className="text-ink">
            {variant.optionValue
              .map((v) => (typeof v === "string" ? v : v.name))
              .join(", ")}
          </dd>
        </div>
      ))}
    </dl>
  );
};

export default Information;
