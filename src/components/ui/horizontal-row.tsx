"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useTranslations } from "next-intl";
import { type ReactNode, useCallback, useEffect, useRef, useState } from "react";

export function HorizontalRow({
  children,
  itemWidthClassName,
}: {
  children: ReactNode;
  itemWidthClassName?: string;
}) {
  const t = useTranslations("Home");
  const scrollRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);

  const updateScrollButtons = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 8);
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 8);
  }, []);

  useEffect(() => {
    updateScrollButtons();
    window.addEventListener("resize", updateScrollButtons);
    return () => window.removeEventListener("resize", updateScrollButtons);
  }, [updateScrollButtons]);

  const scrollByAmount = (direction: "left" | "right") => {
    const el = scrollRef.current;
    if (!el) return;
    const amount = Math.round(el.clientWidth * 0.65);
    el.scrollBy({
      left: direction === "right" ? amount : -amount,
      behavior: "smooth",
    });
  };

  return (
    <div className="group/row relative -mr-4 sm:-mr-6 md:-mr-8">
      {canScrollLeft && (
        <button
          type="button"
          onClick={() => scrollByAmount("left")}
          aria-label={t("scrollLeft")}
          className="absolute top-[calc(50%-22px)] left-3 z-20 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-[#1f1f1f]/90 text-neutral-200 shadow-lg backdrop-blur-xs transition-colors duration-200 hover:bg-[#2a2a2a] hover:text-white"
        >
          <ChevronLeft className="h-5 w-5" strokeWidth={2} />
        </button>
      )}

      <div
        ref={scrollRef}
        onScroll={updateScrollButtons}
        className={`grid grid-flow-col ${
          itemWidthClassName ||
          "auto-cols-[calc((100%-5*0.875rem)/5.35)] max-xl:auto-cols-[calc((100%-4*0.875rem)/4.35)] max-lg:auto-cols-[calc((100%-3*0.875rem)/3.35)] max-md:auto-cols-[calc((100%-2*0.875rem)/3.15)] max-sm:auto-cols-[calc((100%-2*0.75rem)/2.45)]"
        } gap-3 overflow-x-auto scroll-smooth pr-4 pb-1 scrollbar-none sm:gap-3.5 sm:pr-6 md:pr-8 [&::-webkit-scrollbar]:hidden`}
      >
        {children}
      </div>

      {canScrollRight && (
        <button
          type="button"
          onClick={() => scrollByAmount("right")}
          aria-label={t("scrollRight")}
          className="absolute top-[calc(50%-22px)] right-5 z-20 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-[#1f1f1f]/90 text-neutral-200 shadow-lg backdrop-blur-xs transition-colors duration-200 hover:bg-[#2a2a2a] hover:text-white"
        >
          <ChevronRight className="h-5 w-5" strokeWidth={2} />
        </button>
      )}
    </div>
  );
}
