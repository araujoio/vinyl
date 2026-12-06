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
    <aside className="w-full shrink-0 border-b border-black/8 px-3 pt-3 pb-2 select-none md:w-60 md:overflow-y-auto md:border-b-0 md:pt-5 md:pb-10 lg:w-64 dark:border-white/8">
      <h2 className="hidden px-3.5 pb-3 text-[19px] font-semibold tracking-tight text-foreground md:block">
        {t("title")}
      </h2>

      <nav className="flex gap-1.5 overflow-x-auto pb-1 md:block md:space-y-0.5 md:overflow-visible md:pb-0">
        {navItems.map((item) => {
          const isActive =
            pathname === item.href ||
            (item.href === "/settings/account" && pathname === "/settings");

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex shrink-0 cursor-pointer items-center rounded-lg px-3.5 py-2 text-left text-[13.5px] transition-colors md:w-full md:py-2.5 md:text-[14px] ${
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
