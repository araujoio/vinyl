"use client";

import { Library } from "lucide-react";
import { useTranslations } from "next-intl";

export function MobileLibraryButton() {
  const t = useTranslations("Sidebar");

  return (
    <button
      type="button"
      onClick={() => window.dispatchEvent(new CustomEvent("vinyl:toggle-mobile-sidebar"))}
      aria-label={t("yourLibrary")}
      title={t("yourLibrary")}
      className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full text-neutral-600 transition-colors hover:bg-neutral-100 hover:text-foreground md:hidden dark:text-neutral-300 dark:hover:bg-white/10"
    >
      <Library className="h-5 w-5" strokeWidth={2} />
    </button>
  );
}
