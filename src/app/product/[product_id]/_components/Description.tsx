"use client";

// Admin descriptions are usually short spec lines typed in caps and bold
// ("MODAL KAFTHAN<br>NO LINING<br>DRY CLEAN ONLY"). Show those as a calm
// list in sentence case; fall back to the original HTML for long copy.
const toLines = (html: string) =>
  html
    .replace(/<\s*br\s*\/?>/gi, "\n")
    .replace(/<\/(p|div|li|h\d)>/gi, "\n")
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .split("\n")
    .map((l) => l.replace(/\s+/g, " ").trim())
    .filter(Boolean);

const sentenceCase = (s: string) => {
  // Only rewrite lines that are shouted in caps; keep mixed-case copy as typed.
  if (s !== s.toUpperCase()) return s;
  const lower = s.toLowerCase();
  return lower.charAt(0).toUpperCase() + lower.slice(1);
};

const Description = ({ description }: { description: string }) => {
  const lines = toLines(description || "");
  if (lines.length === 0) {
    return <p className="text-mist">No details added yet.</p>;
  }

  const isSpecList = lines.length >= 2 && lines.every((l) => l.length <= 80);
  if (isSpecList) {
    return (
      <ul className="space-y-2">
        {lines.map((l, i) => (
          <li key={i} className="flex gap-3">
            <span aria-hidden className="mt-[0.6em] h-1 w-1 shrink-0 rounded-full bg-ink/40" />
            <span>{sentenceCase(l)}</span>
          </li>
        ))}
      </ul>
    );
  }

  return (
    <div
      className="space-y-3 [&_strong]:font-medium [&_b]:font-medium"
      dangerouslySetInnerHTML={{ __html: description }}
    />
  );
};

export default Description;
