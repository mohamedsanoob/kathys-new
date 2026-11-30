"use client";
import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, X, Maximize2 } from "lucide-react";

interface ProductImageProps {
  images: string[];
  name?: string;
}

// Product gallery.
// Desktop: vertical thumbnail strip + main photo with hover zoom; click to
// open full screen. Mobile: swipeable scroll-snap track with a counter;
// tap to open full screen. Full screen supports arrows, Esc and swipe.
const ProductImage: React.FC<ProductImageProps> = ({ images = [], name = "Product" }) => {
  const photos = images.filter(Boolean);
  const [active, setActive] = useState(0);
  const [zoom, setZoom] = useState<{ x: number; y: number } | null>(null);
  const [lightbox, setLightbox] = useState(false);
  const trackRef = useRef<HTMLDivElement>(null);
  const count = photos.length;

  const go = useCallback(
    (i: number) => setActive(((i % count) + count) % count),
    [count]
  );

  // Keep the mobile track in sync when the index changes from elsewhere.
  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;
    const target = active * el.clientWidth;
    if (Math.abs(el.scrollLeft - target) > 4) el.scrollTo({ left: target, behavior: "smooth" });
  }, [active]);

  // Lightbox keyboard + scroll lock.
  useEffect(() => {
    if (!lightbox) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightbox(false);
      if (e.key === "ArrowRight") go(active + 1);
      if (e.key === "ArrowLeft") go(active - 1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightbox, active, go]);

  if (!count) {
    return (
      <div className="aspect-[4/5] rounded-lg bg-stone-100 flex items-center justify-center text-sm text-mist">
        No photo yet
      </div>
    );
  }

  const alt = (i: number) => `${name}, photo ${i + 1} of ${count}`;

  return (
    <>
      {/* ── Mobile: swipe track ───────────────────────────── */}
      <div className="md:hidden relative">
        <div
          ref={trackRef}
          className="flex overflow-x-auto snap-x snap-mandatory [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          onScroll={(e) => {
            const el = e.currentTarget;
            const i = Math.round(el.scrollLeft / el.clientWidth);
            if (i !== active) setActive(i);
          }}
        >
          {photos.map((src, i) => (
            <button
              key={src + i}
              type="button"
              onClick={() => setLightbox(true)}
              className="relative aspect-[4/5] w-full shrink-0 snap-center bg-stone-100"
              aria-label={`Open ${alt(i)} full screen`}
            >
              <Image
                src={src}
                alt={alt(i)}
                fill
                sizes="100vw"
                priority={i === 0}
                quality={75}
                className="object-contain"
              />
            </button>
          ))}
        </div>
        {count > 1 && (
          <>
            <span className="absolute top-3 right-3 rounded-full bg-white/90 px-2.5 py-1 text-xs text-ink">
              {active + 1} / {count}
            </span>
            <div className="mt-3 flex justify-center gap-1.5" aria-hidden>
              {photos.map((_, i) => (
                <span
                  key={i}
                  className={`h-1.5 rounded-full transition-all duration-300 ${
                    i === active ? "w-5 bg-ink" : "w-1.5 bg-ink/25"
                  }`}
                />
              ))}
            </div>
          </>
        )}
      </div>

      {/* ── Desktop: thumbnails + main ────────────────────── */}
      <div className="hidden md:flex gap-4">
        {count > 1 && (
          <ul className="flex flex-col gap-3 w-[72px] shrink-0 max-h-[78vh] overflow-y-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {photos.map((src, i) => (
              <li key={src + i}>
                <button
                  type="button"
                  onClick={() => setActive(i)}
                  onMouseEnter={() => setActive(i)}
                  aria-label={`Show photo ${i + 1}`}
                  aria-current={i === active}
                  className={`relative block w-[72px] aspect-[3/4] overflow-hidden rounded-md bg-stone-100 transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink ${
                    i === active ? "ring-1 ring-ink ring-offset-2" : "opacity-70 hover:opacity-100"
                  }`}
                >
                  <Image src={src} alt="" fill sizes="72px" quality={50} className="object-cover" />
                </button>
              </li>
            ))}
          </ul>
        )}

        <div className="relative flex-1 min-w-0">
          <button
            type="button"
            onClick={() => setLightbox(true)}
            onMouseMove={(e) => {
              const r = e.currentTarget.getBoundingClientRect();
              setZoom({
                x: ((e.clientX - r.left) / r.width) * 100,
                y: ((e.clientY - r.top) / r.height) * 100,
              });
            }}
            onMouseLeave={() => setZoom(null)}
            aria-label={`Open ${alt(active)} full screen`}
            className="group relative block w-full aspect-[4/5] max-h-[78vh] overflow-hidden rounded-lg bg-stone-100 cursor-zoom-in"
          >
            {photos.map((src, i) => (
              <Image
                key={src + i}
                src={src}
                alt={alt(i)}
                fill
                sizes="(max-width: 1024px) 55vw, 640px"
                priority={i === 0}
                quality={80}
                className={`object-contain transition-opacity duration-300 ${
                  i === active ? "opacity-100" : "opacity-0"
                }`}
                style={
                  i === active && zoom
                    ? { transform: "scale(2)", transformOrigin: `${zoom.x}% ${zoom.y}%` }
                    : undefined
                }
              />
            ))}
            <span className="pointer-events-none absolute bottom-3 right-3 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-ink opacity-0 transition-opacity group-hover:opacity-100">
              <Maximize2 className="h-4 w-4" strokeWidth={1.5} />
            </span>
          </button>

          {count > 1 && (
            <>
              <button
                type="button"
                onClick={() => go(active - 1)}
                aria-label="Previous photo"
                className="absolute left-3 top-1/2 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-ink shadow-sm hover:bg-white transition-colors focus-visible:outline-2 focus-visible:outline-ink"
              >
                <ChevronLeft className="h-5 w-5" strokeWidth={1.5} />
              </button>
              <button
                type="button"
                onClick={() => go(active + 1)}
                aria-label="Next photo"
                className="absolute right-3 top-1/2 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-ink shadow-sm hover:bg-white transition-colors focus-visible:outline-2 focus-visible:outline-ink"
              >
                <ChevronRight className="h-5 w-5" strokeWidth={1.5} />
              </button>
            </>
          )}
        </div>
      </div>

      {/* ── Full-screen viewer ────────────────────────────── */}
      {lightbox && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${name} photos`}
          className="fixed inset-0 z-[60] bg-[#141211]/95 flex items-center justify-center"
          onClick={() => setLightbox(false)}
          onTouchStart={(e) => ((e.currentTarget as HTMLDivElement).dataset.x = String(e.touches[0].clientX))}
          onTouchEnd={(e) => {
            const start = Number((e.currentTarget as HTMLDivElement).dataset.x || 0);
            const dx = e.changedTouches[0].clientX - start;
            if (Math.abs(dx) > 50) go(active + (dx < 0 ? 1 : -1));
          }}
        >
          <div className="relative h-[86vh] w-[92vw] max-w-[1000px]" onClick={(e) => e.stopPropagation()}>
            <Image
              src={photos[active]}
              alt={alt(active)}
              fill
              sizes="92vw"
              quality={90}
              className="object-contain"
            />
          </div>
          <button
            type="button"
            onClick={() => setLightbox(false)}
            aria-label="Close"
            autoFocus
            className="absolute top-4 right-4 flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-white"
          >
            <X className="h-5 w-5" />
          </button>
          {count > 1 && (
            <>
              <button
                type="button"
                onClick={(e) => { e.stopPropagation(); go(active - 1); }}
                aria-label="Previous photo"
                className="absolute left-3 md:left-6 top-1/2 -translate-y-1/2 flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20"
              >
                <ChevronLeft className="h-6 w-6" strokeWidth={1.5} />
              </button>
              <button
                type="button"
                onClick={(e) => { e.stopPropagation(); go(active + 1); }}
                aria-label="Next photo"
                className="absolute right-3 md:right-6 top-1/2 -translate-y-1/2 flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20"
              >
                <ChevronRight className="h-6 w-6" strokeWidth={1.5} />
              </button>
              <span className="absolute bottom-5 left-1/2 -translate-x-1/2 rounded-full bg-white/10 px-3 py-1 text-sm text-white">
                {active + 1} / {count}
              </span>
            </>
          )}
        </div>
      )}
    </>
  );
};

export default ProductImage;
