"use client";

import { useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";

interface NavItem {
  href: string;
  labelKey: "account" | "appearance" | "language" | "notifications" | "playback" | "privacy";
}

const navItems: NavItem[] = [
  { href: "/settings/account", labelKey: "account" },
  { href: "/settings/appearance", labelKey: "appearance" },
  { href: "/settings/language", labelKey: "language" },
  { href: "/settings/notifications", labelKey: "notifications" },
  { href: "/settings/playback", labelKey: "playback" },
  { href: "/settings/privacy", labelKey: "privacy" },
];

export function SettingsNav() {
  const t = useTranslations("Settings");
  const pathname = usePathname();

  return (
    <aside className="w-60 sm:w-64 shrink-0 overflow-y-auto px-3 pt-5 pb-10 select-none">
      <h2 className="px-3.5 pb-3 text-[19px] font-semibold tracking-tight text-foreground">
        {t("title")}
      </h2>

      <nav className="space-y-0.5">
        {navItems.map((item) => {
          const isActive =
            pathname === item.href ||
            (item.href === "/settings/account" && pathname === "/settings");

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex w-full cursor-pointer items-center rounded-lg px-3.5 py-2.5 text-left text-[14px] transition-colors ${
                isActive
                  ? "bg-neutral-200/90 font-medium text-neutral-950 dark:bg-[#272727] dark:text-[#f1f1f1]"
                  : "font-normal text-neutral-700 hover:bg-neutral-100 dark:text-[#f1f1f1] dark:hover:bg-[#1f1f1f]"
              }`}
            >
              <span className="truncate">{t(`tabs.${item.labelKey}`)}</span>
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
