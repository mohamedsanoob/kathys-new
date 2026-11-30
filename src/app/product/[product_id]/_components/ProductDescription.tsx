"use client";
import { useState } from "react";
import Information from "./Information";
import Description from "./Description";

interface Variants {
  optionValue: string[];
  optionName: string;
}

const ProductDescription = ({
  description,
  variants,
}: {
  description: string;
  variants: Variants[];
}) => {
  const [tab, setTab] = useState("description");
  const hasVariants = variants && variants.length > 0;

  const tabClass = (active: boolean) =>
    `pb-3 -mb-px border-b text-[15px] transition-colors ${
      active
        ? "border-ink text-ink"
        : "border-transparent text-mist hover:text-ink"
    }`;

  return (
    <div className="mt-10">
      <div role="tablist" className="flex gap-7 border-b border-ink/10">
        <button
          role="tab"
          aria-selected={tab === "description"}
          onClick={() => setTab("description")}
          className={tabClass(tab === "description")}
        >
          Details
        </button>
        {hasVariants && (
          <button
            role="tab"
            aria-selected={tab === "information"}
            onClick={() => setTab("information")}
            className={tabClass(tab === "information")}
          >
            Options
          </button>
        )}
      </div>
      <div role="tabpanel" className="pt-5 text-[15px] leading-relaxed text-ink/85 overflow-hidden">
        {tab === "information" ? (
          <Information variants={variants} />
        ) : (
          <Description description={description} />
        )}
      </div>
    </div>
  );
};

export default ProductDescription;