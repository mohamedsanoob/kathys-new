// Shown by Next.js while the categories page loads.
export default function Loading() {
  return (
    <div className="max-w-[1290px] mx-auto px-4 sm:px-6 lg:px-8 pt-8 md:pt-14 pb-16 animate-pulse" aria-hidden>
      <div className="h-9 w-64 bg-stone-200 mb-3" />
      <div className="h-4 w-80 max-w-full bg-stone-100 mb-8 md:mb-10" />
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-x-3 gap-y-7 sm:gap-x-5 sm:gap-y-9">
        {Array.from({ length: 12 }).map((_, i) => (
          <div key={i}>
            <div className="aspect-[3/4] rounded-2xl bg-stone-100" />
            <div className="mt-3 h-4 w-2/3 bg-stone-100" />
          </div>
        ))}
      </div>
    </div>
  );
}
