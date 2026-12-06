"use client";

import { ChevronDown } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useTransition } from "react";
import { usePathname, useRouter } from "@/i18n/navigation";

export default function LanguageSettingsPage() {
  const t = useTranslations("Settings");
  const currentLocale = useLocale();
  const router = useRouter();
  const pathname = usePathname();
  const [, startTransition] = useTransition();

  const handleLanguageChange = (newLocale: string) => {
    startTransition(() => {
      router.replace(pathname, { locale: newLocale });
    });
  };

  return (
    <div>
      <div className="space-y-4 pb-6">
        <p className="text-[14px] font-medium text-neutral-800 dark:text-[#f1f1f1]">
          {t("language.title")}
        </p>
        <div>
          <h1 className="text-[22px] sm:text-[24px] font-bold tracking-tight text-neutral-900 dark:text-[#f1f1f1]">
            {t("language.heading")}
          </h1>
          <p className="mt-1.5 text-[14px] text-neutral-500 dark:text-[#aaaaaa]">
            {t("language.subheading")}
          </p>
        </div>
      </div>

      <div className="border-t border-neutral-200 dark:border-white/12" />

      <div className="py-6">
        <div className="flex flex-col sm:flex-row gap-4 sm:gap-12">
          <div className="w-52 shrink-0 text-[14px] font-medium text-neutral-900 dark:text-[#f1f1f1]">
            {t("language.displayLanguage")}
          </div>
          <div className="flex-1 max-w-md space-y-3">
            <div className="relative">
              <select
                value={currentLocale}
                onChange={(e) => handleLanguageChange(e.target.value)}
                className="w-full cursor-pointer appearance-none rounded-xl border border-neutral-300 dark:border-white/20 bg-neutral-50 dark:bg-[#181818] px-4 py-3 text-[14.5px] font-medium text-neutral-900 dark:text-[#f1f1f1] outline-none focus:border-[#5865f2] dark:focus:border-[#3ea6ff]"
              >
                <option value="pt" className="bg-white dark:bg-[#181818]">
                  {t("language.ptOption")}
                </option>
                <option value="en" className="bg-white dark:bg-[#181818]">
                  {t("language.enOption")}
                </option>
                <option value="es" className="bg-white dark:bg-[#181818]">
                  {t("language.esOption")}
                </option>
                <option value="fr" className="bg-white dark:bg-[#181818]">
                  {t("language.frOption")}
                </option>
                <option value="de" className="bg-white dark:bg-[#181818]">
                  {t("language.deOption")}
                </option>
                <option value="it" className="bg-white dark:bg-[#181818]">
                  {t("language.itOption")}
                </option>
              </select>
              <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-neutral-400" />
            </div>
            <p className="text-[13px] text-neutral-500 dark:text-[#aaaaaa]">
              {t("language.displayLanguageDesc")}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
