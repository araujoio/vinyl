import { getTranslations } from "next-intl/server";
import { ReleaseCard } from "@/components/home/release-card";
import { HorizontalRow } from "@/components/ui/horizontal-row";
import type { ReleaseItem } from "@/types/music";

export async function ReleasesSection({
  releases,
  titleKey,
}: {
  releases: ReleaseItem[];
  titleKey?: string;
}) {
  const t = await getTranslations("Home");

  return (
    <section>
      {titleKey && (
        <div className="mb-3 flex items-center">
          <h2 className="text-2xl font-bold tracking-tight">{t(titleKey)}</h2>
        </div>
      )}

      <HorizontalRow>
        {releases.map((release, index) => (
          <ReleaseCard
            key={release.id}
            release={release}
            priority={titleKey === "topMixes" && index < 4}
          />
        ))}
      </HorizontalRow>
    </section>
  );
}
