"use client";

import { useTheme } from "@wrksz/themes/client";
import {
  Check,
  ChevronLeft,
  ChevronRight,
  HelpCircle,
  Languages,
  MessageSquarePlus,
  Moon,
  Settings,
} from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useEffect, useRef, useState, useTransition } from "react";
import { Link, usePathname, useRouter } from "@/i18n/navigation";

const SUPPORTED_LANGUAGES = [
  { code: "pt", label: "Português (Brasil)" },
  { code: "en", label: "English" },
  { code: "es", label: "Español" },
  { code: "fr", label: "Français" },
  { code: "de", label: "Deutsch" },
  { code: "it", label: "Italiano" },
] as const;

type MenuView = "main" | "appearance" | "language";

const GITHUB_REPO_URL = "https://github.com/araujoio/vinyl";

export function GuestSettingsMenu() {
  const t = useTranslations("Header");
  const currentLocale = useLocale();
  const { theme, setTheme } = useTheme<"light" | "dark" | "amoled">();
  const pathname = usePathname();
  const router = useRouter();
  const [, startTransition] = useTransition();

  const [isOpen, setIsOpen] = useState(false);
  const [activeView, setActiveView] = useState<MenuView>("main");
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsOpen(false);
        setActiveView("main");
      }
    };

    const handleKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsOpen(false);
        setActiveView("main");
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  const handleLanguageChange = (newLocale: string) => {
    startTransition(() => {
      router.replace(pathname, { locale: newLocale });
      setIsOpen(false);
      setActiveView("main");
    });
  };

  const getThemeDisplayName = () => {
    if (theme === "light") return "White";
    if (theme === "amoled") return "Amoled";
    return "Dark";
  };

  const getCurrentLanguageName = () => {
    const found = SUPPORTED_LANGUAGES.find((lang) => lang.code === currentLocale);
    return found ? found.label : "Português";
  };

  return (
    <div ref={menuRef} className="relative">
      {/* Gear Button */}
      <button
        type="button"
        onClick={() => {
          setIsOpen((prev) => !prev);
          if (isOpen) setActiveView("main");
        }}
        title={t("settings")}
        aria-label={t("settings")}
        aria-expanded={isOpen}
        className={`flex h-8.5 w-8.5 cursor-pointer items-center justify-center rounded-full transition-colors ${
          isOpen
            ? "bg-black/15 text-neutral-950 dark:bg-white/20 dark:text-white"
            : "bg-black/5 text-neutral-800 hover:bg-black/10 dark:bg-white/10 dark:text-neutral-200 dark:hover:bg-white/15 dark:hover:text-white"
        }`}
      >
        <Settings className="h-4.5 w-4.5" strokeWidth={2} />
      </button>

      {/* Floating Menu Popover */}
      {isOpen && (
        <div className="absolute top-11 right-0 z-50 w-72 overflow-hidden rounded-2xl border border-black/8 bg-white p-2 shadow-2xl transition-all duration-150 animate-in fade-in-0 zoom-in-95 dark:border-white/10 dark:bg-[#242424]">
          {/* Main View */}
          {activeView === "main" && (
            <div className="space-y-0.5">
              {/* Appearance Option */}
              <button
                type="button"
                onClick={() => setActiveView("appearance")}
                className="flex w-full cursor-pointer items-center justify-between rounded-xl px-3 py-2.5 text-left text-[13.5px] font-medium text-neutral-700 transition-colors hover:bg-black/5 dark:text-[#f1f1f1] dark:hover:bg-white/10"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <Moon className="h-4.5 w-4.5 shrink-0 text-neutral-500 dark:text-neutral-400" />
                  <span className="truncate">
                    {t("appearanceLabel")}: {getThemeDisplayName()}
                  </span>
                </div>
                <ChevronRight className="h-4 w-4 shrink-0 text-neutral-400 dark:text-neutral-500" />
              </button>

              {/* Language Option */}
              <button
                type="button"
                onClick={() => setActiveView("language")}
                className="flex w-full cursor-pointer items-center justify-between rounded-xl px-3 py-2.5 text-left text-[13.5px] font-medium text-neutral-700 transition-colors hover:bg-black/5 dark:text-[#f1f1f1] dark:hover:bg-white/10"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <Languages className="h-4.5 w-4.5 shrink-0 text-neutral-500 dark:text-neutral-400" />
                  <span className="truncate">
                    {t("languageLabel")}: {getCurrentLanguageName()}
                  </span>
                </div>
                <ChevronRight className="h-4 w-4 shrink-0 text-neutral-400 dark:text-neutral-500" />
              </button>

              {/* Settings: Guests cannot access settings directly, redirects to login */}
              <Link
                href="/login"
                onClick={() => setIsOpen(false)}
                className="flex w-full cursor-pointer items-center justify-between rounded-xl px-3 py-2.5 text-left text-[13.5px] font-medium text-neutral-700 transition-colors hover:bg-black/5 dark:text-[#f1f1f1] dark:hover:bg-white/10"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <Settings className="h-4.5 w-4.5 shrink-0 text-neutral-500 dark:text-neutral-400" />
                  <span className="truncate">{t("settings")}</span>
                </div>
              </Link>

              {/* Help */}
              <a
                href={GITHUB_REPO_URL}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setIsOpen(false)}
                className="flex w-full cursor-pointer items-center justify-between rounded-xl px-3 py-2.5 text-left text-[13.5px] font-medium text-neutral-700 transition-colors hover:bg-black/5 dark:text-[#f1f1f1] dark:hover:bg-white/10"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <HelpCircle className="h-4.5 w-4.5 shrink-0 text-neutral-500 dark:text-neutral-400" />
                  <span className="truncate">{t("help")}</span>
                </div>
              </a>

              {/* Feedback */}
              <a
                href={`${GITHUB_REPO_URL}/issues`}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setIsOpen(false)}
                className="flex w-full cursor-pointer items-center justify-between rounded-xl px-3 py-2.5 text-left text-[13.5px] font-medium text-neutral-700 transition-colors hover:bg-black/5 dark:text-[#f1f1f1] dark:hover:bg-white/10"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <MessageSquarePlus className="h-4.5 w-4.5 shrink-0 text-neutral-500 dark:text-neutral-400" />
                  <span className="truncate">{t("feedback")}</span>
                </div>
              </a>
            </div>
          )}

          {/* Appearance Sub-menu */}
          {activeView === "appearance" && (
            <div>
              <button
                type="button"
                onClick={() => setActiveView("main")}
                className="flex w-full cursor-pointer items-center gap-2 rounded-xl px-2 py-2 text-left text-[13.5px] font-semibold text-neutral-900 transition-colors hover:bg-black/5 dark:text-white dark:hover:bg-white/10"
              >
                <ChevronLeft className="h-4 w-4" />
                <span>{t("chooseAppearance")}</span>
              </button>

              <div className="space-y-0.5 pt-1">
                {[
                  { id: "dark" as const, label: "Dark" },
                  { id: "light" as const, label: "White" },
                  { id: "amoled" as const, label: "Amoled" },
                ].map((item) => {
                  const isSelected = theme === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setTheme(item.id)}
                      className={`flex w-full cursor-pointer items-center justify-between rounded-xl px-3 py-2.5 text-left text-[13.5px] transition-colors ${
                        isSelected
                          ? "bg-black/7 font-semibold text-foreground dark:bg-white/12 dark:text-white"
                          : "font-medium text-neutral-700 hover:bg-black/5 dark:text-[#f1f1f1] dark:hover:bg-white/10"
                      }`}
                    >
                      <span>{item.label}</span>
                      {isSelected && <Check className="h-4 w-4 stroke-2" />}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Language Sub-menu */}
          {activeView === "language" && (
            <div>
              <button
                type="button"
                onClick={() => setActiveView("main")}
                className="flex w-full cursor-pointer items-center gap-2 rounded-xl px-2 py-2 text-left text-[13.5px] font-semibold text-neutral-900 transition-colors hover:bg-black/5 dark:text-white dark:hover:bg-white/10"
              >
                <ChevronLeft className="h-4 w-4" />
                <span>{t("chooseLanguage")}</span>
              </button>

              <div className="max-h-72 space-y-0.5 overflow-y-auto pr-1 pt-1">
                {SUPPORTED_LANGUAGES.map((lang) => {
                  const isSelected = currentLocale === lang.code;
                  return (
                    <button
                      key={lang.code}
                      type="button"
                      onClick={() => handleLanguageChange(lang.code)}
                      className={`flex w-full cursor-pointer items-center justify-between rounded-xl px-3 py-2.5 text-left text-[13.5px] transition-colors ${
                        isSelected
                          ? "bg-black/7 font-semibold text-foreground dark:bg-white/12 dark:text-white"
                          : "font-medium text-neutral-700 hover:bg-black/5 dark:text-[#f1f1f1] dark:hover:bg-white/10"
                      }`}
                    >
                      <span>{lang.label}</span>
                      {isSelected && <Check className="h-4 w-4 stroke-2" />}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
