"use client";

import { useTheme } from "@wrksz/themes/client";
import { Check } from "lucide-react";
import { useTranslations } from "next-intl";

export default function AppearanceSettingsPage() {
  const t = useTranslations("Settings");
  const { theme, setTheme } = useTheme<"light" | "dark" | "amoled">();

  const selectBaseTheme = (mode: "light" | "dark" | "amoled" | "system") => {
    setTheme(mode);
  };

  return (
    <div>
      {/* Appearance Tab Header */}
      <div className="space-y-4 pb-6">
        <p className="text-[14px] font-medium text-neutral-800 dark:text-[#f1f1f1]">
          {t("appearance.title")}
        </p>
        <div>
          <h1 className="text-[22px] sm:text-[24px] font-bold tracking-tight text-neutral-900 dark:text-[#f1f1f1]">
            {t("appearance.heading")}
          </h1>
          <p className="mt-1.5 text-[14px] text-neutral-500 dark:text-[#aaaaaa]">
            {t("appearance.subheading")}
          </p>
        </div>
      </div>

      <div className="border-t border-neutral-200 dark:border-white/12" />

      {/* Section 1: Device theme and standard themes */}
      <div className="py-6 space-y-6">
        <h2 className="text-[17px] font-bold text-neutral-900 dark:text-[#f1f1f1]">
          {t("appearance.theme")}
        </h2>

        {/* Toggle: Same as device theme */}
        <div className="flex flex-col sm:flex-row gap-4 sm:gap-12">
          <div className="w-52 shrink-0">
            <p className="text-[14px] font-medium text-neutral-900 dark:text-[#f1f1f1]">
              {t("appearance.sameAsDevice")}
            </p>
            <p className="text-xs text-neutral-500 dark:text-[#aaaaaa] mt-0.5">
              {t("appearance.sameAsDeviceDesc")}
            </p>
          </div>
          <div className="flex-1">
            <button
              type="button"
              onClick={() => selectBaseTheme(theme === "system" ? "dark" : "system")}
              className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full transition-colors duration-200 ease-in-out focus:outline-none ${
                theme === "system" ? "bg-[#5865f2]" : "bg-neutral-300 dark:bg-[#4e5058]"
              }`}
            >
              <span
                className={`inline-block h-5 w-5 transform rounded-full bg-white shadow-md transition duration-200 ease-in-out mt-0.5 ${
                  theme === "system" ? "translate-x-5.5 ml-0" : "translate-x-0.5"
                }`}
              />
            </button>
          </div>
        </div>

        {/* Standard themes (Free: Light, Dark, Super Black / AMOLED) */}
        <div className="border-t border-neutral-200 dark:border-white/12 pt-6 flex flex-col sm:flex-row gap-4 sm:gap-12">
          <div className="w-52 shrink-0">
            <p className="text-[14px] font-medium text-neutral-900 dark:text-[#f1f1f1]">
              {t("appearance.standardThemes")}
            </p>
            <p className="text-xs text-neutral-500 dark:text-[#aaaaaa] mt-0.5">
              {t("appearance.standardThemesDesc")}
            </p>
          </div>

          <div className="flex-1 flex flex-wrap items-center gap-3">
            {/* Light */}
            <button
              type="button"
              onClick={() => selectBaseTheme("light")}
              className={`group relative flex h-14 w-16 cursor-pointer items-center justify-center rounded-xl border-2 bg-white shadow-sm transition-all ${
                theme === "light"
                  ? "border-[#5865f2] ring-2 ring-[#5865f2]/40"
                  : "border-neutral-300 dark:border-white/10 hover:border-neutral-400"
              }`}
              title={t("appearance.light")}
            >
              <span className="sr-only">{t("appearance.light")}</span>
              {theme === "light" && (
                <span className="absolute -top-1.5 -right-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-[#5865f2] text-white shadow-xs">
                  <Check className="h-3 w-3 stroke-3" />
                </span>
              )}
            </button>

            {/* Medium Dark */}
            <button
              type="button"
              onClick={() => selectBaseTheme("dark")}
              className={`group relative flex h-14 w-16 cursor-pointer items-center justify-center rounded-xl border-2 bg-[#1e1f22] shadow-sm transition-all ${
                theme === "dark"
                  ? "border-[#5865f2] ring-2 ring-[#5865f2]/40"
                  : "border-neutral-300 dark:border-white/10 hover:border-neutral-400"
              }`}
              title={t("appearance.dark")}
            >
              <span className="sr-only">{t("appearance.dark")}</span>
              {theme === "dark" && (
                <span className="absolute -top-1.5 -right-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-[#5865f2] text-white shadow-xs">
                  <Check className="h-3 w-3 stroke-3" />
                </span>
              )}
            </button>

            {/* Super Black (AMOLED 100% Black) */}
            <button
              type="button"
              onClick={() => selectBaseTheme("amoled")}
              className={`group relative flex h-14 w-16 cursor-pointer items-center justify-center rounded-xl border-2 bg-[#000000] shadow-sm transition-all ${
                theme === "amoled"
                  ? "border-[#5865f2] ring-2 ring-[#5865f2]/40"
                  : "border-neutral-300 dark:border-white/10 hover:border-neutral-400"
              }`}
              title={t("appearance.amoled")}
            >
              <span className="sr-only">{t("appearance.amoled")}</span>
              {theme === "amoled" && (
                <span className="absolute -top-1.5 -right-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-[#5865f2] text-white shadow-xs">
                  <Check className="h-3 w-3 stroke-3" />
                </span>
              )}
            </button>

            {/* Sync with system */}
            <button
              type="button"
              onClick={() => selectBaseTheme("system")}
              className={`group relative flex h-14 w-14 cursor-pointer items-center justify-center rounded-xl border-2 bg-neutral-100 dark:bg-[#2b2d31] shadow-sm transition-all ${
                theme === "system"
                  ? "border-[#5865f2] ring-2 ring-[#5865f2]/40"
                  : "border-neutral-300 dark:border-white/10 hover:border-neutral-400"
              }`}
              title={t("appearance.auto")}
            >
              <span className="text-[11.5px] font-bold text-neutral-600 dark:text-[#dbdee1]">
                AUTO
              </span>
              {theme === "system" && (
                <span className="absolute -top-1.5 -right-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-[#5865f2] text-white shadow-xs">
                  <Check className="h-3 w-3 stroke-3" />
                </span>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
