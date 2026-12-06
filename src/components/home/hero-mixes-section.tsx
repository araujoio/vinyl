import { getTranslations } from "next-intl/server";
import { HeroMixCard } from "@/components/home/hero-mix-card";
import { HorizontalRow } from "@/components/ui/horizontal-row";
import type { HeroMixItem } from "@/types/music";

export async function HeroMixesSection({
  items,
  titleKey,
}: {
  items: HeroMixItem[];
  titleKey?: string;
}) {
  if (items.length === 0) return null;
  const t = await getTranslations("Home");

  const midpoint = Math.ceil(items.length / 2);
  const firstRowItems = items.slice(0, midpoint);
  const secondRowItems = items.slice(midpoint);
  const rowWidthClass =
    "auto-cols-[calc((100%-2*0.875rem)/3.15)] max-lg:auto-cols-[calc((100%-0.875rem)/2.2)] max-sm:auto-cols-[64vw]";

  return (
    <section className="space-y-6 md:space-y-8">
      <div>
        {titleKey && (
          <div className="mb-3 flex items-center">
            <h2 className="text-2xl font-bold tracking-tight">{t(titleKey)}</h2>
          </div>
        )}

        <HorizontalRow itemWidthClassName={rowWidthClass}>
          {firstRowItems.map((item) => (
            <HeroMixCard key={item.id} item={item} />
          ))}
        </HorizontalRow>
      </div>

      {secondRowItems.length > 0 && (
        <HorizontalRow itemWidthClassName={rowWidthClass}>
          {secondRowItems.map((item) => (
            <HeroMixCard key={item.id} item={item} />
          ))}
        </HorizontalRow>
      )}
    </section>
  );
}
