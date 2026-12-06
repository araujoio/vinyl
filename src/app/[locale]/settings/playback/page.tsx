"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { SettingsToggleRow } from "@/components/settings/settings-toggle-row";

export default function PlaybackSettingsPage() {
  const t = useTranslations("Settings");

  const [normalizeAudio, setNormalizeAudio] = useState(true);
  const [alwaysHighQuality, setAlwaysHighQuality] = useState(true);
  const [animatedCovers, setAnimatedCovers] = useState(true);
  const [crossfadeAudio, setCrossfadeAudio] = useState(true);

  return (
    <div>
      <div className="space-y-4 pb-6">
        <p className="text-[14px] font-medium text-neutral-800 dark:text-[#f1f1f1]">
          {t("playback.title")}
        </p>
        <div>
          <h1 className="text-[22px] sm:text-[24px] font-bold tracking-tight text-neutral-900 dark:text-[#f1f1f1]">
            {t("playback.heading")}
          </h1>
          <p className="mt-1.5 text-[14px] text-neutral-500 dark:text-[#aaaaaa]">
            {t("playback.subheading")}
          </p>
        </div>
      </div>

      <div className="border-t border-neutral-200 dark:border-white/12" />

      <div className="py-6 space-y-6">
        <div className="flex flex-col sm:flex-row gap-4 sm:gap-12">
          <div className="w-52 shrink-0 text-[14px] font-medium text-neutral-900 dark:text-[#f1f1f1]">
            {t("playback.audio")}
          </div>
          <div className="flex-1 space-y-5">
            <SettingsToggleRow
              checked={alwaysHighQuality}
              onChange={setAlwaysHighQuality}
              label={t("playback.highQuality")}
              description={t("playback.highQualityDesc")}
            />
            <SettingsToggleRow
              checked={normalizeAudio}
              onChange={setNormalizeAudio}
              label={t("playback.normalize")}
              description={t("playback.normalizeDesc")}
            />
          </div>
        </div>

        <div className="border-t border-neutral-200 dark:border-white/12 pt-6 flex flex-col sm:flex-row gap-4 sm:gap-12">
          <div className="w-52 shrink-0 text-[14px] font-medium text-neutral-900 dark:text-[#f1f1f1]">
            {t("playback.performance")}
          </div>
          <div className="flex-1 space-y-5">
            <SettingsToggleRow
              checked={crossfadeAudio}
              onChange={setCrossfadeAudio}
              label={t("playback.crossfade")}
              description={t("playback.crossfadeDesc")}
            />
            <SettingsToggleRow
              checked={animatedCovers}
              onChange={setAnimatedCovers}
              label={t("playback.animatedCovers")}
              description={t("playback.animatedCoversDesc")}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
