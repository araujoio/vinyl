"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { SettingsToggleRow } from "@/components/settings/settings-toggle-row";

export default function PrivacySettingsPage() {
  const t = useTranslations("Settings");

  const [privatePlaylists, setPrivatePlaylists] = useState(false);
  const [privateListening, setPrivateListening] = useState(false);
  const [personalizedAds, setPersonalizedAds] = useState(true);

  return (
    <div>
      <div className="space-y-4 pb-6">
        <p className="text-[14px] font-medium text-neutral-800 dark:text-[#f1f1f1]">
          {t("privacy.title")}
        </p>
        <div>
          <h1 className="text-[22px] sm:text-[24px] font-bold tracking-tight text-neutral-900 dark:text-[#f1f1f1]">
            {t("privacy.heading")}
          </h1>
          <p className="mt-1.5 text-[14px] text-neutral-500 dark:text-[#aaaaaa]">
            {t("privacy.subheading")}
          </p>
        </div>
      </div>

      <div className="border-t border-neutral-200 dark:border-white/12" />

      <div className="py-6 space-y-6">
        <div className="flex flex-col sm:flex-row gap-4 sm:gap-12">
          <div className="w-52 shrink-0 text-[14px] font-medium text-neutral-900 dark:text-[#f1f1f1]">
            {t("privacy.profile")}
          </div>
          <div className="flex-1 space-y-5">
            <SettingsToggleRow
              checked={privatePlaylists}
              onChange={setPrivatePlaylists}
              label={t("privacy.privatePlaylists")}
              description={t("privacy.privatePlaylistsDesc")}
            />
            <SettingsToggleRow
              checked={privateListening}
              onChange={setPrivateListening}
              label={t("privacy.privateListening")}
              description={t("privacy.privateListeningDesc")}
            />
          </div>
        </div>

        <div className="border-t border-neutral-200 dark:border-white/12 pt-6 flex flex-col sm:flex-row gap-4 sm:gap-12">
          <div className="w-52 shrink-0 text-[14px] font-medium text-neutral-900 dark:text-[#f1f1f1]">
            {t("privacy.dataAds")}
          </div>
          <div className="flex-1">
            <SettingsToggleRow
              checked={personalizedAds}
              onChange={setPersonalizedAds}
              label={t("privacy.personalizedAds")}
              description={t("privacy.personalizedAdsDesc")}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
