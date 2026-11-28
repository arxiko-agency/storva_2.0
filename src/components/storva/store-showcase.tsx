import { useCallback, useEffect, useState } from "react";
import useEmblaCarousel from "embla-carousel-react";

import skincare from "@/assets/skincare-store.webp";
import coffee from "@/assets/coffee-store.webp";
import toy from "@/assets/toy-store.webp";
import bakery from "@/assets/bakery-store.webp";
import fashion from "@/assets/fashion-store.webp";
import { cn } from "@/lib/utils";

export const SHOWCASE_INTERVAL_MS = 4000;

export const showcaseSlides = [
  { src: skincare, alt: "A skincare online store shown on a computer and a phone" },
  { src: coffee, alt: "A coffee shop online store shown on a computer and a phone" },
  { src: toy, alt: "A toy shop online store shown on a computer and a phone" },
  { src: bakery, alt: "A bakery online store shown on a computer and a phone" },
  { src: fashion, alt: "A fashion online store shown on a computer and a phone" },
];

export function StoreShowcase() {
  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: true, duration: 28, dragFree: false });
  const [selected, setSelected] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (!emblaApi) return;
    const onSelect = () => setSelected(emblaApi.selectedScrollSnap());
    emblaApi.on("select", onSelect);
    onSelect();
    return () => {
      emblaApi.off("select", onSelect);
    };
  }, [emblaApi]);

  useEffect(() => {
    if (!emblaApi || paused) return;
    const id = window.setInterval(() => emblaApi.scrollNext(), SHOWCASE_INTERVAL_MS);
    return () => window.clearInterval(id);
  }, [emblaApi, paused, selected]);

  const goTo = useCallback((i: number) => emblaApi?.scrollTo(i), [emblaApi]);

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Example STORVA stores"
      className="mx-auto w-full max-w-5xl"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onTouchStart={() => setPaused(true)}
      onTouchEnd={() => setPaused(false)}
    >
      <div
        ref={emblaRef}
        className="overflow-hidden rounded-[1.25rem] bg-card shadow-showcase ring-1 ring-border sm:rounded-[1.75rem]"
      >
        <div className="flex touch-pan-y">
          {showcaseSlides.map((slide, i) => (
            <div
              key={slide.src}
              role="group"
              aria-roledescription="slide"
              aria-label={`${i + 1} of ${showcaseSlides.length}`}
              className="min-w-0 shrink-0 grow-0 basis-full"
            >
              <img
                src={slide.src}
                alt={slide.alt}
                loading={i === 0 ? "eager" : "lazy"}
                draggable={false}
                className="aspect-[16/9] w-full select-none object-cover"
              />
            </div>
          ))}
        </div>
      </div>

      <div className="mt-5 flex items-center justify-center gap-2">
        {showcaseSlides.map((slide, i) => (
          <button
            key={slide.src}
            type="button"
            onClick={() => goTo(i)}
            aria-label={`Show slide ${i + 1}`}
            aria-current={i === selected}
            className={cn(
              "h-2 rounded-full transition-all duration-300",
              i === selected ? "w-9 bg-primary" : "w-2 bg-border hover:bg-muted-foreground/50",
            )}
          />
        ))}
      </div>
    </section>
  );
}
