import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { CardPlayButton } from "@/components/ui/card-play-button";
import { PlayableCard } from "@/components/ui/playable-card";
import { Link } from "@/i18n/navigation";
import type { ReleaseItem } from "@/types/music";

export async function ReleaseCard({
  release,
  priority = false,
}: {
  release: ReleaseItem;
  priority?: boolean;
}) {
  const t = await getTranslations("Home");
  const kind = release.kind ?? "track";
  const collection = {
    kind,
    id: release.id,
    title: release.title,
    artist: release.artist,
    coverUrl: release.coverUrl,
  } as const;

  const content = (
    <>
      <div className="relative aspect-[3/4] w-full overflow-hidden rounded-[3px] bg-neutral-100 shadow-xs dark:bg-neutral-800">
        {release.coverUrl && (
          <Image
            src={release.coverUrl}
            alt={release.title}
            fill
            quality={90}
            priority={priority}
            loading={priority ? "eager" : undefined}
            sizes="(max-width: 640px) 65vw, (max-width: 1024px) 33vw, 24vw"
            className="object-cover object-[50%_25%]"
          />
        )}
        <CardPlayButton
          collection={collection}
          ariaLabel={t("playItem", { name: release.title })}
          className="absolute right-2.5 bottom-2.5 flex h-11 w-11 translate-y-2 cursor-pointer items-center justify-center rounded-full bg-[#FF4EB8] text-[#11001F] opacity-0 shadow-lg transition-all duration-200 group-hover:translate-y-0 group-hover:opacity-100 hover:scale-105 hover:bg-[#ff66c4]"
        />
      </div>
      <div className="mt-2 text-left">
        <h3 className="truncate text-[13.5px] leading-snug font-semibold text-foreground group-hover:underline">
          {release.title}
        </h3>
        <p className="mt-0.5 truncate font-noto text-[12.5px] leading-tight text-neutral-500 dark:text-neutral-400">
          {release.artist}
        </p>
      </div>
    </>
  );

  if (kind === "album") {
    return (
      <div className="group relative">
        <Link href={`/album/${release.id}`} className="block cursor-pointer focus:outline-none">
          {content}
        </Link>
      </div>
    );
  }

  return (
    <PlayableCard collection={collection} className="group relative cursor-pointer">
      {content}
    </PlayableCard>
  );
}
