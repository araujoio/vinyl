"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { SettingsToggleRow } from "@/components/settings/settings-toggle-row";

export default function NotificationsSettingsPage() {
  const t = useTranslations("Settings");

  const [notifySubscriptions, setNotifySubscriptions] = useState(true);
  const [notifyRecommended, setNotifyRecommended] = useState(true);
  const [notifyActivity, setNotifyActivity] = useState(false);
  const [notifyEmailDigest, setNotifyEmailDigest] = useState(false);

  return (
    <div>
      <div className="space-y-4 pb-6">
        <p className="text-[14px] font-medium text-neutral-800 dark:text-[#f1f1f1]">
          {t("notifications.title")}
        </p>
        <div>
          <h1 className="text-[22px] sm:text-[24px] font-bold tracking-tight text-neutral-900 dark:text-[#f1f1f1]">
            {t("notifications.heading")}
          </h1>
          <p className="mt-1.5 text-[14px] text-neutral-500 dark:text-[#aaaaaa]">
            {t("notifications.subheading")}
          </p>
        </div>
      </div>

      <div className="border-t border-neutral-200 dark:border-white/12" />

      <div className="py-6">
        <h2 className="text-[17px] font-bold text-neutral-900 dark:text-[#f1f1f1]">
          {t("notifications.general")}
        </h2>
        <p className="mt-1 text-[12.5px] text-neutral-500 dark:text-[#aaaaaa]">
          {t("notifications.subheading")}
        </p>

        <div className="mt-6 flex flex-col sm:flex-row gap-4 sm:gap-12">
          <div className="w-52 shrink-0 text-[14px] font-medium text-neutral-900 dark:text-[#f1f1f1]">
            {t("notifications.general")}
          </div>

          <div className="flex-1 space-y-5">
            <SettingsToggleRow
              checked={notifySubscriptions}
              onChange={setNotifySubscriptions}
              label={t("notifications.subscriptions")}
              description={t("notifications.subscriptionsDesc")}
            />
            <SettingsToggleRow
              checked={notifyRecommended}
              onChange={setNotifyRecommended}
              label={t("notifications.recommended")}
              description={t("notifications.recommendedDesc")}
            />
            <SettingsToggleRow
              checked={notifyActivity}
              onChange={setNotifyActivity}
              label={t("notifications.activity")}
              description={t("notifications.activityDesc")}
            />
            <SettingsToggleRow
              checked={notifyEmailDigest}
              onChange={setNotifyEmailDigest}
              label={t("notifications.emailDigest")}
              description={t("notifications.emailDigestDesc")}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
